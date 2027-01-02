// ui-shell.js — Lucid Dawn Centered Masthead (Header C), Chamber Noir Bedside Dark Mode, Modals & Colophon
import { auth } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js';
import { logout } from './auth.js';

const THEME_STORAGE_KEY = 'dc_theme_pref';

function resolveActiveTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch (_) {}
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
}

export function applyTheme(theme, persist = false) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  if (persist) {
    try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch (_) {}
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', next === 'dark' ? '#0D101A' : '#F6F8FB');
  }
  document.querySelectorAll('[data-dc-theme-toggle]').forEach((btn) => {
    const isDark = next === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    const icon = btn.querySelector('[data-theme-icon]');
    if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
    const lbl = btn.querySelector('[data-theme-label]');
    if (lbl) {
      const he = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');
      lbl.textContent = isDark
        ? (he ? 'מצב בוקר בהיר' : 'Daylight mode')
        : (he ? 'מצב לילה כהה' : 'Bedside dark mode');
    }
    const he = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');
    const title = isDark
      ? (he ? 'מעבר למצב בהיר' : 'Switch to light mode')
      : (he ? 'מעבר למצב כהה לחדר חשוך' : 'Switch to dark mode');
    btn.setAttribute('title', title);
    btn.setAttribute('aria-label', title);
  });
  window.dispatchEvent(new CustomEvent('dc-theme-changed', { detail: { theme: next } }));
  return next;
}

export function toggleTheme() {
  const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  return applyTheme(current === 'dark' ? 'light' : 'dark', true);
}

applyTheme(resolveActiveTheme(), false);
window.matchMedia?.('(prefers-color-scheme: dark)')?.addEventListener?.('change', (ev) => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved !== 'dark' && saved !== 'light') {
      applyTheme(ev.matches ? 'dark' : 'light', false);
    }
  } catch (_) {}
});

const IS_HE = document.documentElement.lang === 'he' || location.pathname.startsWith('/he');
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.automationbymeir.dreamanalytics';
const IS_NATIVE_CAPACITOR = Boolean(
  typeof window !== 'undefined' &&
    (window.Capacitor?.isNativePlatform?.() ||
      window.Capacitor?.isNative ||
      (typeof navigator !== 'undefined' && /Capacitor/i.test(navigator.userAgent || '')))
);
const HAS_NATIVE_PLAY_BILLING = () =>
  Boolean(
    IS_NATIVE_CAPACITOR &&
      window.Capacitor?.getPlatform?.() === 'android' &&
      (window.Capacitor?.Plugins?.DreamPlayBilling || window.DreamPlayBillingBridge)
  );
if (IS_NATIVE_CAPACITOR && typeof document !== 'undefined') {
  document.documentElement.classList.add('dc-native-app');
  if (HAS_NATIVE_PLAY_BILLING()) {
    document.documentElement.classList.add('dc-play-billing-ready');
  }
}

export function getCounterpartUrl(targetLang) {
  const path = location.pathname;
  const search = location.search;
  if (targetLang === 'he') {
    if (path.startsWith('/he')) return path + search;
    if (path === '/' || path === '/index.html') return '/he/' + search;
    return '/he' + path + search;
  } else {
    if (!path.startsWith('/he')) return path + search;
    const stripped = path.replace(/^\/he/, '') || '/';
    return stripped + search;
  }
}

