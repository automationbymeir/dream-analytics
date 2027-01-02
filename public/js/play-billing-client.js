// play-billing-client.js — Native Android Google Play Billing v7 Frontend Controller
// Activates automatically inside DreamCoach Android v2.2.0+ (DreamPlayBillingPlugin),
// replacing PayPal checkout with official Google Play In-App Subscriptions.

export const PLAY_PRODUCT_MONTHLY = 'dreamcoach_pro_monthly';
export const PLAY_PRODUCT_YEARLY = 'dreamcoach_pro_yearly';

export function isAndroidPlayBillingActive() {
  if (typeof window === 'undefined') return false;
  const isCap = Boolean(
    window.Capacitor?.isNativePlatform?.() ||
      window.Capacitor?.isNative ||
      /Capacitor/i.test(navigator.userAgent || '')
  );
  if (!isCap) return false;
  const isAndroid =
    window.Capacitor?.getPlatform?.() === 'android' || /Android/i.test(navigator.userAgent || '');
  return Boolean(
    isAndroid && (window.Capacitor?.Plugins?.DreamPlayBilling || window.DreamPlayBillingBridge)
  );
}

function playPrismSVG() {
  return `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" class="shrink-0">
    <path d="M3.61 1.814A1.82 1.82 0 0 0 3 3.21v17.58c0 .56.23 1.05.61 1.396l.074.065L13.54 12.4v-.23L3.684 1.748l-.074.066Z" fill="#4285F4"/>
    <path d="m16.824 15.687-3.285-3.288v-.23l3.286-3.287.074.043 3.892 2.212c1.112.631 1.112 1.665 0 2.297l-3.892 2.211-.075.042Z" fill="#FBBC04"/>
    <path d="M16.899 15.645 13.54 12.285 3.61 22.186c.367.388.972.436 1.656.048l11.633-6.59Z" fill="#EA4335"/>
    <path d="M16.899 8.925 5.266 2.335C4.582 1.947 3.977 1.995 3.61 2.383l9.93 9.902 3.359-3.36Z" fill="#34A853"/>
  </svg>`;
}

