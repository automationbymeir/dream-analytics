/* global importScripts, firebase */
// public/firebase-messaging-sw.js
// Background Web Push Service Worker for DreamCoach Morning Recall & Streak-Saver Nudges

importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyBUmGhmZkktNU-_QwFtERl-T6oRf-_sAgQ',
  authDomain: 'dreamanalysis-39322.firebaseapp.com',
  projectId: 'dreamanalysis-39322',
  storageBucket: 'dreamanalysis-39322.firebasestorage.app',
  messagingSenderId: '222523234712',
  appId: '1:222523234712:web:b508d345729d98ad4133ed'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload?.notification?.title || 'DreamCoach';
  const options = {
    body: payload?.notification?.body || '',
    icon: '/img/favicon-192x192.png',
    badge: '/img/favicon-96x96.png',
    data: {
      url: payload?.data?.url || payload?.fcmOptions?.link || '/'
    }
  };
  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(targetUrl).catch(() => {});
          return client.focus();
        }
      }
      return self.clients.openWindow ? self.clients.openWindow(targetUrl) : null;
    })
  );
});