const I18N = {
  en: {
    skip: 'Skip to main content',
    navLabel: 'Primary',
    drawerLabel: 'Navigation menu',
    drawerHeading: 'NAVIGATION',
    openMenu: 'Menu',
    closeMenu: 'Close menu',
    langSwitchLabel: 'עברית',
    langSwitchTitle: 'Switch to Hebrew',
    barGuestLinks: [
      { href: '/#how-it-works', label: 'How it works', match: [] },
      { href: '/symbols/', label: 'Symbol Atlas', match: ['/symbols'] },
      { href: '/pricing.html', label: 'Plans', match: ['/pricing.html'] }
    ],
    barUserLinks: [
      { href: '/', label: 'New dream', match: ['/', '/index.html'] },
      { href: '/dashboard.html', label: 'Journal', match: ['/dashboard.html'] },
      { href: '/analysis.html', label: 'Symbol Atlas', match: ['/analysis.html'] },
      { href: '/compendium.html', label: 'Dream Book', match: ['/compendium.html'] }
    ],
    guestLinks: [
      { href: '/#how-it-works', label: 'How it works', match: [] },
      { href: '/symbols/', label: 'Dream Symbol Atlas', match: ['/symbols'] },
      { href: '/#pioneers', label: 'Clinical roots', match: ['/jung.html', '/freud.html'] },
      { href: '/pricing.html', label: 'Plans & pricing', match: ['/pricing.html'] },
      { href: '/blog', label: 'Journal & essays', match: ['/blog', '/blog.html', '/blog-post.html'] },
      { href: '/about.html', label: 'About', match: ['/about.html'] },
      { href: '/support.html', label: 'Help & support', match: ['/support.html'] }
    ],
    userLinks: [
      { href: '/', label: 'Record a dream', match: ['/', '/index.html'] },
      { href: '/dashboard.html', label: 'Dream journal', match: ['/dashboard.html'] },
      { href: '/analysis.html', label: 'Symbol Atlas & Patterns', badge: 'PRO', match: ['/analysis.html'] },
      { href: '/compendium.html', label: 'Quarterly Dream Book', badge: 'PRO', match: ['/compendium.html'] },
      { href: '/pricing.html', label: 'Membership', match: ['/pricing.html'] },
      { href: '/blog', label: 'Essays', match: ['/blog', '/blog.html', '/blog-post.html'] },
      { href: '/settings.html', label: 'Settings', match: ['/settings.html'] }
    ],
    signIn: 'Sign in',
    startFree: 'Open journal',
    signOut: 'Sign out',
    loginHref: '/login.html',
    signupHref: '/login.html#signup',
    homeHref: '/',
    colophonTitle: 'Morning Dream Journal & Depth Psychology',
    footerTagline: 'A quiet morning space to write or dictate dreams and reflect through Jungian, Freudian, and Gestalt psychology.',
    playBadgeKicker: 'ANDROID APP',
    playBadgeLabel: 'Get it on Google Play',
    playDrawerLabel: 'Get the Android App · Google Play',
    appPromptKicker: 'DREAMCOACH MOBILE APP',
    appPromptTitle: 'Capture Morning Dreams in the App',
    appPromptBody: 'Instant bedside voice dictation, smart morning recall nudges, and Lucid Sparks rewards — now free on Google Play.',
    appPromptCta: 'Get it on Google Play',
    appPromptContinue: 'Continue on web',
    iosPromptKicker: 'DREAMCOACH ON IPHONE & IPAD',
    iosPromptTitle: 'Add DreamCoach to Your Home Screen',
    iosPromptBody: 'Our iOS App Store release is in final review. For instant morning access today, tap Share in Safari and choose "Add to Home Screen".',
    iosPromptOk: 'Got it',
    iosPromptAndroidLink: 'Android? Google Play',
    byLine: 'Built by',
    copyright: '© 2026 DreamCoach · All rights reserved.',
    footerCols: [
      {
        title: 'Product',
        links: [
          { href: '/', label: 'Morning Journal' },
          { href: '/symbols/', label: 'Dream Symbol Atlas' },
          { href: '/pricing.html', label: 'Plans & Pricing' },
          { href: '/blog', label: 'Essays' },
          { href: '/api-docs.html', label: 'Developer API' }
        ]
      },
      {
        title: 'Foundations',
        links: [
          { href: '/jung.html', label: 'Carl Gustav Jung' },
          { href: '/freud.html', label: 'Sigmund Freud' },
          { href: '/about.html', label: 'About DreamCoach' },
          { href: '/support.html', label: 'Support' }
        ]
      },
      {
        title: 'Privacy',
        links: [
          { href: '/privacy.html', label: 'Privacy Policy' },
          { href: '/terms.html', label: 'Terms of Use' },
          { href: 'mailto:support@dream-analytics.com', label: 'support@dream-analytics.com' }
        ]
      }
    ]
  },
  he: {
    skip: 'דלג לתוכן הראשי',
    navLabel: 'ניווט ראשי',
    drawerLabel: 'תפריט האתר',
    drawerHeading: 'ניווט באתר',
    openMenu: 'תפריט',
    closeMenu: 'סגירת תפריט',
    langSwitchLabel: 'EN',
    langSwitchTitle: 'Switch to English',
    barGuestLinks: [
      { href: '/he/#how-it-works', label: 'איך זה עובד', match: [] },
      { href: '/he/symbols/', label: 'מילון סמלים', match: ['/he/symbols'] },
      { href: '/he/pricing.html', label: 'מסלולים', match: ['/he/pricing.html'] }
    ],
    barUserLinks: [
      { href: '/he/', label: 'חלום חדש', match: ['/he/', '/he/index.html'] },
      { href: '/he/dashboard.html', label: 'היומן שלי', match: ['/he/dashboard.html'] },
      { href: '/he/analysis.html', label: 'אטלס סמלים', match: ['/he/analysis.html'] },
      { href: '/he/compendium.html', label: 'ספר החלומות', match: ['/he/compendium.html'] }
    ],
    guestLinks: [
      { href: '/he/#how-it-works', label: 'איך זה עובד', match: [] },
      { href: '/he/symbols/', label: 'אטלס סמלי חלומות', match: ['/he/symbols'] },
      { href: '/he/#pioneers', label: 'הגישות הפסיכולוגיות', match: ['/he/jung.html', '/he/freud.html'] },
      { href: '/he/pricing.html', label: 'מסלולים ומחירים', match: ['/he/pricing.html'] },
      { href: '/he/blog', label: 'מאמרים ומחקר', match: ['/he/blog', '/he/blog.html', '/he/blog-post.html'] },
      { href: '/he/about.html', label: 'אודות', match: ['/he/about.html'] },
      { href: '/he/support.html', label: 'תמיכה ושאלות', match: ['/he/support.html'] }
    ],
    userLinks: [
      { href: '/he/', label: 'תיעוד חלום חדש', match: ['/he/', '/he/index.html'] },
      { href: '/he/dashboard.html', label: 'יומן החלומות שלי', match: ['/he/dashboard.html'] },
      { href: '/he/analysis.html', label: 'אטלס סמלים ודפוסים', badge: 'PRO', match: ['/he/analysis.html'] },
      { href: '/he/compendium.html', label: 'ספר החלומות הרבעוני', badge: 'PRO', match: ['/he/compendium.html'] },
      { href: '/he/pricing.html', label: 'מסלולים', match: ['/he/pricing.html'] },
      { href: '/he/blog', label: 'מאמרים ומחקר', match: ['/he/blog', '/he/blog.html', '/he/blog-post.html'] },
      { href: '/he/settings.html', label: 'הגדרות חשבון', match: ['/he/settings.html'] }
    ],
    signIn: 'התחברות',
    startFree: 'פתיחת יומן',
    signOut: 'יציאה',
    loginHref: '/he/login.html',
    signupHref: '/he/login.html#signup',
    homeHref: '/he/',
    colophonTitle: 'יומן חלומות ופרשנות פסיכולוגית',
    footerTagline: 'מרחב בוקר שקט לכתיבה או הקלטה של חלומות ולעיון רגוע דרך יונג, פרויד וגשטאלט.',
    playBadgeKicker: 'אפליקציית אנדרואיד',
    playBadgeLabel: 'להורדה ב-Google Play',
    playDrawerLabel: 'הורדת האפליקציה ב-Google Play',
    appPromptKicker: 'אפליקציית DREAMCOACH לנייד',
    appPromptTitle: 'חוויית בוקר מהירה יותר באפליקציה',
    appPromptBody: 'הקלטה קולית ברגע היקיצה, תזכורות בוקר חכמות וצבירת ניצוצות צלילות — זמינה עכשיו להורדה בחינם ב-Google Play.',
    appPromptCta: 'להורדה מ-Google Play',
    appPromptContinue: 'המשך באתר',
    iosPromptKicker: 'DREAMCOACH לאייפון ולאייפד',
    iosPromptTitle: 'הוספת האפליקציה למסך הבית',
    iosPromptBody: 'גרסת ה-App Store בשלבי אישור סופיים. לגישה מהירה בבוקר כבר עכשיו: הקישו על כפתור השיתוף בדפדפן ובחרו "הוספה למסך הבית".',
    iosPromptOk: 'הבנתי, תודה',
    iosPromptAndroidLink: 'אנדרואיד? Google Play',
    byLine: 'נבנה על ידי',
    copyright: '© 2026 DreamCoach · כל הזכויות שמורות.',
    footerCols: [
      {
        title: 'המוצר',
        links: [
          { href: '/he/', label: 'כתיבת חלום' },
          { href: '/he/symbols/', label: 'אטלס סמלי חלומות' },
          { href: '/he/pricing.html', label: 'מסלולים ומחירים' },
          { href: '/he/blog', label: 'מאמרים ומחקר' },
          { href: '/he/api-docs.html', label: 'תיעוד API' }
        ]
      },
      {
        title: 'יסודות',
        links: [
          { href: '/he/jung.html', label: 'קארל גוסטב יונג' },
          { href: '/he/freud.html', label: 'זיגמונד פרויד' },
          { href: '/he/about.html', label: 'אודות DreamCoach' },
          { href: '/he/support.html', label: 'מרכז תמיכה' }
        ]
      },
      {
        title: 'פרטיות',
        links: [
          { href: '/he/privacy.html', label: 'מדיניות פרטיות' },
          { href: '/he/terms.html', label: 'תנאי שימוש' },
          { href: 'mailto:support@dream-analytics.com', label: 'support@dream-analytics.com' }
        ]
      }
    ]
  }
};

