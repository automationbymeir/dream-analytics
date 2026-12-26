// public/js/lucid-retention.js
// Bilingual (HE RTL / EN LTR) Smart Recall Retention, Lucid Sparks, Streak Shield,
// First-Login Notification Onboarding, Real-Time Sparks Alerts & Nudge Preferences Module

import { app, auth, db, fns } from '/js/firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { doc, onSnapshot } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js';
import { showToast, escapeHTML } from '/js/ui-shell.js?v=14';

const IS_HE = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');

const LEVELS = [
  { level: 1, min: 0,    he: 'חולם מתחיל',       en: 'Waking Novice' },
  { level: 2, min: 150,  he: 'אספן סמלים',       en: 'Symbol Collector' },
  { level: 3, min: 500,  he: 'נווט צלול',        en: 'Lucid Navigator' },
  { level: 4, min: 1200, he: 'ארכיטקט הלא-מודע', en: 'Subconscious Architect' }
];

function getBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || (IS_HE ? 'Asia/Jerusalem' : 'America/New_York');
  } catch (_) {
    return IS_HE ? 'Asia/Jerusalem' : 'America/New_York';
  }
}

function getLocalTodayKey(tz = getBrowserTimezone()) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
    const parts = {};
    for (const p of fmt.formatToParts(new Date())) parts[p.type] = p.value;
    return `${parts.year}-${parts.month}-${parts.day}`;
  } catch (_) {
    return new Date().toISOString().split('T')[0];
  }
}

function getLevelProgress(lifetimeSparks = 0) {
  const pts = Math.max(0, Number(lifetimeSparks) || 0);
  let cur = LEVELS[0];
  let nxt = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) {
    if (pts >= LEVELS[i].min) {
      cur = LEVELS[i];
      nxt = LEVELS[i + 1] || null;
    }
  }
  const pct = nxt
    ? Math.min(100, Math.max(4, Math.round(((pts - cur.min) / (nxt.min - cur.min)) * 100)))
    : 100;
  return {
    level: cur.level,
    title: IS_HE ? cur.he : cur.en,
    nextTitle: nxt ? (IS_HE ? nxt.he : nxt.en) : null,
    nextMin: nxt ? nxt.min : null,
    pct
  };
}

// ─── Progressive Web Push + Native Capacitor v2.0/v2.1 Bridge ────────────────

async function obtainWebOrNativePushToken() {
  // 1. Native Capacitor Push Token (if present)
  if (window.Capacitor?.Plugins?.PushNotifications) {
    try {
      const perm = await window.Capacitor.Plugins.PushNotifications.requestPermissions();
      if (perm?.receive === 'granted') {
        await window.Capacitor.Plugins.PushNotifications.register();
      }
    } catch (_) {}
  }
  if (window.nativeFcmToken && typeof window.nativeFcmToken === 'string') {
    return window.nativeFcmToken;
  }

  // 2. Web Push via Service Worker + Firebase Messaging
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    return null;
  }
  let perm = Notification.permission;
  if (perm === 'default') {
    perm = await Notification.requestPermission();
  }
  if (perm !== 'granted') return null;

  try {
    const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const { getMessaging, getToken, isSupported } = await import('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging.js');
    if (!(await isSupported())) return null;
    const messaging = getMessaging(app);
    const token = await getToken(messaging, { serviceWorkerRegistration: swReg }).catch(() => null);
    return token || null;
  } catch (_) {
    return null;
  }
}

async function syncNativeLocalNotifications({ enabled, wakeTime, eveningStreakSaver, style }) {
  const LocalNotifications = window.Capacitor?.Plugins?.LocalNotifications;
  if (!LocalNotifications) return false;

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 101 }, { id: 102 }] }).catch(() => {});
    if (!enabled) return true;

    const perm = await LocalNotifications.requestPermissions();
    if (perm?.display !== 'granted') return false;

    const [hour, minute] = String(wakeTime || '07:15').split(':').map(Number);
    const notifications = [
      {
        id: 101,
        title: IS_HE ? 'חלון החלומות של הבוקר · DreamCoach' : '90-Second Morning Recall · DreamCoach',
        body: style === 'gentle'
          ? (IS_HE ? 'קחו רגע שקט לתעד תמונה או תחושה מהלילה לפני שהיא מתפוגגת.' : 'Pause for a moment to capture any lingering dream image from sleep.')
          : (IS_HE ? 'לפני הוואטסאפ והקפה — יש לך 90 שניות לתפוס את החלום לפני שהוא מתאדה!' : 'Before WhatsApp and coffee: 90 seconds before last night’s dream evaporates!'),
        schedule: { on: { hour: Number.isFinite(hour) ? hour : 7, minute: Number.isFinite(minute) ? minute : 15 }, repeats: true, allowWhileIdle: true }
      }
    ];

    if (eveningStreakSaver !== false) {
      notifications.push({
        id: 102,
        title: IS_HE ? 'הרצף שלך ב-DreamCoach מחכה לפני חצות!' : 'Protect your DreamCoach streak before midnight!',
        body: IS_HE
          ? 'יונג ופרויד ממתינים. גם סימון מהיר של "קמתי בלי לזכור חלום" ישמור לך על הרצף!'
          : 'Freud & Jung are waiting. Even a 1-tap "Quiet Morning" check-in saves your streak!',
        schedule: { on: { hour: 21, minute: 30 }, repeats: true, allowWhileIdle: true }
      });
    }

    await LocalNotifications.schedule({ notifications });
    return true;
  } catch (_) {
    return false;
  }
}

// ─── Rich 3D Silk-Glass Sparks Celebration Banner & Browser Notification ─────

const celebratedEventIds = new Set();

function showSparksBannerCard({ title, subtitle, iconSrc = '/img/rewards/lucid-spark.webp', onOpenShop }) {
  let host = document.getElementById('dc-sparks-banner-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'dc-sparks-banner-host';
    host.className = 'fixed top-20 inset-x-0 z-[9998] flex flex-col items-center gap-2.5 pointer-events-none px-4';
    document.body.appendChild(host);
  }

  const card = document.createElement('div');
  card.dir = IS_HE ? 'rtl' : 'ltr';
  card.setAttribute('role', 'status');
  card.setAttribute('aria-live', 'polite');
  card.className = 'pointer-events-auto max-w-md w-full rounded-2xl p-3.5 sm:p-4 bg-[#111420] text-white border border-white/15 shadow-2xl flex items-center justify-between gap-3 transition-all duration-300';
  card.style.opacity = '0';
  card.style.transform = 'translateY(-10px)';

  card.innerHTML = `
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-11 h-11 rounded-xl bg-white/10 border border-white/15 p-1.5 flex items-center justify-center shrink-0">
        <img src="${escapeHTML(iconSrc)}" alt="" width="34" height="34" class="w-8 h-8 object-contain"/>
      </div>
      <div class="min-w-0">
        <p class="text-sm font-bold text-white m-0 leading-snug">${escapeHTML(title)}</p>
        <p class="text-xs text-[#9DC0DF] m-0 mt-0.5 leading-snug">${escapeHTML(subtitle)}</p>
      </div>
    </div>
    <button type="button" data-open-shop class="shrink-0 px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-white text-[11px] font-bold border border-white/15 cursor-pointer transition">
      ${IS_HE ? 'לחנות' : 'Shop'}
    </button>
  `;

  host.appendChild(card);
  requestAnimationFrame(() => {
    card.style.opacity = '1';
    card.style.transform = 'translateY(0)';
  });

  card.querySelector('[data-open-shop]')?.addEventListener('click', () => {
    card.remove();
    if (onOpenShop) onOpenShop();
  });

  setTimeout(() => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(-10px)';
    setTimeout(() => card.remove(), 320);
  }, 5600);
}

