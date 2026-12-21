// Native App Overrides for Dream-Analytics
document.addEventListener('DOMContentLoaded', () => {
  if (window.Capacitor && window.Capacitor.isNative) {
    initializeNativeApp();
  }
});

function initializeNativeApp() {
  const { App, StatusBar, PushNotifications, SplashScreen } = window.Capacitor.Plugins;

  if (SplashScreen) {
    setTimeout(() => { SplashScreen.hide(); }, 800);
  }

  if (StatusBar) {
    StatusBar.setBackgroundColor({ color: '#0D0B1E' }).catch(() => {});
    StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
  }

  if (App) {
    App.addListener('backButton', ({ canGoBack }) => {
      // Close native <dialog> mobile drawer if open
      const mobileDrawer = document.getElementById('mobile-drawer');
      if (mobileDrawer && mobileDrawer.open) {
        mobileDrawer.close();
        return;
      }

      // Close any other open modal <dialog>
      const openDialog = document.querySelector('dialog[open]');
      if (openDialog) {
        openDialog.close();
        return;
      }

      // Close legacy onboarding overlay if visible
      const onboardingOverlay = document.getElementById('onboardingOverlay');
      if (onboardingOverlay && !onboardingOverlay.classList.contains('hidden')) {
        if (window.skipOnboarding) window.skipOnboarding();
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

  PushNotifications.requestPermissions().then(result => {
    if (result.receive === 'granted') {
      PushNotifications.register();
    }
  });

  PushNotifications.addListener('registration', (token) => {
    window.nativeFcmToken = token.value;
  });

  PushNotifications.addListener('pushNotificationReceived', (notification) => {
    const toastEvent = new CustomEvent('app-toast', {
      detail: { msg: `🔔 ${notification.title || ''} ${notification.body || ''}`.trim() }
    });
    window.dispatchEvent(toastEvent);
  });

  PushNotifications.addListener('pushNotificationActionPerformed', () => {});
}
