// scripts/build-symbol-atlas.mjs — Generates 146 Static Lucid Dawn SEO/GEO Pages:
// - 72 English Symbol Pages: public/symbols/<slug>/index.html
// - 72 Hebrew RTL Symbol Pages: public/he/symbols/<slug>/index.html
// - 2 Interactive Searchable Hub Pages: public/symbols/index.html & public/he/symbols/index.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SYMBOL_CATEGORIES, SYMBOLS_PART_1 } from './symbols-data-part1.mjs';
import { SYMBOLS_PART_2 } from './symbols-data-part2.mjs';
import { SYMBOLS_PART_3 } from './symbols-data-part3.mjs';
import { SYMBOLS_PART_4A } from './symbols-data-part4a.mjs';
import { SYMBOLS_PART_4B } from './symbols-data-part4b.mjs';
import { TRADITIONAL_HEBREW_LENS } from './symbols-traditional-he.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE = 'https://www.dream-analytics.com';

const fallbackSrc = fs
  .readFileSync(path.join(PUBLIC_DIR, 'js', 'blog-fallback.js'), 'utf8')
  .replace(/export\s+const\s+/g, 'const ');
const { BLOG_POSTS, BLOG_POSTS_HE } = new Function(`${fallbackSrc}\nreturn { BLOG_POSTS, BLOG_POSTS_HE };`)();

const ALL_SYMBOLS = [
  ...SYMBOLS_PART_1,
  ...SYMBOLS_PART_2,
  ...SYMBOLS_PART_3,
  ...SYMBOLS_PART_4A,
  ...SYMBOLS_PART_4B
];

const seenSlugs = new Set();
for (const s of ALL_SYMBOLS) {
  if (seenSlugs.has(s.slug)) {
    throw new Error(`Duplicate symbol slug detected: ${s.slug}`);
  }
  seenSlugs.add(s.slug);
  const trad = TRADITIONAL_HEBREW_LENS[s.slug];
  if (!trad || !trad.phrase || !trad.tradition || !trad.bridge) {
    throw new Error(`Missing TRADITIONAL_HEBREW_LENS entry for slug: ${s.slug}`);
  }
}

const BY_SLUG = new Map(ALL_SYMBOLS.map((s) => [s.slug, s]));