function renderGooglePlayIconSVG(size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" class="shrink-0">
    <path d="M3.61 1.814A1.82 1.82 0 0 0 3 3.21v17.58c0 .56.23 1.05.61 1.396l.074.065L13.54 12.4v-.23L3.684 1.748l-.074.066Z" fill="#4285F4"/>
    <path d="m16.824 15.687-3.285-3.288v-.23l3.286-3.287.074.043 3.892 2.212c1.112.631 1.112 1.665 0 2.297l-3.892 2.211-.075.042Z" fill="#FBBC04"/>
    <path d="M16.899 15.645 13.54 12.285 3.61 22.186c.367.388.972.436 1.656.048l11.633-6.59Z" fill="#EA4335"/>
    <path d="M16.899 8.925 5.266 2.335C4.582 1.947 3.977 1.995 3.61 2.383l9.93 9.902 3.359-3.36Z" fill="#34A853"/>
  </svg>`;
}

function renderBrandLockup(href) {
  return `
    <a href="${href}" class="dc-brand">
      <img src="/img/logo-crescent.png" alt="" width="34" height="34" class="dc-brand-logo"/>
      <span class="dc-brand-text" dir="ltr"><strong>Dream</strong><span>Coach</span></span>
    </a>
  `;
}

function isRouteActive(matches) {
  const path = location.pathname;
  return matches && matches.some((m) => path === m || (m !== '/' && m !== '/he/' && path.startsWith(m)));
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatAnalysisHTML(rawText) {
  if (!rawText) return '';
  const safe = escapeHTML(rawText);
  const lines = safe.split(/\r?\n/);
  const out = [];
  let inList = false;

  const formatInline = (line) => line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) { out.push('</ul>'); inList = false; }
      continue;
    }

    const headingMatch = line.match(/^(?:\*\*(.+?)\*\*:?|#{1,3}\s+(.+?))$/);
    if (headingMatch && line.length < 90) {
      if (inList) { out.push('</ul>'); inList = false; }
      const title = (headingMatch[1] || headingMatch[2]).replace(/:$/, '');
      out.push(`<h4 class="dc-sec-heading"><span>${title}</span></h4>`);
      continue;
    }

    const bulletMatch = line.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bulletMatch) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${formatInline(bulletMatch[1])}</li>`);
      continue;
    }

    if (inList) { out.push('</ul>'); inList = false; }
    out.push(`<p>${formatInline(line)}</p>`);
  }

  if (inList) out.push('</ul>');
  return `<div class="dc-analysis-prose" dir="auto">${out.join('')}</div>`;
}

