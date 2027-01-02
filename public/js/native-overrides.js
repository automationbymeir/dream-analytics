// Native App Overrides & Early Anti-Flash Theme Init for DreamCoach — Lucid Dawn / Chamber Noir
(function applyEarlyDreamTheme() {
  try {
    const saved = localStorage.getItem('dc_theme_pref');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch (_) {}
})();

// Enforces Apple App Store Guidelines 3.1.1, 4.8, 2.1(a) (iPadOS WKWebView Voice Dictation),
// & 5.1.2(i) (Explicit In-App Third-Party AI Consent) as well as Google Play Payments Policy.
(function () {
  const AI_CONSENT_KEY = 'dc_ai_consent_v1';
  const TRANSCRIBE_ENDPOINT = 'https://us-central1-dreamanalysis-39322.cloudfunctions.net/transcribeDreamAudio';

  const isNativeCap = () =>
    Boolean(window.Capacitor && (window.Capacitor.isNative || window.Capacitor.isNativePlatform?.()));

  const getNativePlatform = () =>
    (window.Capacitor && typeof window.Capacitor.getPlatform === 'function')
      ? window.Capacitor.getPlatform()
      : '';

  const isHebrewPage = () =>
    document.documentElement.lang === 'he' || location.pathname.startsWith('/he');

  const hasNativePlayBilling = () =>
    Boolean(
      isNativeCap() &&
        getNativePlatform() === 'android' &&
        (window.Capacitor?.Plugins?.DreamPlayBilling || window.DreamPlayBillingBridge)
    );

  // Inject CSS early inside native Capacitor shell ONLY when native store billing is not active (e.g. iOS & legacy Android)
  if ((isNativeCap() || (navigator.userAgent && navigator.userAgent.includes('Capacitor'))) && !hasNativePlayBilling()) {
    const style = document.createElement('style');
    style.id = 'dc-native-store-compliance';
    style.textContent = `
      li:has(> a[href*="pricing.html"]),
      a[href*="/pricing.html"],
      a[href^="pricing.html"],
      #upgrade-btn,
      #upgradeBtn,
      #upgradeCta,
      #paypal-button-container,
      [id^="paypal-"],
      #tab-subscription,
      #panel-subscription,
      a[href="#billing"],
      section#billing,
      .chat-chip[data-q*="Pro"],
      .chat-chip[data-q*="מסלול"] {
        display: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (isNativeCap()) {
      initializeNativeApp();
      if (!hasNativePlayBilling()) {
        enforceStoreBillingCompliance();
      }
      enforceIosSignInCompliance();
      installAiConsentGate();
      installNativeVoiceDictationFallback();
    }
  });

  // ─── Guideline 4.8: First-Party Email Sign-In on iOS ───────────────────────

  function enforceIosSignInCompliance() {
    if (getNativePlatform() !== 'ios') return;
    const isHe = isHebrewPage();
    const appleBtn = document.getElementById('appleBtn');
    const appleEnabled = Boolean(appleBtn && appleBtn.dataset.appleReady === 'true');
    if (appleEnabled) {
      appleBtn.classList.remove('hidden');
      return;
    }
    const googleBtn = document.getElementById('googleBtn');
    if (googleBtn) {
      googleBtn.style.setProperty('display', 'none', 'important');
      const divider = googleBtn.nextElementSibling;
      if (divider && divider.classList.contains('relative')) {
        divider.style.setProperty('display', 'none', 'important');
      }
    }
    // Update desktop/iPad-landscape feature bullet on login.html so no third-party login is advertised
    document.querySelectorAll('li span').forEach((sp) => {
      if (sp.textContent.includes('Google Sign-In') || sp.textContent.includes('עם Google')) {
        sp.textContent = isHe
          ? 'כניסה מהירה ומאובטחת עם אימייל וסיסמה של DreamCoach'
          : 'Fast, private DreamCoach email & password sign-in';
      }
    });
  }

  // ─── Guideline 5.1.2(i): Explicit In-App Third-Party AI Consent ────────────

  function hasAiConsent() {
    try {
      return localStorage.getItem(AI_CONSENT_KEY) === 'granted';
    } catch (_) {
      return false;
    }
  }

  function showAiConsentModal(onGranted) {
    const isHe = isHebrewPage();
    let dlg = document.getElementById('dcAiConsentDialog');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'dcAiConsentDialog';
      dlg.className = 'dc-dialog dc-dialog-sm p-0';
      dlg.setAttribute('aria-labelledby', 'dcAiConsentTitle');
      const privacyHref = isHe ? '/he/privacy.html' : '/privacy.html';
      dlg.innerHTML = isHe
        ? `
          <div class="p-6 sm:p-7 space-y-4 text-right" dir="rtl">
            <div class="flex items-center gap-2.5">
              <img src="/img/logo-crescent.png" alt="" width="28" height="28" class="w-7 h-7 object-contain"/>
              <h2 id="dcAiConsentTitle" class="font-headline text-xl text-[#111420] font-bold m-0">אישור עיבוד חלומות וקול ב-AI</h2>
            </div>
            <p class="text-xs sm:text-sm text-[#465066] leading-relaxed m-0">
              כדי להפיק עבורך פירוש פסיכולוגי, איור חלום ותמלול הכתבה קולית, האפליקציה מעבירה בתקשורת מוצפנת אך ורק את <strong>טקסט החלום</strong> (ואת <strong>הקלטת הקול</strong> רק בעת לחיצה על הכתבה קולית) לשירות <strong>Google Gemini AI</strong> דרך שרתי DreamCoach.
            </p>
            <ul class="text-xs text-[#465066] space-y-1.5 pr-4 m-0">
              <li>כתובת האימייל ופרטי ההתחברות שלך לעולם אינם נשלחים למודל ה-AI.</li>
              <li>הקלטות קול מעובדות רגעית לתמלול לטקסט בלבד ואינן נשמרות.</li>
              <li>המידע אינו נמכר, אינו משמש לפרסום ואינו מאמן מודלים ציבוריים (<a href="${privacyHref}" class="text-[#2E466E] underline">מדיניות פרטיות</a>).</li>
            </ul>
            <div class="flex gap-2.5 pt-2">
              <button type="button" id="dcAiConsentDecline" class="btn-ghost flex-1 !py-2.5 !text-xs">ביטול</button>
              <button type="button" id="dcAiConsentAccept" class="btn-gold flex-1 !py-2.5 !text-xs">מאשר/ת וממשיך/ה</button>
            </div>
          </div>
        `
        : `
          <div class="p-6 sm:p-7 space-y-4 text-left" dir="ltr">
            <div class="flex items-center gap-2.5">
              <img src="/img/logo-crescent.png" alt="" width="28" height="28" class="w-7 h-7 object-contain"/>
              <h2 id="dcAiConsentTitle" class="font-headline text-2xl text-[#111420] font-semibold m-0">AI Processing &amp; Voice Consent</h2>
            </div>
            <p class="text-xs sm:text-sm text-[#465066] leading-relaxed m-0">
              To transcribe optional voice dictation and generate your psychological reflection and dream artwork, DreamCoach sends only your <strong>dream text</strong> (and <strong>voice audio</strong> solely when you tap Voice Dictation) over encrypted HTTPS to <strong>Google Gemini AI</strong> via our secure Firebase backend.
            </p>
            <ul class="text-xs text-[#465066] space-y-1.5 pl-4 m-0">
              <li>Your email address and login credentials are never shared with the AI model.</li>
              <li>Voice dictation audio is processed transiently into text and is never stored.</li>
              <li>Your data is never sold, used for advertising, or used to train public AI models (<a href="${privacyHref}" class="text-[#2E466E] underline">Privacy Policy</a>).</li>
            </ul>
            <div class="flex gap-2.5 pt-2">
              <button type="button" id="dcAiConsentDecline" class="btn-ghost flex-1 !py-2.5 !text-xs">Decline</button>
              <button type="button" id="dcAiConsentAccept" class="btn-gold flex-1 !py-2.5 !text-xs">Agree &amp; Continue</button>
            </div>
          </div>
        `;
      document.body.appendChild(dlg);
      dlg.querySelector('#dcAiConsentDecline').addEventListener('click', () => {
        dlg._pendingCallback = null;
        dlg.close();
      });
      dlg.querySelector('#dcAiConsentAccept').addEventListener('click', () => {
        try { localStorage.setItem(AI_CONSENT_KEY, 'granted'); } catch (_) {}
        const cb = dlg._pendingCallback;
        dlg._pendingCallback = null;
        dlg.close();
        if (typeof cb === 'function') cb();
      });
    }
    dlg._pendingCallback = onGranted;
    if (!dlg.open) dlg.showModal();
  }

  function installAiConsentGate() {
    const gatedSelectors = ['#submitBtn', '#guest-reflect-btn', '#recordBtn', '#guest-record-btn', '#proWhisperBtn'];
    document.addEventListener(
      'click',
      (e) => {
        if (hasAiConsent()) return;
        const targetBtn = gatedSelectors.map((s) => e.target.closest(s)).find(Boolean);
        if (!targetBtn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        showAiConsentModal(() => {
          targetBtn.click();
        });
      },
      true
    );
  }

  // ─── Guideline 2.1(a): Native iPadOS / iOS WKWebView Voice Dictation ───────

  function notifyToast(msg, type = 'info') {
    window.dispatchEvent(new CustomEvent('app-toast', { detail: { msg, type } }));
    const container = document.getElementById('toast-container');
    if (container && !window.__dcToastShownRecently) {
      const div = document.createElement('div');
      div.className = 'px-4 py-2.5 rounded-full bg-[#111420] text-white text-xs font-medium shadow-lg pointer-events-auto';
      div.textContent = msg;
      container.appendChild(div);
      setTimeout(() => div.remove(), 3600);
    }
  }

  function installNativeVoiceDictationFallback() {
    const hasWebSpeech = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    // On iOS / iPadOS WKWebView (or any WebView without SpeechRecognition), provide MediaRecorder -> Gemini Audio dictation
    if (hasWebSpeech && getNativePlatform() !== 'ios') return;

    let activeRecorder = null;
    let activeStream = null;
    let activeChunks = [];
    let activeMode = null; // 'app' | 'guest'
    let autoStopTimer = null;

    function resetRecordButtons() {
      const isHe = isHebrewPage();
      const recIcon = document.getElementById('recordIcon');
      const recText = document.getElementById('recordText');
      const recBtn = document.getElementById('recordBtn');
      const recStatus = document.getElementById('recordingStatus');
      if (recIcon) recIcon.textContent = 'mic';
      if (recText) recText.textContent = isHe ? 'הקלטה קולית' : 'Voice dictation';
      if (recBtn) {
        recBtn.disabled = false;
        recBtn.setAttribute('aria-pressed', 'false');
      }
      if (recStatus) recStatus.classList.add('hidden');

      const gIcon = document.getElementById('guest-record-icon');
      const gLabel = document.getElementById('guest-record-label');
      const gBtn = document.getElementById('guest-record-btn');
      if (gIcon) gIcon.textContent = 'mic';
      if (gLabel) gLabel.textContent = isHe ? 'הקלטת חלום קולית' : 'Voice dictation';
      if (gBtn) {
        gBtn.disabled = false;
        gBtn.setAttribute('aria-pressed', 'false');
      }
    }

    function cleanupMedia() {
      clearTimeout(autoStopTimer);
      autoStopTimer = null;
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
        activeStream = null;
      }
    }

    async function toggleMediaDictation(mode) {
      const isHe = isHebrewPage();
      if (!hasAiConsent()) {
        showAiConsentModal(() => toggleMediaDictation(mode));
        return;
      }

      if (activeRecorder && activeRecorder.state === 'recording') {
        activeRecorder.stop();
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
        const inp = document.getElementById(mode === 'guest' ? 'guest-dream-input' : 'description');
        if (inp) inp.focus();
        notifyToast(
          isHe
            ? 'ניתן להשתמש במקש המיקרופון במקלדת המכשיר להכתבה קולית.'
            : 'Tap the microphone key on your iOS keyboard to dictate your dream.'
        );
        return;
      }

      try {
        activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mimeType = MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : '';
        activeRecorder = mimeType ? new MediaRecorder(activeStream, { mimeType }) : new MediaRecorder(activeStream);
        activeChunks = [];
        activeMode = mode;

        activeRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) activeChunks.push(ev.data);
        };

        activeRecorder.onstop = async () => {
          const finalMime = activeRecorder.mimeType || mimeType || 'audio/mp4';
          const targetMode = activeMode;
          activeRecorder = null;
          cleanupMedia();

          const isGuest = targetMode === 'guest';
          const iconEl = document.getElementById(isGuest ? 'guest-record-icon' : 'recordIcon');
          const textEl = document.getElementById(isGuest ? 'guest-record-label' : 'recordText');
          const btnEl = document.getElementById(isGuest ? 'guest-record-btn' : 'recordBtn');
          if (btnEl) btnEl.disabled = true;
          if (iconEl) iconEl.textContent = 'hourglass_top';
          if (textEl) textEl.textContent = isHe ? 'מתמלל…' : 'Transcribing…';

          try {
            const blob = new Blob(activeChunks, { type: finalMime });
            const base64 = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            const [{ fns }, { httpsCallable }] = await Promise.all([
              import('/js/firebase-config.js'),
              import('https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js')
            ]);
            const callTranscribe = httpsCallable(fns, 'transcribeDreamAudio');
            const res = await callTranscribe({
              audioBase64: base64,
              mimeType: finalMime,
              language: isHe ? 'he' : 'en'
            });
            const transcript = (res?.data?.transcript || '').trim();
            if (!transcript) {
              throw new Error(isHe ? 'לא זוהה דיבור בהקלטה.' : 'No clear speech detected. Please speak closer to the microphone.');
            }
            const targetInput = document.getElementById(isGuest ? 'guest-dream-input' : 'description');
            if (targetInput) {
              targetInput.value = (targetInput.value ? targetInput.value.trim() + ' ' + transcript : transcript).trim();
              targetInput.dispatchEvent(new Event('input', { bubbles: true }));
              targetInput.focus();
            }
          } catch (err) {
            notifyToast(err.message || (isHe ? 'התמלול נכשל, נסו שוב.' : 'Could not transcribe recording. Please try again.'));
          } finally {
            resetRecordButtons();
          }
        };

        activeRecorder.start(500);
        if (mode === 'guest') {
          const gIcon = document.getElementById('guest-record-icon');
          const gLabel = document.getElementById('guest-record-label');
          const gBtn = document.getElementById('guest-record-btn');
          if (gIcon) gIcon.textContent = 'stop_circle';
          if (gLabel) gLabel.textContent = isHe ? 'סיום ותמלול' : 'Tap to finish';
          if (gBtn) gBtn.setAttribute('aria-pressed', 'true');
        } else {
          const rIcon = document.getElementById('recordIcon');
          const rText = document.getElementById('recordText');
          const rBtn = document.getElementById('recordBtn');
          const rStatus = document.getElementById('recordingStatus');
          if (rIcon) rIcon.textContent = 'stop_circle';
          if (rText) rText.textContent = isHe ? 'סיום ותמלול' : 'Tap to finish';
          if (rBtn) rBtn.setAttribute('aria-pressed', 'true');
          if (rStatus) rStatus.classList.remove('hidden');
        }

        // Auto-stop after 55 seconds so short voice dictation stays well within fast limits
        autoStopTimer = setTimeout(() => {
          if (activeRecorder && activeRecorder.state === 'recording') {
            activeRecorder.stop();
          }
        }, 55000);
      } catch (_) {
        cleanupMedia();
        resetRecordButtons();
        notifyToast(
          isHe
            ? 'הגישה למיקרופון נחסמה. ניתן לאפשר גישה למיקרופון בהגדרות המכשיר.'
            : 'Microphone permission was not granted. Enable Microphone access in iOS Settings to dictate by voice.'
        );
      }
    }

    // Override page handlers once module scripts finish initializing
    const bindOverrides = () => {
      if (document.getElementById('recordBtn') || document.getElementById('guest-record-btn')) {
        window.toggleRecording = () => toggleMediaDictation('app');
        window.toggleGuestRecording = () => toggleMediaDictation('guest');
      }
    };
    bindOverrides();
    window.addEventListener('load', bindOverrides);
    setTimeout(bindOverrides, 600);
  }

  // ─── Guideline 3.1.1: Zero Non-IAP Upgrade / External Checkout Surfaces ────

  function sanitizeToastLinks(root) {
    if (!root) return;
    root.querySelectorAll('a[href*="pricing.html"]').forEach((a) => {
      a.remove();
    });
  }

  function enforceStoreBillingCompliance() {
    const isHe = isHebrewPage();
    const path = location.pathname;

    if (path.endsWith('/pricing.html')) {
      location.replace(isHe ? '/he/dashboard.html' : '/dashboard.html');
      return;
    }

    if (path.endsWith('/settings.html') && location.hash === '#subscription') {
      history.replaceState(null, '', path);
    }

    const paywall = document.getElementById('paywallSection');
    if (paywall) {
      const badge = paywall.querySelector('span.rounded-full');
      if (badge) {
        badge.textContent = isHe ? 'DREAMCOACH · כלי עומק' : 'DREAMCOACH · EXTENDED STUDIO';
      }
      const desc = paywall.querySelector('p.leading-relaxed');
      if (desc) {
        desc.textContent = isHe
          ? 'אטלס הסמלים האישי, סימן החלימה הצלולה ומחקר הדפוסים הרב-חלומי זמינים לחשבונות הסטודיו המורחב. פירושי החלומות החודשיים, היומן האישי ומילון 42 הסמלים פתוחים עבורך בכל עת.'
          : 'Personal Symbol Atlas, Lucid Dream Sign, and multi-dream pattern inquiries are available on Extended Studio accounts. Your monthly dream reflections, private journal, and 42-symbol Dream Atlas are ready anytime.';
      }
      const subNote = paywall.querySelector('p.text-xs');
      if (subNote) {
        subNote.style.setProperty('display', 'none', 'important');
      }
      paywall.querySelectorAll('a[href*="pricing.html"]').forEach((a) => {
        a.href = isHe ? '/he/dashboard.html' : '/dashboard.html';
        a.style.setProperty('display', 'inline-flex', 'important');
        a.textContent = isHe ? 'חזרה ליומן החלומות ←' : 'Back to Dream Journal →';
      });
    }

    if (path.endsWith('/compendium.html')) {
      document.querySelectorAll('p').forEach((p) => {
        if (p.textContent.includes('Upgrade to Pro') || p.textContent.includes('שדרגו ל-Pro')) {
          p.textContent = isHe
            ? 'דפדפו במהדורת דוגמה מאוירת מתוך ספרי החלומות של DreamCoach.'
            : 'Flip through an illustrated sample DreamCoach Edition below.';
        }
      });
    }

    const observer = new MutationObserver(() => {
      document.querySelectorAll('a[href*="pricing.html"]').forEach((el) => {
        if (!paywall || !paywall.contains(el)) {
          const li = el.closest('li');
          if (li) li.style.display = 'none';
          else el.remove();
        }
      });
      sanitizeToastLinks(document.getElementById('toast-container'));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ─── Capacitor Native Lifecycle ────────────────────────────────────────────

  function initializeNativeApp() {
    const Plugins = (window.Capacitor && window.Capacitor.Plugins) || {};
    const { App, StatusBar, PushNotifications, SplashScreen } = Plugins;

    if (SplashScreen) {
      setTimeout(() => { SplashScreen.hide().catch?.(() => {}); }, 650);
    }

    if (StatusBar) {
      StatusBar.setOverlaysWebView?.({ overlay: false }).catch?.(() => {});
      StatusBar.setBackgroundColor?.({ color: '#F6F8FB' }).catch?.(() => {});
      StatusBar.setStyle?.({ style: 'LIGHT' }).catch?.(() => {});
    }

    if (App) {
      App.addListener('backButton', ({ canGoBack }) => {
        const mobileDrawer = document.getElementById('mobile-drawer');
        if (mobileDrawer && mobileDrawer.open) {
          mobileDrawer.close();
          return;
        }

        const openDialog = document.querySelector('dialog[open]');
        if (openDialog) {
          openDialog.close();
          return;
        }

        if (canGoBack) {
          window.history.back();
        } else {
          App.exitApp?.();
        }
      });
    }

    setupPushNotifications(PushNotifications);
  }

  function setupPushNotifications(PushNotifications) {
    if (!PushNotifications) return;

    PushNotifications.requestPermissions()
      .then((result) => {
        if (result.receive === 'granted') {
          PushNotifications.register();
        }
      })
      .catch(() => {});

    PushNotifications.addListener('registration', (token) => {
      window.nativeFcmToken = token.value;
    });

    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      const toastEvent = new CustomEvent('app-toast', {
        detail: { msg: `${notification.title || ''} ${notification.body || ''}`.trim() }
      });
      window.dispatchEvent(toastEvent);
    });

    PushNotifications.addListener('pushNotificationActionPerformed', () => {});
  }
})();