const CATEGORY_ESSAY_AFFINITY = {
  body: [
    'pregnancy-birth-baby-dreams-creative-incubation',
    'sleep-paralysis-losing-voice-in-dreams-neuroscience',
    'losing-control-dreams-car-brakes-elevators-missed-flights',
    'jung-vs-freud-vs-gestalt-dream-interpretation'
  ],
  motion: [
    'losing-control-dreams-car-brakes-elevators-missed-flights',
    'being-chased-in-dreams-jungian-shadow-integration',
    'recurring-dreams-imagery-rehearsal-therapy-irt',
    'lucid-dreaming-science-mild-technique'
  ],
  animals: [
    'animal-dreams-snakes-dogs-cats-spiders-instincts',
    'being-chased-in-dreams-jungian-shadow-integration',
    'jung-vs-freud-vs-gestalt-dream-interpretation',
    'how-to-remember-dreams-every-morning-science'
  ],
  relationships: [
    'dreaming-about-an-ex-years-later-psychology',
    'visitation-dreams-deceased-loved-ones-grief-psychology',
    'pregnancy-birth-baby-dreams-creative-incubation',
    'jung-vs-freud-vs-gestalt-dream-interpretation'
  ],
  water: [
    'water-dreams-calm-sea-tidal-waves-flooding-unconscious',
    'recurring-dreams-imagery-rehearsal-therapy-irt',
    'jung-vs-freud-vs-gestalt-dream-interpretation',
    'how-to-remember-dreams-every-morning-science'
  ],
  spaces: [
    'house-architecture-dreams-hidden-rooms-childhood-home',
    'losing-control-dreams-car-brakes-elevators-missed-flights',
    'recurring-dreams-imagery-rehearsal-therapy-irt',
    'jung-vs-freud-vs-gestalt-dream-interpretation'
  ]
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function firstSentence(text) {
  const clean = String(text ?? '').trim();
  const match = clean.match(/^[^.!?]+[.!?]/);
  if (match && match[0].length >= 28) return match[0].trim();
  return clean.length > 165 ? `${clean.slice(0, 162).trim()}…` : clean;
}

function pickRelatedEssays(sym, isHe) {
  const posts = isHe ? BLOG_POSTS_HE : BLOG_POSTS;
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const picked = [];
  const needle = isHe ? `/he/symbols/${sym.slug}/` : `/symbols/${sym.slug}/`;

  for (const p of posts) {
    if (String(p.content_html || '').includes(needle)) {
      picked.push(p);
    }
  }
  const fallbacks = CATEGORY_ESSAY_AFFINITY[sym.category] || [
    'jung-vs-freud-vs-gestalt-dream-interpretation',
    'recurring-dreams-imagery-rehearsal-therapy-irt',
    'how-to-remember-dreams-every-morning-science'
  ];
  for (const slug of fallbacks) {
    if (picked.length >= 3) break;
    const post = bySlug.get(slug);
    if (post && !picked.some((x) => x.slug === post.slug)) {
      picked.push(post);
    }
  }
  return picked.slice(0, 3);
}

function pickRelatedSymbols(sym) {
  const explicit = (sym.related || []).map((rSlug) => BY_SLUG.get(rSlug)).filter(Boolean);
  if (explicit.length >= 3) return explicit.slice(0, 3);
  const sameCat = ALL_SYMBOLS.filter(
    (s) => s.slug !== sym.slug && s.category === sym.category && !explicit.some((e) => e.slug === s.slug)
  );
  return [...explicit, ...sameCat].slice(0, 3);
}

function buildSymbolPageHTML(sym, lang) {
  const isHe = lang === 'he';
  const d = isHe ? sym.he : sym.en;
  const catLabel = SYMBOL_CATEGORIES[sym.category]?.[lang] || sym.category;
  const enUrl = `${SITE}/symbols/${sym.slug}/`;
  const heUrl = `${SITE}/he/symbols/${sym.slug}/`;
  const canonical = isHe ? heUrl : enUrl;
  const hubPath = isHe ? '/he/symbols/' : '/symbols/';
  const homePath = isHe ? '/he/' : '/';
  const blogPath = isHe ? '/he/blog' : '/blog';
  const iconPath = `/img/symbols/${sym.slug}.webp`;
  const imgFull = `${SITE}${sym.image || '/img/og-lucid-dawn.jpg'}`;
  const trad = isHe ? TRADITIONAL_HEBREW_LENS[sym.slug] : null;
  const effectiveFaqs =
    isHe && trad
      ? [
          ...d.faqs,
          {
            q: `מה המשמעות של ${trad.phrase} לעומת הפסיכולוגיה המודרנית?`,
            a: `${trad.tradition} ${trad.bridge}`
          }
        ]
      : d.faqs;

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTerm',
        '@id': `${canonical}#term`,
        name: d.name,
        description: d.metaDesc,
        inDefinedTermSet: `${SITE}${hubPath}`
      },
      {
        '@type': 'Article',
        headline: d.title,
        description: d.metaDesc,
        inLanguage: isHe ? 'he-IL' : 'en-US',
        image: imgFull,
        datePublished: '2026-12-22T08:00:00Z',
        dateModified: '2027-01-02T16:05:00Z',
        articleSection: catLabel,
        about: { '@id': `${canonical}#term` },
        author: { '@type': 'Organization', name: 'DreamCoach Clinical Editorial', url: SITE },
        publisher: {
          '@type': 'Organization',
          name: 'DreamCoach',
          url: SITE,
          logo: { '@type': 'ImageObject', url: `${SITE}/img/favicon-192x192.png` }
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isHe ? 'דף הבית' : 'Home', item: `${SITE}${homePath}` },
          { '@type': 'ListItem', position: 2, name: isHe ? 'אטלס סמלי חלומות' : 'Dream Symbol Atlas', item: `${SITE}${hubPath}` },
          { '@type': 'ListItem', position: 3, name: d.name, item: canonical }
        ]
      },
      {
        '@type': 'FAQPage',
        mainEntity: effectiveFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a }
        }))
      }
    ]
  };

  const jungShort = firstSentence(d.jung);
  const freudShort = firstSentence(d.freud);
  const gestaltShort = firstSentence(d.gestalt);
  const tradShort = trad ? firstSentence(trad.tradition) : '';

  const scenarioButtons = d.variations
    .map(
      (v, idx) => `
          <button type="button"
            data-scenario-idx="${idx}"
            aria-pressed="${idx === 0 ? 'true' : 'false'}"
            onclick="selectDreamScenario(${idx})"
            class="scenario-pill waking-state-pill cursor-pointer text-start !px-4 !py-2.5 text-xs sm:text-sm transition-all">
            <span class="font-mono-meta opacity-70 me-1.5">0${idx + 1}</span>
            <span>${esc(v.case)}</span>
          </button>`
    )
    .join('\n');

  const firstVar = d.variations[0] || { case: '', meaning: '' };

  const relatedCards = pickRelatedSymbols(sym)
    .map((rel) => {
      const rd = isHe ? rel.he : rel.en;
      const rCat = SYMBOL_CATEGORIES[rel.category]?.[lang] || '';
      const rHref = isHe ? `/he/symbols/${rel.slug}/` : `/symbols/${rel.slug}/`;
      return `
        <a href="${rHref}" class="dc-card dc-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-3 no-underline text-[#111420]">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="w-11 h-11 rounded-xl bg-[#F6F8FB] border border-[#111420]/8 p-1.5 inline-flex items-center justify-center shrink-0">
                <img src="/img/symbols/${rel.slug}.webp" alt="" width="36" height="36" loading="lazy" decoding="async" class="w-8 h-8 object-contain"/>
              </span>
              <span class="text-[11px] font-semibold text-[#2E466E] uppercase tracking-wider">${esc(rCat)}</span>
            </div>
            <h3 class="font-headline text-xl sm:text-2xl text-[#111420] m-0">${esc(rd.name)}</h3>
            <p class="text-xs text-[#465066] leading-relaxed m-0 line-clamp-2">${esc(rd.archetype)}</p>
          </div>
          <span class="text-xs font-semibold text-[#2E466E]">${isHe ? 'לקריאת הפירוש ←' : 'Read clinical guide →'}</span>
        </a>`;
    })
    .join('\n');

  const relatedEssaysCards = pickRelatedEssays(sym, isHe)
    .map((post) => {
      const eHref = isHe ? `/he/blog/${post.slug}/` : `/blog/${post.slug}/`;
      return `
        <a href="${eHref}" class="dc-card dc-card-interactive rounded-2xl p-5 flex flex-col justify-between gap-3 border border-[#111420]/10 no-underline text-[#111420]">
          <div class="space-y-1.5">
            <span class="block text-[11px] font-semibold text-[#2E466E] uppercase tracking-wider">${esc(post.category?.name || (isHe ? 'מאמר עומק' : 'Depth Essay'))}</span>
            <h3 class="font-headline text-lg sm:text-xl text-[#111420] leading-snug m-0">${esc(post.title)}</h3>
            <p class="text-xs text-[#465066] leading-relaxed m-0 line-clamp-2">${esc(post.description)}</p>
          </div>
          <span class="text-xs font-semibold text-[#2E466E]">${isHe ? 'לקריאת המאמר המלא ←' : 'Read clinical essay →'}</span>
        </a>`;
    })
    .join('\n');

  const variationsRows = d.variations
    .map(
      (v) => `
      <div class="rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/10 space-y-1.5">
        <strong class="block text-sm sm:text-[15px] text-[#111420]">${esc(v.case)}</strong>
        <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(v.meaning)}</p>
      </div>`
    )
    .join('\n');

  const faqBlocks = effectiveFaqs
    .map(
      (f) => `
      <details class="group rounded-2xl bg-white border border-[#111420]/12 p-5 open:shadow-sm transition-all" open>
        <summary class="font-semibold text-[#111420] cursor-pointer list-none flex items-center justify-between gap-3">
          <span>${esc(f.q)}</span>
          <span class="material-symbols-outlined text-[#2E466E] group-open:rotate-180 transition-transform" aria-hidden="true">expand_more</span>
        </summary>
        <p class="text-sm text-[#465066] leading-relaxed mt-3 mb-0 pt-3 border-t border-[#111420]/8">${esc(f.a)}</p>
      </details>`
    )
    .join('\n');

  const fontHref = isHe
    ? 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Rubik:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'
    : 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Montserrat:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap';

  const scenariosJson = JSON.stringify(
    d.variations.map((v) => ({
      c: v.case,
      m: v.meaning
    }))
  ).replace(/<\//g, '<\\/');

  const starterJson = JSON.stringify(d.draftStarter || '').replace(/<\//g, '<\\/');

  return `<!DOCTYPE html>
<html lang="${isHe ? 'he' : 'en'}"${isHe ? ' dir="rtl"' : ''}>
<head>
  <script src="/js/app-router.js?v=10"></script>
  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-5QQXB6LT');</script>
  <!-- End Google Tag Manager -->
  <!-- Microsoft Clarity -->
  <script type="text/javascript">
    if (!window.clarity && !(window.Capacitor || (navigator.userAgent && navigator.userAgent.includes('Capacitor')))) {
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "zyapn20xxm");
    }
  </script>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <meta name="color-scheme" content="light"/>
  <meta name="google-site-verification" content="rxlrzAGYJ8qp3rSjZ-z_YzOgJtC9WUFFjq22l1RJMqw"/>
  <title>${esc(d.title)} | DreamCoach</title>
  <meta name="description" content="${esc(d.metaDesc)}"/>
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>
  <link rel="canonical" href="${canonical}"/>
  <link rel="alternate" hreflang="en" href="${enUrl}"/>
  <link rel="alternate" hreflang="he" href="${heUrl}"/>
  <link rel="alternate" hreflang="x-default" href="${enUrl}"/>
  <link rel="icon" href="/favicon.ico" sizes="48x48"/>
  <link rel="icon" type="image/png" sizes="48x48" href="/img/favicon-48x48.png"/>
  <link rel="icon" type="image/png" sizes="96x96" href="/img/favicon-96x96.png"/>
  <link rel="icon" type="image/png" sizes="192x192" href="/img/favicon-192x192.png"/>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
  <meta property="og:type" content="article"/>
  <meta property="og:site_name" content="DreamCoach"/>
  <meta property="og:locale" content="${isHe ? 'he_IL' : 'en_US'}"/>
  <meta property="og:locale:alternate" content="${isHe ? 'en_US' : 'he_IL'}"/>
  <meta property="og:title" content="${esc(d.title)} | DreamCoach"/>
  <meta property="og:description" content="${esc(d.metaDesc)}"/>
  <meta property="og:url" content="${canonical}"/>
  <meta property="og:image" content="${imgFull}"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${esc(d.title)} | DreamCoach"/>
  <meta name="twitter:description" content="${esc(d.metaDesc)}"/>
  <meta name="twitter:image" content="${SITE}/img/og-lucid-dawn.jpg"/>
  <script type="application/ld+json">${JSON.stringify(schemaGraph)}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="${fontHref}" rel="stylesheet"/>
  <link rel="stylesheet" href="/css/tailwind.min.css?v=13"/>
  <link rel="stylesheet" href="/css/dreamcoach.css?v=13"/>
</head>
<body class="min-h-screen flex flex-col selection:bg-[#2E466E]/15">
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5QQXB6LT" title="Google Tag Manager" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

  <header data-dc-shell class="dc-header">
    <div class="dc-header-inner">
      <div></div>
      <div class="dc-header-center">
        <a href="${homePath}" class="dc-brand">
          <img src="/img/logo-crescent.png" alt="" width="34" height="34" class="dc-brand-logo"/>
          <span class="dc-brand-text" dir="ltr"><strong>Dream</strong><span>Coach</span></span>
        </a>
      </div>
      <div></div>
    </div>
  </header>

  <main id="main-content" class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-10 text-start">

    <!-- Breadcrumb -->
    <nav aria-label="${isHe ? 'פירורי לחם' : 'Breadcrumb'}" class="flex flex-wrap items-center gap-2 text-xs text-[#6C768C]">
      <a href="${homePath}" class="hover:text-[#2E466E] transition-colors no-underline">${isHe ? 'דף הבית' : 'Home'}</a>
      <span aria-hidden="true">/</span>
      <a href="${hubPath}" class="hover:text-[#2E466E] transition-colors no-underline">${isHe ? 'אטלס סמלי חלומות' : 'Dream Symbol Atlas'}</a>
      <span aria-hidden="true">/</span>
      <span class="text-[#111420] font-medium">${esc(d.name)}</span>
    </nav>

    <!-- Hero Dossier Card + Featured-Snippet Summary Table -->
    <article class="space-y-9">
      <header class="dc-card rounded-3xl p-6 sm:p-10 border border-[#111420]/12 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="px-3 py-1 rounded-full bg-[#2E466E]/10 border border-[#2E466E]/20 text-[#2E466E] text-xs font-semibold">${esc(catLabel)}</span>
          <span class="text-xs text-[#6C768C] font-medium">${isHe ? 'יונג · פרויד · גשטאלט' : 'JUNGIAN · FREUDIAN · GESTALT'}</span>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          <div class="w-20 h-20 rounded-2xl bg-[#F6F8FB] border border-[#111420]/10 p-2.5 flex items-center justify-center shrink-0 shadow-sm">
            <img src="${iconPath}" alt="${esc(d.name)}" width="64" height="64" fetchpriority="high" decoding="async" class="w-16 h-16 object-contain"/>
          </div>
          <h1 class="font-headline text-3xl sm:text-5xl text-[#111420] leading-tight m-0">${esc(d.title)}</h1>
        </div>

        <!-- Direct Featured-Snippet Answer -->
        <p class="text-base sm:text-lg text-[#2B3346] leading-relaxed m-0">${esc(d.summary)}</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div class="rounded-2xl p-4 bg-[#F6F8FB] border border-[#111420]/10">
            <span class="block text-[11px] font-semibold text-[#6C768C] uppercase tracking-wider">${isHe ? 'ארכיטיפ מרכזי' : 'CORE ARCHETYPE'}</span>
            <strong class="block text-sm sm:text-base text-[#2E466E] mt-1">${esc(d.archetype)}</strong>
          </div>
          <div class="rounded-2xl p-4 bg-[#F6F8FB] border border-[#111420]/10">
            <span class="block text-[11px] font-semibold text-[#6C768C] uppercase tracking-wider">${isHe ? 'המתח הפסיכולוגי בחלום' : 'PSYCHOLOGICAL TENSION'}</span>
            <strong class="block text-sm sm:text-base text-[#111420] mt-1">${esc(d.tension)}</strong>
          </div>
        </div>

        <!-- Semantic Comparison Table for Google Table Snippets & AI Overviews -->
        <div class="overflow-x-auto rounded-2xl border border-[#111420]/10 bg-[#F6F8FB]/75">
          <table class="w-full text-xs sm:text-sm border-collapse text-start">
            <caption class="visually-hidden">${isHe ? `השוואת פירוש ${d.name} לפי יונג, פרויד וגשטאלט` : `${d.name} dream meaning compared across Jung, Freud, and Gestalt`}</caption>
            <thead>
              <tr class="border-b border-[#111420]/10 bg-[#EBEEF5]/70 text-[#111420]">
                <th scope="col" class="py-2.5 px-4 font-semibold whitespace-nowrap text-start">${isHe ? 'גישה קלינית' : 'Clinical Lens'}</th>
                <th scope="col" class="py-2.5 px-4 font-semibold text-start">${isHe ? 'תמצית הפירוש הפסיכולוגי' : 'Core Psychological Takeaway'}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#111420]/8 text-[#2B3346]">
              <tr>
                <th scope="row" class="py-3 px-4 font-semibold text-[#2E466E] whitespace-nowrap align-top text-start">${isHe ? 'קארל יונג' : 'Carl Jung'}</th>
                <td class="py-3 px-4 leading-relaxed">${esc(jungShort)}</td>
              </tr>
              <tr>
                <th scope="row" class="py-3 px-4 font-semibold text-[#2E466E] whitespace-nowrap align-top text-start">${isHe ? 'זיגמונד פרויד' : 'Sigmund Freud'}</th>
                <td class="py-3 px-4 leading-relaxed">${esc(freudShort)}</td>
              </tr>
              <tr>
                <th scope="row" class="py-3 px-4 font-semibold text-[#2B5C6B] whitespace-nowrap align-top text-start">${isHe ? 'תרפיית גשטאלט' : 'Gestalt Therapy'}</th>
                <td class="py-3 px-4 leading-relaxed">${esc(gestaltShort)}</td>
              </tr>${
                isHe && trad
                  ? `
              <tr>
                <th scope="row" class="py-3 px-4 font-semibold text-[#2B5C6B] whitespace-nowrap align-top text-start">מסורת ישראל וקבלה</th>
                <td class="py-3 px-4 leading-relaxed">${esc(tradShort)}</td>
              </tr>`
                  : ''
              }
            </tbody>
          </table>
        </div>
      </header>

      <!-- Interactive 1-Click Scenario Selector (Above-the-Fold Dwell-Time & Personalization Engine) -->
      <section class="dc-card rounded-3xl p-6 sm:p-8 border-2 border-[#2E466E]/20 space-y-5" aria-labelledby="scenario-matcher-heading">
        <div class="space-y-1">
          <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">${isHe ? 'אבחון מהיר לפי פרטי החלום · לחצו על התרחיש הקרוב ביותר' : 'MATCH YOUR EXACT DREAM SCENARIO · 1-CLICK READING'}</span>
          <h2 id="scenario-matcher-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0">
            ${isHe ? 'איך בדיוק הסמל הופיע אצלכם בלילה?' : 'Which Scenario Closest Matches Last Night’s Dream?'}
          </h2>
        </div>

        <div class="flex flex-wrap gap-2" role="group" aria-label="${isHe ? 'בחירת וריאציית חלום' : 'Choose dream variation'}">
          ${scenarioButtons}
        </div>

        <div id="active-scenario-card" class="rounded-2xl p-5 bg-[#F6F8FB] border border-[#2E466E]/20 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <strong id="active-scenario-title" class="text-sm sm:text-base text-[#111420]">${esc(firstVar.case)}</strong>
            <span class="px-2.5 py-0.5 rounded-full bg-[#2E466E]/10 text-[#2E466E] text-[11px] font-semibold shrink-0">${isHe ? 'פירוש ממוקד' : 'Tailored Lens'}</span>
          </div>
          <p id="active-scenario-meaning" class="text-sm text-[#2B3346] leading-relaxed m-0">${esc(firstVar.meaning)}</p>
          <div class="pt-1 flex flex-wrap items-center justify-between gap-3">
            <span class="text-xs text-[#6C768C]">${isHe ? 'רוצים לשלב את שאר הדמויות והרגשות מהחלום שלכם?' : 'Want to include the other people, rooms, or feelings from your dream?'}</span>
            <button type="button" onclick="focusComposerWithScenario()" class="btn-gold !py-2 !px-4 !text-xs sm:!text-sm cursor-pointer">
              <span>${isHe ? 'המשך לפירוש אישי מלא לתרחיש זה' : 'Personalize This Scenario Free'}</span>
              <span aria-hidden="true">${isHe ? '←' : '→'}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Three Clinical Lenses -->
      <section class="space-y-4" aria-labelledby="lenses-heading">
        <h2 id="lenses-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0">
          ${isHe ? 'שלוש זוויות קליניות מעמיקות על הסמל' : 'Three Depth-Psychology Perspectives'}
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="dc-card rounded-2xl p-6 space-y-2.5 border border-[#111420]/10">
            <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">${isHe ? '01 · קארל גוסטב יונג' : '01 · JUNGIAN ANALYSIS'}</span>
            <h3 class="font-headline text-xl text-[#111420] m-0">${isHe ? 'ארכיטיפים ותהליך הצמיחה' : 'Archetypes & Individuation'}</h3>
            <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(d.jung)}</p>
          </div>

          <div class="dc-card rounded-2xl p-6 space-y-2.5 border border-[#111420]/10">
            <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">${isHe ? '02 · זיגמונד פרויד' : '02 · FREUDIAN DREAM-WORK'}</span>
            <h3 class="font-headline text-xl text-[#111420] m-0">${isHe ? 'הרובד הגלוי והמשאלה הסמויה' : 'Manifest Plot & Latent Tension'}</h3>
            <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(d.freud)}</p>
          </div>

          <div class="dc-card rounded-2xl p-6 space-y-2.5 border border-[#111420]/10">
            <span class="text-xs font-bold text-[#2B5C6B] uppercase tracking-wider">${isHe ? '03 · גישת הגשטאלט' : '03 · GESTALT DIALOGUE'}</span>
            <h3 class="font-headline text-xl text-[#111420] m-0">${isHe ? 'מתן קול לסמל בחדר' : 'Speaking as the Dream Element'}</h3>
            <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(d.gestalt)}</p>
          </div>
        </div>
      </section>${
        isHe && trad
          ? `

      <!-- Traditional Jewish & Kabbalistic Symbolism vs Depth Psychology Bridge (Hebrew SEO) -->
      <section class="dc-card rounded-3xl p-6 sm:p-8 space-y-4 border border-[#111420]/10" aria-labelledby="tradition-bridge-heading">
        <div class="space-y-1">
          <span class="text-xs font-bold text-[#2B5C6B] uppercase tracking-wider">בין מסורת ישראל לפסיכולוגיית המעמקים</span>
          <h2 id="tradition-bridge-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0">
            ${esc(trad.phrase)}: מהמקורות והקבלה אל הפסיכולוגיה המודרנית
          </h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/10 space-y-1.5">
            <strong class="block text-xs font-bold text-[#2E466E]">במקורות, בתלמוד ובסמליות הקבלית</strong>
            <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(trad.tradition)}</p>
          </div>
          <div class="rounded-2xl p-4 sm:p-5 bg-[#F6F8FB] border border-[#111420]/10 space-y-1.5">
            <strong class="block text-xs font-bold text-[#2B5C6B]">המעבר לפסיכולוגיה ולהקשר האישי שלכם</strong>
            <p class="text-sm text-[#465066] leading-relaxed m-0">${esc(trad.bridge)}</p>
          </div>
        </div>
      </section>`
          : ''
      }

      <!-- Context Variations (Full Static Crawl Coverage) -->
      <section class="dc-card rounded-3xl p-6 sm:p-8 space-y-4 border border-[#111420]/10" aria-labelledby="variations-heading">
        <div>
          <span class="text-xs font-semibold text-[#2E466E] uppercase tracking-wider">${isHe ? 'הקשר אישי משנה את הפירוש' : 'CONTEXT CHANGES EVERYTHING'}</span>
          <h2 id="variations-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0 mt-1">
            ${isHe ? 'כל הווריאציות הנפוצות של החלום ומשמעותן' : 'Common Dream Variations & Nuances'}
          </h2>
        </div>
        <div class="grid grid-cols-1 gap-3">
          ${variationsRows}
        </div>
      </section>

      <!-- Morning Reflection Question (Chamber Noir) -->
      <section class="chamber-noir rounded-3xl p-6 sm:p-8 space-y-3 border border-[#111420]">
        <span class="font-mono-meta text-[#9DC0DF]">${isHe ? 'שאלת התבוננות להמשך היום' : 'MORNING REFLECTION QUESTION'}</span>
        <blockquote class="font-headline text-2xl sm:text-3xl text-white leading-snug m-0">
          "${esc(d.question)}"
        </blockquote>
      </section>

      <!-- Interactive Personal Dream Composer Handoff -->
      <section id="personal-composer-section" class="dc-card rounded-3xl p-6 sm:p-8 border-2 border-[#2E466E]/25 space-y-4" aria-labelledby="try-dream-heading">
        <div class="space-y-1">
          <span class="text-xs font-bold text-[#2E466E] uppercase tracking-wider">${isHe ? 'בדיקה אישית מיידית · ללא עלות' : 'INSTANT PERSONAL READING · FREE'}</span>
          <h2 id="try-dream-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0">
            ${isHe ? 'איך הסמל הזה הופיע בחלום האישי שלכם?' : 'How Did This Symbol Appear in Your Dream?'}
          </h2>
          <p class="text-sm text-[#465066] m-0">
            ${isHe ? 'אותו סמל אומר דבר שונה לכל חולם. ערכו את הפרטים מהלילה שלכם וקבלו זיהוי ארכיטיפ מיידי ופירוש מלא לפי יונג, פרויד וגשטאלט:' : 'The same symbol carries a unique meaning in every life. Edit the details from your night below to preview your personal archetype and full 3-lens reading:'}
          </p>
        </div>

        <form onsubmit="event.preventDefault(); launchPersonalSymbolReading();" class="space-y-3">
          <label for="symbol-dream-input" class="visually-hidden">${isHe ? 'תיאור החלום שלכם' : 'Describe your dream'}</label>
          <textarea id="symbol-dream-input" rows="3" class="w-full input-dream rounded-2xl px-4 py-3 text-sm sm:text-base leading-relaxed">${esc(d.draftStarter)}</textarea>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="text-xs text-[#6C768C]">${isHe ? 'פרטי ומוצפן · טעימת ארכיטיפ מיידית לפני הרשמה' : 'Private & encrypted · Instant archetype preview before sign-in'}</span>
            <button type="submit" class="btn-gold !py-2.5 !px-6 !text-sm">
              <span>${isHe ? 'לפירוש החלום האישי שלי' : 'Preview My Personal Reading'}</span>
              <span aria-hidden="true">${isHe ? '←' : '→'}</span>
            </button>
          </div>
        </form>
      </section>

      <!-- FAQ Section (Rich Snippet Schema) -->
      <section class="space-y-3.5" aria-labelledby="faq-heading">
        <h2 id="faq-heading" class="font-headline text-2xl sm:text-3xl text-[#111420] m-0">
          ${isHe ? 'שאלות נפוצות' : 'Frequently Asked Questions'}
        </h2>
        <div class="space-y-3">
          ${faqBlocks}
        </div>
      </section>

      <!-- Related Symbols -->
      <section class="space-y-4 pt-2 border-t border-[#111420]/10" aria-labelledby="related-heading">
        <div class="flex items-center justify-between gap-3">
          <h2 id="related-heading" class="font-headline text-2xl text-[#111420] m-0">
            ${isHe ? 'סמלים קרובים באטלס החלומות' : 'Related Dream Symbols'}
          </h2>
          <a href="${hubPath}" class="text-xs sm:text-sm font-semibold text-[#2E466E] hover:underline no-underline">
            ${isHe ? `לכל ${ALL_SYMBOLS.length} הסמלים באטלס ←` : `Browse all ${ALL_SYMBOLS.length} symbols →`}
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${relatedCards}
        </div>
      </section>

      <!-- Related Depth Essays (Bidirectional Topic-Cluster Authority) -->
      <section class="space-y-4 pt-2 border-t border-[#111420]/10" aria-labelledby="related-essays-heading">
        <div class="flex items-center justify-between gap-3">
          <h2 id="related-essays-heading" class="font-headline text-2xl text-[#111420] m-0">
            ${isHe ? 'מאמרי עומק קשורים על פסיכולוגיית החלום' : 'Related Depth-Psychology Essays'}
          </h2>
          <a href="${blogPath}" class="text-xs sm:text-sm font-semibold text-[#2E466E] hover:underline no-underline">
            ${isHe ? 'לכל המאמרים ←' : 'All essays →'}
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${relatedEssaysCards}
        </div>
      </section>
    </article>
  </main>

  <footer class="dc-footer"></footer>

  <script>
    var DREAM_SCENARIOS = ${scenariosJson};
    var BASE_DRAFT_STARTER = ${starterJson};
    var activeScenarioIdx = 0;

    window.selectDreamScenario = function(idx) {
      var item = DREAM_SCENARIOS[idx];
      if (!item) return;
      activeScenarioIdx = idx;
      document.querySelectorAll('.scenario-pill').forEach(function(btn) {
        btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-scenario-idx')) === idx ? 'true' : 'false');
      });
      var titleEl = document.getElementById('active-scenario-title');
      var meaningEl = document.getElementById('active-scenario-meaning');
      if (titleEl) titleEl.textContent = item.c;
      if (meaningEl) meaningEl.textContent = item.m;
      var inputEl = document.getElementById('symbol-dream-input');
      if (inputEl) {
        inputEl.value = BASE_DRAFT_STARTER + (item.c ? ' (' + item.c + ') ' : ' ');
      }
    };

    window.focusComposerWithScenario = function() {
      var item = DREAM_SCENARIOS[activeScenarioIdx];
      var inputEl = document.getElementById('symbol-dream-input');
      if (inputEl && item) {
        if (inputEl.value.indexOf(item.c) === -1) {
          inputEl.value = BASE_DRAFT_STARTER + ' (' + item.c + ') ';
        }
        document.getElementById('personal-composer-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function() { inputEl.focus(); }, 320);
      }
    };

    window.launchPersonalSymbolReading = function() {
      var val = (document.getElementById('symbol-dream-input')?.value || '').trim();
      if (val) {
        sessionStorage.setItem('pendingDreamDraft', val);
        localStorage.setItem('pendingDreamDraft', val);
        sessionStorage.setItem('instantTeaserAutoRun', '1');
      }
      window.location.href = '${homePath}?preview=1';
    };
  </script>
  <script type="module" src="/js/ui-shell.js?v=18"></script>
  <script src="/js/native-overrides.js?v=16"></script>
</body>
</html>`;
}