export function setSanitizedHTML(container, dirtyHTML) {
  const allowedTags = new Set([
    'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'strong', 'b', 'em', 'i', 'u', 'blockquote', 'code', 'pre',
    'ul', 'ol', 'li', 'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'figure', 'figcaption', 'span', 'div', 'section'
  ]);
  const allowedAttrs = new Set(['href', 'src', 'alt', 'title', 'class', 'target', 'rel', 'loading', 'width', 'height', 'dir', 'lang']);

  if ('setHTML' in Element.prototype) {
    try {
      container.setHTML(dirtyHTML);
      return;
    } catch (_) {}
  }

  const doc = new DOMParser().parseFromString(String(dirtyHTML || ''), 'text/html');
  function cleanNode(node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.tagName.toLowerCase();
        if (!allowedTags.has(tag)) {
          child.remove();
          continue;
        }
        for (const attr of Array.from(child.attributes)) {
          const name = attr.name.toLowerCase();
          const val = attr.value.trim();
          if (!allowedAttrs.has(name) || name.startsWith('on')) {
            child.removeAttribute(attr.name);
            continue;
          }
          if ((name === 'href' || name === 'src') && /^(javascript|data|vbscript):/i.test(val)) {
            child.removeAttribute(attr.name);
          }
        }
        if (tag === 'a' && child.getAttribute('target') === '_blank') {
          child.setAttribute('rel', 'noopener noreferrer');
        }
        cleanNode(child);
      } else if (child.nodeType === Node.COMMENT_NODE) {
        child.remove();
      }
    }
  }
  cleanNode(doc.body);
  container.replaceChildren(...doc.body.childNodes);
}

export function showToast(msg, type = 'default', options = {}) {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    c.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none px-4 w-full max-w-md items-center';
    document.body.appendChild(c);
  }

  const t = document.createElement('div');
  const isError = type === 'error';
  t.setAttribute('role', isError ? 'alert' : 'status');
  t.setAttribute('aria-live', isError ? 'assertive' : 'polite');

  const palette =
    type === 'error'
      ? 'bg-[#9E2A1B] text-white border-[#D97768]/40'
      : type === 'warning'
      ? 'bg-[#111420] text-white border-white/20 font-medium'
      : type === 'success'
      ? 'bg-[#2B5C6B] text-white border-[#9DC0DF]/40'
      : 'bg-[#111420] text-white border-white/15';

  t.className = `pointer-events-auto px-5 py-3 rounded-full text-sm shadow-2xl border transition-opacity duration-300 text-center max-w-full ${palette}`;

  if (options.trustedHTML) {
    t.innerHTML = msg;
  } else {
    t.textContent = msg;
  }

  c.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    setTimeout(() => t.remove(), 350);
  }, options.duration || 4500);
}

