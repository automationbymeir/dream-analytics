// App Language Router & Canonical Host Guard — Lucid Dawn
(function() {
  // Enforce canonical https://www.dream-analytics.com host (SEO + single Auth cookie origin)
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

  // Microsoft Clarity (zyapn20xxm) — web only (excluded inside native Capacitor App Store builds)
  if (!isApp && !window.clarity) {
    try {
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, 'clarity', 'script', 'zyapn20xxm');
    } catch (e) {
      console.warn('Clarity init error', e);
    }
  }

  if (isApp && savedLang) {
    if (savedLang === 'he' && !isHebrewSite) {
      window.location.replace('/he' + window.location.pathname);
    } else if (savedLang === 'en' && isHebrewSite) {
      window.location.replace(window.location.pathname.replace('/he', '') || '/');
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (isApp && !savedLang && !isHebrewSite) {
      const overlay = document.createElement('div');
      overlay.id = 'app-lang-overlay';
      overlay.className = 'fixed inset-0 z-[9999] bg-[#F6F8FB] flex flex-col items-center justify-center p-6 text-center';
      overlay.innerHTML = `
        <div class="w-full max-w-sm bg-white border border-[#111420]/12 rounded-3xl p-8 shadow-xl space-y-6">
          <div class="space-y-3">
            <img src="/img/logo-crescent.png" alt="" width="56" height="56" class="mx-auto w-14 h-14 object-contain"/>
            <h1 class="text-2xl font-bold text-[#111420] m-0">Welcome to DreamCoach</h1>
            <p class="text-sm text-[#465066] m-0">Choose your preferred language · <span dir="rtl">בחרו שפה מועדפת</span></p>
          </div>
          <div class="flex flex-col gap-3">
            <button type="button" onclick="setAppLang('en')" class="btn-gold w-full justify-center">English</button>
            <button type="button" onclick="setAppLang('he')" dir="rtl" class="btn-ghost w-full justify-center">עברית</button>
          </div>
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
