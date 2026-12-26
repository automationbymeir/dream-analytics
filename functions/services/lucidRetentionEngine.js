// functions/services/lucidRetentionEngine.js
// Duolingo-inspired Dream Recall Retention Engine:
// 1. Lucid Sparks (XP), Timezone-aware Daily Streaks, Auto Streak-Freeze Shield, & Dreamer Levels
// 2. Quiet Morning Check-in ("Woke without recall" +5 Sparks, keeps streak without consuming AI quota)
// 3. Rewards Shop (150: Streak Freeze | 250: +1 Bonus Dream Reading | 350: Live Gestalt Pro Taster Pass)
// 4. Escalating Bilingual Reminders (Morning 90s Wake Window, 21:30 Streak-Saver, Personal Past-Dream Callback, 5-Ignore Stop Rule)

const admin = require('firebase-admin');
const crypto = require('crypto');

function getUnsubSecret() {
  return process.env.RESEND_API_KEY || process.env.GCLOUD_PROJECT || 'dreamcoach-lucid-nudge-v2';
}

function createNudgeUnsubscribeToken(uid) {
  return crypto.createHmac('sha256', getUnsubSecret()).update(`nudge-unsub:${uid}`).digest('hex').slice(0, 28);
}

function verifyNudgeUnsubscribeToken(uid, token) {
  if (!uid || !token || typeof token !== 'string') return false;
  const expected = createNudgeUnsubscribeToken(uid);
  if (expected.length !== token.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}

const REWARD_CATALOG = {
  streak_freeze: {
    id: 'streak_freeze',
    cost: 150,
    maxHeld: 3
  },
  bonus_reading: {
    id: 'bonus_reading',
    cost: 250
  },
  pro_taster_gestalt: {
    id: 'pro_taster_gestalt',
    cost: 350
  }
};

const DREAMER_LEVELS = [
  { level: 1, minSparks: 0,    he: 'חולם מתחיל',        en: 'Waking Novice' },
  { level: 2, minSparks: 150,  he: 'אספן סמלים',        en: 'Symbol Collector' },
  { level: 3, minSparks: 500,  he: 'נווט צלול',         en: 'Lucid Navigator' },
  { level: 4, minSparks: 1200, he: 'ארכיטקט הלא-מודע',  en: 'Subconscious Architect' }
];

function sanitizeTimezone(tz) {
  const candidate = String(tz || 'Asia/Jerusalem').trim();
  try {
    Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date());
    return candidate;
  } catch (_) {
    return 'Asia/Jerusalem';
  }
}

