// pro-suite.js — DreamCoach Pro Suite Interactive Frontend Modules (Hebrew RTL & English LTR)
// Powers:
// 1. 3-Minute Continuous Bedside Whisper Audio Recorder -> Gemini Audio (transcribeDreamAudio)
// 2. 5-Second Day-Residue & Waking Context Bridge -> analyzeDream
// 3. Interactive First-Person Gestalt Symbol Dialogue -> gestaltDreamRoleplay
// 4. Clinical IRT 60-Second Bedtime Recurring Dream Re-Scripting -> generateDreamRescript

const IS_NATIVE_CAP = () =>
  Boolean(window.Capacitor && (window.Capacitor.isNative || window.Capacitor.isNativePlatform?.()));
const HAS_ANDROID_PLAY_BILLING = () =>
  Boolean(
    IS_NATIVE_CAP() &&
      window.Capacitor?.getPlatform?.() === 'android' &&
      (window.Capacitor?.Plugins?.DreamPlayBilling || window.DreamPlayBillingBridge)
  );
const HIDE_NATIVE_UPSELLS = () => IS_NATIVE_CAP() && !HAS_ANDROID_PLAY_BILLING();

const STRINGS = {
  he: {
    whisperBtn: 'הקלטה רציפה (3 דק׳)',
    whisperStop: 'סיום ותמלול',
    whisperTranscribing: 'מתמלל ומנקה הקלטה…',
    whisperReadyToast: 'הקלטת הבוקר תומללה ונוספה לסיפור החלום.',
    whisperProToast: 'הקלטת לילה רציפה עד 3 דקות זמינה למנויי Pro. <a href="/he/pricing.html" class="underline font-bold">לשדרוג ←</a>',
    whisperNativeToast: 'הקלטה רציפה של 3 דקות זמינה בחשבונות הסטודיו המורחב. ניתן להשתמש בהקלטה הקולית הרגילה.',
    whisperMicErr: 'לא ניתן היה לגשת למיקרופון בדפדפן זה.',
    whisperHint: 'הקלטה רציפה ללא ניתוק בעצירות מחשבה · ניקוי ותמלול אוטומטי',
    bridgeSummary: 'גשר "שאריות היום" למציאות (אופציונלי · 5 שניות)',
    bridgeSub: 'סימון קצר של מה קרה אתמול עוזר לפירוש ולאטלס הסמלים לזהות מה מפעיל את החלומות שלך.',
    bridgeTagsLabel: 'אירוע או אווירה בולטת ביום שלפני השינה:',
    bridgeTags: [
      'החלטה מקצועית פתוחה',
      'שיחה זוגית או משפחתית',
      'יום עמוס במשימות',
      'ערב שקט ללא מסכים',
      'התחלה או שינוי חדש'
    ],
    stressLabel: 'רמת עומס אתמול',
    clarityLabel: 'בהירות הזיכרון ביקיצה',
    includeScalesLabel: 'שילוב מדדי עומס ובהירות בפירוש',
    modalWakingTitle: 'הקשר מיום האתמול (שאריות היום)',
    modalStress: 'עומס אתמול',
    modalClarity: 'בהירות ביקיצה',
    gestaltBadge: 'PRO · דיאלוג גשטאלט חי',
    gestaltTitle: 'שיחה ישירה בגוף ראשון עם סמל מהחלום',
    gestaltDesc: 'בחרו דמות, חפץ או מקום מהחלום (או השאירו ריק לבחירה אוטומטית) ונהלו איתו שיחה קצרה שמחברת את החלום להיום.',
    gestaltSymbolPlaceholder: 'שם הסמל (למשל: שער האבן, המים)…',
    gestaltStartBtn: 'פתיחת דיאלוג עם הסמל',
    gestaltStarting: 'מזמן את קול הסמל…',
    gestaltReplyPlaceholder: 'כתבו תשובה אל הסמל…',
    gestaltSendBtn: 'שליחה',
    gestaltSending: 'מקשיב…',
    gestaltVoicePrefix: 'קול הסמל · ',
    gestaltBridgeLabel: 'שיקוף גשטאלט להיום:',
    gestaltResetBtn: 'בחירת סמל אחר',
    irtBadge: 'PRO · פרוטוקול IRT קליני',
    irtTitle: 'שכתוב מודע של 60 שניות לפני השינה',
    irtDesc: 'לחלום חוזר, מלחיץ או לא פתור: בניית סיום רגוע לקריאה קצרה לפני השינה כדי לשנות את תגובת המוח בלילה.',
    irtCustomPlaceholder: 'כיוון מועדף לסיום החדש (רשות)…',
    irtGenerateBtn: 'יצירת כרטיס שכתוב ללילה',
    irtGenerating: 'בונה תסריט רגוע…',
    irtStuckLabel: 'הנקודה שבה החלום נתקע או הלחיץ:',
    irtNewLabel: 'הסיום החדש לקריאה של 60 שניות לפני השינה:',
    irtCalendarBtn: 'תזכורת קריאה ל-22:45 ב-Google Calendar',
    irtRegenerateBtn: 'ניסוח מחדש',
    proLockText: 'כלי עומק זה פתוח למנויי DreamCoach Pro.',
    proUpgradeCta: 'שדרוג ל-Pro ←',
    proUpgradeHref: '/he/pricing.html',
    calTitle: 'קריאת כרטיס שכתוב חלום (60 שניות) · DreamCoach'
  },
  en: {
    whisperBtn: '3-Min Bedside Whisper',
    whisperStop: 'Finish & Transcribe',
    whisperTranscribing: 'Transcribing audio…',
    whisperReadyToast: 'Morning whisper transcribed into your dream entry.',
    whisperProToast: '3-minute continuous bedside recording is a Pro tool. <a href="/pricing.html" class="underline font-bold">Upgrade →</a>',
    whisperNativeToast: '3-minute continuous recording is part of Extended Studio. Standard Voice Dictation is available right beside it.',
    whisperMicErr: 'Could not access your microphone in this browser.',
    whisperHint: 'Continuous 3-minute audio memo that never cuts off during morning pauses',
    bridgeSummary: 'Day-Residue & Waking Context Bridge (Optional · 5 sec)',
    bridgeSub: 'Tagging yesterday’s context helps your reflection and Symbol Atlas uncover what triggers your dreams.',
    bridgeTagsLabel: 'Notable waking context from yesterday:',
    bridgeTags: [
      'Open career decision',
      'Family or relationship talk',
      'Heavy workload',
      'Quiet screen-free evening',
      'New chapter or change'
    ],
    stressLabel: 'Yesterday’s workload / stress',
    clarityLabel: 'Waking recall clarity',
    includeScalesLabel: 'Include stress & clarity scales in reflection',
    modalWakingTitle: 'WAKING CONTEXT (DAY-RESIDUE)',
    modalStress: 'Stress',
    modalClarity: 'Clarity',
    gestaltBadge: 'PRO · LIVE GESTALT DIALOGUE',
    gestaltTitle: 'Speak Directly With a Dream Symbol',
    gestaltDesc: 'Name an object, setting, or figure from this dream (or leave blank to auto-select) for a first-person Gestalt inquiry.',
    gestaltSymbolPlaceholder: 'Symbol name (e.g. The Stone Gate, The Train)…',
    gestaltStartBtn: 'Start Symbol Dialogue',
    gestaltStarting: 'Invoking symbol…',
    gestaltReplyPlaceholder: 'Reply directly to the dream symbol…',
    gestaltSendBtn: 'Send',
    gestaltSending: 'Thinking…',
    gestaltVoicePrefix: 'Voice of ',
    gestaltBridgeLabel: 'Waking Gestalt Bridge:',
    gestaltResetBtn: 'Switch symbol',
    irtBadge: 'PRO · CLINICAL IRT PROTOCOL',
    irtTitle: '60-Second Bedtime Dream Re-Scripting',
    irtDesc: 'For recurring, tense, or unfinished dreams: craft a calm first-person ending to read quietly before sleep.',
    irtCustomPlaceholder: 'Optional direction for your new ending…',
    irtGenerateBtn: 'Create Bedtime Re-Script Card',
    irtGenerating: 'Crafting calm ending…',
    irtStuckLabel: 'Where the original dream felt stuck:',
    irtNewLabel: 'Your 60-second bedtime reading script:',
    irtCalendarBtn: 'Schedule 10:45 PM Bedtime Reminder',
    irtRegenerateBtn: 'Re-write ending',
    proLockText: 'This depth tool is available on DreamCoach Pro.',
    proUpgradeCta: 'Upgrade to Pro →',
    proUpgradeHref: '/pricing.html',
    calTitle: '60s Bedtime Dream Re-Script Reading · DreamCoach'
  }
};