export function celebrateReward(rewardSummary) {
  if (!rewardSummary || !rewardSummary.pointsEarned) return;

  const evId = rewardSummary.eventId || rewardSummary.id || '';
  if (evId) {
    if (celebratedEventIds.has(evId)) return;
    celebratedEventIds.add(evId);
  }

  const pts = rewardSummary.pointsEarned;
  const streak = rewardSummary.currentStreak || 1;
  const bal = Math.max(pts, Number(rewardSummary.lucidPoints ?? latestUserData?.lucidPoints) || pts);
  const milestone = IS_HE ? rewardSummary.milestoneLabelHe : rewardSummary.milestoneLabelEn;
  const levelUpTitle = IS_HE
    ? (rewardSummary.levelTitleHe || rewardSummary.levelInfo?.titleHe)
    : (rewardSummary.levelTitleEn || rewardSummary.levelInfo?.titleEn);

  let title = IS_HE
    ? `+${pts} ניצוצות צלילות נצברו!`
    : `+${pts} Lucid Sparks earned!`;
  let subtitle = IS_HE
    ? `רצף: ${streak} ${streak === 1 ? 'לילה' : 'לילות'} · יתרה: ${bal} ניצוצות`
    : `${streak}-Night Streak · Balance: ${bal} Sparks`;
  let iconSrc = '/img/rewards/lucid-spark.webp';

  if (rewardSummary.activityType === 'onboarding_welcome') {
    title = IS_HE
      ? `+${pts} ניצוצות צלילות מתנת הצטרפות!`
      : `+${pts} Welcome Lucid Sparks!`;
    subtitle = IS_HE
      ? 'שעון החלומות של הבוקר והתזכורות הופעלו בהצלחה'
      : 'Your smart morning recall & streak reminders are active';
    iconSrc = '/img/rewards/morning-alarm.webp';
  } else if (rewardSummary.levelUp && levelUpTitle) {
    title = IS_HE
      ? `דרגה חדשה: ${levelUpTitle}! (+${pts} ניצוצות)`
      : `Level Up: ${levelUpTitle}! (+${pts} Sparks)`;
    iconSrc = '/img/rewards/bonus-reading.webp';
  } else if (milestone) {
    title = milestone;
    iconSrc = '/img/rewards/streak-flame.webp';
  } else if (rewardSummary.freezeUsed) {
    title = IS_HE
      ? `מגן ההקפאה שמר על רצף ${streak} הלילות! (+${pts})`
      : `Streak Freeze protected your ${streak}-night streak! (+${pts})`;
    iconSrc = '/img/rewards/streak-freeze.webp';
  }

  // 1. Rich In-App Silk-Glass Banner
  showSparksBannerCard({
    title,
    subtitle,
    iconSrc,
    onOpenShop: openRewardsModal
  });

  // 2. Browser / OS Notification on Earning Sparks (when permission granted & pointsNotifications enabled)
  const allowPointsAlerts = latestUserData?.reminderPrefs?.pointsNotifications !== false && latestUserData?.notificationsEnabled !== false;
  if (allowPointsAlerts && 'Notification' in window && Notification.permission === 'granted') {
    if (document.visibilityState !== 'visible' || rewardSummary.levelUp || milestone || pts >= 25) {
      try {
        new Notification(title, {
          body: subtitle,
          icon: '/img/favicon-192x192.png',
          tag: evId ? `dc-sparks-${evId}` : 'dc-sparks-earned'
        });
      } catch (_) {}
    }
  }
}

// ─── State, Onboarding Modal & Rewards Shop Modal ────────────────────────────

let currentUser = null;
let latestUserData = {};
let unsubSnapshot = null;
let initialSnapshotLoaded = false;
let onboardingPromptCheckedForUid = null;
let quietCheckinUrlHandled = false;

function isDreamAnalysisBusyRightNow() {
  if (sessionStorage.getItem('pendingDreamDraft') || sessionStorage.getItem('instantTeaserAutoRun')) {
    return true;
  }
  const loadingEl = document.getElementById('loading-section') || document.getElementById('loadingModal');
  if (loadingEl && !loadingEl.classList.contains('hidden')) {
    return true;
  }
  return false;
}

function shouldShowFirstLoginOnboarding(uid, u) {
  if (!uid || !u) return false;
  // Already completed setup or already registered push preferences explicitly
  if (u.reminderOnboardingCompleted === true) return false;
  if (Array.isArray(u.pushTokens) && u.pushTokens.length > 0 && u.reminderPrefs?.updatedAt) return false;

  // Respect 7-day snooze if user clicked "Maybe later"
  const snoozeLocal = Number(localStorage.getItem(`dc_onboard_snooze_${uid}`) || 0);
  if (snoozeLocal && Date.now() - snoozeLocal < 7 * 86400 * 1000) return false;

  if (u.reminderOnboardingDismissedAt) {
    const dismissedMs = Date.parse(u.reminderOnboardingDismissedAt);
    if (Number.isFinite(dismissedMs) && Date.now() - dismissedMs < 7 * 86400 * 1000) {
      return false;
    }
  }
  return true;
}