export function enhanceDialogLightDismiss(dialog) {
  if (!dialog || dialog.dataset.dcEnhanced) return;
  dialog.dataset.dcEnhanced = '1';

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = e.target === dialog && isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && e.target === dialog && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

function shouldHidePricingInCurrentShell(href = '') {
  return IS_NATIVE_CAPACITOR && !HAS_NATIVE_PLAY_BILLING() && String(href).includes('pricing.html');
}

function buildNavItemsHTML(links, isDrawer = false) {
  return links
    .filter((item) => !shouldHidePricingInCurrentShell(item.href))
    .map((item) => {
      const active = isRouteActive(item.match);
      const currentAttr = active ? ' aria-current="page"' : '';
      const badgeHTML = item.badge
        ? `<span class="px-1.5 py-0.5 font-mono-meta !text-[9px] font-bold rounded-full bg-[#2E466E]/10 text-[#2E466E] border border-[#2E466E]/25">${item.badge}</span>`
        : '';
      if (isDrawer) {
        return `<li>
          <a href="${item.href}"${currentAttr} class="flex items-center justify-between px-4 py-3 rounded-2xl text-[15px] font-medium no-underline ${
            active
              ? 'bg-[#111420] text-white'
              : 'text-[#111420] hover:bg-[#111420]/5'
          } transition-colors">
            <span>${item.label}</span>
            ${badgeHTML}
          </a>
        </li>`;
      }
      return `<li>
        <a href="${item.href}" class="dc-nav-link"${currentAttr}>
          <span>${item.label}</span>
          ${badgeHTML}
        </a>
      </li>`;
    })
    .join('');
}

function mountScrollProgress() {
  if (document.getElementById('dc-scroll-progress')) return;
  const bar = document.createElement('div');
  bar.id = 'dc-scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);

  if (
    !CSS.supports('animation-timeline: scroll()') &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    window.addEventListener(
      'scroll',
      () => {
        const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
        bar.style.transform = `scaleX(${pct})`;
      },
      { passive: true }
    );
  }
}

function mountHeaderAndFooter() {
  const dict = IS_HE ? I18N.he : I18N.en;
  const targetLang = IS_HE ? 'en' : 'he';
  const langUrl = getCounterpartUrl(targetLang);

  mountScrollProgress();

  const mainEl = document.querySelector('main');
  if (mainEl && !mainEl.id) mainEl.id = 'main-content';

  if (mainEl && !document.querySelector('.skip-link')) {
    const skip = document.createElement('a');
    skip.href = `#${mainEl.id}`;
    skip.className = 'skip-link visually-hidden';
    skip.textContent = dict.skip;
    document.body.prepend(skip);
  }

  const existingNav = document.querySelector('header[data-dc-shell], nav:not([aria-label="Breadcrumb"]):not(.no-shell-replace)');
  if (existingNav && !document.body.hasAttribute('data-no-shell-nav')) {
    const header = document.createElement('header');
    header.className = 'dc-header';
    header.innerHTML = `
      <div class="dc-header-inner">
        <!-- Start Column: Menu Pill + Quiet Shortcuts -->
        <div class="dc-header-start">
          <button type="button" id="mobile-menu-btn" class="dc-menu-pill" aria-label="${dict.openMenu}" aria-expanded="false" aria-controls="mobile-drawer">
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">menu</span>
            <span class="hidden sm:inline">${dict.openMenu}</span>
          </button>

          <nav aria-label="${dict.navLabel}">
            <ul id="dc-desktop-guest-links" class="dc-nav-links">
              ${buildNavItemsHTML(dict.barGuestLinks, false)}
            </ul>
            <ul id="dc-desktop-user-links" class="dc-nav-links hidden" hidden>
              ${buildNavItemsHTML(dict.barUserLinks, false)}
            </ul>
          </nav>
        </div>

        <!-- Center Column: Nano Banana Silk-Glass Crescent Lockup -->
        <div class="dc-header-center">
          ${renderBrandLockup(dict.homeHref)}
        </div>

        <!-- End Column: Bedside Dark Mode Toggle + Language + Auth -->
        <div class="dc-header-actions">
          <button type="button" data-dc-theme-toggle class="dc-lang-btn !px-2.5 cursor-pointer" aria-pressed="${document.documentElement.dataset.theme === 'dark' ? 'true' : 'false'}">
            <span data-theme-icon class="material-symbols-outlined text-[16px]" aria-hidden="true">${document.documentElement.dataset.theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
          </button>
          <a href="${langUrl}" data-lang-switch="${targetLang}" class="dc-lang-btn" lang="${targetLang}" title="${dict.langSwitchTitle}">
            <span class="!text-[11px] font-semibold">${dict.langSwitchLabel}</span>
          </a>

          <div id="dc-guest-actions" class="dc-desktop-only items-center gap-1.5">
            <a href="${dict.loginHref}" class="dc-nav-link">${dict.signIn}</a>
            <a href="${dict.signupHref}" class="btn-gold !py-1.5 !px-4 !min-h-[36px] !text-xs">
              <span>${dict.startFree}</span>
            </a>
          </div>

          <div id="dc-user-actions" class="hidden items-center gap-2" hidden>
            <span id="dc-user-chip" class="px-3 py-1 rounded-full bg-[#111420]/5 border border-[#111420]/12 !text-[11px] font-medium text-[#111420] max-w-[130px] truncate hidden xl:inline-block"></span>
            <button type="button" id="dc-logout-btn" class="dc-lang-btn hover:!text-[#111420] hover:!border-[#111420] cursor-pointer">
              <span class="material-symbols-outlined text-base" aria-hidden="true">logout</span>
              <span>${dict.signOut}</span>
            </button>
          </div>
        </div>
      </div>
    `;
    existingNav.replaceWith(header);

    const oldDrawer = document.getElementById('mobile-drawer');
    if (oldDrawer) oldDrawer.remove();

    const drawer = document.createElement('dialog');
    drawer.id = 'mobile-drawer';
    drawer.className = 'dc-drawer';
    drawer.setAttribute('closedby', 'any');
    drawer.setAttribute('aria-label', dict.drawerLabel);
    drawer.innerHTML = `
      <div class="flex items-center justify-between px-5 py-4 border-b border-[#111420]/10">
        ${renderBrandLockup(dict.homeHref)}
        <button type="button" id="mobile-drawer-close" class="dc-mobile-toggle !inline-flex" aria-label="${dict.closeMenu}" autofocus>
          <span class="material-symbols-outlined text-xl" aria-hidden="true">close</span>
        </button>
      </div>
      <nav aria-label="${dict.drawerLabel}" class="flex-1 overflow-y-auto p-5 flex flex-col justify-between gap-6">
        <div>
          <p class="font-mono-meta text-[#6C768C] px-2 mb-2">${dict.drawerHeading}</p>
          <ul id="dc-mobile-guest-links" class="space-y-1 list-none m-0 p-0">
            ${buildNavItemsHTML(dict.guestLinks, true)}
          </ul>
          <ul id="dc-mobile-user-links" class="hidden space-y-1 list-none m-0 p-0" hidden>
            ${buildNavItemsHTML(dict.userLinks, true)}
          </ul>
        </div>
        <div class="pt-5 border-t border-[#111420]/10 space-y-3">
          <button type="button" data-dc-theme-toggle class="btn-ghost w-full justify-center !min-h-[40px] !py-2 !text-xs">
            <span data-theme-icon class="material-symbols-outlined text-base" aria-hidden="true">${document.documentElement.dataset.theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
            <span data-theme-label>${document.documentElement.dataset.theme === 'dark' ? (IS_HE ? 'מצב בוקר בהיר' : 'Daylight mode') : (IS_HE ? 'מצב לילה כהה' : 'Bedside dark mode')}</span>
          </button>
          ${
            IS_NATIVE_CAPACITOR
              ? ''
              : `<a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer" data-web-store-badge class="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full bg-[#111420] text-white hover:bg-[#1E2438] text-xs font-semibold no-underline transition-colors shadow-sm">
                  ${renderGooglePlayIconSVG(15)}
                  <span>${dict.playDrawerLabel}</span>
                </a>`
          }
          <div id="dc-mobile-guest-cta" class="flex flex-col gap-2.5">
            <a href="${dict.signupHref}" class="btn-gold w-full justify-center">${dict.startFree}</a>
            <a href="${dict.loginHref}" class="btn-ghost w-full justify-center">${dict.signIn}</a>
          </div>
          <div id="dc-mobile-user-cta" class="hidden flex-col gap-2.5" hidden>
            <div id="dc-mobile-user-email" class="text-xs text-center text-[#465066] truncate pb-1"></div>
            <button type="button" id="dc-mobile-logout-btn" class="btn-ghost w-full justify-center !border-[#111420]/25 !text-[#111420]">
              <span class="material-symbols-outlined text-lg" aria-hidden="true">logout</span>
              <span>${dict.signOut}</span>
            </button>
          </div>
        </div>
      </nav>
    `;
    document.body.appendChild(drawer);
    enhanceDialogLightDismiss(drawer);

    const openBtn = document.getElementById('mobile-menu-btn');
    const closeBtn = document.getElementById('mobile-drawer-close');

    openBtn.addEventListener('click', () => {
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
    });
    closeBtn.addEventListener('click', () => drawer.close());
    drawer.addEventListener('close', () => {
      openBtn.setAttribute('aria-expanded', 'false');
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        if (drawer.open) drawer.close();
      });
    });

    document.querySelectorAll('[data-dc-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => toggleTheme());
    });
    applyTheme(document.documentElement.dataset.theme || resolveActiveTheme(), false);

    document.querySelectorAll('[data-lang-switch]').forEach((el) => {
      el.addEventListener('click', () => {
        localStorage.setItem('appLang', el.dataset.langSwitch);
      });
    });

    document.getElementById('dc-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
    document.getElementById('dc-mobile-logout-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      if (drawer.open) drawer.close();
      logout();
    });

    onAuthStateChanged(auth, (user) => {
      const isLogged = Boolean(user);
      const guestLinks = document.getElementById('dc-desktop-guest-links');
      const userLinks = document.getElementById('dc-desktop-user-links');
      const guestActions = document.getElementById('dc-guest-actions');
      const userActions = document.getElementById('dc-user-actions');
      const mGuestLinks = document.getElementById('dc-mobile-guest-links');
      const mUserLinks = document.getElementById('dc-mobile-user-links');
      const mGuestCta = document.getElementById('dc-mobile-guest-cta');
      const mUserCta = document.getElementById('dc-mobile-user-cta');

      const toggleVis = (el, show, displayCls = '') => {
        if (!el) return;
        el.hidden = !show;
        el.classList.toggle('hidden', !show);
        if (displayCls) el.classList.toggle(displayCls, show);
      };

      toggleVis(guestLinks, !isLogged);
      toggleVis(userLinks, isLogged);
      toggleVis(guestActions, !isLogged, 'dc-desktop-only');
      toggleVis(userActions, isLogged, 'dc-desktop-only');
      toggleVis(mGuestLinks, !isLogged);
      toggleVis(mUserLinks, isLogged);
      toggleVis(mGuestCta, !isLogged, 'flex');
      toggleVis(mUserCta, isLogged, 'flex');

      if (user) {
        const label = user.displayName || (user.email ? user.email.split('@')[0] : '');
        const chip = document.getElementById('dc-user-chip');
        const mEmail = document.getElementById('dc-mobile-user-email');
        if (chip && label) chip.textContent = label;
        if (mEmail) mEmail.textContent = user.email || label;
      }
    });
  }

  // Evening Slate Colophon Footer
  const existingFooter = document.querySelector('footer:not(.no-shell-replace)');
  if (existingFooter && !document.body.hasAttribute('data-no-shell-footer')) {
    const footer = document.createElement('footer');
    footer.className = 'dc-footer chamber-noir w-full pt-14 pb-10 px-6 md:px-10';
    const colsHTML = dict.footerCols
      .map(
        (col) => `
        <div>
          <h2 class="font-mono-meta text-[#9DC0DF] mb-3.5 !font-sans">${col.title}</h2>
          <ul class="space-y-2.5 list-none m-0 p-0">
            ${col.links
              .filter((l) => !shouldHidePricingInCurrentShell(l.href))
              .map((l) => {
                const ext = l.href.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
                return `<li><a href="${l.href}"${ext} class="text-sm text-[#F3F5F9]/75 hover:text-white transition-colors no-underline">${l.label}</a></li>`;
              })
              .join('')}
          </ul>
        </div>`
      )
      .join('');

    footer.innerHTML = `
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-10 border-b border-[#F3F5F9]/10">
          <div class="lg:col-span-2 space-y-3.5">
            <div class="flex items-center gap-3">
              <img src="/img/logo-crescent.png" alt="" width="36" height="36" class="w-9 h-9 object-contain"/>
              <div>
                <p class="text-xl font-semibold text-white leading-none m-0" dir="ltr">Dream<span class="font-normal text-[#9DC0DF]">Coach</span></p>
                <p class="text-xs text-[#9DC0DF]/85 mt-1 m-0">${dict.colophonTitle}</p>
              </div>
            </div>
            <p class="text-sm text-[#F3F5F9]/70 max-w-sm leading-relaxed m-0">${dict.footerTagline}</p>
            ${
              IS_NATIVE_CAPACITOR
                ? ''
                : `<div class="pt-1" data-web-store-badge>
                    <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer" aria-label="${dict.playBadgeLabel}"
                      class="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.07] hover:bg-white/[0.13] border border-white/18 hover:border-white/35 text-white no-underline transition-all shadow-sm">
                      ${renderGooglePlayIconSVG(20)}
                      <span class="flex flex-col text-start leading-tight">
                        <span class="text-[9px] uppercase tracking-wider text-[#9DC0DF] font-semibold">${dict.playBadgeKicker}</span>
                        <span class="text-[13px] font-semibold text-white">${dict.playBadgeLabel}</span>
                      </span>
                    </a>
                  </div>`
            }
            <div class="flex items-center gap-2.5 pt-1">
              <a href="${langUrl}" data-lang-switch="${targetLang}" lang="${targetLang}" class="dc-lang-btn">
                <span class="!text-[11px]">${dict.langSwitchLabel}</span>
              </a>
              <a href="https://www.youtube.com/@DreamCoach-j3o" target="_blank" rel="noopener noreferrer" aria-label="DreamCoach YouTube" class="dc-lang-btn !px-2.5">
                <svg aria-hidden="true" width="15" height="15" fill="currentColor" viewBox="0 0 16 16"><path d="M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42c.101.38.172 1.886.198 3.04.02.902.02 2.747 0 3.686-.026 1.154-.098 2.66-.198 3.04a2.01 2.01 0 0 1-1.415 1.42c-1.123.302-5.288.332-6.11.335h-.089c-.822-.003-4.987-.033-6.11-.335a2.01 2.01 0 0 1-1.415-1.42c-.101-.38-.172-1.886-.198-3.04-.02-.902-.02-2.747 0-3.686.026-1.154.098-2.66.198-3.04a2.01 2.01 0 0 1 1.415-1.42c1.123-.302 5.288-.332 6.11-.335zm-3.4 8.52 4.7-2.7-4.7-2.7v5.4z"/></svg>
              </a>
              <a href="https://www.instagram.com/dreamcoach2026/" target="_blank" rel="noopener noreferrer" aria-label="DreamCoach Instagram" class="dc-lang-btn !px-2.5">
                <svg aria-hidden="true" width="15" height="15" fill="currentColor" viewBox="0 0 16 16"><path d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.036 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.487.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z"/></svg>
              </a>
            </div>
          </div>
          ${colsHTML}
        </div>
        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F3F5F9]/55">
          <p class="m-0">${dict.copyright}</p>
          <span class="inline-flex items-center gap-1.5 whitespace-nowrap align-baseline">
            <span>${dict.byLine}</span>
            <a href="https://www.automationbymeir.com/" target="_blank" rel="noopener" aria-label="ABM - Automation by Meir" title="ABM - Automation by Meir" class="inline-flex items-center no-underline opacity-90 hover:opacity-100 transition-opacity">
              <img src="/img/abm_logo.svg" alt="ABM" width="52" height="13" class="block h-[13px] w-auto translate-y-[1px]"/>
            </a>
          </span>
        </div>
      </div>
    `;
    existingFooter.replaceWith(footer);
  }

  document.querySelectorAll('dialog[closedby="any"]').forEach(enhanceDialogLightDismiss);
  scheduleFirstVisitAppPrompt(dict);
}

