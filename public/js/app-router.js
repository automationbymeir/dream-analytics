// App Language Router & Canonical Host Guard
(function() {
  // Enforce canonical https://www.dream-analytics.com host (good for SEO + single Auth cookie origin)
  if (window.location.hostname === 'dream-analytics.com') {
    window.location.replace('https://www.dream-analytics.com' + window.location.pathname + window.location.search + window.location.hash);
    return;
  }

  // Opinly Analytics Pixel
  try {
    var opinly = document.createElement('script');
    opinly.async = true;
    opinly.src = 'https://static.opinly.ai/p.js';
    opinly.setAttribute('data-key', 'pk-hbTirG0Z1ons6NIPdNOfFer2Ge_Pm8NtlXQUB9e');
    document.head.appendChild(opinly);
  } catch (e) {
    console.warn('Opinly pixel error', e);
  }

  const savedLang = localStorage.getItem('appLang');
  const isApp = window.Capacitor || (navigator.userAgent && navigator.userAgent.includes('Capacitor'));
  const isHebrewSite = window.location.pathname.startsWith('/he');

  if (isApp && savedLang) {
    // Redirect to correct language if in the wrong one
    if (savedLang === 'he' && !isHebrewSite) {
      window.location.replace('/he' + window.location.pathname);
    } else if (savedLang === 'en' && isHebrewSite) {
      window.location.replace(window.location.pathname.replace('/he', '') || '/');
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (isApp && !savedLang && !isHebrewSite) {
      // Create and inject overlay
      const overlay = document.createElement('div');
      overlay.id = 'app-lang-overlay';
      overlay.className = 'fixed inset-0 z-[9999] bg-[#0e0c1f] flex flex-col items-center justify-center p-6 text-center';
      overlay.innerHTML = `
        <div class="mb-8">
          <div class="text-6xl mb-4">🌙</div>
          <h1 class="text-3xl font-headline italic text-amber-400 mb-2">Welcome to DreamCoach</h1>
          <h2 class="text-2xl font-headline italic text-white" dir="rtl">ברוכים הבאים</h2>
        </div>
        <p class="text-on-surface-variant font-body mb-8">Please select your preferred language<br/><span dir="rtl">אנא בחר שפה מועדפת</span></p>
        <div class="flex flex-col gap-4 w-full max-w-xs">
          <button onclick="setAppLang('en')" class="py-4 rounded-full text-white font-label font-bold shadow-lg hover:scale-105 transition-transform" style="background: linear-gradient(135deg, #d2bbff 0%, #7c3aed 100%);">English</button>
          <button onclick="setAppLang('he')" class="border border-[#4a4455] py-4 rounded-full text-white font-label font-bold shadow-lg hover:scale-105 transition-transform" style="background: rgba(53,50,71,0.4);">עברית</button>
        </div>
      `;
      document.body.appendChild(overlay);

      window.setAppLang = function(lang) {
        localStorage.setItem('appLang', lang);
        if (lang === 'he') {
          window.location.replace('/he/');
        } else {
          overlay.remove();
        }
      };
    }
  });
})();