export function openNotificationOnboardingModal() {
  if (!currentUser) return;
  let dlg = document.getElementById('lucidOnboardingModal');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'lucidOnboardingModal';
    dlg.className = 'rounded-3xl p-0 max-w-lg w-[94vw] bg-white text-[#111420] border border-[#111420]/12 shadow-2xl backdrop:bg-[#111420]/50';
    dlg.dir = IS_HE ? 'rtl' : 'ltr';
    document.body.appendChild(dlg);
  }

  const prefs = latestUserData?.reminderPrefs || {};
  const wakeTime = prefs.wakeTime || '07:15';
  const style = prefs.style === 'gentle' ? 'gentle' : 'duolingo';
  const pushChecked = prefs.pushEnabled !== false;
  const pointsChecked = prefs.pointsNotifications !== false;
  const emailChecked = prefs.emailNudges !== false && !latestUserData?.unsubscribedNudgeEmails;
  const eveningChecked = prefs.eveningStreakSaver !== false;
  const canClaimWelcome = !latestUserData?.welcomeSparksGranted;

  dlg.innerHTML = `
    <div class="p-6 sm:p-7 space-y-5 text-start">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-[#F6F8FB] border border-[#111420]/10 p-1.5 flex items-center justify-center shrink-0">
            <img src="/img/rewards/morning-alarm.webp" alt="" width="38" height="38" class="w-9 h-9 object-contain"/>
          </div>
          <div>
            <span class="text-[11px] font-bold text-[#2E466E] uppercase tracking-wider block">
              ${IS_HE ? 'הגדרת חלון הבוקר · 10 שניות' : 'MORNING RECALL SETUP · 10 SEC'}
            </span>
            <h3 class="font-headline text-2xl sm:text-3xl text-[#111420] font-bold m-0 leading-tight">
              ${IS_HE ? 'שלא יתאדה לך החלום בבוקר' : 'Capture Dreams Before They Fade'}
            </h3>
          </div>
        </div>
        <button type="button" id="onboardDismissTopBtn" class="w-8 h-8 rounded-full bg-[#F6F8FB] hover:bg-[#EBEEF5] border border-[#111420]/10 flex items-center justify-center cursor-pointer shrink-0" aria-label="Close">
          <span class="material-symbols-outlined text-base">close</span>
        </button>
      </div>

      <p class="text-xs sm:text-sm text-[#465066] leading-relaxed m-0">
        ${IS_HE
          ? 'רוב זיכרון החלום נמחק בדקות הראשונות מהיקיצה. הפעילו תזכורת בוקר חכמה והתראות על צבירת <strong>ניצוצות צלילות</strong> לפתיחת מגני הקפאת רצף ופירושי בונוס בחינם.'
          : 'Dream recall fades within minutes of waking. Enable your morning recall nudge and <strong>Lucid Sparks</strong> notifications to unlock free Streak Freeze shields and bonus readings.'}
      </p>

      <div class="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F6F8FB] border border-[#111420]/10">
        <div>
          <label for="onboardWakeTime" class="block text-[11px] font-semibold text-[#6C768C] mb-1">
            ${IS_HE ? 'שעת יקיצה משוערת' : 'USUAL WAKE-UP TIME'}
          </label>
          <input id="onboardWakeTime" type="time" value="${wakeTime}" class="w-full input-dream rounded-xl px-3 py-2 text-sm bg-white"/>
        </div>
        <div>
          <label for="onboardStyle" class="block text-[11px] font-semibold text-[#6C768C] mb-1">
            ${IS_HE ? 'סגנון התזכורת' : 'REMINDER TONE'}
          </label>
          <select id="onboardStyle" class="w-full input-dream rounded-xl px-2.5 py-2 text-xs font-semibold bg-white">
            <option value="duolingo" ${style === 'duolingo' ? 'selected' : ''}>${IS_HE ? 'שובב ועיקש' : 'Playful & Persistent'}</option>
            <option value="gentle" ${style === 'gentle' ? 'selected' : ''}>${IS_HE ? 'שקט ופסיכולוגי' : 'Calm & Clinical'}</option>
          </select>
        </div>
      </div>

      <div class="space-y-2.5">
        <label class="flex items-start justify-between gap-3 p-3 rounded-2xl border border-[#111420]/10 hover:bg-[#F6F8FB]/70 cursor-pointer transition">
          <div class="space-y-0.5">
            <span class="text-xs font-bold text-[#111420] block">${IS_HE ? 'התראות Push בבוקר והצלת רצף (21:30)' : 'Morning & 9:30 PM Streak-Saver Push Alerts'}</span>
            <span class="text-[11px] text-[#6C768C] block">${IS_HE ? 'תזכורת בשעת היקיצה והתרעה לפני חצות אם הרצף בסכנה' : 'Wake-up prompt plus an evening alert only when an active streak is at risk'}</span>
          </div>
          <input id="onboardPushCheck" type="checkbox" ${pushChecked ? 'checked' : ''} class="accent-[#111420] w-4 h-4 mt-0.5 shrink-0"/>
        </label>

        <label class="flex items-start justify-between gap-3 p-3 rounded-2xl border border-[#111420]/10 hover:bg-[#F6F8FB]/70 cursor-pointer transition">
          <div class="space-y-0.5">
            <span class="text-xs font-bold text-[#111420] block">${IS_HE ? 'התראות על צבירת ניצוצות צלילות ודרגות' : 'Lucid Sparks & Milestone Notifications'}</span>
            <span class="text-[11px] text-[#6C768C] block">${IS_HE ? 'עדכון חי בכל פעם שצברת נקודות על תיעוד חלום, התמדה או עליית דרגה' : 'Get notified when you earn Sparks from dreams, streaks, and level-ups'}</span>
          </div>
          <input id="onboardPointsCheck" type="checkbox" ${pointsChecked ? 'checked' : ''} class="accent-[#111420] w-4 h-4 mt-0.5 shrink-0"/>
        </label>

        <label class="flex items-start justify-between gap-3 p-3 rounded-2xl border border-[#111420]/10 hover:bg-[#F6F8FB]/70 cursor-pointer transition">
          <div class="space-y-0.5">
            <span class="text-xs font-bold text-[#111420] block">${IS_HE ? 'תזכורות חכמות גם במייל' : 'Smart Nudge Emails'}</span>
            <span class="text-[11px] text-[#6C768C] block">${IS_HE ? 'נעצרות אוטומטית אחרי 5 ימים ללא פתיחה · ניתן להשהות בלחיצה אחת' : 'Auto-pauses after 5 ignored days · 1-click pause anytime'}</span>
          </div>
          <input id="onboardEmailCheck" type="checkbox" ${emailChecked ? 'checked' : ''} class="accent-[#111420] w-4 h-4 mt-0.5 shrink-0"/>
        </label>
        <input id="onboardEveningHidden" type="hidden" value="${eveningChecked ? '1' : '0'}"/>
      </div>

      <div class="space-y-2.5 pt-1">
        <button type="button" id="onboardActivateBtn" class="btn-gold w-full !py-3 !px-5 !text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
          <img src="/img/rewards/lucid-spark.webp" alt="" width="18" height="18" class="w-4 h-4 object-contain"/>
          <span>
            ${canClaimWelcome
              ? (IS_HE ? 'הפעלת התראות (+10 ניצוצות מתנת הצטרפות)' : 'Enable Notifications (+10 Welcome Sparks)')
              : (IS_HE ? 'שמירה והפעלת התראות' : 'Save & Enable Notifications')}
          </span>
        </button>
        <button type="button" id="onboardLaterBtn" class="w-full py-2 text-xs font-semibold text-[#6C768C] hover:text-[#111420] bg-transparent border-0 cursor-pointer">
          ${IS_HE ? 'אולי אחר כך (אפשר להפעיל תמיד מהיומן ומההגדרות)' : 'Maybe later (you can enable anytime in Journal or Settings)'}
        </button>
      </div>
    </div>
  `;

  const dismissSoftly = async () => {
    if (currentUser) {
      localStorage.setItem(`dc_onboard_snooze_${currentUser.uid}`, String(Date.now()));
      const fn = httpsCallable(fns, 'saveReminderPreferences');
      fn({ onboardingDismissed: true }).catch(() => {});
    }
    if (dlg.open) dlg.close();
  };

  dlg.querySelector('#onboardDismissTopBtn')?.addEventListener('click', dismissSoftly);
  dlg.querySelector('#onboardLaterBtn')?.addEventListener('click', dismissSoftly);

  dlg.querySelector('#onboardActivateBtn')?.addEventListener('click', async (e) => {
    if (!currentUser) return;
    const btn = e.currentTarget;
    btn.disabled = true;

    const chosenWake = dlg.querySelector('#onboardWakeTime')?.value || '07:15';
    const chosenStyle = dlg.querySelector('#onboardStyle')?.value || 'duolingo';
    const wantPush = Boolean(dlg.querySelector('#onboardPushCheck')?.checked);
    const wantPoints = Boolean(dlg.querySelector('#onboardPointsCheck')?.checked);
    const wantEmail = Boolean(dlg.querySelector('#onboardEmailCheck')?.checked);
    const anyEnabled = wantPush || wantPoints || wantEmail;

    try {
      let pushToken = null;
      if (wantPush) {
        pushToken = await obtainWebOrNativePushToken();
        await syncNativeLocalNotifications({
          enabled: true,
          wakeTime: chosenWake,
          eveningStreakSaver: true,
          style: chosenStyle
        });
      }

      const fn = httpsCallable(fns, 'saveReminderPreferences');
      const res = await fn({
        enabled: anyEnabled,
        pushEnabled: wantPush,
        pointsNotifications: wantPoints,
        emailNudges: wantEmail,
        emailFallback: wantEmail,
        eveningStreakSaver: true,
        wakeTime: chosenWake,
        timezone: getBrowserTimezone(),
        style: chosenStyle,
        pushToken: pushToken || undefined,
        onboardingCompleted: true,
        grantWelcomeBonus: true
      });

      if (dlg.open) dlg.close();

      if (res?.data?.rewardSummary?.pointsEarned) {
        celebrateReward({ ...res.data.rewardSummary, activityType: 'onboarding_welcome' });
      } else {
        showToast(
          IS_HE ? `התזכורות החכמות הופעלו לשעה ${chosenWake}!` : `Smart reminders activated for ${chosenWake}!`,
          'success'
        );
      }
    } catch (_) {
      showToast(IS_HE ? 'לא ניתן היה לשמור העדפות כרגע, נסו שוב.' : 'Could not save preferences right now.', 'error');
      btn.disabled = false;
    }
  });

  if (!dlg.open) {
    dlg.showModal();
  }
}