function scheduleFirstVisitAppPrompt(dict) {
  if (IS_NATIVE_CAPACITOR || typeof window === 'undefined' || typeof document === 'undefined') return;

  // Skip if already running as installed standalone PWA
  if (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true) {
    return;
  }

  // Skip for search & AI crawlers so SEO indexing stays 100% clean
  const ua = navigator.userAgent || '';
  if (/Googlebot|bingbot|Yandex|DuckDuckBot|Baiduspider|Twitterbot|facebookexternalhit|LinkedInBot|Slackbot|WhatsApp|GPTBot|Claude|Perplexity|HeadlessChrome/i.test(ua)) {
    return;
  }

  // Skip on login screen itself so sign-in isn't distracted; will show on landing/destination page
  if (location.pathname.endsWith('/login.html')) return;

  try {
    if (localStorage.getItem('dc_app_download_clicked') === '1') return;
    const snoozedAt = Number(localStorage.getItem('dc_app_prompt_snoozed_at') || 0);
    if (snoozedAt && Date.now() - snoozedAt < 14 * 86400 * 1000) return;
  } catch (_) {}

  const tryMountPrompt = (attempt = 0) => {
    if (document.getElementById('dc-first-visit-app-prompt')) return;

    // Wait gracefully if another dialog (e.g. post-login notification onboarding or dream modal) is open
    if (document.querySelector('dialog[open]')) {
      if (attempt < 12) setTimeout(() => tryMountPrompt(attempt + 1), 3500);
      return;
    }

    const isIOSWeb = /iPhone|iPad|iPod/i.test(ua) && !/Android/i.test(ua);
    const banner = document.createElement('aside');
    banner.id = 'dc-first-visit-app-prompt';
    banner.setAttribute('data-web-store-badge', '');
    banner.setAttribute('aria-label', isIOSWeb ? dict.iosPromptTitle : dict.appPromptTitle);
    banner.dir = IS_HE ? 'rtl' : 'ltr';
    banner.className = 'dc-first-visit-app-prompt';
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(16px)';

    if (isIOSWeb) {
      banner.innerHTML = `
        <div class="dc-app-prompt-inner">
          <div class="dc-app-prompt-head">
            <div class="dc-app-prompt-brand">
              <div class="dc-app-prompt-icon">
                <img src="/img/logo-crescent.png" alt="DreamCoach" width="32" height="32"/>
              </div>
              <div>
                <span class="dc-app-prompt-kicker">${dict.iosPromptKicker}</span>
                <h3 class="dc-app-prompt-title font-headline">${dict.iosPromptTitle}</h3>
              </div>
            </div>
            <button type="button" data-dismiss-app-prompt class="dc-app-prompt-close" aria-label="Close">
              <span class="material-symbols-outlined" style="font-size:16px;color:#465066;" aria-hidden="true">close</span>
            </button>
          </div>
          <p class="dc-app-prompt-body">${dict.iosPromptBody}</p>
          <div class="dc-app-prompt-actions" style="justify-content:space-between;">
            <button type="button" data-dismiss-app-prompt class="dc-app-prompt-cta" style="flex:0 0 auto;padding:10px 18px;">
              ${dict.iosPromptOk}
            </button>
            <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer" data-click-app-store class="dc-app-prompt-inline-link">
              ${renderGooglePlayIconSVG(14)}
              <span>${dict.iosPromptAndroidLink}</span>
            </a>
          </div>
        </div>
      `;
    } else {
      banner.innerHTML = `
        <div class="dc-app-prompt-inner">
          <div class="dc-app-prompt-head">
            <div class="dc-app-prompt-brand">
              <div class="dc-app-prompt-icon">
                <img src="/img/logo-crescent.png" alt="DreamCoach" width="32" height="32"/>
              </div>
              <div>
                <span class="dc-app-prompt-kicker">${dict.appPromptKicker}</span>
                <h3 class="dc-app-prompt-title font-headline">${dict.appPromptTitle}</h3>
              </div>
            </div>
            <button type="button" data-dismiss-app-prompt class="dc-app-prompt-close" aria-label="Close">
              <span class="material-symbols-outlined" style="font-size:16px;color:#465066;" aria-hidden="true">close</span>
            </button>
          </div>
          <p class="dc-app-prompt-body">${dict.appPromptBody}</p>
          <div class="dc-app-prompt-actions">
            <a href="${PLAY_STORE_URL}" target="_blank" rel="noopener noreferrer" data-click-app-store class="dc-app-prompt-cta">
              ${renderGooglePlayIconSVG(15)}
              <span>${dict.appPromptCta}</span>
            </a>
            <button type="button" data-dismiss-app-prompt class="dc-app-prompt-dismiss">
              ${dict.appPromptContinue}
            </button>
          </div>
        </div>
      `;
    }

    document.body.appendChild(banner);
    requestAnimationFrame(() => {
      banner.style.opacity = '1';
      banner.style.transform = 'translateY(0)';
    });

    const closePrompt = (downloaded = false) => {
      try {
        if (downloaded) {
          localStorage.setItem('dc_app_download_clicked', '1');
        } else {
          localStorage.setItem('dc_app_prompt_snoozed_at', String(Date.now()));
        }
      } catch (_) {}
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(16px)';
      setTimeout(() => banner.remove(), 280);
    };

    banner.querySelectorAll('[data-dismiss-app-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => closePrompt(false));
    });
    banner.querySelectorAll('[data-click-app-store]').forEach((link) => {
      link.addEventListener('click', () => closePrompt(true));
    });
  };

  setTimeout(() => tryMountPrompt(0), 1600);
}