function getLocalDateParts(dateObj, timeZone = 'Asia/Jerusalem') {
  const tz = sanitizeTimezone(timeZone);
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = {};
  for (const p of fmt.formatToParts(dateObj)) {
    parts[p.type] = p.value;
  }
  const hourNum = Number(parts.hour === '24' ? '0' : parts.hour);
  const minNum = Number(parts.minute || '0');
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`, // YYYY-MM-DD
    hour: hourNum,
    minute: minNum,
    minutesOfDay: hourNum * 60 + minNum
  };
}

function diffCalendarDays(prevYmd, currYmd) {
  if (!prevYmd || !currYmd) return null;
  const [py, pm, pd] = prevYmd.split('-').map(Number);
  const [cy, cm, cd] = currYmd.split('-').map(Number);
  if (!py || !pm || !pd || !cy || !cm || !cd) return null;
  const t1 = Date.UTC(py, pm - 1, pd);
  const t2 = Date.UTC(cy, cm - 1, cd);
  return Math.round((t2 - t1) / 86400000);
}

function computeDreamerLevel(lifetimeSparks = 0) {
  const pts = Math.max(0, Number(lifetimeSparks) || 0);
  let current = DREAMER_LEVELS[0];
  let next = DREAMER_LEVELS[1] || null;
  for (let i = 0; i < DREAMER_LEVELS.length; i++) {
    if (pts >= DREAMER_LEVELS[i].minSparks) {
      current = DREAMER_LEVELS[i];
      next = DREAMER_LEVELS[i + 1] || null;
    }
  }
  return {
    level: current.level,
    titleHe: current.he,
    titleEn: current.en,
    minSparks: current.minSparks,
    nextMinSparks: next ? next.minSparks : null,
    nextTitleHe: next ? next.he : null,
    nextTitleEn: next ? next.en : null
  };
}

/**
 * Atomically awards Lucid Sparks & updates daily streak state on `users/{uid}`.
 * activityType: 'dream_logged' | 'followup_reflection' | 'quiet_morning_checkin' | 'onboarding_welcome'
 */
async function awardJournalActivity(db, uid, {
  activityType = 'dream_logged',
  hasRichContext = false,
  timeZone = ''
} = {}) {
  const userRef = db.doc(`users/${uid}`);

  let backfilledFirstDate = '';
  let backfilledDreamCount = 0;
  if (activityType === 'dream_logged') {
    try {
      const dSnap = await db.collection('dreams').where('userId', '==', uid).limit(20).get();
      backfilledDreamCount = dSnap.size;
      for (const docItem of dSnap.docs) {
        const dd = docItem.data() || {};
        let ymd = typeof dd.dreamDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dd.dreamDate) ? dd.dreamDate : '';
        if (!ymd && dd.timestamp?.toDate) {
          ymd = getLocalDateParts(dd.timestamp.toDate(), 'Asia/Jerusalem').dateKey;
        }
        if (ymd && (!backfilledFirstDate || ymd < backfilledFirstDate)) {
          backfilledFirstDate = ymd;
        }
      }
    } catch (_) {}
  }

  const txResult = await db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists) return null;
    const u = snap.data() || {};

    const tz = sanitizeTimezone(timeZone || u.reminderPrefs?.timezone || (u.language === 'he' ? 'Asia/Jerusalem' : 'America/New_York'));
    const { dateKey: todayKey } = getLocalDateParts(new Date(), tz);

    let currentStreak = Math.max(0, Number(u.currentStreak) || 0);
    let longestStreak = Math.max(0, Number(u.longestStreak) || 0);
    let streakFreezes = Math.max(0, Number(u.streakFreezes) || 0);
    let lucidPoints = Math.max(0, Number(u.lucidPoints) || 0);
    let lifetimePoints = Math.max(lucidPoints, Number(u.lifetimeLucidPoints) || 0);
    const prevLevelInfo = computeDreamerLevel(lifetimePoints);
    const lastStreakDate = String(u.lastStreakDate || '');

    // Guard against duplicate onboarding welcome bonus
    if (activityType === 'onboarding_welcome') {
      if (u.welcomeSparksGranted) {
        return {
          alreadyGrantedWelcome: true,
          pointsEarned: 0,
          lucidPoints,
          lifetimeLucidPoints: lifetimePoints,
          currentStreak,
          longestStreak,
          streakFreezes,
          levelInfo: prevLevelInfo
        };
      }
      const welcomeBonus = 10;
      lucidPoints += welcomeBonus;
      lifetimePoints += welcomeBonus;
      const levelInfo = computeDreamerLevel(lifetimePoints);
      const eventId = `welcome-${Date.now()}`;
      tx.update(userRef, {
        welcomeSparksGranted: true,
        lucidPoints,
        lifetimeLucidPoints: lifetimePoints,
        dreamerLevel: levelInfo.level,
        lastRewardEvent: {
          id: eventId,
          ts: Date.now(),
          activityType: 'onboarding_welcome',
          pointsEarned: welcomeBonus,
          lucidPoints,
          currentStreak,
          levelUp: levelInfo.level > prevLevelInfo.level,
          levelTitleHe: levelInfo.titleHe,
          levelTitleEn: levelInfo.titleEn
        }
      });
      return {
        pointsEarned: welcomeBonus,
        baseEarned: welcomeBonus,
        milestoneBonus: 0,
        milestoneLabelHe: '',
        milestoneLabelEn: '',
        levelUp: levelInfo.level > prevLevelInfo.level,
        lucidPoints,
        lifetimeLucidPoints: lifetimePoints,
        currentStreak,
        longestStreak,
        streakFreezes,
        levelInfo,
        eventId,
        _pushMeta: {
          isHe: u.language === 'he',
          tokens: Array.isArray(u.pushTokens) ? u.pushTokens : (u.fcmToken ? [u.fcmToken] : []),
          allowPointsPush: u.notificationsEnabled !== false && u.reminderPrefs?.pointsNotifications !== false
        }
      };
    }

    // Guard against duplicate quiet check-in on a day already active
    if (activityType === 'quiet_morning_checkin' && lastStreakDate === todayKey) {
      return {
        alreadyCheckedInToday: true,
        pointsEarned: 0,
        lucidPoints,
        lifetimeLucidPoints: lifetimePoints,
        currentStreak,
        longestStreak,
        streakFreezes,
        levelInfo: computeDreamerLevel(lifetimePoints)
      };
    }

    // Cap rewarded follow-up reflections to 3 per calendar day
    const followupDayKey = String(u.lastFollowupRewardDate || '');
    let followupCountToday = followupDayKey === todayKey ? (Number(u.followupRewardsToday) || 0) : 0;
    if (activityType === 'followup_reflection' && followupCountToday >= 3) {
      return {
        pointsEarned: 0,
        lucidPoints,
        lifetimeLucidPoints: lifetimePoints,
        currentStreak,
        longestStreak,
        streakFreezes,
        levelInfo: computeDreamerLevel(lifetimePoints)
      };
    }

    // 1. Base activity Sparks
    let baseEarned = 0;
    if (activityType === 'dream_logged') {
      baseEarned = 25 + (hasRichContext ? 10 : 0);
    } else if (activityType === 'followup_reflection') {
      baseEarned = 10;
      followupCountToday += 1;
    } else if (activityType === 'quiet_morning_checkin') {
      baseEarned = 5;
    }

    // 2. Daily Streak Transition (only advances once per calendar day)
    let freezeUsed = false;
    let streakAdvanced = false;
    if (lastStreakDate !== todayKey) {
      const gap = diffCalendarDays(lastStreakDate, todayKey);
      if (gap === 1) {
        currentStreak += 1;
        streakAdvanced = true;
      } else if (gap === 2 && streakFreezes > 0 && currentStreak > 0) {
        streakFreezes -= 1;
        currentStreak += 1;
        freezeUsed = true;
        streakAdvanced = true;
      } else {
        currentStreak = 1;
        streakAdvanced = true;
      }
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }
    }

    // 3. Streak Milestone Bonuses (only when advancing onto a milestone day!)
    let milestoneBonus = 0;
    let milestoneLabelHe = '';
    let milestoneLabelEn = '';
    let freeFreezeGranted = false;

    if (streakAdvanced) {
      if (currentStreak === 3) {
        milestoneBonus = 30;
        milestoneLabelHe = 'רצף של 3 לילות! +30 ניצוצות בונוס';
        milestoneLabelEn = '3-Night Streak! +30 Bonus Sparks';
      } else if (currentStreak >= 30 && currentStreak % 30 === 0) {
        milestoneBonus = 400;
        if (streakFreezes < REWARD_CATALOG.streak_freeze.maxHeld) {
          streakFreezes += 1;
          freeFreezeGranted = true;
        }
        milestoneLabelHe = `ציון דרך אדיר: ${currentStreak} לילות ברצף! +400 ניצוצות`;
        milestoneLabelEn = `Milestone: ${currentStreak}-Night Streak! +400 Bonus Sparks`;
      } else if (currentStreak >= 7 && currentStreak % 7 === 0) {
        milestoneBonus = 100;
        if (streakFreezes < REWARD_CATALOG.streak_freeze.maxHeld) {
          streakFreezes += 1;
          freeFreezeGranted = true;
        }
        milestoneLabelHe = `${currentStreak} לילות ברצף! +100 ניצוצות + מגן הקפאה במתנה`;
        milestoneLabelEn = `${currentStreak}-Night Streak! +100 Sparks + Free Streak Freeze`;
      }
    }

    const totalEarned = baseEarned + milestoneBonus;
    lucidPoints += totalEarned;
    lifetimePoints += totalEarned;
    const levelInfo = computeDreamerLevel(lifetimePoints);
    const levelUp = levelInfo.level > prevLevelInfo.level;
    const eventId = `${activityType}-${Date.now()}`;

    let dreamsLoggedCount = Math.max(0, Number(u.dreamsLoggedCount) || 0);
    let firstDreamDate = typeof u.firstDreamDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(u.firstDreamDate)
      ? u.firstDreamDate
      : '';
    if (activityType === 'dream_logged') {
      dreamsLoggedCount = Math.max(dreamsLoggedCount + 1, backfilledDreamCount || 1);
      if (!firstDreamDate) {
        firstDreamDate = backfilledFirstDate || todayKey;
      } else if (backfilledFirstDate && backfilledFirstDate < firstDreamDate) {
        firstDreamDate = backfilledFirstDate;
      }
    }
    const daysSinceFirstDream = firstDreamDate ? Math.max(0, diffCalendarDays(firstDreamDate, todayKey) || 0) : 0;
    const eligibleForPlayReview = Boolean(
      u.eligibleForPlayReview ||
      currentStreak >= 7 ||
      longestStreak >= 7 ||
      (daysSinceFirstDream >= 7 && dreamsLoggedCount >= 3)
    );

    const updatePayload = {
      lucidPoints,
      lifetimeLucidPoints: lifetimePoints,
      dreamerLevel: levelInfo.level,
      currentStreak,
      longestStreak,
      streakFreezes,
      lastStreakDate: todayKey,
      lastActivityAt: admin.firestore.FieldValue.serverTimestamp(),
      consecutiveIgnoredNudges: 0,
      nudgesPausedByIgnoreRule: false,
      eligibleForPlayReview,
      ...(firstDreamDate ? { firstDreamDate } : {}),
      ...(dreamsLoggedCount > 0 ? { dreamsLoggedCount } : {}),
      lastRewardEvent: {
        id: eventId,
        ts: Date.now(),
        activityType,
        pointsEarned: totalEarned,
        lucidPoints,
        currentStreak,
        milestoneLabelHe,
        milestoneLabelEn,
        freezeUsed,
        levelUp,
        levelTitleHe: levelInfo.titleHe,
        levelTitleEn: levelInfo.titleEn,
        eligibleForPlayReview
      }
    };

    if (activityType === 'followup_reflection') {
      updatePayload.lastFollowupRewardDate = todayKey;
      updatePayload.followupRewardsToday = followupCountToday;
    }
    if (activityType === 'quiet_morning_checkin') {
      updatePayload.quietCheckinsCount = (Number(u.quietCheckinsCount) || 0) + 1;
    }
    if (currentStreak >= 30) {
      updatePayload.archetypeStreakBadge = true;
    }

    tx.update(userRef, updatePayload);

    return {
      alreadyCheckedInToday: false,
      pointsEarned: totalEarned,
      baseEarned,
      milestoneBonus,
      milestoneLabelHe,
      milestoneLabelEn,
      freezeUsed,
      freeFreezeGranted,
      levelUp,
      eligibleForPlayReview,
      eventId,
      lucidPoints,
      lifetimeLucidPoints: lifetimePoints,
      currentStreak,
      longestStreak,
      streakFreezes,
      lastStreakDate: todayKey,
      levelInfo,
      _pushMeta: {
        isHe: u.language === 'he',
        tokens: Array.isArray(u.pushTokens) ? u.pushTokens : (u.fcmToken ? [u.fcmToken] : []),
        allowPointsPush: u.notificationsEnabled !== false && u.reminderPrefs?.pointsNotifications !== false
      }
    };
  });

  if (txResult && txResult.pointsEarned > 0 && txResult._pushMeta?.allowPointsPush && txResult._pushMeta.tokens?.length > 0) {
    const { isHe, tokens } = txResult._pushMeta;
    const ptsCopy = buildSparksEarnedNotificationCopy(txResult, isHe, activityType);
    const targetUrl = isHe ? 'https://www.dream-analytics.com/he/dashboard.html' : 'https://www.dream-analytics.com/dashboard.html';
    sendPushToUserTokens(db, uid, tokens, {
      title: ptsCopy.title,
      body: ptsCopy.body,
      url: targetUrl
    }).catch(() => {});
  }

  if (txResult && txResult._pushMeta) {
    delete txResult._pushMeta;
  }
  return txResult;
}

function buildSparksEarnedNotificationCopy(reward, isHe = false, activityType = 'dream_logged') {
  const pts = reward.pointsEarned || 0;
  const bal = reward.lucidPoints || pts;
  const streak = reward.currentStreak || 1;

  if (reward.levelUp && reward.levelInfo) {
    return isHe
      ? {
          title: `דרגה חדשה: ${reward.levelInfo.titleHe}! (+${pts} ניצוצות)`,
          body: `צברת סה"כ ${bal} ניצוצות צלילות ביומן החלומות שלך. אפשר לפדות מגני רצף ופירושי בונוס בחנות התגמולים.`
        }
      : {
          title: `Level Up: ${reward.levelInfo.titleEn}! (+${pts} Sparks)`,
          body: `You now hold ${bal} Lucid Sparks. Redeem Streak Freeze shields and bonus readings in the Rewards Shop.`
        };
  }

  if (reward.milestoneBonus > 0) {
    return isHe
      ? {
          title: reward.milestoneLabelHe || `שיא רצף חדש! +${pts} ניצוצות צלילות`,
          body: `יתרה נוכחית: ${bal} ניצוצות צלילות. התמדה בתיעוד הבוקר מחזקת את זיכרון החלומות שלך.`
        }
      : {
          title: reward.milestoneLabelEn || `Streak Milestone! +${pts} Lucid Sparks`,
          body: `Current balance: ${bal} Lucid Sparks. Morning consistency sharpens your nightly dream recall.`
        };
  }

  if (activityType === 'onboarding_welcome') {
    return isHe
      ? {
          title: `+${pts} ניצוצות צלילות מתנת הצטרפות!`,
          body: 'שעון החלומות של הבוקר והתזכורות החכמות הופעלו בהצלחה.'
        }
      : {
          title: `+${pts} Welcome Lucid Sparks!`,
          body: 'Your smart morning dream recall & streak-saver reminders are now active.'
        };
  }

  const nextShieldGap = Math.max(0, 150 - bal);
  return isHe
    ? {
        title: `+${pts} ניצוצות צלילות נצברו · רצף ${streak} ${streak === 1 ? 'לילה' : 'לילות'}`,
        body: nextShieldGap > 0
          ? `יתרה: ${bal} ניצוצות (עוד ${nextShieldGap} למגן הקפאת רצף בחינם).`
          : `יתרה: ${bal} ניצוצות — יש לך מספיק לפדיון תגמול בחנות הניצוצות!`
      }
    : {
        title: `+${pts} Lucid Sparks earned · ${streak}-Night Streak`,
        body: nextShieldGap > 0
          ? `Balance: ${bal} Sparks (${nextShieldGap} away from a free Streak Freeze Shield).`
          : `Balance: ${bal} Sparks — you have enough to unlock a reward in the Sparks Shop!`
      };
}