function maybeScheduleFirstLoginOnboarding() {
  if (!currentUser || onboardingPromptCheckedForUid === currentUser.uid) return;
  if (!shouldShowFirstLoginOnboarding(currentUser.uid, latestUserData)) {
    onboardingPromptCheckedForUid = currentUser.uid;
    return;
  }

  onboardingPromptCheckedForUid = currentUser.uid;
  const tryOpen = (attempt = 0) => {
    if (!currentUser) return;
    if (!shouldShowFirstLoginOnboarding(currentUser.uid, latestUserData)) return;
    if (isDreamAnalysisBusyRightNow()) {
      if (attempt < 25) setTimeout(() => tryOpen(attempt + 1), 3000);
      return;
    }
    // Avoid colliding with another already-open <dialog>
    if (document.querySelector('dialog[open]')) {
      if (attempt < 15) setTimeout(() => tryOpen(attempt + 1), 3000);
      return;
    }
    openNotificationOnboardingModal();
  };

  setTimeout(() => tryOpen(0), 1400);
}

function ensureRewardsModal() {
  let dlg = document.getElementById('lucidRewardsModal');
  if (dlg) return dlg;

  dlg = document.createElement('dialog');
  dlg.id = 'lucidRewardsModal';
  dlg.className = 'rounded-3xl p-0 max-w-xl w-[94vw] bg-white text-[#111420] border border-[#111420]/12 shadow-2xl backdrop:bg-[#111420]/45';
  dlg.dir = IS_HE ? 'rtl' : 'ltr';
  document.body.appendChild(dlg);

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
  return dlg;
}

function renderRewardsModalContent() {
  const dlg = ensureRewardsModal();
  const sparks = Math.max(0, Number(latestUserData.lucidPoints) || 0);
  const freezes = Math.max(0, Number(latestUserData.streakFreezes) || 0);
  const bonusReadings = Math.max(0, Number(latestUserData.bonusReadings) || 0);
  const gestaltCredits = Math.max(0, Number(latestUserData.gestaltTasterCredits) || 0);

  const items = [
    {
      id: 'streak_freeze',
      cost: 150,
      img: '/img/rewards/streak-freeze.webp',
      badge: `${freezes}/3`,
      disabled: sparks < 150 || freezes >= 3,
      title: IS_HE ? 'מגן הקפאת רצף (Streak Freeze)' : 'Streak Freeze Shield',
      desc: IS_HE
        ? 'שומר אוטומטית על רצף הלילות שלך אם שכחת לתעד בוקר אחד (עד 3 מגנים פעילים).'
        : 'Automatically protects your streak if you miss one morning check-in (hold up to 3 shields).',
      btnLabel: freezes >= 3
        ? (IS_HE ? 'מקסימום מגנים (3/3)' : 'Max Shields Held (3/3)')
        : (IS_HE ? 'פדיון · 150 ניצוצות' : 'Redeem · 150 Sparks')
    },
    {
      id: 'bonus_reading',
      cost: 250,
      img: '/img/rewards/bonus-reading.webp',
      badge: bonusReadings > 0 ? `+${bonusReadings}` : '',
      disabled: sparks < 250,
      title: IS_HE ? 'ניתוח חלום בונוס (+1 מעבר למכסה)' : '+1 Bonus Full Dream Reading',
      desc: IS_HE
        ? 'מוסיף פירוש פסיכולוגי מלא (יונג, פרויד וגשטאלט) + איור חלום מעבר ל-3 החינמיים החודשיים.'
        : 'Unlocks 1 extra full 3-lens dream analysis + illustration above your 3/month free tier.',
      btnLabel: IS_HE ? 'פדיון · 250 ניצוצות' : 'Redeem · 250 Sparks'
    },
    {
      id: 'pro_taster_gestalt',
      cost: 350,
      img: '/img/rewards/gestalt-dialogue.webp',
      badge: gestaltCredits > 0 ? `+${gestaltCredits}` : '',
      disabled: sparks < 350,
      title: IS_HE ? 'כרטיס טעימת Pro: דיאלוג גשטאלט חי' : 'Pro Taster Pass: Live Gestalt Dialogue',
      desc: IS_HE
        ? 'פותח שיחת עומק חיה בגוף ראשון עם כל סמל או דמות מתוך אחד החלומות ביומן שלך.'
        : 'Unlocks a full multi-turn first-person Gestalt roleplay dialogue with a symbol from any saved dream.',
      btnLabel: IS_HE ? 'פדיון · 350 ניצוצות' : 'Redeem · 350 Sparks'
    }
  ];

  dlg.innerHTML = `
    <div class="p-6 sm:p-7 space-y-5">
      <div class="flex items-start justify-between gap-3 pb-4 border-b border-[#111420]/10">
        <div>
          <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider block">
            ${IS_HE ? 'תגמולי התמדה ביומן' : 'CONSISTENCY REWARDS'}
          </span>
          <h3 class="font-headline text-2xl sm:text-3xl text-[#111420] font-bold m-0 mt-0.5">
            ${IS_HE ? 'חנות ניצוצות צלילות' : 'Lucid Sparks Shop'}
          </h3>
        </div>
        <div class="flex items-center gap-2">
          <span class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F8FB] border border-[#111420]/12 text-[#111420] text-xs font-bold">
            <img src="/img/rewards/lucid-spark.webp" alt="" width="18" height="18" class="w-4 h-4 object-contain"/>
            <span>${sparks} ${IS_HE ? 'ניצוצות' : 'Sparks'}</span>
          </span>
          <button type="button" id="closeRewardsModalBtn" class="w-9 h-9 rounded-full bg-[#F6F8FB] hover:bg-[#EBEEF5] border border-[#111420]/10 flex items-center justify-center cursor-pointer" aria-label="Close">
            <span class="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      </div>

      <div class="rounded-2xl p-3.5 bg-[#F6F8FB] border border-[#111420]/10 text-xs text-[#465066] leading-relaxed">
        ${IS_HE
          ? '<strong>איך צוברים ניצוצות?</strong> תיעוד חלום מלא (<strong>+25</strong>), הקשר מהיום האתמול או תיאור עשיר (<strong>+10</strong>), שאלת המשך או דיאלוג גשטאלט (<strong>+10</strong>), סימון "בוקר ללא זיכרון חלום" (<strong>+5</strong>), ובונוסים על רצף של 3, 7 ו-30 לילות!'
          : '<strong>How to earn Sparks:</strong> Record a dream (<strong>+25</strong>), add waking context / detailed narrative (<strong>+10</strong>), follow-up or Gestalt dialogue (<strong>+10</strong>), tap "Quiet Morning" (<strong>+5</strong>), plus 3, 7 & 30-night streak bonuses!'}
      </div>

      <div class="space-y-3">
        ${items.map((it) => `
          <div class="rounded-2xl p-4 border border-[#111420]/12 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div class="flex items-start gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-[#F6F8FB] border border-[#111420]/8 p-1.5 flex items-center justify-center shrink-0">
                <img src="${it.img}" alt="" width="40" height="40" decoding="async" class="w-10 h-10 object-contain"/>
              </div>
              <div class="space-y-0.5">
                <div class="flex flex-wrap items-center gap-2">
                  <h4 class="text-sm font-bold text-[#111420] m-0">${it.title}</h4>
                  ${it.badge ? `<span class="px-2 py-0.5 rounded-full bg-[#2B5C6B]/12 text-[#2B5C6B] text-[11px] font-bold">${it.badge}</span>` : ''}
                </div>
                <p class="text-xs text-[#465066] leading-relaxed m-0">${it.desc}</p>
              </div>
            </div>
            <button
              type="button"
              data-redeem-id="${it.id}"
              ${it.disabled ? 'disabled' : ''}
              class="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                it.disabled
                  ? 'bg-[#EBEEF5] text-[#6C768C] cursor-not-allowed border-0'
                  : 'bg-[#111420] hover:bg-[#2E466E] text-white border-0'
              }">
              <img src="/img/rewards/lucid-spark.webp" alt="" width="15" height="15" class="w-3.5 h-3.5 object-contain"/>
              <span>${it.btnLabel}</span>
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  dlg.querySelector('#closeRewardsModalBtn')?.addEventListener('click', () => dlg.close());
  dlg.querySelectorAll('[data-redeem-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const rewardId = btn.getAttribute('data-redeem-id');
      if (!rewardId || btn.disabled) return;
      const origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = IS_HE ? 'פודה…' : 'Redeeming…';
      try {
        const fn = httpsCallable(fns, 'redeemLucidReward');
        await fn({ rewardId });
        showToast(
          IS_HE ? 'התגמול נפדה בהצלחה ונוסף לחשבון שלך!' : 'Reward unlocked and added to your account!',
          'success'
        );
      } catch (err) {
        const msg = String(err?.message || '');
        if (msg.includes('insufficient_sparks')) {
          showToast(IS_HE ? 'אין מספיק ניצוצות צלילות כרגע.' : 'Not enough Lucid Sparks yet.', 'error');
        } else if (msg.includes('max_freezes_reached')) {
          showToast(IS_HE ? 'כבר יש לך 3 מגני הקפאה פעילים.' : 'You already hold the maximum 3 Streak Freezes.', 'info');
        } else {
          showToast(IS_HE ? 'לא ניתן היה לפדות כרגע, נסו שוב.' : 'Could not redeem right now, please try again.', 'error');
        }
        btn.disabled = false;
        btn.innerHTML = origHtml;
      }
    });
  });
}