// ─── 1. 3-Minute Continuous Bedside Whisper Recorder ─────────────────────────

export function mountBedsideWhisperRecorder({
  anchorBtnEl,
  statusParentEl,
  textareaEl,
  fns,
  httpsCallable,
  showToast,
  isHe = false,
  getIsPro
}) {
  if (!anchorBtnEl || !textareaEl) return null;
  const t = isHe ? STRINGS.he : STRINGS.en;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'proWhisperBtn';
  btn.className = 'px-3.5 py-1.5 rounded-full bg-[#2E466E]/10 border border-[#2E466E]/30 text-[#2E466E] hover:bg-[#2E466E]/18 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer';
  btn.innerHTML = `
    <span class="material-symbols-outlined text-base" id="proWhisperIcon" aria-hidden="true">graphic_eq</span>
    <span id="proWhisperLabel">${t.whisperBtn}</span>
    <span class="text-[10px] font-bold text-[#2E466E]">PRO</span>
  `;
  anchorBtnEl.insertAdjacentElement('afterend', btn);

  const bar = document.createElement('div');
  bar.id = 'proWhisperBar';
  bar.className = 'hidden mt-2.5 rounded-2xl p-3.5 bg-[#F6F8FB] border border-[#2E466E]/25 flex items-center justify-between gap-3';
  bar.innerHTML = `
    <div class="flex items-center gap-2.5">
      <span class="w-2.5 h-2.5 rounded-full bg-[#C4684F] animate-ping"></span>
      <span class="text-xs font-medium text-[#111420]" id="proWhisperHintText">${t.whisperHint}</span>
    </div>
    <span class="font-mono text-xs font-semibold text-[#2E466E]" id="proWhisperTimer" dir="ltr">00:00 / 03:00</span>
  `;
  if (statusParentEl) {
    statusParentEl.insertAdjacentElement('afterend', bar);
  }

  let mediaRecorder = null;
  let audioStream = null;
  let chunks = [];
  let timerIv = null;
  let elapsed = 0;

  function cleanupStream() {
    clearInterval(timerIv);
    timerIv = null;
    if (audioStream) {
      audioStream.getTracks().forEach((tr) => tr.stop());
      audioStream = null;
    }
  }

  async function stopAndTranscribe() {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;
    mediaRecorder.stop();
  }

  btn.addEventListener('click', async () => {
    if (!getIsPro || !getIsPro()) {
      if (HIDE_NATIVE_UPSELLS()) {
        showToast(t.whisperNativeToast, 'info');
      } else {
        showToast(t.whisperProToast, 'warning', { trustedHTML: true });
      }
      return;
    }
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      await stopAndTranscribe();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast(t.whisperMicErr, 'error');
      return;
    }

    try {
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';
      mediaRecorder = preferredMime ? new MediaRecorder(audioStream, { mimeType: preferredMime }) : new MediaRecorder(audioStream);
      chunks = [];
      elapsed = 0;

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        cleanupStream();
        btn.disabled = true;
        document.getElementById('proWhisperIcon').textContent = 'autorenew';
        document.getElementById('proWhisperIcon').classList.add('animate-spin');
        document.getElementById('proWhisperLabel').textContent = t.whisperTranscribing;

        try {
          const blob = new Blob(chunks, { type: mimeType });
          const base64 = await new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || '').split(',')[1] || '');
            r.onerror = reject;
            r.readAsDataURL(blob);
          });
          const fn = httpsCallable(fns, 'transcribeDreamAudio');
          const res = await fn({ audioBase64: base64, mimeType, language: isHe ? 'he' : 'en' });
          const text = (res.data?.transcript || '').trim();
          if (text) {
            textareaEl.value = (textareaEl.value ? textareaEl.value.trim() + ' ' + text : text).trim();
            textareaEl.dispatchEvent(new Event('input'));
            showToast(t.whisperReadyToast, 'success');
          }
        } catch (err) {
          showToast(err.message || t.whisperMicErr, 'error');
        } finally {
          btn.disabled = false;
          bar.classList.add('hidden');
          const ic = document.getElementById('proWhisperIcon');
          ic.classList.remove('animate-spin');
          ic.textContent = 'graphic_eq';
          document.getElementById('proWhisperLabel').textContent = t.whisperBtn;
        }
      };

      mediaRecorder.start(1000);
      bar.classList.remove('hidden');
      document.getElementById('proWhisperIcon').textContent = 'stop_circle';
      document.getElementById('proWhisperLabel').textContent = t.whisperStop;
      document.getElementById('proWhisperTimer').textContent = '00:00 / 03:00';

      timerIv = setInterval(() => {
        elapsed++;
        const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
        const ss = String(elapsed % 60).padStart(2, '0');
        const timerEl = document.getElementById('proWhisperTimer');
        if (timerEl) timerEl.textContent = `${mm}:${ss} / 03:00`;
        if (elapsed >= 180) {
          stopAndTranscribe();
        }
      }, 1000);
    } catch (_) {
      cleanupStream();
      showToast(t.whisperMicErr, 'error');
    }
  });

  return {
    stopIfActive: () => {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        cleanupStream();
        try { mediaRecorder.stop(); } catch (_) {}
      }
    }
  };
}