/**
 * Redeems spendable Lucid Sparks for items in REWARD_CATALOG.
 */
async function redeemRewardTransaction(db, uid, rewardId) {
  const item = REWARD_CATALOG[rewardId];
  if (!item) {
    throw new Error('invalid_reward');
  }

  const userRef = db.doc(`users/${uid}`);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists) throw new Error('user_not_found');
    const u = snap.data() || {};

    const balance = Math.max(0, Number(u.lucidPoints) || 0);
    if (balance < item.cost) {
      throw new Error('insufficient_sparks');
    }

    const freezes = Math.max(0, Number(u.streakFreezes) || 0);
    const bonusReadings = Math.max(0, Number(u.bonusReadings) || 0);
    const gestaltCredits = Math.max(0, Number(u.gestaltTasterCredits) || 0);

    const updates = {
      lucidPoints: balance - item.cost,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };

    if (rewardId === 'streak_freeze') {
      if (freezes >= item.maxHeld) {
        throw new Error('max_freezes_reached');
      }
      updates.streakFreezes = freezes + 1;
    } else if (rewardId === 'bonus_reading') {
      updates.bonusReadings = bonusReadings + 1;
    } else if (rewardId === 'pro_taster_gestalt') {
      updates.gestaltTasterCredits = gestaltCredits + 1;
    }

    tx.update(userRef, updates);

    return {
      rewardId,
      cost: item.cost,
      lucidPoints: updates.lucidPoints,
      streakFreezes: updates.streakFreezes ?? freezes,
      bonusReadings: updates.bonusReadings ?? bonusReadings,
      gestaltTasterCredits: updates.gestaltTasterCredits ?? gestaltCredits
    };
  });
}