function openRewardsModal() {
  renderRewardsModalContent();
  const dlg = ensureRewardsModal();
  if (!dlg.open) dlg.showModal();
}

async function handleQuietMorningCheckIn(btn) {
  if (!currentUser) return;
  const origHtml = btn ? btn.innerHTML : '';
  if (btn) btn.disabled = true;
  try {
    const fn = httpsCallable(fns, 'recordQuietMorningCheckIn');
    const res = await fn({ timeZone: getBrowserTimezone() });
    const summary = res?.data?.rewardSummary;
    if (summary?.alreadyCheckedInToday) {
      showToast(IS_HE ? 'הרצף שלך כבר שמור להיום!' : 'Your streak is already protected for today!', 'info');
    } else if (summary) {
      celebrateReward(summary);
    }
  } catch (_) {
    showToast(IS_HE ? 'לא ניתן היה לשמור סימון כרגע.' : 'Could not record check-in right now.', 'error');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = origHtml;
    }
  }
}

function maybeHandleQuietCheckinQueryParam() {
  if (quietCheckinUrlHandled || !currentUser) return;
  const params = new URLSearchParams(location.search);
  if (params.get('quietCheckin') !== '1') return;
  quietCheckinUrlHandled = true;
  params.delete('quietCheckin');
  const cleanSearch = params.toString();
  const cleanUrl = location.pathname + (cleanSearch ? `?${cleanSearch}` : '') + location.hash;
  history.replaceState(null, '', cleanUrl);
  handleQuietMorningCheckIn(null);
}

// ─── Dashboard Retention Banner & Home Compact Pill Strip ─────────────────────