// ─── 2. Day-Residue & Waking Context Bridge ──────────────────────────────────

export function mountDayResidueBridge({ beforeSubmitBtnEl, isHe = false }) {
  if (!beforeSubmitBtnEl) return null;
  const t = isHe ? STRINGS.he : STRINGS.en;
  const selectedTags = new Set();

  const details = document.createElement('details');
  details.id = 'dayResidueBridge';
  details.className = 'dc-accordion rounded-2xl border border-[#111420]/12 bg-[#F6F8FB]/75 overflow-hidden group';
  details.innerHTML = `
    <summary class="flex items-center justify-between gap-3 px-4 py-3.5 cursor-pointer select-none">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-[#2E466E]"></span>
        <span class="text-xs sm:text-sm font-semibold text-[#111420]">${t.bridgeSummary}</span>
      </div>
      <span class="material-symbols-outlined text-[#6C768C] text-lg group-open:rotate-180 transition-transform" aria-hidden="true">expand_more</span>
    </summary>
    <div class="px-4 pb-4 pt-1 space-y-4 border-t border-[#111420]/8">
      <p class="text-xs text-[#465066] m-0">${t.bridgeSub}</p>
      <div>
        <span class="block text-xs font-semibold text-[#6C768C] mb-2">${t.bridgeTagsLabel}</span>
        <div class="flex flex-wrap gap-1.5" id="dayResidueChips"></div>
      </div>
      <div class="space-y-2.5">
        <label class="inline-flex items-center gap-2 text-xs font-medium text-[#465066] cursor-pointer">
          <input type="checkbox" id="dayResidueScalesToggle" class="rounded border-[#111420]/25 text-[#2E466E] focus:ring-[#2E466E]"/>
          <span>${t.includeScalesLabel}</span>
        </label>
        <div id="dayResidueScalesGrid" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="p-3 rounded-xl bg-white border border-[#111420]/10">
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold text-[#465066]">${t.stressLabel}</span>
              <strong class="text-[#111420]" id="drStressVal">3 / 5</strong>
            </div>
            <input type="range" id="drStressInput" min="1" max="5" value="3" class="w-full accent-[#2E466E]"/>
          </div>
          <div class="p-3 rounded-xl bg-white border border-[#111420]/10">
            <div class="flex justify-between text-xs mb-1">
              <span class="font-semibold text-[#465066]">${t.clarityLabel}</span>
              <strong class="text-[#2B5C6B]" id="drClarityVal">4 / 5</strong>
            </div>
            <input type="range" id="drClarityInput" min="1" max="5" value="4" class="w-full accent-[#2B5C6B]"/>
          </div>
        </div>
      </div>
    </div>
  `;
  beforeSubmitBtnEl.insertAdjacentElement('beforebegin', details);

  const chipsWrap = details.querySelector('#dayResidueChips');
  t.bridgeTags.forEach((label) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', 'false');
    chip.className = 'waking-state-pill !text-xs';
    chip.textContent = label;
    chip.addEventListener('click', () => {
      if (selectedTags.has(label)) {
        selectedTags.delete(label);
        chip.setAttribute('aria-pressed', 'false');
      } else {
        selectedTags.add(label);
        chip.setAttribute('aria-pressed', 'true');
      }
    });
    chipsWrap.appendChild(chip);
  });

  const scalesToggle = details.querySelector('#dayResidueScalesToggle');
  const scalesGrid = details.querySelector('#dayResidueScalesGrid');
  const stressInp = details.querySelector('#drStressInput');
  const clarityInp = details.querySelector('#drClarityInput');

  scalesToggle.addEventListener('change', () => {
    scalesGrid.classList.toggle('hidden', !scalesToggle.checked);
  });
  stressInp.addEventListener('input', () => {
    details.querySelector('#drStressVal').textContent = `${stressInp.value} / 5`;
  });
  clarityInp.addEventListener('input', () => {
    details.querySelector('#drClarityVal').textContent = `${clarityInp.value} / 5`;
  });

  return {
    getWakingContext() {
      const tags = Array.from(selectedTags);
      const useScales = scalesToggle.checked;
      if (tags.length === 0 && !useScales) return null;
      return {
        tags,
        stressLevel: useScales ? Number(stressInp.value) : null,
        clarityLevel: useScales ? Number(clarityInp.value) : null
      };
    },
    reset() {
      selectedTags.clear();
      chipsWrap.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      scalesToggle.checked = false;
      scalesGrid.classList.add('hidden');
      stressInp.value = '3';
      clarityInp.value = '4';
      details.querySelector('#drStressVal').textContent = '3 / 5';
      details.querySelector('#drClarityVal').textContent = '4 / 5';
      details.open = false;
    }
  };
}