// ─── Duolingo-Style Bilingual Copy Bank ───────────────────────────────────────

const MORNING_DUOLINGO_HE = [
  'לפני הוואטסאפ והקפה: יש לך 90 שניות לתפוס את החלום מהלילה לפני שהוא מתאדה.',
  'יונג כבר פתח פנקס ופרויד מחדד עיפרון. איזו דמות ביקרה אותך הלילה?',
  '80% מהחלום נמחקים בדקות הראשונות מהיקיצה — הקלט משפט אחד עכשיו ביומן.',
  'התת-מודע שלך עבד כל הלילה על תסריט מקורי. אל תשאיר אותו על "נקרא" הבוקר.',
  'בוקר טוב! אפילו תמונה אחת או תחושה מהלילה שווה +25 ניצוצות צלילות.',
  'קמת בלי לזכור חלום? לחיצה אחת על "בוקר שקט" תשמור לך על הרצף (+5 ניצוצות).'
];

const MORNING_GENTLE_HE = [
  'בוקר שקט. קחו רגע אחד לפני תחילת היום לרשום תמונה, תחושה או דמות שנשארו מהלילה.',
  'חלון הזיכרון של הבוקר פתוח כעת — משפט קצר בקול או בכתב ישמור את החלום ביומן.',
  'היומן האישי שלך מחכה: מה נשאר איתך מרגע ההתעוררות הבוקר?'
];