function renderRetentionWidgets() {
  const u = latestUserData || {};
  const tz = u.reminderPrefs?.timezone || getBrowserTimezone();
  const todayKey = getLocalTodayKey(tz);
  const checkedInToday = String(u.lastStreakDate || '') === todayKey;
  const streak = Math.max(0, Number(u.currentStreak) || 0);
  const freezes = Math.max(0, Number(u.streakFreezes) || 0);
  const sparks = Math.max(0, Number(u.lucidPoints) || 0);
  const lifetime = Math.max(sparks, Number(u.lifetimeLucidPoints) || 0);
  const bonusReadings = Math.max(0, Number(u.bonusReadings) || 0);
  const gestaltCredits = Math.max(0, Number(u.gestaltTasterCredits) || 0);
  const lvl = getLevelProgress(lifetime);
  const needsNotifSetup = !u.reminderOnboardingCompleted && (!Array.isArray(u.pushTokens) || u.pushTokens.length === 0);

  // 1. Full Dashboard Retention Card (#lucid-retention-mount)
  const dashMount = document.getElementById('lucid-retention-mount');
  if (dashMount) {
    const statusPill = checkedInToday
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2B5C6B]/12 text-[#2B5C6B] text-xs font-bold">✓ ${IS_HE ? 'הרצף מוגן להיום' : 'Streak active today'}</span>`
      : (streak > 0
          ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-900 text-xs font-bold">${IS_HE ? 'הרצף ממתין לתיעוד היום' : 'Streak waiting today'}</span>`
          : `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBEEF5] text-[#465066] text-xs font-semibold">${IS_HE ? 'התחילו רצף בוקר חדש' : 'Start your morning streak'}</span>`);

    const perksHtml = [
      bonusReadings > 0 ? `<span class="px-2.5 py-1 rounded-full bg-[#2E466E]/10 text-[#2E466E] text-xs font-semibold">+${bonusReadings} ${IS_HE ? 'פירושי בונוס' : 'Bonus Reading'}</span>` : '',
      gestaltCredits > 0 ? `<span class="px-2.5 py-1 rounded-full bg-[#2B5C6B]/10 text-[#2B5C6B] text-xs font-semibold">+${gestaltCredits} ${IS_HE ? 'טעימת גשטאלט Pro' : 'Gestalt Pro Pass'}</span>` : ''
    ].filter(Boolean).join('');

    dashMount.innerHTML = `
      <div class="dc-card rounded-3xl p-5 sm:p-6 border border-[#2E466E]/18 bg-white space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-3 sm:gap-5">
            <!-- Streak Pill -->
            <div class="flex items-center gap-3">
              <div class="relative w-12 h-12 rounded-2xl bg-[#F6F8FB] border border-[#111420]/10 p-1.5 flex items-center justify-center shrink-0">
                <img src="/img/rewards/streak-flame.webp" alt="" width="38" height="38" decoding="async" class="w-9 h-9 object-contain"/>
                <span class="absolute -bottom-1 -end-1 min-w-[20px] h-5 px-1 rounded-full ${checkedInToday ? 'bg-[#111420] text-white' : 'bg-white text-[#2E466E] border border-[#111420]/15'} text-[11px] font-bold flex items-center justify-center">${streak}</span>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-[#111420]">
                    ${IS_HE ? `רצף ${streak} ${streak === 1 ? 'לילה' : 'לילות'}` : `${streak}-Night Streak`}
                  </span>
                  ${statusPill}
                </div>
                <p class="inline-flex items-center gap-1 text-xs text-[#6C768C] m-0 mt-0.5">
                  <img src="/img/rewards/streak-freeze.webp" alt="" width="15" height="15" class="w-3.5 h-3.5 object-contain"/>
                  <span>${IS_HE ? `מגני הקפאה פעילים: ${freezes}/3` : `Streak Freeze shields: ${freezes}/3`}</span>
                </p>
              </div>
            </div>

            <div class="hidden sm:block h-9 w-px bg-[#111420]/10"></div>

            <!-- Sparks & Dreamer Level -->
            <div class="space-y-1 min-w-[200px]">
              <div class="flex items-center justify-between gap-3">
                <span class="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E466E]">
                  <img src="/img/rewards/lucid-spark.webp" alt="" width="18" height="18" class="w-4 h-4 object-contain"/>
                  <span>${sparks} ${IS_HE ? 'ניצוצות צלילות' : 'Lucid Sparks'}</span>
                </span>
                <span class="text-[11px] font-semibold text-[#6C768C]">${IS_HE ? `דרגה ${lvl.level}:` : `Lv.${lvl.level}`} ${lvl.title}</span>
              </div>
              <div class="w-full bg-[#EBEEF5] rounded-full h-1.5 overflow-hidden">
                <div class="bg-[#2E466E] h-full rounded-full transition-all duration-500" style="width:${lvl.pct}%"></div>
              </div>
              ${lvl.nextTitle ? `<p class="text-[11px] text-[#6C768C] m-0">${IS_HE ? `הדרגה הבאה (${lvl.nextTitle}): ${lifetime}/${lvl.nextMin}` : `Next (${lvl.nextTitle}): ${lifetime}/${lvl.nextMin}`}</p>` : ''}
            </div>

            ${perksHtml ? `<div class="flex flex-wrap items-center gap-1.5">${perksHtml}</div>` : ''}
          </div>

          <!-- Actions: Optional Enable Alerts CTA + Quiet Morning Check-in + Rewards Shop -->
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            ${needsNotifSetup ? `
              <button type="button" id="dashQuickNotifSetupBtn" class="btn-ghost !py-2.5 !px-3.5 !text-xs !border-[#2E466E]/30 !text-[#2E466E] inline-flex items-center gap-1.5 cursor-pointer">
                <img src="/img/rewards/morning-alarm.webp" alt="" width="15" height="15" class="w-3.5 h-3.5 object-contain"/>
                <span>${IS_HE ? 'הפעלת התראות (+10)' : 'Enable Alerts (+10)'}</span>
              </button>
            ` : ''}
            <button
              type="button"
              id="dashQuietCheckinBtn"
              ${checkedInToday ? 'disabled' : ''}
              class="btn-ghost !py-2.5 !px-4 !text-xs inline-flex items-center gap-1.5 ${checkedInToday ? 'opacity-60 cursor-default' : 'cursor-pointer'}">
              ${checkedInToday
                ? `<span>✓ ${IS_HE ? 'תועד להיום' : 'Checked in today'}</span>`
                : `<img src="/img/rewards/lucid-spark.webp" alt="" width="15" height="15" class="w-3.5 h-3.5 object-contain"/><span>${IS_HE ? 'לא זכרתי חלום הבוקר (+5)' : 'Woke without recall (+5)'}</span>`}
            </button>
            <button
              type="button"
              id="dashOpenRewardsBtn"
              class="btn-gold !py-2.5 !px-4 !text-xs inline-flex items-center gap-1.5 cursor-pointer">
              <img src="/img/rewards/lucid-spark.webp" alt="" width="16" height="16" class="w-4 h-4 object-contain"/>
              <span>${IS_HE ? 'חנות תגמולים' : 'Rewards Shop'}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    dashMount.querySelector('#dashQuickNotifSetupBtn')?.addEventListener('click', openNotificationOnboardingModal);
    dashMount.querySelector('#dashQuietCheckinBtn')?.addEventListener('click', (e) => handleQuietMorningCheckIn(e.currentTarget));
    dashMount.querySelector('#dashOpenRewardsBtn')?.addEventListener('click', openRewardsModal);
  }

  // 2. Compact Home Logged-In Strip (#lucid-home-retention-mount)
  const homeMount = document.getElementById('lucid-home-retention-mount');
  if (homeMount) {
    if (!currentUser) {
      homeMount.innerHTML = '';
      homeMount.classList.add('hidden');
    } else {
      homeMount.classList.remove('hidden');
      homeMount.innerHTML = `
        <div class="rounded-2xl px-4 py-3 bg-[#F6F8FB] border border-[#111420]/10 flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-2.5 text-xs">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#111420]/12 text-[#111420] font-bold">
              <img src="/img/rewards/streak-flame.webp" alt="" width="16" height="16" class="w-4 h-4 object-contain"/>
              <span>${IS_HE ? `רצף ${streak} לילות` : `${streak}-Night Streak`}</span>
            </span>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#111420]/12 text-[#2E466E] font-bold">
              <img src="/img/rewards/lucid-spark.webp" alt="" width="16" height="16" class="w-4 h-4 object-contain"/>
              <span>${sparks} ${IS_HE ? 'ניצוצות' : 'Sparks'}</span>
            </span>
            <span class="text-[#6C768C] font-medium">${lvl.title}</span>
            ${bonusReadings > 0 ? `<span class="px-2 py-0.5 rounded-full bg-[#2E466E]/10 text-[#2E466E] font-bold">+${bonusReadings} ${IS_HE ? 'פירוש בונוס' : 'Bonus'}</span>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${needsNotifSetup ? `
              <button type="button" id="homeQuickNotifBtn" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#EBEEF5] border border-[#2E466E]/25 text-xs font-semibold text-[#2E466E] cursor-pointer transition">
                <img src="/img/rewards/morning-alarm.webp" alt="" width="14" height="14" class="w-3.5 h-3.5 object-contain"/>
                <span>${IS_HE ? 'התראות (+10)' : 'Alerts (+10)'}</span>
              </button>
            ` : ''}
            ${!checkedInToday ? `
              <button type="button" id="homeQuietCheckinBtn" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-[#EBEEF5] border border-[#111420]/14 text-xs font-semibold text-[#111420] cursor-pointer transition">
                <img src="/img/rewards/lucid-spark.webp" alt="" width="14" height="14" class="w-3.5 h-3.5 object-contain"/>
                <span>${IS_HE ? 'בוקר ללא חלום (+5)' : 'Quiet morning (+5)'}</span>
              </button>
            ` : `<span class="text-xs font-semibold text-[#2B5C6B]">✓ ${IS_HE ? 'הרצף מוגן היום' : 'Streak safe today'}</span>`}
            <button type="button" id="homeOpenRewardsBtn" class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#111420] hover:bg-[#2E466E] text-white text-xs font-semibold cursor-pointer border-0 transition">
              <img src="/img/rewards/lucid-spark.webp" alt="" width="14" height="14" class="w-3.5 h-3.5 object-contain"/>
              <span>${IS_HE ? 'תגמולים' : 'Rewards'}</span>
            </button>
          </div>
        </div>
      `;
      homeMount.querySelector('#homeQuickNotifBtn')?.addEventListener('click', openNotificationOnboardingModal);
      homeMount.querySelector('#homeQuietCheckinBtn')?.addEventListener('click', (e) => handleQuietMorningCheckIn(e.currentTarget));
      homeMount.querySelector('#homeOpenRewardsBtn')?.addEventListener('click', openRewardsModal);
    }
  }

  // 3. Smart Recall & Streak-Saver Card on Dashboard (#lucid-reminder-card-mount)
  renderReminderCard();

  // 4. Settings Page Extra Reminder Preferences Strip
  renderSettingsReminderBridge();

  // 5. Refresh open Rewards modal if currently visible
  const dlg = document.getElementById('lucidRewardsModal');
  if (dlg && dlg.open) {
    renderRewardsModalContent();
  }
}

let reminderCardBound = false;
function renderReminderCard() {
  const mount = document.getElementById('lucid-reminder-card-mount');
  if (!mount) return;

  const prefs = latestUserData?.reminderPrefs || {};
  const wakeTime = prefs.wakeTime || '07:15';
  const style = prefs.style === 'gentle' ? 'gentle' : 'duolingo';
  const eveningSaver = prefs.eveningStreakSaver !== false;
  const emailNudges = prefs.emailNudges !== false && !latestUserData?.unsubscribedNudgeEmails;
  const pointsAlerts = prefs.pointsNotifications !== false;

  if (!reminderCardBound) {
    reminderCardBound = true;
    mount.innerHTML = `
      <div class="space-y-2">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-semibold text-[#2E466E] m-0">${IS_HE ? 'תזכורות חכמות והצלת רצף' : 'SMART RECALL & STREAK SAVER'}</p>
          <span id="remStatusBadge" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold"></span>
        </div>
        <div class="flex items-center gap-2.5">
          <img src="/img/rewards/morning-alarm.webp" alt="" width="34" height="34" decoding="async" class="w-8 h-8 object-contain shrink-0"/>
          <h2 class="font-headline text-2xl text-[#111420] font-bold m-0">
            ${IS_HE ? 'שעון החלומות של הבוקר' : 'Morning & Streak Nudges'}
          </h2>
        </div>
        <p class="text-[#465066] text-xs leading-relaxed m-0">
          ${IS_HE
            ? 'תזכורת בשניית היקיצה + הצלת רצף ב-21:30 + מיילים והתראות על צבירת ניצוצות (נעצרים אוטומטית אחרי 5 ימי התעלמות).'
            : 'Wake-up prompt + 9:30 PM streak-saver + nudge emails & Sparks alerts (auto-pauses if ignored 5 days in a row).'}
        </p>
      </div>

      <div class="space-y-2.5 pt-3 border-t border-[#111420]/10">
        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label for="lucidWakeTime" class="block text-[11px] font-semibold text-[#6C768C] mb-1">${IS_HE ? 'שעת יקיצה' : 'WAKE-UP TIME'}</label>
            <input id="lucidWakeTime" type="time" value="${wakeTime}" class="w-full input-dream rounded-xl px-3 py-2 text-sm"/>
          </div>
          <div>
            <label for="lucidNudgeStyle" class="block text-[11px] font-semibold text-[#6C768C] mb-1">${IS_HE ? 'אופי התזכורת' : 'REMINDER TONE'}</label>
            <select id="lucidNudgeStyle" class="w-full input-dream rounded-xl px-2.5 py-2 text-xs font-semibold">
              <option value="duolingo">${IS_HE ? 'שובב ועיקש' : 'Playful & Persistent'}</option>
              <option value="gentle">${IS_HE ? 'שקט ופסיכולוגי' : 'Calm & Clinical'}</option>
            </select>
          </div>
        </div>

        <label class="flex items-center justify-between gap-2 text-xs text-[#111420] cursor-pointer py-0.5">
          <span>${IS_HE ? 'התראת "הצלת רצף" בערב (21:30)' : '9:30 PM Streak-Saver alert'}</span>
          <input id="lucidEveningToggle" type="checkbox" class="accent-[#111420] w-4 h-4"/>
        </label>

        <label class="flex items-center justify-between gap-2 text-xs text-[#111420] cursor-pointer py-0.5">
          <span>${IS_HE ? 'התראות על צבירת ניצוצות ודרגות' : 'Sparks earned & milestone alerts'}</span>
          <input id="lucidPointsToggle" type="checkbox" class="accent-[#111420] w-4 h-4"/>
        </label>

        <label class="flex items-center justify-between gap-2 text-xs text-[#111420] cursor-pointer py-0.5">
          <span>${IS_HE ? 'תזכורות חכמות גם במייל' : 'Smart nudge emails'}</span>
          <input id="lucidEmailToggle" type="checkbox" class="accent-[#111420] w-4 h-4"/>
        </label>

        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" id="saveLucidRemindersBtn" class="btn-gold !py-2.5 !px-4 !text-xs flex-1 cursor-pointer">
            <span>${IS_HE ? 'שמירה והפעלת תזכורות' : 'Activate Smart Nudges'}</span>
          </button>
          <button type="button" id="testLucidNudgeBtn" class="btn-ghost !py-2.5 !px-3 !text-xs cursor-pointer" title="${IS_HE ? 'שליחת התראת דוגמה' : 'Send sample nudge'}">
            <span>${IS_HE ? 'בדיקה חיה' : 'Test Nudge'}</span>
          </button>
        </div>

        <div class="pt-2 border-t border-[#111420]/10 flex items-center justify-between gap-2">
          <span class="text-[11px] text-[#6C768C]">${IS_HE ? 'סנכרון ליומן Google:' : 'Google Calendar:'}</span>
          <div class="flex gap-1.5">
            <button type="button" onclick="window.addReminder && window.addReminder('daily')" class="px-2.5 py-1 rounded-lg bg-[#F6F8FB] hover:bg-[#EBEEF5] text-[11px] font-semibold text-[#2E466E] border border-[#111420]/10 cursor-pointer">
              ${IS_HE ? 'יומי' : 'Daily'}
            </button>
            <button type="button" onclick="window.addReminder && window.addReminder('weekly')" class="px-2.5 py-1 rounded-lg bg-[#F6F8FB] hover:bg-[#EBEEF5] text-[11px] font-semibold text-[#465066] border border-[#111420]/10 cursor-pointer">
              ${IS_HE ? 'שבועי' : 'Weekly'}
            </button>
          </div>
        </div>
      </div>
    `;

    mount.querySelector('#saveLucidRemindersBtn')?.addEventListener('click', async (e) => {
      if (!currentUser) return;
      const btn = e.currentTarget;
      btn.disabled = true;
      const chosenWake = mount.querySelector('#lucidWakeTime')?.value || '07:15';
      const chosenStyle = mount.querySelector('#lucidNudgeStyle')?.value || 'duolingo';
      const chosenEvening = Boolean(mount.querySelector('#lucidEveningToggle')?.checked);
      const chosenPoints = Boolean(mount.querySelector('#lucidPointsToggle')?.checked);
      const chosenEmail = Boolean(mount.querySelector('#lucidEmailToggle')?.checked);

      const legacyInput = document.getElementById('reminderTime');
      if (legacyInput) legacyInput.value = chosenWake;

      try {
        const pushToken = await obtainWebOrNativePushToken();
        await syncNativeLocalNotifications({
          enabled: true,
          wakeTime: chosenWake,
          eveningStreakSaver: chosenEvening,
          style: chosenStyle
        });
        const fn = httpsCallable(fns, 'saveReminderPreferences');
        const res = await fn({
          enabled: true,
          pushEnabled: true,
          wakeTime: chosenWake,
          timezone: getBrowserTimezone(),
          style: chosenStyle,
          eveningStreakSaver: chosenEvening,
          pointsNotifications: chosenPoints,
          emailNudges: chosenEmail,
          emailFallback: chosenEmail,
          pushToken: pushToken || undefined,
          onboardingCompleted: true,
          grantWelcomeBonus: !latestUserData?.welcomeSparksGranted
        });

        if (res?.data?.rewardSummary?.pointsEarned) {
          celebrateReward({ ...res.data.rewardSummary, activityType: 'onboarding_welcome' });
        } else {
          showToast(
            IS_HE
              ? `התזכורות הופעלו לשעה ${chosenWake}!`
              : `Smart reminders activated for ${chosenWake}!`,
            'success'
          );
        }
      } catch (_) {
        showToast(IS_HE ? 'לא ניתן היה לשמור העדפות כרגע.' : 'Could not save reminder settings.', 'error');
      } finally {
        btn.disabled = false;
      }
    });

    mount.querySelector('#testLucidNudgeBtn')?.addEventListener('click', async (e) => {
      if (!currentUser) return;
      const btn = e.currentTarget;
      btn.disabled = true;
      const chosenStyle = mount.querySelector('#lucidNudgeStyle')?.value || 'duolingo';
      const sendEmailCopy = Boolean(mount.querySelector('#lucidEmailToggle')?.checked);
      try {
        const pushToken = await obtainWebOrNativePushToken();
        if (pushToken) {
          const saveFn = httpsCallable(fns, 'saveReminderPreferences');
          await saveFn({
            enabled: true,
            pushEnabled: true,
            wakeTime: mount.querySelector('#lucidWakeTime')?.value || '07:15',
            timezone: getBrowserTimezone(),
            style: chosenStyle,
            eveningStreakSaver: Boolean(mount.querySelector('#lucidEveningToggle')?.checked),
            pointsNotifications: Boolean(mount.querySelector('#lucidPointsToggle')?.checked),
            emailNudges: sendEmailCopy,
            emailFallback: sendEmailCopy,
            pushToken,
            onboardingCompleted: true
          }).catch(() => {});
        }

        const testFn = httpsCallable(fns, 'sendTestDuolingoNudge');
        const res = await testFn({
          lang: IS_HE ? 'he' : 'en',
          style: chosenStyle,
          kind: 'evening_streak_saver',
          sendEmailCopy
        });
        const d = res?.data || {};
        if ('Notification' in window && Notification.permission === 'granted' && d.title) {
          try {
            new Notification(d.title, {
              body: d.body,
              icon: '/img/favicon-192x192.png'
            });
          } catch (_) {}
        }
        showToast(`${d.title || ''} — ${d.body || ''}`, 'info');
      } catch (_) {
        showToast(IS_HE ? 'בדיקת ההתראה נכשלה, נסו שוב.' : 'Could not send sample nudge.', 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Update form values from Firestore snapshot
  const wakeEl = mount.querySelector('#lucidWakeTime');
  const styleEl = mount.querySelector('#lucidNudgeStyle');
  const eveEl = mount.querySelector('#lucidEveningToggle');
  const ptsEl = mount.querySelector('#lucidPointsToggle');
  const emlEl = mount.querySelector('#lucidEmailToggle');
  const badgeEl = mount.querySelector('#remStatusBadge');
  if (wakeEl && prefs.wakeTime) wakeEl.value = prefs.wakeTime;
  if (styleEl && prefs.style) styleEl.value = style;
  if (eveEl) eveEl.checked = eveningSaver;
  if (ptsEl) ptsEl.checked = pointsAlerts;
  if (emlEl) emlEl.checked = emailNudges;
  if (badgeEl) {
    const isActive = prefs.enabled !== false && latestUserData?.notificationsEnabled !== false;
    badgeEl.textContent = isActive ? (IS_HE ? 'פעיל' : 'Active') : (IS_HE ? 'כבוי' : 'Paused');
    badgeEl.className = isActive
      ? 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#2B5C6B]/12 text-[#2B5C6B]'
      : 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBEEF5] text-[#6C768C]';
  }
}

// ─── Settings Page Hook & Detailed Preferences Launcher ───────────────────────

function renderSettingsReminderBridge() {
  const pushToggle = document.getElementById('pushToggle');
  if (!pushToggle) return;
  const row = pushToggle.closest('div.rounded-2xl');
  if (!row || document.getElementById('settingsLucidPrefsBtn')) return;

  const extra = document.createElement('div');
  extra.className = 'rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/12 flex flex-wrap items-center justify-between gap-3';
  extra.innerHTML = `
    <div class="flex items-center gap-3">
      <img src="/img/rewards/morning-alarm.webp" alt="" width="34" height="34" class="w-8 h-8 object-contain shrink-0"/>
      <div>
        <p class="text-sm font-semibold text-[#111420] m-0">
          ${IS_HE ? 'שעת יקיצה, מיילי תזכורת והתראות ניצוצות' : 'Wake-Up Time, Nudge Emails & Sparks Alerts'}
        </p>
        <p class="text-xs text-[#6C768C] m-0 mt-0.5">
          ${IS_HE ? 'התאמת שעת הבוקר, סגנון התזכורות, מיילי הצלת רצף והתראות נקודות.' : 'Customize morning wake hour, reminder style, nudge emails, and Sparks notifications.'}
        </p>
      </div>
    </div>
    <button type="button" id="settingsLucidPrefsBtn" class="btn-ghost !py-2 !px-4 !text-xs cursor-pointer">
      ${IS_HE ? 'התאמת תזכורות' : 'Configure Nudges'}
    </button>
  `;
  row.insertAdjacentElement('afterend', extra);
  extra.querySelector('#settingsLucidPrefsBtn')?.addEventListener('click', openNotificationOnboardingModal);
}

function bindSettingsPushToggle() {
  const pushToggle = document.getElementById('pushToggle');
  if (!pushToggle || pushToggle.dataset.lucidBound === '1') return;
  pushToggle.dataset.lucidBound = '1';

  pushToggle.addEventListener('change', async () => {
    if (!currentUser) return;
    const enable = pushToggle.checked;
    try {
      const pushToken = enable ? await obtainWebOrNativePushToken() : null;
      const prefs = latestUserData?.reminderPrefs || {};
      await syncNativeLocalNotifications({
        enabled: enable,
        wakeTime: prefs.wakeTime || '07:15',
        eveningStreakSaver: prefs.eveningStreakSaver !== false,
        style: prefs.style || 'duolingo'
      });
      const fn = httpsCallable(fns, 'saveReminderPreferences');
      await fn({
        enabled: enable,
        pushEnabled: enable,
        wakeTime: prefs.wakeTime || '07:15',
        timezone: prefs.timezone || getBrowserTimezone(),
        style: prefs.style || 'duolingo',
        eveningStreakSaver: prefs.eveningStreakSaver !== false,
        pointsNotifications: prefs.pointsNotifications !== false,
        emailNudges: enable ? (prefs.emailNudges !== false) : false,
        emailFallback: enable ? (prefs.emailNudges !== false) : false,
        pushToken: pushToken || undefined,
        onboardingCompleted: true
      });
    } catch (_) {}
  });
}

// ─── Boot & Live Snapshot Subscription ────────────────────────────────────────

onAuthStateChanged(auth, (user) => {
  currentUser = user || null;
  if (unsubSnapshot) {
    unsubSnapshot();
    unsubSnapshot = null;
  }
  initialSnapshotLoaded = false;

  if (!user) {
    latestUserData = {};
    onboardingPromptCheckedForUid = null;
    renderRetentionWidgets();
    return;
  }

  bindSettingsPushToggle();
  unsubSnapshot = onSnapshot(doc(db, 'users', user.uid), (snap) => {
    const prevEventId = latestUserData?.lastRewardEvent?.id || null;
    latestUserData = snap.exists() ? (snap.data() || {}) : {};
    const nextEvent = latestUserData?.lastRewardEvent || null;

    if (!initialSnapshotLoaded) {
      initialSnapshotLoaded = true;
      // Seed already-existing reward event ID on boot so page reloads never replay old celebrations
      if (nextEvent?.id) {
        celebratedEventIds.add(nextEvent.id);
      }
      maybeHandleQuietCheckinQueryParam();
      maybeScheduleFirstLoginOnboarding();
    } else if (nextEvent?.id && nextEvent.id !== prevEventId && nextEvent.pointsEarned > 0) {
      // Live real-time Sparks celebration whenever ANY action awards points!
      if (Date.now() - Number(nextEvent.ts || 0) < 60000) {
        celebrateReward(nextEvent);
      }
    }

    renderRetentionWidgets();

    // Auto-sync native FCM token in Capacitor apps if available and not yet saved
    if (window.nativeFcmToken && (!Array.isArray(latestUserData.pushTokens) || !latestUserData.pushTokens.includes(window.nativeFcmToken))) {
      const prefs = latestUserData.reminderPrefs || {};
      if (prefs.enabled !== false && latestUserData.notificationsEnabled !== false) {
        const fn = httpsCallable(fns, 'saveReminderPreferences');
        fn({
          enabled: true,
          pushEnabled: true,
          wakeTime: prefs.wakeTime || '07:15',
          timezone: prefs.timezone || getBrowserTimezone(),
          style: prefs.style || 'duolingo',
          eveningStreakSaver: prefs.eveningStreakSaver !== false,
          pointsNotifications: prefs.pointsNotifications !== false,
          emailNudges: prefs.emailNudges !== false,
          emailFallback: prefs.emailNudges !== false,
          pushToken: window.nativeFcmToken
        }).catch(() => {});
      }
    }
  });
});

window.LucidRetention = {
  celebrateReward,
  openRewardsModal,
  openNotificationOnboardingModal,
  getGestaltCredits: () => Math.max(0, Number(latestUserData?.gestaltTasterCredits) || 0),
  getBonusReadings: () => Math.max(0, Number(latestUserData?.bonusReadings) || 0)
};