window.DreamUI = {
  escapeHTML,
  formatAnalysisHTML,
  setSanitizedHTML,
  showToast,
  enhanceDialogLightDismiss,
  getCounterpartUrl,
  applyTheme,
  toggleTheme
};

if (typeof document !== 'undefined' && !document.getElementById('dc-native-store-guard')) {
  const guardStyle = document.createElement('style');
  guardStyle.id = 'dc-native-store-guard';
  guardStyle.textContent = `
    .dc-native-app [data-web-store-badge] { display: none !important; }
    #dc-first-visit-app-prompt {
      position: fixed !important;
      top: auto !important;
      bottom: 16px !important;
      left: 14px;
      right: 14px;
      width: auto;
      max-width: 392px;
      margin-inline: auto;
      z-index: 8900 !important;
      background: rgba(255, 255, 255, 0.97) !important;
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(17, 20, 32, 0.13);
      border-radius: 22px;
      padding: 16px 18px;
      box-shadow: 0 22px 48px -12px rgba(17, 20, 32, 0.22), 0 4px 14px rgba(17, 20, 32, 0.06);
      box-sizing: border-box;
      transition: opacity 0.28s ease, transform 0.28s ease;
    }
    @media (min-width: 640px) {
      #dc-first-visit-app-prompt[dir="ltr"] {
        left: auto !important;
        right: 22px !important;
        bottom: 22px !important;
        width: 388px !important;
        margin-inline: 0;
      }
      #dc-first-visit-app-prompt[dir="rtl"] {
        right: auto !important;
        left: 22px !important;
        bottom: 22px !important;
        width: 388px !important;
        margin-inline: 0;
      }
    }
    #dc-first-visit-app-prompt .dc-app-prompt-inner {
      display: flex;
      flex-direction: column;
      gap: 12px;
      text-align: start;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-icon {
      width: 46px;
      height: 46px;
      border-radius: 14px;
      background: #F6F8FB;
      border: 1px solid rgba(17, 20, 32, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-icon img {
      width: 30px;
      height: 30px;
      object-fit: contain;
      display: block;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-kicker {
      display: block;
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #2E466E;
      margin-bottom: 2px;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-title {
      font-size: 20px;
      line-height: 1.18;
      color: #111420;
      margin: 0;
    }
    #dc-first-visit-app-prompt[dir="rtl"] .dc-app-prompt-title {
      font-size: 18px;
      font-weight: 700;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-close {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: #F6F8FB;
      border: 1px solid rgba(17, 20, 32, 0.1);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      padding: 0;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-close:hover {
      background: #EBEEF5;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-body {
      font-size: 12.5px;
      line-height: 1.52;
      color: #465066;
      margin: 0;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      padding-top: 2px;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-cta {
      flex: 1 1 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: 999px;
      background: #111420;
      color: #FFFFFF !important;
      font-size: 12.5px;
      font-weight: 700;
      text-decoration: none !important;
      border: 0;
      cursor: pointer;
      transition: background 0.18s ease;
      white-space: nowrap;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-cta:hover {
      background: #2E466E;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-dismiss {
      flex: 0 0 auto;
      padding: 10px 14px;
      border-radius: 999px;
      background: #F6F8FB;
      border: 1px solid rgba(17, 20, 32, 0.1);
      color: #465066;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.18s ease;
      white-space: nowrap;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-dismiss:hover {
      background: #EBEEF5;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-inline-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 600;
      color: #2E466E;
      text-decoration: none;
    }
    #dc-first-visit-app-prompt .dc-app-prompt-inline-link:hover {
      text-decoration: underline;
    }
  `;
  document.head.appendChild(guardStyle);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountHeaderAndFooter);
} else {
  mountHeaderAndFooter();
}
