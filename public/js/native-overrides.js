// Native App Overrides for DreamCoach — Lucid Dawn (Android & iOS Capacitor)
(function () {
  const isNativeCap = () => Boolean(window.Capacitor && (window.Capacitor.isNative || window.Capacitor.isNativePlatform?.()));

  // Inject CSS early inside native Capacitor shell to hide web-only PayPal / external checkout CTAs (Google Play Payments Policy compliance)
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
      [id^="paypal-"] {
        display: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (isNativeCap()) {
      initializeNativeApp();
      enforceStoreBillingCompliance();
    }
  });

  function enforceStoreBillingCompliance() {
    const isHe = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');
    const path = location.pathname;

    // 1. If navigated directly to pricing.html inside native app, redirect cleanly to journal/home
    if (path.endsWith('/pricing.html')) {
      location.replace(isHe ? '/he/dashboard.html' : '/dashboard.html');
      return;
    }

    // 2. Sanitize Pro paywall cards on analysis.html / compendium.html (remove dollar pricing & external links)
    const paywall = document.getElementById('paywallSection');
    if (paywall) {
      paywall.querySelectorAll('a[href*="pricing.html"]').forEach((a) => {
        a.href = isHe ? '/he/dashboard.html' : '/dashboard.html';
        a.style.setProperty('display', 'inline-flex', 'important');
        a.textContent = isHe ? 'חזרה ליומן החלומות ←' : 'Back to Dream Journal →';
      });
    }

    // 3. Re-hide any dynamically rendered header/footer pricing links after ui-shell hydration
    const observer = new MutationObserver(() => {
      document.querySelectorAll('a[href*="pricing.html"]').forEach((el) => {
        if (!paywall || !paywall.contains(el)) {
          const li = el.closest('li');
          if (li) li.style.display = 'none';
          else el.style.display = 'none';
        }
      });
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
          App.exitApp();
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
