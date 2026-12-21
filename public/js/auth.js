// auth.js – shared authentication & profile utilities
import { auth, db, fns } from './firebase-config.js';
import {
  onAuthStateChanged,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithCredential,
  sendPasswordResetEmail,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import {
  doc, getDoc, setDoc, updateDoc
} from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js';

export function getLangPrefix() {
  return window.location.pathname.startsWith('/he/') || window.location.pathname === '/he' ? '/he' : '';
}

async function triggerWelcomeEmail() {
  try {
    await httpsCallable(fns, 'sendWelcomeEmail')({});
  } catch (_) {}
}

// Pages that require authentication
const PROTECTED = ['/dashboard.html', '/analysis.html', '/settings.html'];
// Pages that should redirect away when already logged in
const AUTH_ONLY = ['/login.html'];

export function initAuthGuard(onUser) {
  onAuthStateChanged(auth, async (user) => {
    const path = location.pathname;

    if (!user) {
      if (PROTECTED.some(p => path.endsWith(p))) {
        sessionStorage.setItem('returnUrl', location.pathname + location.search + location.hash);
        location.href = getLangPrefix() + '/login.html';
        return;
      }
    } else {
      if (AUTH_ONLY.some(p => path.endsWith(p))) {
        const ret = sessionStorage.getItem('returnUrl');
        sessionStorage.removeItem('returnUrl');
        const hasPendingDraft = Boolean(
          sessionStorage.getItem('pendingDreamDraft') || localStorage.getItem('pendingDreamDraft')
        );
        // Ensure returnUrl is a safe local path; if a dream draft is waiting, return directly to the home studio!
        const safeRet = (ret && ret.startsWith('/') && !ret.startsWith('//')) ? ret : null;
        const homeTarget = getLangPrefix() ? '/he/' : '/';
        location.href = safeRet || (hasPendingDraft ? homeTarget : (getLangPrefix() + '/dashboard.html'));
        return;
      }
    }

    if (onUser) onUser(user);
  });
}

export async function ensureUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  const currentLang = getLangPrefix() === '/he' ? 'he' : 'en';
  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email || '',
      displayName: user.displayName || '',
      language: currentLang,
      subscriptionStatus: 'free',
      subscriptionId: null,
      subscriptionExpiry: null,
      monthlyUsage: 0,
      monthlyUsageReset: '',
      createdAt: new Date()
    });
    triggerWelcomeEmail();
  } else if (snap.data().language !== currentLang) {
    await updateDoc(ref, { language: currentLang });
  }
  return (await getDoc(ref)).data();
}

export async function getUserData(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export function isPro(userData) {
  if (!userData) return false;
  if (!['pro_monthly', 'pro_yearly'].includes(userData.subscriptionStatus)) return false;
  if (!userData.subscriptionExpiry) return true;
  return userData.subscriptionExpiry.toDate() > new Date();
}

export async function logout() {
  await signOut(auth);
  const prefix = getLangPrefix();
  location.href = prefix ? '/he/' : '/';
}

export async function signInWithGoogle() {
  const FirebaseAuthPlugin = (window.Capacitor && window.Capacitor.isNative && window.Capacitor.Plugins)
    ? window.Capacitor.Plugins.FirebaseAuthentication
    : null;

  if (window.Capacitor && window.Capacitor.isNative && FirebaseAuthPlugin) {
    const result = await FirebaseAuthPlugin.signInWithGoogle();
    if (!result.credential || !result.credential.idToken) {
      throw new Error('No idToken returned from Native Google Sign-In');
    }
    const credential = GoogleAuthProvider.credential(result.credential.idToken);
    const webResult = await signInWithCredential(auth, credential);
    await ensureUserProfile(webResult.user);
    return webResult.user;
  } else {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    await ensureUserProfile(result.user);
    return result.user;
  }
}

export async function signUpWithEmail(email, password, name) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user = cred.user;
  if (name) {
    try { await updateProfile(user, { displayName: name }); } catch (_) {}
  }
  await setDoc(doc(db, 'users', user.uid), {
    email,
    displayName: name || '',
    language: getLangPrefix() === '/he' ? 'he' : 'en',
    subscriptionStatus: 'free',
    subscriptionId: null,
    subscriptionExpiry: null,
    monthlyUsage: 0,
    monthlyUsageReset: '',
    createdAt: new Date()
  });
  triggerWelcomeEmail();
  return user;
}

export async function signInWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserProfile(cred.user);
  return cred.user;
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}