function buildAtlasHubHTML(lang) {
  const isHe = lang === 'he';
  const enUrl = `${SITE}/symbols/`;
  const heUrl = `${SITE}/he/symbols/`;
  const canonical = isHe ? heUrl : enUrl;
  const homePath = isHe ? '/he/' : '/';

  const title = isHe
    ? 'אטלס סמלי החלומות: מילון פירוש חלומות פסיכולוגי (יונג, פרויד וגשטאלט)'
    : 'Dream Symbol Atlas: Psychological Dream Dictionary (Jung, Freud & Gestalt)';
  const metaDesc = isHe
    ? `מילון פירוש חלומות מקיף בעברית: ${ALL_SYMBOLS.length} סמלי החלומות הנפוצים ביותר (שיניים, נחש, דלת, כלב, חתונה, מים, האקס ועוד) – השוואה בין מסורת ישראל והקבלה לבין יונג, פרויד וגשטאלט.`
    : `Explore clinical Jungian, Freudian, and Gestalt meanings for the ${ALL_SYMBOLS.length} most common dream symbols: teeth falling out, snakes, falling, ex-partners, blood, tidal waves, hidden rooms, and more.`;

  const fontHref = isHe
    ? 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Rubik:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'
    : 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Montserrat:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap';

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTermSet',
        '@id': `${canonical}#termset`,
        url: canonical,
        name: title,
        description: metaDesc,
        inLanguage: isHe ? 'he-IL' : 'en-US'
      },
      {
        '@type': 'CollectionPage',
        '@id': canonical,
        url: canonical,
        name: title,
        description: metaDesc,
        inLanguage: isHe ? 'he-IL' : 'en-US',
        isPartOf: { '@id': `${SITE}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: ALL_SYMBOLS.length,
          itemListElement: ALL_SYMBOLS.map((s, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: isHe ? s.he.name : s.en.name,
            url: isHe ? `${SITE}/he/symbols/${s.slug}/` : `${SITE}/symbols/${s.slug}/`
          }))
        }
      }
    ]
  };

  const categoryButtons = [
    `<button type="button" data-cat="all" aria-pressed="true" onclick="filterAtlasCategory('all')" class="atlas-cat-pill waking-state-pill cursor-pointer">${isHe ? `כל הסמלים (${ALL_SYMBOLS.length})` : `All Symbols (${ALL_SYMBOLS.length})`}</button>`,
    ...Object.entries(SYMBOL_CATEGORIES).map(
      ([catKey, labels]) =>
        `<button type="button" data-cat="${catKey}" aria-pressed="false" onclick="filterAtlasCategory('${catKey}')" class="atlas-cat-pill waking-state-pill cursor-pointer">${esc(labels[lang])}</button>`
    )
  ].join('\n');

  const symbolCards = ALL_SYMBOLS.map((sym) => {
    const d = isHe ? sym.he : sym.en;
    const catLabel = SYMBOL_CATEGORIES[sym.category]?.[lang] || '';
    const href = isHe ? `/he/symbols/${sym.slug}/` : `/symbols/${sym.slug}/`;
    const tradPhrase = isHe ? TRADITIONAL_HEBREW_LENS[sym.slug]?.phrase || '' : '';
    const searchBlob = `${d.name} ${d.title} ${d.archetype} ${d.summary} ${catLabel} ${tradPhrase}`.toLowerCase();
    return `
      <a href="${href}" data-cat="${sym.category}" data-search="${esc(searchBlob)}"
        class="atlas-card group dc-card dc-card-interactive rounded-3xl p-6 flex flex-col justify-between gap-4 border border-[#111420]/10 no-underline text-[#111420]">
        <div class="space-y-3">
          <div class="flex items-start justify-between gap-3">
            <span class="w-14 h-14 rounded-2xl bg-[#F6F8FB] border border-[#111420]/8 p-2 inline-flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(46,70,110,0.06)] group-hover:scale-105 transition-transform duration-300">
              <img src="/img/symbols/${sym.slug}.webp" alt="" width="44" height="44" loading="lazy" decoding="async" class="w-11 h-11 object-contain"/>
            </span>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[#2E466E]/10 text-[#2E466E] text-[11px] font-semibold">${esc(catLabel)}</span>
              <span class="material-symbols-outlined text-base text-[#6C768C] group-hover:text-[#2E466E] transition-colors" aria-hidden="true">${isHe ? 'north_west' : 'north_east'}</span>
            </div>
          </div>
          <div class="space-y-1.5 pt-0.5">
            <h2 class="font-headline text-2xl text-[#111420] m-0">${esc(d.name)}</h2>
            <p class="text-xs font-semibold text-[#2B5C6B] m-0">${esc(d.archetype)}</p>
            <p class="text-sm text-[#465066] leading-relaxed m-0 line-clamp-3">${esc(d.summary)}</p>
          </div>
        </div>
        <div class="pt-3 border-t border-[#111420]/8 flex items-center justify-between text-xs font-semibold text-[#2E466E]">
          <span>${isHe ? 'יונג · פרויד · גשטאלט' : 'Jung · Freud · Gestalt'}</span>
          <span>${isHe ? 'לפירוש המלא ←' : 'Read guide →'}</span>
        </div>
      </a>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="${isHe ? 'he' : 'en'}"${isHe ? ' dir="rtl"' : ''}>
<head>
  <script src="/js/app-router.js?v=10"></script>
  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-5QQXB6LT');</script>
  <!-- End Google Tag Manager -->
  <!-- Microsoft Clarity -->
  <script type="text/javascript">
    if (!window.clarity && !(window.Capacitor || (navigator.userAgent && navigator.userAgent.includes('Capacitor')))) {
      (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
      })(window, document, "clarity", "script", "zyapn20xxm");
    }
  </script>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <meta name="color-scheme" content="light"/>
  <meta name="google-site-verification" content="rxlrzAGYJ8qp3rSjZ-z_YzOgJtC9WUFFjq22l1RJMqw"/>
  <title>${esc(title)} | DreamCoach</title>
  <meta name="description" content="${esc(metaDesc)}"/>
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>
  <link rel="canonical" href="${canonical}"/>
  <link rel="alternate" hreflang="en" href="${enUrl}"/>
  <link rel="alternate" hreflang="he" href="${heUrl}"/>
  <link rel="alternate" hreflang="x-default" href="${enUrl}"/>
  <link rel="icon" href="/favicon.ico" sizes="48x48"/>
  <link rel="icon" type="image/png" sizes="48x48" href="/img/favicon-48x48.png"/>
  <link rel="icon" type="image/png" sizes="96x96" href="/img/favicon-96x96.png"/>
  <link rel="icon" type="image/png" sizes="192x192" href="/img/favicon-192x192.png"/>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content="DreamCoach"/>
  <meta property="og:locale" content="${isHe ? 'he_IL' : 'en_US'}"/>
  <meta property="og:locale:alternate" content="${isHe ? 'en_US' : 'he_IL'}"/>
  <meta property="og:title" content="${esc(title)} | DreamCoach"/>
  <meta property="og:description" content="${esc(metaDesc)}"/>
  <meta property="og:url" content="${canonical}"/>
  <meta property="og:image" content="${SITE}/img/og-lucid-dawn.jpg"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta name="twitter:title" content="${esc(title)} | DreamCoach"/>
  <meta name="twitter:description" content="${esc(metaDesc)}"/>
  <meta name="twitter:image" content="${SITE}/img/og-lucid-dawn.jpg"/>
  <script type="application/ld+json">${JSON.stringify(schemaGraph)}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="${fontHref}" rel="stylesheet"/>
  <link rel="stylesheet" href="/css/tailwind.min.css?v=13"/>
  <link rel="stylesheet" href="/css/dreamcoach.css?v=13"/>
</head>
<body class="min-h-screen flex flex-col selection:bg-[#2E466E]/15">
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5QQXB6LT" title="Google Tag Manager" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

  <header data-dc-shell class="dc-header">
    <div class="dc-header-inner">
      <div></div>
      <div class="dc-header-center">
        <a href="${homePath}" class="dc-brand">
          <img src="/img/logo-crescent.png" alt="" width="34" height="34" class="dc-brand-logo"/>
          <span class="dc-brand-text" dir="ltr"><strong>Dream</strong><span>Coach</span></span>
        </a>
      </div>
      <div></div>
    </div>
  </header>

  <main id="main-content" class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-9 text-start">

    <!-- Header -->
    <header class="space-y-4 max-w-3xl">
      <p class="text-xs font-bold text-[#2E466E] uppercase tracking-wider m-0">
        ${isHe ? 'מילון פסיכולוגיית המעמקים · ללא מיסטיקה שטחית' : 'CLINICAL DEPTH PSYCHOLOGY · ZERO SUPERSTITION'}
      </p>
      <h1 class="font-headline text-4xl sm:text-5xl text-[#111420] leading-tight m-0">
        ${isHe ? 'אטלס סמלי החלומות' : 'The Dream Symbol Atlas'}
      </h1>
      <p class="text-base sm:text-lg text-[#465066] leading-relaxed m-0">
        ${isHe
          ? `מדריך עומק ל-${ALL_SYMBOLS.length} סמלי החלומות הנפוצים ביותר בישראל ובעולם: השוואה בין קארל יונג, זיגמונד פרויד וגישת הגשטאלט לצד גשר למקורות ולסמליות הקבלית ("הרואה בחלום"), אבחון וריאציות אינטראקטיבי ושאלת התבוננות לחיי הערות.`
          : `Explore ${ALL_SYMBOLS.length} universal dream motifs decoded side by side through Carl Jung, Sigmund Freud, and Gestalt therapy, complete with interactive scenario matching and waking reflection prompts.`}
      </p>
    </header>

    <!-- Search & Category Filter -->
    <section class="dc-card rounded-3xl p-5 sm:p-6 border border-[#111420]/10 space-y-4" aria-label="${isHe ? 'חיפוש וסינון סמלים' : 'Search and filter symbols'}">
      <div class="relative">
        <label for="atlas-search" class="visually-hidden">${isHe ? 'חיפוש סמל חלום' : 'Search dream symbols'}</label>
        <input id="atlas-search" type="search" oninput="applyAtlasFilter()"
          placeholder="${isHe ? 'חפשו סמל (למשל: שיניים, נחש, אזעקה, מילואים, האקס, דם, מים, טיסה)...' : 'Search a symbol (e.g., teeth, snake, blood, ex, water, elevator, flight)...'}"
          class="w-full input-dream rounded-2xl px-4 py-3.5 text-sm sm:text-base"/>
      </div>
      <div class="flex flex-wrap gap-2">
        ${categoryButtons}
      </div>
    </section>

    <!-- Grid -->
    <section aria-live="polite">
      <div id="atlas-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        ${symbolCards}
      </div>
      <div id="atlas-empty" class="hidden dc-card rounded-3xl p-10 text-center space-y-3 max-w-lg mx-auto">
        <h2 class="font-headline text-2xl text-[#111420] m-0">${isHe ? 'הסמל שלך ייחודי לחלום שלך' : 'Your Dream Motif Is Personal'}</h2>
        <p class="text-sm text-[#465066] m-0">${isHe ? 'כתבו את החלום המלא בדף הבית וקבלו פירוש פסיכולוגי מדויק לסמל הספציפי שלכם.' : 'Describe your full dream on our morning desk for a tailored Jungian, Freudian, and Gestalt reading.'}</p>
        <a href="${homePath}" class="btn-gold">${isHe ? 'לפירוש חלום אישי ←' : 'Interpret My Specific Dream →'}</a>
      </div>
    </section>

    <!-- Bottom CTA -->
    <section class="chamber-noir rounded-3xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-[#111420]">
      <div class="space-y-2 max-w-xl">
        <span class="font-mono-meta text-[#9DC0DF]">${isHe ? 'מעבר למילון סמלים כללי' : 'BEYOND DICTIONARY DEFINITIONS'}</span>
        <h2 class="font-headline text-2xl sm:text-4xl text-white m-0">
          ${isHe ? 'אותו סמל אומר דבר אחר בכל סיפור חיים' : 'A Symbol Only Speaks Inside Your Full Dream'}
        </h2>
        <p class="text-sm text-[#F3F5F9]/80 leading-relaxed m-0">
          ${isHe ? 'כתבו או הקליטו את החלום שלכם וקבלו תוך שניות זיהוי ארכיטיפ אישי ופירוש מלא ביומן מוצפן.' : 'Write or dictate your dream from last night to preview your personal archetype and save 3 free full readings every month.'}
        </p>
      </div>
      <a href="${homePath}" class="btn-gold !bg-white !text-[#111420] hover:!bg-[#9DC0DF] shrink-0">
        <span>${isHe ? 'לכתיבת החלום שלי' : 'Try Personal Reading Free'}</span>
        <span aria-hidden="true">${isHe ? '←' : '→'}</span>
      </a>
    </section>

  </main>

  <footer class="dc-footer"></footer>

  <script>
    var activeAtlasCat = 'all';
    window.filterAtlasCategory = function(cat) {
      activeAtlasCat = cat;
      document.querySelectorAll('.atlas-cat-pill').forEach(function(btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-cat') === cat ? 'true' : 'false');
      });
      window.applyAtlasFilter();
    };
    window.applyAtlasFilter = function() {
      var q = (document.getElementById('atlas-search')?.value || '').trim().toLowerCase();
      var visible = 0;
      document.querySelectorAll('.atlas-card').forEach(function(card) {
        var matchCat = activeAtlasCat === 'all' || card.getAttribute('data-cat') === activeAtlasCat;
        var matchQuery = !q || (card.getAttribute('data-search') || '').indexOf(q) !== -1;
        var show = matchCat && matchQuery;
        card.classList.toggle('hidden', !show);
        if (show) visible++;
      });
      document.getElementById('atlas-empty')?.classList.toggle('hidden', visible > 0);
    };
  </script>
  <script type="module" src="/js/ui-shell.js?v=18"></script>
  <script src="/js/native-overrides.js?v=16"></script>
</body>
</html>`;
}

// Generate all 146 static files
let count = 0;
for (const lang of ['en', 'he']) {
  const baseDir = lang === 'he' ? path.join(PUBLIC_DIR, 'he', 'symbols') : path.join(PUBLIC_DIR, 'symbols');
  fs.mkdirSync(baseDir, { recursive: true });
  fs.writeFileSync(path.join(baseDir, 'index.html'), buildAtlasHubHTML(lang), 'utf8');
  count++;

  for (const sym of ALL_SYMBOLS) {
    const symDir = path.join(baseDir, sym.slug);
    fs.mkdirSync(symDir, { recursive: true });
    fs.writeFileSync(path.join(symDir, 'index.html'), buildSymbolPageHTML(sym, lang), 'utf8');
    count++;
  }
}

console.log(`Generated ${count} Dream Symbol Atlas static pages (${ALL_SYMBOLS.length} EN + ${ALL_SYMBOLS.length} HE + 2 Hubs).`);

// ─── Update public/sitemap.xml idempotently with all 146 Symbol Atlas URLs ───
const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
let sitemapRaw = fs.readFileSync(sitemapPath, 'utf8');
sitemapRaw = sitemapRaw.replace(/\s*<!-- DREAM_SYMBOL_ATLAS_START -->[\s\S]*?<!-- DREAM_SYMBOL_ATLAS_END -->/g, '');

const atlasUrlEntries = [
  `  <!-- DREAM_SYMBOL_ATLAS_START -->`,
  `  <url>
    <loc>${SITE}/symbols/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/symbols/"/>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/symbols/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/symbols/"/>
    <lastmod>2027-01-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`,
  `  <url>
    <loc>${SITE}/he/symbols/</loc>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/symbols/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/symbols/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/symbols/"/>
    <lastmod>2027-01-02</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`,
  ...ALL_SYMBOLS.flatMap((s) => [
    `  <url>
    <loc>${SITE}/symbols/${s.slug}/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/symbols/${s.slug}/"/>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/symbols/${s.slug}/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/symbols/${s.slug}/"/>
    <lastmod>2027-01-02</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
    `  <url>
    <loc>${SITE}/he/symbols/${s.slug}/</loc>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/symbols/${s.slug}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/symbols/${s.slug}/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/symbols/${s.slug}/"/>
    <lastmod>2027-01-02</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
  ]),
  `  <!-- DREAM_SYMBOL_ATLAS_END -->`
].join('\n');

sitemapRaw = sitemapRaw.replace('</urlset>', `${atlasUrlEntries}\n</urlset>`);
fs.writeFileSync(sitemapPath, sitemapRaw, 'utf8');
console.log(`Updated public/sitemap.xml with ${ALL_SYMBOLS.length * 2 + 2} bilingual Symbol Atlas URLs.`);

// ─── Update public/llms.txt with Dream Symbol Atlas Index for AI Citations ───
const llmsPath = path.join(PUBLIC_DIR, 'llms.txt');
let llmsRaw = fs.readFileSync(llmsPath, 'utf8');
llmsRaw = llmsRaw.replace(/\n## Clinical Dream Symbol Atlas[\s\S]*?(?=\n## Extended Reference)/g, '');

const llmsAtlasSection = `\n## Clinical Dream Symbol Atlas (${ALL_SYMBOLS.length} Bilingual Guides — Jungian, Freudian & Gestalt)
- [Dream Symbol Atlas Hub (English)](${SITE}/symbols/)
- [אטלס סמלי החלומות — מילון פירוש חלומות פסיכולוגי (עברית)](${SITE}/he/symbols/)
${ALL_SYMBOLS.map((s) => `- [${s.en.name} / ${s.he.name}](${SITE}/symbols/${s.slug}/) · [גרסה בעברית](${SITE}/he/symbols/${s.slug}/): ${s.en.archetype} — ${s.en.tension}.`).join('\n')}
`;

llmsRaw = llmsRaw.replace('\n## Extended Reference', `${llmsAtlasSection}\n## Extended Reference`);
fs.writeFileSync(llmsPath, llmsRaw, 'utf8');
console.log('Updated public/llms.txt with full 72-symbol Dream Symbol Atlas directory.');
