// Native App Overrides for DreamCoach — Lucid Dawn (Android & iOS Capacitor)
// Enforces Apple App Store Guideline 3.1.1 / 3.1.3(b) & Google Play Payments Policy
// inside the native mobile wrapper while preserving full web functionality on browsers.
(function () {
  const isNativeCap = () =>
    Boolean(window.Capacitor && (window.Capacitor.isNative || window.Capacitor.isNativePlatform?.()));

  const getNativePlatform = () =>
    (window.Capacitor && typeof window.Capacitor.getPlatform === 'function')
      ? window.Capacitor.getPlatform()
      : '';

  // Inject CSS early inside native Capacitor shell to hide all web-only checkout, pricing & billing surfaces
  if (isNativeCap() || (navigator.userAgent && navigator.userAgent.includes('Capacitor'))) {
    const style = document.createElement('style');
    style.id = 'dc-native-store-compliance';
    style.textContent = `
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
      enforceStoreBillingCompliance();
      enforceIosSignInCompliance();
    }
  });

  function enforceIosSignInCompliance() {
    // Apple Guideline 4.8: If Sign in with Apple (#appleBtn) is not active on iOS,
    // hide third-party social login (#googleBtn) so iOS exclusively uses DreamCoach's first-party email login.
    if (getNativePlatform() !== 'ios') return;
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
  }

  function sanitizeToastLinks(root) {
    if (!root) return;
    root.querySelectorAll('a[href*="pricing.html"]').forEach((a) => {
      a.remove();
    });
  }

  function enforceStoreBillingCompliance() {
    const isHe = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');
    const path = location.pathname;

    // 1. If navigated directly to pricing.html inside native app, redirect cleanly to journal/home
    if (path.endsWith('/pricing.html')) {
      location.replace(isHe ? '/he/dashboard.html' : '/dashboard.html');
      return;
    }

    // 2. If URL hash requested #subscription in settings.html, switch cleanly to #profile
    if (path.endsWith('/settings.html') && location.hash === '#subscription') {
      history.replaceState(null, '', path);
    }

    // 3. Sanitize Extended Studio info card on analysis.html (zero pricing, zero external purchase solicitation)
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

    // 4. Sanitize Compendium sample banner copy so it contains zero "Upgrade to Pro" solicitation
    if (path.endsWith('/compendium.html')) {
      document.querySelectorAll('p').forEach((p) => {
        if (p.textContent.includes('Upgrade to Pro') || p.textContent.includes('שדרגו ל-Pro')) {
          p.textContent = isHe
            ? 'דפדפו במהדורת דוגמה מאוירת מתוך ספרי החלומות של DreamCoach.'
            : 'Flip through an illustrated sample DreamCoach Edition below.';
        }
      });
    }

    // 5. Re-hide any dynamically rendered header/footer pricing links & sanitize dynamic toasts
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
