// public/js/lucid-retention.js
// Bilingual (HE RTL / EN LTR) Duolingo-Style Retention, Lucid Sparks, Streak Shield & Smart Reminder Module
// Works live on Web + PWA today, registers native FCM tokens in v2.0 Capacitor apps,
// and auto-schedules offline OS alarms via Capacitor LocalNotifications in v2.1!

import { app, auth, db, fns } from '/js/firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { doc, onSnapshot } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js';
import { showToast } from '/js/ui-shell.js?v=13';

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
  // 1. Native Capacitor Push Token (already emitted by native-overrides.js in v2.0!)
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
  // Ready automatically for Capacitor v2.1 (@capacitor/local-notifications)!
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

// ─── Celebration Toast Helper (called after analyzeDream / askFollowUp / quietCheckIn) ───

export function celebrateReward(rewardSummary) {
  if (!rewardSummary || !rewardSummary.pointsEarned) return;
  const pts = rewardSummary.pointsEarned;
  const streak = rewardSummary.currentStreak || 1;
  const milestone = IS_HE ? rewardSummary.milestoneLabelHe : rewardSummary.milestoneLabelEn;

  let msg = IS_HE
    ? `✦ +${pts} ניצוצות צלילות! · רצף: ${streak} ${streak === 1 ? 'לילה' : 'לילות'}`
    : `✦ +${pts} Lucid Sparks! · ${streak}-Night Streak`;

  if (milestone) {
    msg = `✦ ${milestone}`;
  } else if (rewardSummary.freezeUsed) {
    msg = IS_HE
      ? `🛡 מגן ההקפאה הציל את רצף ${streak} הלילות שלך! (+${pts} ניצוצות)`
      : `🛡 Streak Freeze saved your ${streak}-night streak! (+${pts} Sparks)`;
  }
  showToast(msg, 'success');
}

// ─── State & Shop Modal ───────────────────────────────────────────────────────