const MORNING_DUOLINGO_EN = [
  'Before WhatsApp and coffee: you have 90 seconds before last night’s dream evaporates.',
  'Jung already opened his notebook and Freud is tapping his pen. Who visited your sleep?',
  '80% of dream recall fades within 5 minutes of waking — whisper one line into DreamCoach.',
  'Your subconscious wrote an entire film for you last night. Don’t leave it on read.',
  'No dream recall this morning? Tap "Quiet Morning" in 2 seconds to keep your streak (+5 Sparks).'
];

const MORNING_GENTLE_EN = [
  'Quiet morning check-in: pause for a breath and capture any lingering image or emotion from sleep.',
  'Your morning recall window is open — jot or whisper a few words while details remain fresh.',
  'A gentle prompt from DreamCoach: what stayed with you upon waking today?'
];

function pickRotating(arr, seedNum = 0) {
  return arr[Math.abs(seedNum) % arr.length];
}

function buildEscalatedNudgeCopy({
  kind, // 'morning' | 'evening_streak_saver' | 'personal_callback' | 'breakup_pause'
  style = 'duolingo',
  isHe = false,
  userName = '',
  currentStreak = 0,
  lastDreamSnippet = '',
  daySeed = 0
}) {
  const firstName = String(userName || '').trim().split(/\s+/)[0] || (isHe ? 'חולם/ת' : 'Dreamer');

  if (kind === 'breakup_pause') {
    return isHe
      ? {
          title: 'הבנו את הרמז — הלא-מודע שלך בחופשה',
          body: `${firstName}, נעצור כעת את התזכורות היומיות כדי לא להעיק. נחכה לך כאן בשקט בבוקר שבו תתעורר מחלום ששווה לפענח.`
        }
      : {
          title: 'Message received — pausing daily nudges',
          body: `${firstName}, looks like your subconscious took a vacation. We’ll pause daily reminders for now and wait quietly for your next vivid dream.`
        };
  }

  if (kind === 'evening_streak_saver') {
    if (style === 'gentle') {
      return isHe
        ? {
            title: `שמירה על רצף ${currentStreak} הלילות שלך ביומן`,
            body: 'טרם נרשם תיעוד היום. גם סימון מהיר של "קמתי בלי לזכור חלום" ישמור על הרצף שלך לפני חצות.'
          }
        : {
            title: `Keep your ${currentStreak}-night DreamCoach streak alive`,
            body: 'You haven’t checked in today. Even a 1-tap "Woke without recall" check-in protects your streak before midnight.'
          };
    }
    return isHe
      ? {
          title: `הרצף שלך (${currentStreak} לילות) עומד להישבר בחצות!`,
          body: `${firstName}, פרויד כבר רושם הערות בתיק ויונג מביט בשעון. גם לחיצה של שנייה על "לא זכרתי חלום הבוקר" תציל את הרצף!`
        }
      : {
          title: `Your ${currentStreak}-night dream streak expires at midnight!`,
          body: `${firstName}, Freud is taking notes and Jung is checking his pocket watch. Even a 2-second "Woke without recall" tap saves your streak!`
        };
  }

  if (kind === 'personal_callback' && lastDreamSnippet) {
    return isHe
      ? {
          title: `${firstName}, מה המשך הסיפור מהחלומות שלך?`,
          body: `מאז החלום שתעדת ("${lastDreamSnippet}...") היומן מחכה לפרק הבא. מה הופיע אצלך הלילה?`
        }
      : {
          title: `${firstName}, did that dream motif return?`,
          body: `Since your entry ("${lastDreamSnippet}..."), your journal has been waiting for the next scene. What lingered this morning?`
        };
  }

  // Default: Morning wake window
  if (isHe) {
    const line = pickRotating(style === 'gentle' ? MORNING_GENTLE_HE : MORNING_DUOLINGO_HE, daySeed);
    return {
      title: currentStreak > 1 ? `בוקר טוב ${firstName} · רצף ${currentStreak} לילות` : `חלון החלומות של הבוקר · DreamCoach`,
      body: line
    };
  }
  const line = pickRotating(style === 'gentle' ? MORNING_GENTLE_EN : MORNING_DUOLINGO_EN, daySeed);
  return {
    title: currentStreak > 1 ? `Good morning ${firstName} · ${currentStreak}-Night Streak` : `90-Second Morning Recall · DreamCoach`,
    body: line
  };
}