export async function initPlayBillingPricingUI({
  isHe = false,
  fns,
  httpsCallable,
  showToast,
  getCurrentUser,
  promptLoginForPlan,
  activeSubStatus = 'free'
}) {
  const plugin = window.Capacitor?.Plugins?.DreamPlayBilling;
  if (!plugin) return;

  // Hide web-only coupon accordion & PayPal containers per Google Play Payments Policy
  const couponSec = document.getElementById('couponInput')?.closest('section');
  if (couponSec) couponSec.classList.add('hidden');

  document.getElementById('guest-monthly-btn')?.classList.add('hidden');
  document.getElementById('guest-yearly-btn')?.classList.add('hidden');
  document.getElementById('monthly-loading')?.classList.add('hidden');
  document.getElementById('yearly-loading')?.classList.add('hidden');

  const monthlyWrap = document.getElementById('paypal-monthly-btn');
  const yearlyWrap = document.getElementById('paypal-yearly-btn');

  let catalogById = {};
  try {
    const res = await plugin.getSubscriptions({
      productIds: [PLAY_PRODUCT_MONTHLY, PLAY_PRODUCT_YEARLY]
    });
    (res?.products || []).forEach((p) => {
      if (p?.productId) catalogById[p.productId] = p;
    });
  } catch (err) {
    console.warn('[PlayBilling] Catalog load note:', err?.message || err);
  }

  const mDetails = catalogById[PLAY_PRODUCT_MONTHLY];
  const yDetails = catalogById[PLAY_PRODUCT_YEARLY];
  if (mDetails?.formattedPrice) {
    const mEl = document.getElementById('monthlyPriceVal');
    if (mEl) mEl.textContent = mDetails.formattedPrice;
  }
  if (yDetails?.formattedPrice) {
    const yEl = document.getElementById('yearlyPriceVal');
    if (yEl) yEl.textContent = yDetails.formattedPrice;
  }

  async function handlePlaySubscribe(productId, btnEl) {
    const user = getCurrentUser?.();
    if (!user) {
      promptLoginForPlan?.(productId === PLAY_PRODUCT_YEARLY ? 'yearly' : 'monthly');
      return;
    }

    const oldHtml = btnEl.innerHTML;
    btnEl.disabled = true;
    btnEl.innerHTML = isHe
      ? '<span>פותח את Google Play…</span>'
      : '<span>Opening Google Play…</span>';

    try {
      const prod = catalogById[productId] || {};
      const purchase = await plugin.purchaseSubscription({
        productId,
        offerToken: prod.offerToken || '',
        uid: user.uid
      });

      if (purchase?.status === 'cancelled') {
        showToast(isHe ? 'תהליך התשלום בוטל.' : 'Checkout cancelled.', 'warning');
        return;
      }
      if (purchase?.status === 'pending') {
        showToast(
          isHe
            ? 'התשלום ממתין לאישור ב-Google Play ויופעל מיד עם האישור.'
            : 'Payment is pending confirmation in Google Play.',
          'info'
        );
        return;
      }
      if (!purchase?.purchaseToken) {
        throw new Error(isHe ? 'לא התקבל אישור רכישה מ-Google Play.' : 'No purchase token returned.');
      }

      showToast(isHe ? 'מאמת ומפעיל את מנוי ה-Pro שלך…' : 'Verifying your Pro subscription…');
      const verifyFn = httpsCallable(fns, 'verifyGooglePlaySubscription');
      await verifyFn({
        purchaseToken: purchase.purchaseToken,
        productId: purchase.productId || productId,
        orderId: purchase.orderId || '',
        originalJson: purchase.originalJson || '',
        signature: purchase.signature || '',
        priceCurrencyCode: prod.priceCurrencyCode || (isHe ? 'ILS' : 'USD'),
        priceAmountMicros: prod.priceAmountMicros || 0
      });

      showToast(
        isHe ? 'ברוכים הבאים ל-DreamCoach Pro! מעביר ליומן…' : 'Welcome to DreamCoach Pro!',
        'success'
      );
      setTimeout(() => {
        location.href = isHe ? '/he/dashboard.html?upgraded=true' : '/dashboard.html?upgraded=true';
      }, 1500);
    } catch (err) {
      showToast(
        err?.message ||
          (isHe
            ? 'לא ניתן היה להשלים את הרכישה ב-Google Play כעת.'
            : 'Could not complete Google Play purchase right now.'),
        'error'
      );
    } finally {
      btnEl.disabled = false;
      btnEl.innerHTML = oldHtml;
    }
  }

  if (monthlyWrap && activeSubStatus !== 'pro_monthly') {
    monthlyWrap.innerHTML = `
      <button type="button" id="gplay-monthly-btn" class="btn-gold w-full">
        ${playPrismSVG()}
        <span>${isHe ? 'הצטרפות ל-Pro חודשי ב-Google Play' : 'Subscribe Monthly with Google Play'}</span>
      </button>
    `;
    monthlyWrap.querySelector('#gplay-monthly-btn').addEventListener('click', (e) =>
      handlePlaySubscribe(PLAY_PRODUCT_MONTHLY, e.currentTarget)
    );
  }

  if (yearlyWrap && activeSubStatus !== 'pro_yearly') {
    yearlyWrap.innerHTML = `
      <button type="button" id="gplay-yearly-btn" class="btn-ghost w-full !border-[#2E466E]/40 hover:!bg-[#2E466E]/[0.08]">
        ${playPrismSVG()}
        <span>${isHe ? 'הצטרפות ל-Pro שנתי ב-Google Play' : 'Subscribe Yearly with Google Play'}</span>
      </button>
    `;
    yearlyWrap.querySelector('#gplay-yearly-btn').addEventListener('click', (e) =>
      handlePlaySubscribe(PLAY_PRODUCT_YEARLY, e.currentTarget)
    );
  }

  // Mount Restore Google Play Purchase link beneath the pricing grid
  const gridSec = monthlyWrap?.closest('section');
  if (gridSec && !document.getElementById('gplay-restore-wrap')) {
    const restoreDiv = document.createElement('div');
    restoreDiv.id = 'gplay-restore-wrap';
    restoreDiv.className = 'text-center -mt-8 mb-14';
    restoreDiv.innerHTML = `
      <button type="button" id="gplay-restore-btn" class="dc-lang-btn !px-5 !py-2 !text-xs cursor-pointer">
        <span class="material-symbols-outlined text-base" aria-hidden="true">restore</span>
        <span>${isHe ? 'שחזור מנוי קיים מ-Google Play' : 'Restore existing Google Play subscription'}</span>
      </button>
    `;
    gridSec.insertAdjacentElement('afterend', restoreDiv);
    restoreDiv.querySelector('#gplay-restore-btn').addEventListener('click', async (e) => {
      const user = getCurrentUser?.();
      if (!user) {
        promptLoginForPlan?.('restore');
        return;
      }
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        const res = await plugin.restorePurchases();
        const list = res?.purchases || [];
        if (!list.length) {
          showToast(
            isHe
              ? 'לא נמצא מנוי פעיל בחשבון ה-Google Play הנוכחי.'
              : 'No active DreamCoach subscription found on this Google Play account.',
            'warning'
          );
          return;
        }
        const latest = list[0];
        const verifyFn = httpsCallable(fns, 'verifyGooglePlaySubscription');
        await verifyFn({
          purchaseToken: latest.purchaseToken,
          productId: latest.productId || PLAY_PRODUCT_MONTHLY,
          orderId: latest.orderId || '',
          originalJson: latest.originalJson || '',
          signature: latest.signature || ''
        });
        showToast(
          isHe ? 'המנוי שוחזר בהצלחה! מעביר ליומן…' : 'Subscription restored! Redirecting…',
          'success'
        );
        setTimeout(() => {
          location.href = isHe ? '/he/dashboard.html?upgraded=true' : '/dashboard.html?upgraded=true';
        }, 1400);
      } catch (err) {
        showToast(err?.message || (isHe ? 'שחזור המנוי נכשל.' : 'Could not restore subscription.'), 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }
}