let currentUser = null;
let latestUserData = {};
let unsubSnapshot = null;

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
          ? '<strong>איך צוברים ניצוצות?</strong> תיעוד חלום מלא (<strong>+25</strong>), הקשר מהיום האתמול או תיאור עשיר (<strong>+10</strong>), שאלת המשך על חלום (<strong>+10</strong>), סימון "בוקר ללא זיכרון חלום" (<strong>+5</strong>), ובונוסים על רצף של 3, 7 ו-30 לילות!'
          : '<strong>How to earn Sparks:</strong> Record a dream (<strong>+25</strong>), add waking context / detailed narrative (<strong>+10</strong>), ask a follow-up reflection (<strong>+10</strong>), tap "Quiet Morning" (<strong>+5</strong>), plus 3, 7 & 30-night streak bonuses!'}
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
      const origText = btn.textContent;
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
        btn.textContent = origText;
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
  const origHtml = btn.innerHTML;
  btn.disabled = true;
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
    btn.disabled = false;
    btn.innerHTML = origHtml;
  }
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

  // 1. Full Dashboard Retention Card (#lucid-retention-mount)
  const dashMount = document.getElementById('lucid-retention-mount');
  if (dashMount) {
    const statusPill = checkedInToday
      ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2B5C6B]/12 text-[#2B5C6B] text-xs font-bold">✓ ${IS_HE ? 'הרצף מוגן להיום' : 'Streak active today'}</span>`
      : (streak > 0
          ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-900 text-xs font-bold">⏳ ${IS_HE ? 'הרצף ממתין לתיעוד היום' : 'Streak waiting today'}</span>`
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

          <!-- Actions: Quiet Morning Check-in + Rewards Shop -->
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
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
          <div class="flex items-center gap-2">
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
      homeMount.querySelector('#homeQuietCheckinBtn')?.addEventListener('click', (e) => handleQuietMorningCheckIn(e.currentTarget));
      homeMount.querySelector('#homeOpenRewardsBtn')?.addEventListener('click', openRewardsModal);
    }
  }

  // 3. Upgrade Duolingo-Style Reminder Card on Dashboard (#lucid-reminder-card-mount)
  renderReminderCard();

  // 4. Refresh open modal if currently visible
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
  const enabled = prefs.enabled !== false && (latestUserData?.notificationsEnabled !== false);
  const wakeTime = prefs.wakeTime || '07:15';
  const style = prefs.style === 'gentle' ? 'gentle' : 'duolingo';
  const eveningSaver = prefs.eveningStreakSaver !== false;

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
            ? 'תזכורת בשניית היקיצה + תזכורת "הצלת רצף" שובבה ב-21:30 אם טרם תיעדת (עוצרת אוטומטית אחרי 5 ימי התעלמות).'
            : '90-second wake-up prompt + playful 9:30 PM streak-saver before midnight (auto-pauses if ignored 5 days in a row).'}
        </p>
      </div>

      <div class="space-y-3 pt-3 border-t border-[#111420]/10">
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

        <label class="flex items-center justify-between gap-2 text-xs text-[#111420] cursor-pointer py-1">
          <span>${IS_HE ? 'התראת "הצלת רצף" בערב (21:30)' : '9:30 PM Streak-Saver alert'}</span>
          <input id="lucidEveningToggle" type="checkbox" class="accent-[#111420] w-4 h-4"/>
        </label>

        <div class="flex flex-wrap gap-2">
          <button type="button" id="saveLucidRemindersBtn" class="btn-gold !py-2.5 !px-4 !text-xs flex-1 cursor-pointer">
            <span>${IS_HE ? 'הפעלת תזכורות חכמות' : 'Activate Smart Nudges'}</span>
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

      // Keep legacy #reminderTime input synced if Google Calendar helper reads it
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
        await fn({
          enabled: true,
          wakeTime: chosenWake,
          timezone: getBrowserTimezone(),
          style: chosenStyle,
          eveningStreakSaver: chosenEvening,
          emailFallback: true,
          pushToken: pushToken || undefined
        });
        showToast(
          IS_HE
            ? `התזכורות הופעלו לשעה ${chosenWake}!`
            : `Smart reminders activated for ${chosenWake}!`,
          'success'
        );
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
      try {
        const pushToken = await obtainWebOrNativePushToken();
        if (pushToken) {
          const saveFn = httpsCallable(fns, 'saveReminderPreferences');
          await saveFn({
            enabled: true,
            wakeTime: mount.querySelector('#lucidWakeTime')?.value || '07:15',
            timezone: getBrowserTimezone(),
            style: chosenStyle,
            eveningStreakSaver: Boolean(mount.querySelector('#lucidEveningToggle')?.checked),
            emailFallback: true,
            pushToken
          }).catch(() => {});
        }

        const testFn = httpsCallable(fns, 'sendTestDuolingoNudge');
        const res = await testFn({
          lang: IS_HE ? 'he' : 'en',
          style: chosenStyle,
          kind: 'evening_streak_saver'
        });
        const d = res?.data || {};
        // Also fire immediate browser Notification if granted on foreground tab!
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
  const badgeEl = mount.querySelector('#remStatusBadge');
  if (wakeEl && prefs.wakeTime) wakeEl.value = prefs.wakeTime;
  if (styleEl && prefs.style) styleEl.value = style;
  if (eveEl) eveEl.checked = eveningSaver;
  if (badgeEl) {
    badgeEl.textContent = prefs.enabled ? (IS_HE ? 'פעיל' : 'Active') : (IS_HE ? 'כבוי' : 'Paused');
    badgeEl.className = prefs.enabled
      ? 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#2B5C6B]/12 text-[#2B5C6B]'
      : 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBEEF5] text-[#6C768C]';
  }
}

// ─── Settings Page #pushToggle Hook ───────────────────────────────────────────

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
        wakeTime: prefs.wakeTime || '07:15',
        timezone: prefs.timezone || getBrowserTimezone(),
        style: prefs.style || 'duolingo',
        eveningStreakSaver: prefs.eveningStreakSaver !== false,
        emailFallback: true,
        pushToken: pushToken || undefined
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
  if (!user) {
    latestUserData = {};
    renderRetentionWidgets();
    return;
  }

  bindSettingsPushToggle();
  unsubSnapshot = onSnapshot(doc(db, 'users', user.uid), (snap) => {
    latestUserData = snap.exists() ? (snap.data() || {}) : {};
    renderRetentionWidgets();

    // Auto-sync native FCM token in v2.0 Capacitor apps if available and not yet saved
    if (window.nativeFcmToken && (!Array.isArray(latestUserData.pushTokens) || !latestUserData.pushTokens.includes(window.nativeFcmToken))) {
      const prefs = latestUserData.reminderPrefs || {};
      if (prefs.enabled || latestUserData.pushEnabled) {
        const fn = httpsCallable(fns, 'saveReminderPreferences');
        fn({
          enabled: true,
          wakeTime: prefs.wakeTime || '07:15',
          timezone: prefs.timezone || getBrowserTimezone(),
          style: prefs.style || 'duolingo',
          eveningStreakSaver: prefs.eveningStreakSaver !== false,
          emailFallback: true,
          pushToken: window.nativeFcmToken
        }).catch(() => {});
      }
    }
  });
});

window.LucidRetention = {
  celebrateReward,
  openRewardsModal,
  getGestaltCredits: () => Math.max(0, Number(latestUserData?.gestaltTasterCredits) || 0),
  getBonusReadings: () => Math.max(0, Number(latestUserData?.bonusReadings) || 0)
};