/**
 * Dispatches FCM push notifications across all registered Web/Native tokens for a user,
 * pruning stale/unregistered tokens automatically.
 */
async function sendPushToUserTokens(db, uid, tokens = [], { title, body, url }) {
  const cleanTokens = Array.from(new Set((tokens || []).filter((t) => typeof t === 'string' && t.length > 20)));
  if (cleanTokens.length === 0) return { sentCount: 0 };

  let sentCount = 0;
  const deadTokens = [];

  for (const token of cleanTokens) {
    try {
      await admin.messaging().send({
        token,
        notification: { title, body },
        data: { url: url || 'https://www.dream-analytics.com/dashboard.html', click_action: url || '/' },
        webpush: {
          notification: {
            title,
            body,
            icon: 'https://www.dream-analytics.com/img/favicon-192x192.png',
            badge: 'https://www.dream-analytics.com/img/favicon-96x96.png'
          },
          fcmOptions: {
            link: url || 'https://www.dream-analytics.com/dashboard.html'
          }
        }
      });
      sentCount += 1;
    } catch (err) {
      const code = err?.errorInfo?.code || err?.code || '';
      if (code.includes('registration-token-not-registered') || code.includes('invalid-argument')) {
        deadTokens.push(token);
      }
      console.warn('[LucidPush] Token dispatch warning:', code || err.message);
    }
  }

  if (deadTokens.length > 0) {
    const remaining = cleanTokens.filter((t) => !deadTokens.includes(t));
    await db.doc(`users/${uid}`).update({ pushTokens: remaining }).catch(() => {});
  }

  return { sentCount };
}

module.exports = {
  REWARD_CATALOG,
  DREAMER_LEVELS,
  sanitizeTimezone,
  getLocalDateParts,
  diffCalendarDays,
  computeDreamerLevel,
  awardJournalActivity,
  buildSparksEarnedNotificationCopy,
  redeemRewardTransaction,
  buildEscalatedNudgeCopy,
  sendPushToUserTokens,
  createNudgeUnsubscribeToken,
  verifyNudgeUnsubscribeToken
};