// ─── 3 & 4. Dream Detail Modal Pro Tools (Gestalt Roleplay & Bedtime IRT) ────

export function mountDreamModalProTools({
  beforeFollowUpSectionEl,
  fns,
  httpsCallable,
  showToast,
  escapeHTML,
  isHe = false,
  getIsPro,
  getCanClaimFreeFirstPass,
  getCurrentDream,
  onDreamPatched,
  onUserProfilePatched
}) {
  if (!beforeFollowUpSectionEl) return null;
  const t = isHe ? STRINGS.he : STRINGS.en;

  // Waking Context Display Strip
  const wakingSec = document.createElement('section');
  wakingSec.id = 'modalWakingContextSec';
  wakingSec.className = 'hidden space-y-2';
  beforeFollowUpSectionEl.insertAdjacentElement('beforebegin', wakingSec);

  // Pro Depth Tools Accordion / Dual Cards inside Modal
  const proWrap = document.createElement('section');
  proWrap.id = 'modalProDepthSuite';
  proWrap.className = 'border-t border-[#111420]/10 pt-6 space-y-4';
  proWrap.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <!-- Gestalt First-Person Dialogue Card -->
      <div class="rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/12 space-y-3.5 flex flex-col justify-between overflow-hidden min-w-0">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[11px] font-bold text-[#2B5C6B]">${t.gestaltBadge}</span>
            <span id="gestaltFreeTasterChip" class="hidden px-2 py-0.5 rounded-full bg-[#2B5C6B]/12 border border-[#2B5C6B]/30 text-[#2B5C6B] text-[10px] font-bold">${isHe ? 'טעימת היכרות חינם' : 'Free First-Dream Pass'}</span>
          </div>
          <h3 class="font-headline text-xl text-[#111420] font-bold m-0">${t.gestaltTitle}</h3>
          <p class="text-xs text-[#465066] leading-relaxed m-0">${t.gestaltDesc}</p>
        </div>

        <div id="gestaltLockedBox" class="hidden pt-2 border-t border-[#111420]/10 flex items-center justify-between gap-2">
          <span class="text-xs text-[#6C768C]">${t.proLockText}</span>
          <a href="${t.proUpgradeHref}" class="text-xs font-bold text-[#2E466E] hover:underline no-underline shrink-0">${t.proUpgradeCta}</a>
        </div>

        <div id="gestaltInteractiveBox" class="space-y-3 min-w-0">
          <div id="gestaltSetupRow" class="flex flex-col sm:flex-row gap-2 min-w-0">
            <input type="text" id="gestaltSymbolInput" dir="${isHe ? 'rtl' : 'ltr'}" placeholder="${t.gestaltSymbolPlaceholder}"
              class="flex-1 min-w-0 input-dream rounded-xl px-3.5 py-2 text-xs bg-white"/>
            <button type="button" id="gestaltStartBtn" class="btn-gold !py-2 !px-4 !min-h-[36px] !text-xs shrink-0">${t.gestaltStartBtn}</button>
          </div>

          <div id="gestaltThreadWrap" class="hidden space-y-2.5 min-w-0">
            <div class="flex items-center justify-between gap-2">
              <span id="gestaltActiveSymbolLabel" class="text-xs font-bold text-[#2E466E] truncate"></span>
              <button type="button" id="gestaltResetBtn" class="text-[11px] font-semibold text-[#6C768C] hover:text-[#111420] bg-transparent border-0 cursor-pointer p-0 shrink-0">${t.gestaltResetBtn}</button>
            </div>
            <div id="gestaltMessagesList" class="space-y-2 max-h-[210px] overflow-y-auto"></div>
            <div class="flex items-center gap-2 pt-1 min-w-0">
              <input type="text" id="gestaltReplyInput" dir="${isHe ? 'rtl' : 'ltr'}" placeholder="${t.gestaltReplyPlaceholder}"
                class="flex-1 min-w-0 input-dream rounded-xl px-3.5 py-2 text-xs bg-white"/>
              <button type="button" id="gestaltReplyBtn" class="btn-gold !py-2 !px-4 !min-h-[36px] !text-xs shrink-0">${t.gestaltSendBtn}</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Clinical IRT Bedtime Re-Scripting Card -->
      <div class="rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/12 space-y-3.5 flex flex-col justify-between overflow-hidden min-w-0">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[11px] font-bold text-[#2E466E]">${t.irtBadge}</span>
            <span id="irtFreeTasterChip" class="hidden px-2 py-0.5 rounded-full bg-[#2B5C6B]/12 border border-[#2B5C6B]/30 text-[#2B5C6B] text-[10px] font-bold">${isHe ? 'טעימת היכרות חינם' : 'Free First-Dream Pass'}</span>
          </div>
          <h3 class="font-headline text-xl text-[#111420] font-bold m-0">${t.irtTitle}</h3>
          <p class="text-xs text-[#465066] leading-relaxed m-0">${t.irtDesc}</p>
        </div>

        <div id="irtLockedBox" class="hidden pt-2 border-t border-[#111420]/10 flex items-center justify-between gap-2">
          <span class="text-xs text-[#6C768C]">${t.proLockText}</span>
          <a href="${t.proUpgradeHref}" class="text-xs font-bold text-[#2E466E] hover:underline no-underline shrink-0">${t.proUpgradeCta}</a>
        </div>

        <div id="irtInteractiveBox" class="space-y-3 min-w-0">
          <div id="irtSetupRow" class="space-y-2 min-w-0">
            <input type="text" id="irtDirectionInput" dir="${isHe ? 'rtl' : 'ltr'}" placeholder="${t.irtCustomPlaceholder}"
              class="w-full min-w-0 input-dream rounded-xl px-3.5 py-2 text-xs bg-white"/>
            <button type="button" id="irtGenerateBtn" class="btn-ghost w-full !py-2 !px-4 !min-h-[36px] !text-xs bg-white">${t.irtGenerateBtn}</button>
          </div>

          <div id="irtResultWrap" class="hidden space-y-2.5">
            <div class="p-3.5 rounded-xl bg-white border border-[#111420]/10 space-y-2">
              <div>
                <span class="block text-[11px] font-semibold text-[#6C768C]">${t.irtStuckLabel}</span>
                <p id="irtStuckText" dir="auto" class="text-xs text-[#465066] line-through m-0 mt-0.5"></p>
              </div>
              <div class="pt-2 border-t border-[#111420]/10">
                <span class="block text-[11px] font-semibold text-[#2B5C6B]">${t.irtNewLabel}</span>
                <p id="irtNewText" dir="auto" class="text-xs sm:text-[13px] text-[#111420] font-medium leading-relaxed m-0 mt-0.5"></p>
              </div>
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <button type="button" id="irtCalBtn" class="btn-ghost !py-1.5 !px-3 !min-h-[32px] !text-[11px] bg-white">${t.irtCalendarBtn}</button>
              <button type="button" id="irtRegenBtn" class="text-[11px] font-semibold text-[#6C768C] hover:text-[#111420] bg-transparent border-0 cursor-pointer p-0">${t.irtRegenerateBtn}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  beforeFollowUpSectionEl.insertAdjacentElement('afterend', proWrap);

  function renderGestaltDialogue(dialogue) {
    const setupRow = proWrap.querySelector('#gestaltSetupRow');
    const threadWrap = proWrap.querySelector('#gestaltThreadWrap');
    const list = proWrap.querySelector('#gestaltMessagesList');
    if (!dialogue || !Array.isArray(dialogue.messages) || dialogue.messages.length === 0) {
      setupRow.classList.remove('hidden');
      threadWrap.classList.add('hidden');
      list.innerHTML = '';
      return;
    }
    setupRow.classList.add('hidden');
    threadWrap.classList.remove('hidden');
    proWrap.querySelector('#gestaltActiveSymbolLabel').textContent = `${t.gestaltVoicePrefix}${dialogue.symbolName}`;
    list.innerHTML = dialogue.messages.map((m) => {
      if (m.role === 'user') {
        return `<div class="p-3 rounded-xl bg-[#111420] text-white text-xs max-w-[85%] ms-auto" dir="auto" style="color:#ffffff !important;">${escapeHTML(m.text)}</div>`;
      }
      const bridgeHtml = m.wakingBridge
        ? `<div class="mt-2 pt-2 border-t border-[#111420]/10 text-[11px] text-[#2B5C6B]"><strong>${t.gestaltBridgeLabel}</strong> ${escapeHTML(m.wakingBridge)}</div>`
        : '';
      return `<div class="p-3 rounded-xl bg-white border border-[#111420]/10 text-xs text-[#111420] leading-relaxed" dir="auto">${escapeHTML(m.text)}${bridgeHtml}</div>`;
    }).join('');
    list.scrollTop = list.scrollHeight;
  }

  function renderIrtCard(irtScript) {
    const setupRow = proWrap.querySelector('#irtSetupRow');
    const resWrap = proWrap.querySelector('#irtResultWrap');
    if (!irtScript || !irtScript.newEnding) {
      setupRow.classList.remove('hidden');
      resWrap.classList.add('hidden');
      return;
    }
    setupRow.classList.add('hidden');
    resWrap.classList.remove('hidden');
    proWrap.querySelector('#irtStuckText').textContent = irtScript.stuckPoint || '';
    proWrap.querySelector('#irtNewText').textContent = irtScript.newEnding || '';
  }

  // Event Listeners
  proWrap.querySelector('#gestaltStartBtn').addEventListener('click', async () => {
    const dream = getCurrentDream();
    if (!dream) return;
    const btn = proWrap.querySelector('#gestaltStartBtn');
    const symInp = proWrap.querySelector('#gestaltSymbolInput');
    btn.disabled = true;
    btn.textContent = t.gestaltStarting;
    try {
      const fn = httpsCallable(fns, 'gestaltDreamRoleplay');
      const res = await fn({ dreamId: dream.id, symbolName: symInp.value.trim(), action: 'start' });
      const dialogue = res.data.dialogue;
      dream.gestaltDialogue = dialogue;
      dream.gestaltTasterUnlocked = true;
      const patch = { gestaltDialogue: dialogue, gestaltTasterUnlocked: true };
      if (!Boolean(getIsPro && getIsPro()) && Boolean(getCanClaimFreeFirstPass && getCanClaimFreeFirstPass())) {
        dream.irtTasterUnlocked = true;
        patch.irtTasterUnlocked = true;
        onUserProfilePatched?.({ freeFirstDreamTasterGranted: true });
      }
      onDreamPatched?.(dream.id, patch);
      renderGestaltDialogue(dialogue);
    } catch (err) {
      showToast(err.message || 'Error starting Gestalt dialogue', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = t.gestaltStartBtn;
    }
  });

  proWrap.querySelector('#gestaltResetBtn').addEventListener('click', () => {
    proWrap.querySelector('#gestaltSetupRow').classList.remove('hidden');
    proWrap.querySelector('#gestaltThreadWrap').classList.add('hidden');
    proWrap.querySelector('#gestaltSymbolInput').focus();
  });

  async function sendGestaltReply() {
    const dream = getCurrentDream();
    const inp = proWrap.querySelector('#gestaltReplyInput');
    const btn = proWrap.querySelector('#gestaltReplyBtn');
    const val = inp.value.trim();
    if (!dream || !val) return;
    btn.disabled = true;
    inp.disabled = true;
    btn.textContent = t.gestaltSending;
    try {
      const fn = httpsCallable(fns, 'gestaltDreamRoleplay');
      const res = await fn({ dreamId: dream.id, userMessage: val, action: 'reply' });
      inp.value = '';
      const dialogue = res.data.dialogue;
      dream.gestaltDialogue = dialogue;
      dream.gestaltTasterUnlocked = true;
      const patch = { gestaltDialogue: dialogue, gestaltTasterUnlocked: true };
      if (!Boolean(getIsPro && getIsPro()) && Boolean(getCanClaimFreeFirstPass && getCanClaimFreeFirstPass())) {
        dream.irtTasterUnlocked = true;
        patch.irtTasterUnlocked = true;
        onUserProfilePatched?.({ freeFirstDreamTasterGranted: true });
      }
      onDreamPatched?.(dream.id, patch);
      renderGestaltDialogue(dialogue);
    } catch (err) {
      showToast(err.message || 'Error sending reply', 'error');
    } finally {
      btn.disabled = false;
      inp.disabled = false;
      btn.textContent = t.gestaltSendBtn;
      inp.focus();
    }
  }

  proWrap.querySelector('#gestaltReplyBtn').addEventListener('click', sendGestaltReply);
  proWrap.querySelector('#gestaltReplyInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      sendGestaltReply();
    }
  });

  proWrap.querySelector('#irtGenerateBtn').addEventListener('click', async () => {
    const dream = getCurrentDream();
    if (!dream) return;
    const btn = proWrap.querySelector('#irtGenerateBtn');
    const dirInp = proWrap.querySelector('#irtDirectionInput');
    btn.disabled = true;
    btn.textContent = t.irtGenerating;
    try {
      const fn = httpsCallable(fns, 'generateDreamRescript');
      const res = await fn({ dreamId: dream.id, customDirection: dirInp.value.trim() });
      const irtScript = res.data.irtScript;
      dream.irtScript = irtScript;
      dream.irtTasterUnlocked = true;
      const patch = { irtScript, irtTasterUnlocked: true };
      if (!Boolean(getIsPro && getIsPro()) && Boolean(getCanClaimFreeFirstPass && getCanClaimFreeFirstPass())) {
        dream.gestaltTasterUnlocked = true;
        patch.gestaltTasterUnlocked = true;
        onUserProfilePatched?.({ freeFirstDreamTasterGranted: true });
      }
      onDreamPatched?.(dream.id, patch);
      renderIrtCard(irtScript);
    } catch (err) {
      showToast(err.message || 'Error generating IRT script', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = t.irtGenerateBtn;
    }
  });

  proWrap.querySelector('#irtRegenBtn').addEventListener('click', () => {
    proWrap.querySelector('#irtSetupRow').classList.remove('hidden');
    proWrap.querySelector('#irtResultWrap').classList.add('hidden');
    proWrap.querySelector('#irtDirectionInput').focus();
  });

  proWrap.querySelector('#irtCalBtn').addEventListener('click', () => {
    const dream = getCurrentDream();
    const scriptText = dream?.irtScript?.newEnding || '';
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 22, 45, 0);
    if (start < now) start.setDate(start.getDate() + 1);
    const end = new Date(start.getTime() + 10 * 60 * 1000);
    const fmt = (d) =>
      d.getFullYear().toString() +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0') +
      'T' +
      String(d.getHours()).padStart(2, '0') +
      String(d.getMinutes()).padStart(2, '0') +
      '00';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: t.calTitle,
      details: scriptText,
      dates: `${fmt(start)}/${fmt(end)}`
    });
    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank', 'noopener');
  });

  return {
    syncForDream(dream) {
      const proActive = Boolean(getIsPro && getIsPro());
      const freeFirstPassAvailable = Boolean(!proActive && getCanClaimFreeFirstPass && getCanClaimFreeFirstPass());
      const gestaltAllowed =
        proActive ||
        Boolean(dream?.gestaltTasterUnlocked) ||
        freeFirstPassAvailable ||
        ((window.LucidRetention?.getGestaltCredits?.() || 0) > 0);
      const irtAllowed =
        proActive ||
        Boolean(dream?.irtTasterUnlocked) ||
        freeFirstPassAvailable;

      // Inside native iOS (or legacy non-billing builds), hide locked Pro upsell cards (Apple Guideline 3.1.1);
      // on Android v2.2.0+ with native Google Play Billing, allow seamless in-app Google Play upgrade links.
      const hideLocked = HIDE_NATIVE_UPSELLS();
      proWrap.classList.toggle('hidden', hideLocked && !gestaltAllowed && !irtAllowed);
      proWrap.querySelector('#gestaltLockedBox').classList.toggle('hidden', gestaltAllowed || hideLocked);
      proWrap.querySelector('#gestaltInteractiveBox').classList.toggle('hidden', !gestaltAllowed);
      proWrap.querySelector('#gestaltFreeTasterChip')?.classList.toggle('hidden', proActive || !gestaltAllowed);

      proWrap.querySelector('#irtLockedBox').classList.toggle('hidden', irtAllowed || hideLocked);
      proWrap.querySelector('#irtInteractiveBox').classList.toggle('hidden', !irtAllowed);
      proWrap.querySelector('#irtFreeTasterChip')?.classList.toggle('hidden', proActive || !irtAllowed);

      // Waking context badges
      const wc = dream?.wakingContext;
      if (wc && ((wc.tags && wc.tags.length) || wc.stressLevel || wc.clarityLevel)) {
        const chips = [];
        (wc.tags || []).forEach((tag) => {
          chips.push(`<span class="px-2.5 py-1 rounded-full bg-white border border-[#111420]/12 text-xs text-[#111420] font-medium">${escapeHTML(tag)}</span>`);
        });
        if (wc.stressLevel) {
          chips.push(`<span class="px-2.5 py-1 rounded-full bg-[#2E466E]/[0.08] border border-[#2E466E]/25 text-xs text-[#2E466E] font-semibold">${t.modalStress}: ${escapeHTML(wc.stressLevel)}/5</span>`);
        }
        if (wc.clarityLevel) {
          chips.push(`<span class="px-2.5 py-1 rounded-full bg-[#2B5C6B]/10 border border-[#2B5C6B]/25 text-xs text-[#2B5C6B] font-semibold">${t.modalClarity}: ${escapeHTML(wc.clarityLevel)}/5</span>`);
        }
        wakingSec.innerHTML = `
          <h3 class="text-xs font-semibold text-[#6C768C] m-0">${t.modalWakingTitle}</h3>
          <div class="flex flex-wrap gap-1.5">${chips.join('')}</div>
        `;
        wakingSec.classList.remove('hidden');
      } else {
        wakingSec.classList.add('hidden');
        wakingSec.innerHTML = '';
      }

      if (gestaltAllowed) {
        proWrap.querySelector('#gestaltSymbolInput').value = '';
        renderGestaltDialogue(dream?.gestaltDialogue || null);
      }
      if (irtAllowed) {
        proWrap.querySelector('#irtDirectionInput').value = '';
        renderIrtCard(dream?.irtScript || null);
      }
    }
  };
}
