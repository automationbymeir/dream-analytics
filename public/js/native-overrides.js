// Native App Overrides for DreamCoach — Lucid Dawn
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
    StatusBar.setBackgroundColor({ color: '#F6F8FB' }).catch(() => {});
    StatusBar.setStyle({ style: 'LIGHT' }).catch(() => {});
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
      detail: { msg: `${notification.title || ''} ${notification.body || ''}`.trim() }
    });
    window.dispatchEvent(toastEvent);
  });

  PushNotifications.addListener('pushNotificationActionPerformed', () => {});
}
