// firebase-config.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-analytics.js';
import { getAuth, connectAuthEmulator } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { connectFirestoreEmulator, initializeFirestore } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { getFunctions, connectFunctionsEmulator } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBUmGhmZkktNU-_QwFtERl-T6oRf-_sAgQ',
  authDomain: 'dreamanalysis-39322.firebaseapp.com',
  projectId: 'dreamanalysis-39322',
  storageBucket: 'dreamanalysis-39322.firebasestorage.app',
  messagingSenderId: '222523234712',
  appId: '1:222523234712:web:b508d345729d98ad4133ed',
  measurementId: 'G-0RKJVBCC8K'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true
});
const fns = getFunctions(app);

let analytics = null;
const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
if (!isLocalhost) {
  try { analytics = getAnalytics(app); } catch (_) {}
}

// Connect to local Firebase emulators only when explicitly opted in (?emulator=1 or localStorage.dc_emulators='1')
// so static local dev previews never hang on unstarted emulator ports.
const useEmulators = isLocalhost && (
  new URLSearchParams(location.search).get('emulator') === '1' ||
  localStorage.getItem('dc_emulators') === '1'
);

if (useEmulators) {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, 'localhost', 8080);
    connectFunctionsEmulator(fns, 'localhost', 5001);
  } catch (_) {}
}

export { app, analytics, auth, db, fns };
