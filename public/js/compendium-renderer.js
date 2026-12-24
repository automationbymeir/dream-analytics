// compendium-renderer.js — Dynamic Fine-Art Hardcover & Multi-Spread Renderer for DreamCoach Editions
import { db, fns } from './firebase-config.js';
import { initAuthGuard, isPro, getUserData } from './auth.js';
import { showToast, escapeHTML } from './ui-shell.js?v=10';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/9.22.2/firebase-functions.js';

const SAMPLE_COMPENDIUM = {
  he: {
    lang: 'he',
    period: 'quarter',
    volumeLabel: 'SAMPLE EDITION · Q4 2026',
    dreamerName: 'מהדורה לדוגמה',
    totalDreams: 19,
    coverImageUrl: '/img/surreal-dawn-horizon.jpg',
    editionTitle: 'מעברים על קו המים',
    editionSubtitle: 'תשעה-עשר לילות מתועדים, שלושה סמלים מובילים ומסע אחד של בהירות',
    periodLabel: 'אנתולוגיה רבעונית אישית · תצוגה לדוגמה',
    forewordTitle: 'מהתבוננות זהירה אל תנועה שקטה',
    forewordParagraphs: [
      'כאשר קוראים ברצף את החלומות שתועדו לאורך הרבעון, מתגלה קו עלילה עקבי שקשה להבחין בו מתוך חלום בודד. בתחילת התקופה הופיעו מחיצות זכוכית, מרפסות גבוהות ורציפי רכבת שבהם עמדת כצופה מהצד מול תנועה מהירה.',
      'נקודת המפנה נרשמה באמצע התקופה: לראשונה ירדת במדרגות אבן רחבות אל תוך מים רדודים וצלולים ללא תחושת דחיפות. לקראת סוף הרבעון כבר חלמת על חדרים מוארים נוספים שנפתחים מתוך הבית הקיים ועל מעבר בטוח דרך שער אבן פתוח.'
    ],
    metrics: {
      clarityShift: '+38%',
      clarityCaption: 'עלייה מדורגת בבהירות הבוקר',
      topMotif: 'שערי אבן ומים',
      dayResidueNote: 'לילות שקדמו להם ערבים שקטים ללא מסכים הניבו זכירת חלום מפורטת פי 2.1 ותחושת הקלה מובהקת ביקיצה.'
    },
    featuredDreams: [
      {
        date: '19 בדצמבר 2026',
        chapterTitle: 'שער האבן במים הרדודים',
        narrative: 'טיילתי יחף לאורך חוף שקט מאוד בשעת זריחה בהירה. כמה מטרים בתוך המים הרדודים עמד משקוף אבן לבן ונקי, בלי קירות סביבו ובלי דלת. המים הגיעו רק עד הקרסוליים והיו שקופים כמו מראה, כך שראיתי בבירור את אבני הריצוף מתחתיהם. נשמתי עמוק, צעדתי דרכו והרגשתי הקלה גדולה.',
        imageUrl: '/img/surreal-dawn-horizon.jpg',
        jungLens: 'שער ללא קירות וללא מנעול בלב מים שקופים מסמל מעבר תודעתי שכבר אינו חסום מבחוץ. המים הרדודים מאפשרים מגע ישיר עם הרגש מבלי לטבוע בו.',
        freudLens: 'ההשתהות הקצרה לפני שער פתוח חושפת הרגל מוכר של בדיקת יתר לפני מחויבות, והצעד קדימה מבטא שחרור מהצורך בערבויות נוספות.',
        gestaltLens: 'מתוך הדיאלוג עם שער האבן: הקרקע מתחת למים כבר יציבה וגלויה, הגיע הזמן לאשר את ההחלטה גם במציאות היומיומית.',
        pullQuote: 'כשהמים שקופים ורואים את אבני הריצוף, אין צורך בעוד גשר.'
      }
    ],
    symbolLexicon: [
      {
        title: 'מים רדודים ושקופים',
        count: 7,
        personalMeaning: 'אצלך אינם מסמלים הצפה רגשית, אלא מרחב בטוח לבחינת החלטות גדולות בקצב רגוע.',
        imageUrl: '/img/surreal-dawn-horizon.jpg'
      },
      {
        title: 'דלת לא נעולה / חדר מואר נוסף',
        count: 5,
        personalMeaning: 'מופיע בשבועות שבהם מתחילה יוזמה חדשה, כביטוי ליכולת שכבר הבשילה ומחכה למימוש.',
        imageUrl: '/img/oneiric-portal.jpg'
      },
      {
        title: 'תחנת רכבת מוארת',
        count: 4,
        personalMeaning: 'נורת הבקרה האישית לימי עומס יתר, שהפכה בסוף הרבעון מאיחור להמתנה נינוחה על הרציף.',
        imageUrl: '/img/oneiric-depths.jpg'
      }
    ],
    lucidSign: {
      title: 'משקופי אבן ומדרגות היורדות למים',
      summary: 'מוטיב זה הופיע ב-43% מחלומות התקופה ומשמש כעוגן לבדיקת מציאות עדינה בכל מעבר בדלת מרכזית במהלך היום.'
    },
    irtSummary: {
      oldPattern: 'המעלית שמאיצה למעלה ללא עצירה בקומה הנכונה בימים עמוסים.',
      newResolution: 'לחיצה שקטה על כפתור העצירה ויציאה למרפסת גג מוארת באור בוקר בקצב אישי.'
    },
    closingQuestions: [
      'איזה חדר נוסף שכבר התגלה בחלומות התקופה ראוי לקבל שעה קבועה ביומן השבועי שלך?',
      'היכן אתה עדיין עומד שלושה צעדים לפני שער פתוח, למרות שהמים כבר שקופים והקרקע יציבה?',
      'מהו סימן האזהרה השקט שלך בערות לפני שמוטיב העומס מתעורר בלילה?'
    ]
  },
  en: {
    lang: 'en',
    period: 'quarter',
    volumeLabel: 'SAMPLE EDITION · Q4 2026',
    dreamerName: 'Sample Edition',
    totalDreams: 19,
    coverImageUrl: '/img/surreal-dawn-horizon.jpg',
    editionTitle: 'Thresholds at Low Tide',
    editionSubtitle: 'Nineteen recorded nights, three guiding motifs, and one season of waking clarity',
    periodLabel: 'Personal Quarterly Anthology · Sample Preview',
    forewordTitle: 'From Guarded Observation to Quiet Motion',
    forewordParagraphs: [
      'Read together across ninety days, nineteen individual dream entries reveal a coherent psychological arc invisible from any single night. Early in the quarter, glass balconies, elevated platforms, and departing trains placed you as a careful observer watching swift movement from a safe distance.',
      'The turning point arrived mid-quarter: for the first time, wide limestone steps led directly into shallow, mirror-clear water without urgency. By the final weeks, hidden sunlit rooms opened inside familiar homes and freestanding stone doorways invited unhurried passage.'
    ],
    metrics: {
      clarityShift: '+38%',
      clarityCaption: 'Steady rise in morning recall clarity',
      topMotif: 'Stone Thresholds & Water',
      dayResidueNote: 'Nights preceded by quiet screen-free evenings produced 2.1x richer recall and measurably calmer waking emotion.'
    },
    featuredDreams: [
      {
        date: 'December 19, 2026',
        chapterTitle: 'The Limestone Frame in Shallow Water',
        narrative: 'I walked barefoot along a still coastal shoreline at first light. A few yards into ankle-deep water stood a clean white limestone doorway with no walls and no lock. The water was transparent enough to show every stone beneath my feet. I paused three steps before it, breathed deeply, and walked through with profound relief.',
        imageUrl: '/img/surreal-dawn-horizon.jpg',
        jungLens: 'An unlocked threshold standing in clear, shallow water marks an inner transition no longer obstructed from the outside. You meet emotion directly without being submerged.',
        freudLens: 'Pausing three paces before a doorless frame reflects a familiar habit of double-checking before committing; stepping through fulfills the wish to trust visible ground.',
        gestaltLens: 'Speaking as the Stone Frame: I hold no lock and no barrier. Where in waking life is the ground already clear beneath your feet?',
        pullQuote: 'When the water is clear enough to see the stones below, no extra bridge is needed.'
      }
    ],
    symbolLexicon: [
      {
        title: 'Mirror-Shallow Water',
        count: 7,
        personalMeaning: 'In your private lexicon, water rarely signals overwhelm; it marks a grounded space for weighing major decisions calmly.',
        imageUrl: '/img/surreal-dawn-horizon.jpg'
      },
      {
        title: 'Unlocked Door / Hidden Sunlit Room',
        count: 5,
        personalMeaning: 'Appears consistently ahead of new creative chapters, pointing to capacities already matured and awaiting schedule space.',
        imageUrl: '/img/oneiric-portal.jpg'
      },
      {
        title: 'Sunlit Railway Platform',
        count: 4,
        personalMeaning: 'Your early workload gauge, shifting late in the quarter from missed trains to unhurried waiting on a quiet platform.',
        imageUrl: '/img/oneiric-depths.jpg'
      }
    ],
    lucidSign: {
      title: 'Limestone Doorways & Steps Meeting Water',
      summary: 'Present in 43% of your entries this season. Use physical doorways during waking hours as a gentle reality-check anchor.'
    },
    irtSummary: {
      oldPattern: 'An elevator accelerating past your floor during high-workload weeks.',
      newResolution: 'Pressing the quiet stop button and stepping out onto a sunlit rooftop terrace at your own pace.'
    },
    closingQuestions: [
      'Which newly discovered sunlit room from this season deserves a dedicated hour on your weekly calendar?',
      'Where are you still pausing three steps before an open threshold even though the ground beneath is clear?',
      'What is your earliest waking cue before overcommitment awakens the departing-train motif?'
    ]
  }
};

const UI_COPY = {
  he: {
    coverPill: 'כריכה · שער המהדורה',
    forewordPill: 'עמ׳ 02–03 · פתח דבר ומפת הרגש',
    dreamPillPrefix: 'כפולת חלום',
    lexiconPill: 'אטלס הסמלים ו-IRT',
    colophonPill: 'מצפן להמשך וחותם',
    ownerPrefix: 'נערך ונחתם מתוך היומן האישי של',
    forewordHeaderRight: 'פתח דבר אישי',
    forewordKicker: 'הסיפור הפנימי של התקופה שלך',
    tocHeading: 'מבנה המהדורה',
    toc1: 'פרק א׳ · מפת הרגש והיקיצה',
    toc2: 'פרק ב׳ · החלומות המכוננים (מאוירים)',
    toc3: 'פרק ג׳ · אטלס הסמלים האישי ו-IRT',
    toc4: 'פרק ד׳ · מצפן לתקופה הבאה וחותם',
    metricsHeader: 'פרק א׳ · כרוניקה רגשית',
    m1Label: 'חלומות במהדורה',
    m2Label: 'מגמת בהירות',
    m3Label: 'מוטיב מוביל',
    chartTitle: 'מגמת שלווה ובהירות מול דריכות לאורך התקופה',
    chartCalm: 'שלווה ובהירות',
    chartTension: 'דריכות ועומס',
    chartStart: 'תחילת התקופה',
    chartMid: 'אמצע התקופה',
    chartEnd: 'סיום התקופה',
    dayResidueTitle: 'הצלבת "שאריות היום" הבולטת במהדורה',
    dreamHeaderLeft: 'קריאת עומק משולשת · יונג · פרויד · גשטאלט',
    dreamCaption: 'איור ורישום מתוך יומן החלומות האישי שלך ב-DreamCoach',
    jungTitle: '01 · הזווית היונגיאנית',
    freudTitle: '02 · הזווית הפרוידיאנית ושאריות היום',
    gestaltTitle: '03 · גשטאלט וחיבור לערות',
    pullQuoteLabel: 'משפט המפתח שנשמר מהחלום',
    lexHeaderRight: 'פרק ג׳ · אטלס הסמלים האישי',
    lexHeading: 'הסמלים שעיצבו את התקופה',
    dreamsWord: 'חלומות',
    lexHeaderLeft: 'חלימה צלולה ושחרור דפוסים',
    lucidBoxLabel: 'סימן החלום האישי שלך (Dream Sign)',
    irtBoxLabel: 'שינוי דפוס / שכתוב מודע (IRT)',
    colophonHeader: 'פרק ד׳ · חותם המהדורה',
    colophonKicker: 'שלוש שאלות לקחת איתך להמשך',
    colophonTitle: 'מה שהלילה ביקש להזכיר ליום',
    colophonNotePrefix: 'מהדורה זו הופקה באופן פרטי ומוצפן מתוך יומן החלומות של',
    prevBtn: '→ העמוד הקודם',
    nextOpenBtn: 'פתיחת הספר ודפדוף ←',
    nextSpreadBtn: 'הכפולה הבאה ←',
    backCoverBtn: 'חזרה לכריכה ↺',
    viewCounter: (cur, tot) => `תצוגה ${cur} מתוך ${tot}`,
    genSuccess: 'מהדורת ספר החלומות האישית שלך מוכנה!',
    emptyErr: 'תעדו לפחות חלום אחד ביומן כדי להפיק את ספר החלומות האישי שלכם.'
  },
  en: {
    coverPill: 'Cover · Title Plate',
    forewordPill: 'pp. 02–03 · Foreword & Cadence',
    dreamPillPrefix: 'Dream Spread',
    lexiconPill: 'Symbol Lexicon & IRT',
    colophonPill: 'Closing Compass',
    ownerPrefix: 'Curated from the private dream journal of',
    forewordHeaderRight: 'EDITORIAL FOREWORD',
    forewordKicker: 'THE INNER ARC OF YOUR SEASON',
    tocHeading: 'EDITION CONTENTS',
    toc1: 'Part I · Emotional & Waking Cadence',
    toc2: 'Part II · Foundational Illustrated Dreams',
    toc3: 'Part III · Personal Symbol Lexicon & IRT',
    toc4: 'Part IV · Compass for the Next Season',
    metricsHeader: 'PART I · EMOTIONAL CHRONICLE',
    m1Label: 'Dreams Included',
    m2Label: 'Clarity Shift',
    m3Label: 'Leading Motif',
    chartTitle: 'Waking Clarity & Calm vs. Tension Across the Period',
    chartCalm: 'Clarity & Calm',
    chartTension: 'Tension & Load',
    chartStart: 'Early',
    chartMid: 'Midpoint',
    chartEnd: 'Recent',
    dayResidueTitle: 'KEY WAKING DAY-RESIDUE CORRELATION',
    dreamHeaderLeft: 'THREE-SCHOOL DEPTH READING · JUNG · FREUD · GESTALT',
    dreamCaption: 'Archived dream plate & verbatim morning narrative from DreamCoach',
    jungTitle: '01 · JUNGIAN ARCHETYPAL LENS',
    freudTitle: '02 · FREUDIAN & DAY-RESIDUE LENS',
    gestaltTitle: '03 · GESTALT WAKING INQUIRY',
    pullQuoteLabel: 'KEY TAKEAWAY DISTILLED FROM THIS DREAM',
    lexHeaderRight: 'PART III · PERSONAL SYMBOL LEXICON',
    lexHeading: 'The Motifs That Shaped Your Season',
    dreamsWord: 'dreams',
    lexHeaderLeft: 'LUCID CUE & PATTERN RESOLUTION',
    lucidBoxLabel: 'YOUR PERSONAL LUCID DREAM SIGN',
    irtBoxLabel: 'PATTERN SHIFT & BEDTIME RE-SCRIPTING (IRT)',
    colophonHeader: 'PART IV · COLOPHON & COMPASS',
    colophonKicker: 'THREE QUESTIONS FOR YOUR NEXT SEASON',
    colophonTitle: 'What the Night Asked the Day to Remember',
    colophonNotePrefix: 'Privately typeset from the encrypted DreamCoach journal of',
    prevBtn: '← Previous Spread',
    nextOpenBtn: 'Open Book & Flip →',
    nextSpreadBtn: 'Next Spread →',
    backCoverBtn: 'Back to Cover ↺',
    viewCounter: (cur, tot) => `Spread ${cur} of ${tot}`,
    genSuccess: 'Your bespoke Dream Book edition is ready!',
    emptyErr: 'Record at least one dream in your journal to publish your personalized Dream Book.'
  }
};

export function initCompendiumPage({ isHe = false }) {
  const c = isHe ? UI_COPY.he : UI_COPY.en;
  let activeCompendium = null;
  let currentSpreadIdx = 0;
  let totalSpreads = 5;
  let selectedPeriod = 'quarter';

  const tabsContainer = document.getElementById('spreadTabs');
  const stageContainer = document.getElementById('bookStageContainer');
  const loadingBox = document.getElementById('bookGeneratingBox');
  const emptyBox = document.getElementById('bookEmptyDreamsBox');
  const freeBanner = document.getElementById('freeSampleBanner');
  const proToolbar = document.getElementById('proEditionToolbar');
  const prevBtn = document.getElementById('prevSpreadBtn');
  const nextBtn = document.getElementById('nextSpreadBtn');
  const counterEl = document.getElementById('spreadCounter');

  function buildBookSpreadsHTML(book) {
    const featured = Array.isArray(book.featuredDreams) && book.featuredDreams.length > 0
      ? book.featuredDreams
      : SAMPLE_COMPENDIUM[isHe ? 'he' : 'en'].featuredDreams;

    const pillLabels = [
      c.coverPill,
      c.forewordPill,
      ...featured.map((_, idx) => `${c.dreamPillPrefix} ${idx + 1}`),
      c.lexiconPill,
      c.colophonPill
    ];
    totalSpreads = pillLabels.length;

    tabsContainer.innerHTML = pillLabels.map((lbl, idx) => `
      <button type="button" role="tab" data-spread-tab="${idx}" aria-selected="${idx === 0 ? 'true' : 'false'}" class="spread-pill">
        <span>${escapeHTML(lbl)}</span>
      </button>
    `).join('');

    tabsContainer.querySelectorAll('button[data-spread-tab]').forEach((btn) => {
      btn.addEventListener('click', () => showSpread(Number(btn.dataset.spreadTab)));
    });

    const pageCountEstimate = Math.max(12, featured.length * 4 + 10);
    const spreads = [];

    // 0. Hardcover Cover
    spreads.push(`
      <section data-spread-view="0" class="book-spread-view py-2">
        <div class="book-cover-object">
          <div class="border border-[#141722]/15 p-6 sm:p-8 space-y-6">
            <div class="flex items-center justify-between border-b border-[#141722]/12 pb-3.5">
              <div class="flex items-center gap-2">
                <img src="/img/logo-crescent.png" alt="" class="w-5 h-5 object-contain"/>
                <span class="text-[11px] font-semibold tracking-wider text-[#141722]" dir="ltr">DREAMCOACH EDITIONS</span>
              </div>
              <span class="font-mono text-[11px] text-[#5C6373]" dir="ltr">${escapeHTML(book.volumeLabel || 'EDITION 2026')}</span>
            </div>

            <div class="text-center space-y-2 py-2">
              <p class="text-[11px] font-semibold tracking-wide text-[#2E466E] m-0">${escapeHTML(book.periodLabel || '')}</p>
              <h2 class="font-book-serif text-3xl sm:text-[40px] font-bold text-[#141722] leading-tight m-0">
                ${escapeHTML(book.editionTitle || '')}
              </h2>
              <p class="text-xs text-[#5C6373] m-0">${escapeHTML(book.editionSubtitle || '')}</p>
            </div>

            <div class="p-2 bg-white border border-[#141722]/12 shadow-sm">
              <img src="${escapeHTML(book.coverImageUrl || '/img/surreal-dawn-horizon.jpg')}" alt="" class="w-full aspect-[4/3] object-cover block"/>
            </div>

            <div class="pt-3 border-t border-[#141722]/12 flex items-end justify-between text-xs">
              <div>
                <span class="block text-[10px] text-[#5C6373]">${c.ownerPrefix}</span>
                <strong class="text-sm font-book-serif text-[#141722]">${escapeHTML(book.dreamerName || '')}</strong>
              </div>
              <div class="text-end" dir="ltr">
                <span class="block font-mono text-[10px] text-[#5C6373]">${pageCountEstimate} PAGES · ARCHIVAL</span>
                <span class="text-[11px] font-semibold text-[#2E466E]">${escapeHTML(book.totalDreams || 1)} Dreams</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    `);

    // 1. Foreword & Emotional Cadence (pp. 02-03)
    const fwParas = (book.forewordParagraphs || []).map((p) => `<p class="m-0">${escapeHTML(p)}</p>`).join('');
    spreads.push(`
      <section data-spread-view="1" hidden class="book-spread-view">
        <div class="book-spread-frame grid grid-cols-1 lg:grid-cols-2 min-h-[580px]">
          <div class="book-page-start p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div class="space-y-5">
              <div class="book-folio-header">
                <span dir="ltr">DREAMCOACH EDITIONS</span>
                <span>${c.forewordHeaderRight}</span>
              </div>
              <div class="space-y-2 pt-1">
                <span class="text-xs font-semibold text-[#2E466E]">${c.forewordKicker}</span>
                <h2 class="font-book-serif text-2xl sm:text-3xl text-[#141722] font-bold m-0">${escapeHTML(book.forewordTitle || '')}</h2>
              </div>
              <div class="space-y-3.5 text-[14.5px] text-[#222736] leading-[1.78]">
                ${fwParas}
              </div>
              <div class="pt-4 border-t border-[#141722]/12 space-y-2">
                <span class="block text-xs font-bold text-[#141722]">${c.tocHeading}</span>
                <div class="space-y-1.5 text-xs text-[#465066]">
                  <div class="flex justify-between border-b border-dotted border-[#141722]/15 pb-1"><span>${c.toc1}</span><span class="font-mono">03</span></div>
                  <div class="flex justify-between border-b border-dotted border-[#141722]/15 pb-1"><span>${c.toc2}</span><span class="font-mono">04</span></div>
                  <div class="flex justify-between border-b border-dotted border-[#141722]/15 pb-1"><span>${c.toc3}</span><span class="font-mono">${String(4 + featured.length * 2).padStart(2, '0')}</span></div>
                  <div class="flex justify-between pb-1"><span>${c.toc4}</span><span class="font-mono">${String(6 + featured.length * 2).padStart(2, '0')}</span></div>
                </div>
              </div>
            </div>
            <div class="book-folio-footer">
              <span class="font-mono font-semibold text-[#141722]">02</span>
              <span>${escapeHTML(book.editionTitle || '')}</span>
            </div>
          </div>

          <div class="book-page-end p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div class="space-y-6">
              <div class="book-folio-header">
                <span>${c.metricsHeader}</span>
                <span dir="ltr">${escapeHTML(book.volumeLabel || '')}</span>
              </div>

              <div class="grid grid-cols-3 gap-3">
                <div class="p-3.5 bg-white/80 border border-[#141722]/12 rounded-lg">
                  <span class="block text-[11px] text-[#5C6373]">${c.m1Label}</span>
                  <strong class="font-book-serif text-2xl text-[#141722]">${escapeHTML(book.totalDreams || 1)}</strong>
                </div>
                <div class="p-3.5 bg-white/80 border border-[#141722]/12 rounded-lg">
                  <span class="block text-[11px] text-[#5C6373]">${c.m2Label}</span>
                  <strong class="font-book-serif text-2xl text-[#2B5C6B]">${escapeHTML(book.metrics?.clarityShift || '+32%')}</strong>
                </div>
                <div class="p-3.5 bg-white/80 border border-[#141722]/12 rounded-lg">
                  <span class="block text-[11px] text-[#5C6373]">${c.m3Label}</span>
                  <strong class="text-xs font-bold text-[#141722] block mt-1.5 leading-snug">${escapeHTML(book.metrics?.topMotif || '')}</strong>
                </div>
              </div>

              <div class="p-5 bg-white/85 border border-[#141722]/12 rounded-xl space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[#141722]">${c.chartTitle}</span>
                  <div class="flex items-center gap-3 text-[11px]">
                    <span class="flex items-center gap-1"><i class="inline-block w-2.5 h-0.5 bg-[#2E466E]"></i> ${c.chartCalm}</span>
                    <span class="flex items-center gap-1"><i class="inline-block w-2.5 h-0.5 bg-[#C4684F]"></i> ${c.chartTension}</span>
                  </div>
                </div>
                <svg viewBox="0 0 420 140" class="w-full h-36 overflow-visible" aria-hidden="true">
                  <line x1="20" y1="25" x2="400" y2="25" stroke="#141722" stroke-opacity="0.08" stroke-dasharray="3 3"/>
                  <line x1="20" y1="70" x2="400" y2="70" stroke="#141722" stroke-opacity="0.08" stroke-dasharray="3 3"/>
                  <line x1="20" y1="115" x2="400" y2="115" stroke="#141722" stroke-opacity="0.14"/>
                  <path d="M 30 46 C 110 52, 170 72, 235 84 C 300 96, 345 100, 390 104" fill="none" stroke="#C4684F" stroke-width="2" stroke-dasharray="4 3"/>
                  <path d="M 30 96 C 105 88, 165 68, 235 50 C 300 35, 345 31, 390 24" fill="none" stroke="#2E466E" stroke-width="2.5"/>
                  <circle cx="30" cy="96" r="3.5" fill="#2E466E"/>
                  <circle cx="210" cy="56" r="3.5" fill="#2E466E"/>
                  <circle cx="390" cy="24" r="4" fill="#2B5C6B"/>
                  <text x="${isHe ? 380 : 40}" y="132" font-size="10" fill="#5C6373" text-anchor="middle">${c.chartStart}</text>
                  <text x="210" y="132" font-size="10" fill="#5C6373" text-anchor="middle">${c.chartMid}</text>
                  <text x="${isHe ? 40 : 380}" y="132" font-size="10" fill="#5C6373" text-anchor="middle">${c.chartEnd}</text>
                </svg>
              </div>

              <div class="p-4 border-s-2 border-[#2E466E] bg-white/65 space-y-1">
                <span class="text-[11px] font-bold text-[#2E466E]">${c.dayResidueTitle}</span>
                <p class="text-xs text-[#222736] leading-relaxed m-0">${escapeHTML(book.metrics?.dayResidueNote || '')}</p>
              </div>
            </div>

            <div class="book-folio-footer">
              <span>${escapeHTML(book.metrics?.clarityCaption || '')}</span>
              <span class="font-mono font-semibold text-[#141722]">03</span>
            </div>
          </div>
        </div>
      </section>
    `);

    // 2..N. Featured Dream Spreads
    featured.forEach((fd, idx) => {
      const spreadIndex = 2 + idx;
      const pRight = String(4 + idx * 2).padStart(2, '0');
      const pLeft = String(5 + idx * 2).padStart(2, '0');
      const excerpt = String(fd.narrative || '').slice(0, 520) + (String(fd.narrative || '').length > 520 ? '…' : '');
      spreads.push(`
        <section data-spread-view="${spreadIndex}" hidden class="book-spread-view">
          <div class="book-spread-frame grid grid-cols-1 lg:grid-cols-2 min-h-[580px]">
            <div class="book-page-start p-7 sm:p-10 flex flex-col justify-between space-y-5">
              <div class="space-y-4">
                <div class="book-folio-header">
                  <span>${c.dreamPillPrefix} ${idx + 1}</span>
                  <span>${escapeHTML(fd.date || '')}</span>
                </div>
                <div class="p-2 bg-white border border-[#141722]/12">
                  <img src="${escapeHTML(fd.imageUrl || '/img/surreal-dawn-horizon.jpg')}" alt="" class="w-full aspect-[16/10] object-cover block"/>
                </div>
                <p class="text-[11px] text-[#5C6373] italic m-0">${c.dreamCaption}</p>
                <div class="pt-1 space-y-2">
                  <h3 class="font-book-serif text-2xl font-bold text-[#141722] m-0">${escapeHTML(fd.chapterTitle || '')}</h3>
                  <blockquote dir="auto" class="m-0 text-[14.5px] text-[#141722] leading-[1.8] font-book-serif border-s-2 border-[#C4684F] ps-4">
                    "${escapeHTML(excerpt)}"
                  </blockquote>
                </div>
              </div>
              <div class="book-folio-footer">
                <span class="font-mono font-semibold text-[#141722]">${pRight}</span>
                <span>${escapeHTML(book.editionTitle || '')}</span>
              </div>
            </div>

            <div class="book-page-end p-7 sm:p-10 flex flex-col justify-between space-y-5">
              <div class="space-y-4">
                <div class="book-folio-header">
                  <span>${c.dreamHeaderLeft}</span>
                </div>
                <div class="space-y-3">
                  <div class="p-4 bg-white/80 border border-[#141722]/10 rounded-lg space-y-1">
                    <span class="text-[11px] font-bold text-[#2E466E]">${c.jungTitle}</span>
                    <p class="text-xs sm:text-[13.5px] text-[#222736] leading-relaxed m-0">${escapeHTML(fd.jungLens || '')}</p>
                  </div>
                  <div class="p-4 bg-white/80 border border-[#141722]/10 rounded-lg space-y-1">
                    <span class="text-[11px] font-bold text-[#2E466E]">${c.freudTitle}</span>
                    <p class="text-xs sm:text-[13.5px] text-[#222736] leading-relaxed m-0">${escapeHTML(fd.freudLens || '')}</p>
                  </div>
                  <div class="p-4 bg-white/80 border border-[#141722]/10 rounded-lg space-y-1">
                    <span class="text-[11px] font-bold text-[#2B5C6B]">${c.gestaltTitle}</span>
                    <p class="text-xs sm:text-[13.5px] text-[#222736] leading-relaxed m-0">${escapeHTML(fd.gestaltLens || '')}</p>
                  </div>
                </div>
                <div class="dark-pullquote p-4 rounded-lg bg-[#141722] text-[#FAF8F4] space-y-1">
                  <span class="text-[10px] font-semibold tracking-wider text-[#9DC0DF]">${c.pullQuoteLabel}</span>
                  <p class="font-book-serif text-base text-white m-0">"${escapeHTML(fd.pullQuote || '')}"</p>
                </div>
              </div>
              <div class="book-folio-footer">
                <span>${escapeHTML(fd.chapterTitle || '')}</span>
                <span class="font-mono font-semibold text-[#141722]">${pLeft}</span>
              </div>
            </div>
          </div>
        </section>
      `);
    });

    // Penultimate Spread: Symbol Lexicon & Lucid / IRT
    const lexIdx = 2 + featured.length;
    const lexPageR = String(4 + featured.length * 2).padStart(2, '0');
    const lexPageL = String(5 + featured.length * 2).padStart(2, '0');
    const lexCards = (book.symbolLexicon || []).map((s) => `
      <div class="p-3.5 bg-white/85 border border-[#141722]/12 rounded-xl flex items-start gap-3.5">
        <img src="${escapeHTML(s.imageUrl || '/img/oneiric-portal.jpg')}" alt="" class="w-16 h-16 rounded-lg object-cover shrink-0 border border-[#141722]/10"/>
        <div class="space-y-1 flex-1">
          <div class="flex items-center justify-between gap-2">
            <strong class="text-sm text-[#141722]">${escapeHTML(s.title)}</strong>
            <span class="text-[11px] font-semibold text-[#2E466E]">${escapeHTML(s.count)} ${c.dreamsWord}</span>
          </div>
          <p class="text-xs text-[#465066] leading-relaxed m-0">${escapeHTML(s.personalMeaning)}</p>
        </div>
      </div>
    `).join('');

    spreads.push(`
      <section data-spread-view="${lexIdx}" hidden class="book-spread-view">
        <div class="book-spread-frame grid grid-cols-1 lg:grid-cols-2 min-h-[580px]">
          <div class="book-page-start p-7 sm:p-10 flex flex-col justify-between space-y-5">
            <div class="space-y-4">
              <div class="book-folio-header">
                <span>${c.lexHeaderRight}</span>
              </div>
              <h3 class="font-book-serif text-2xl sm:text-3xl font-bold text-[#141722] m-0">${c.lexHeading}</h3>
              <div class="space-y-3">${lexCards}</div>
            </div>
            <div class="book-folio-footer">
              <span class="font-mono font-semibold text-[#141722]">${lexPageR}</span>
              <span>${c.lexiconPill}</span>
            </div>
          </div>

          <div class="book-page-end p-7 sm:p-10 flex flex-col justify-between space-y-5">
            <div class="space-y-5">
              <div class="book-folio-header">
                <span>${c.lexHeaderLeft}</span>
              </div>
              <div class="p-5 bg-white/85 border border-[#141722]/12 rounded-xl space-y-2">
                <span class="text-xs font-bold text-[#2E466E]">${c.lucidBoxLabel}</span>
                <h4 class="font-book-serif text-xl font-bold text-[#141722] m-0">${escapeHTML(book.lucidSign?.title || '')}</h4>
                <p class="text-xs sm:text-[13.5px] text-[#465066] leading-relaxed m-0">${escapeHTML(book.lucidSign?.summary || '')}</p>
              </div>
              <div class="p-5 bg-white/85 border border-[#141722]/12 rounded-xl space-y-2.5">
                <span class="text-xs font-bold text-[#2B5C6B]">${c.irtBoxLabel}</span>
                <p class="text-xs text-[#5C6373] line-through m-0">${escapeHTML(book.irtSummary?.oldPattern || '')}</p>
                <p class="text-xs sm:text-[13.5px] text-[#141722] font-medium leading-relaxed m-0">${escapeHTML(book.irtSummary?.newResolution || '')}</p>
              </div>
            </div>
            <div class="book-folio-footer">
              <span>${escapeHTML(book.editionTitle || '')}</span>
              <span class="font-mono font-semibold text-[#141722]">${lexPageL}</span>
            </div>
          </div>
        </div>
      </section>
    `);

    // Final Spread: Closing Compass & Colophon
    const colIdx = 3 + featured.length;
    const questionsHtml = (book.closingQuestions || []).map((q) => `<li>${escapeHTML(q)}</li>`).join('');
    spreads.push(`
      <section data-spread-view="${colIdx}" hidden class="book-spread-view py-2">
        <div class="book-cover-object !max-w-xl">
          <div class="border border-[#141722]/15 p-7 sm:p-9 space-y-6">
            <div class="book-folio-header">
              <span>${c.colophonHeader}</span>
              <span dir="ltr">${escapeHTML(book.volumeLabel || '')}</span>
            </div>
            <div class="space-y-2">
              <span class="text-xs font-semibold text-[#2E466E]">${c.colophonKicker}</span>
              <h3 class="font-book-serif text-2xl sm:text-3xl font-bold text-[#141722] m-0">${c.colophonTitle}</h3>
            </div>
            <ol class="space-y-3 text-sm text-[#222736] leading-relaxed ps-5 m-0">
              ${questionsHtml}
            </ol>
            <div class="pt-5 border-t border-[#141722]/12 text-center space-y-2">
              <img src="/img/logo-crescent.png" alt="" class="w-7 h-7 mx-auto object-contain"/>
              <p class="text-[11px] text-[#5C6373] m-0">
                ${c.colophonNotePrefix} <strong>${escapeHTML(book.dreamerName || '')}</strong> · DreamCoach.
              </p>
              <p class="font-mono text-[10px] text-[#5C6373] m-0" dir="ltr">
                DREAMCOACH EDITIONS · ARCHIVAL PRINT-READY COMPENDIUM
              </p>
            </div>
          </div>
        </div>
      </section>
    `);

    stageContainer.innerHTML = spreads.join('');
    showSpread(0);
  }

  function showSpread(idx) {
    currentSpreadIdx = idx;
    stageContainer.querySelectorAll('[data-spread-view]').forEach((el) => {
      el.hidden = Number(el.dataset.spreadView) !== idx;
    });
    tabsContainer.querySelectorAll('button[data-spread-tab]').forEach((b) => {
      b.setAttribute('aria-selected', String(Number(b.dataset.spreadTab) === idx));
    });
    if (counterEl) counterEl.textContent = c.viewCounter(idx + 1, totalSpreads);
    if (prevBtn) {
      prevBtn.disabled = idx === 0;
      prevBtn.style.opacity = idx === 0 ? '0.45' : '1';
    }
    if (nextBtn) {
      if (idx === totalSpreads - 1) nextBtn.textContent = c.backCoverBtn;
      else if (idx === 0) nextBtn.textContent = c.nextOpenBtn;
      else nextBtn.textContent = c.nextSpreadBtn;
    }
  }

  prevBtn?.addEventListener('click', () => {
    if (currentSpreadIdx > 0) showSpread(currentSpreadIdx - 1);
  });

  nextBtn?.addEventListener('click', () => {
    if (currentSpreadIdx >= totalSpreads - 1) showSpread(0);
    else showSpread(currentSpreadIdx + 1);
  });

  async function generateLiveEdition(period) {
    selectedPeriod = period || selectedPeriod;
    document.querySelectorAll('[data-period-btn]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.periodBtn === selectedPeriod));
    });
    const genBtn = document.getElementById('generateEditionBtn');
    if (genBtn) genBtn.disabled = true;
    loadingBox?.classList.remove('hidden');
    emptyBox?.classList.add('hidden');
    stageContainer?.classList.add('hidden');

    try {
      const fn = httpsCallable(fns, 'generateDreamCompendium');
      const res = await fn({ period: selectedPeriod, language: isHe ? 'he' : 'en' });
      activeCompendium = res.data.compendium;
      loadingBox?.classList.add('hidden');
      stageContainer?.classList.remove('hidden');
      buildBookSpreadsHTML(activeCompendium);
      showToast(c.genSuccess, 'success');
    } catch (err) {
      loadingBox?.classList.add('hidden');
      if (err.code === 'functions/not-found' || (err.message && err.message.includes('Record at least one dream'))) {
        emptyBox?.classList.remove('hidden');
        // Still allow viewing sample below if desired
      } else {
        stageContainer?.classList.remove('hidden');
        if (!activeCompendium) buildBookSpreadsHTML(SAMPLE_COMPENDIUM[isHe ? 'he' : 'en']);
        showToast(err.message || c.emptyErr, 'error');
      }
    } finally {
      if (genBtn) genBtn.disabled = false;
    }
  }

  document.querySelectorAll('[data-period-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedPeriod = btn.dataset.periodBtn;
      document.querySelectorAll('[data-period-btn]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.periodBtn === selectedPeriod));
      });
    });
  });

  document.getElementById('generateEditionBtn')?.addEventListener('click', () => {
    generateLiveEdition(selectedPeriod);
  });

  // Render sample monograph immediately so logged-out visitors and search crawlers see the full typeset book with zero spinner wait
  loadingBox?.classList.add('hidden');
  proToolbar?.classList.add('hidden');
  freeBanner?.classList.remove('hidden');
  stageContainer?.classList.remove('hidden');
  buildBookSpreadsHTML(SAMPLE_COMPENDIUM[isHe ? 'he' : 'en']);

  initAuthGuard(async (user) => {
    if (!user) {
      loadingBox?.classList.add('hidden');
      proToolbar?.classList.add('hidden');
      freeBanner?.classList.remove('hidden');
      stageContainer?.classList.remove('hidden');
      if (!activeCompendium) buildBookSpreadsHTML(SAMPLE_COMPENDIUM[isHe ? 'he' : 'en']);
      return;
    }
    const userData = await getUserData(user.uid);
    if (isPro(userData)) {
      freeBanner?.classList.add('hidden');
      proToolbar?.classList.remove('hidden');
      const targetLang = isHe ? 'he' : 'en';
      if (userData?.latestCompendium && userData.latestCompendium.lang === targetLang) {
        activeCompendium = userData.latestCompendium;
        selectedPeriod = activeCompendium.period || 'quarter';
        document.querySelectorAll('[data-period-btn]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.periodBtn === selectedPeriod));
        });
        loadingBox?.classList.add('hidden');
        stageContainer?.classList.remove('hidden');
        buildBookSpreadsHTML(activeCompendium);
      } else {
        await generateLiveEdition('quarter');
      }
    } else {
      loadingBox?.classList.add('hidden');
      proToolbar?.classList.add('hidden');
      freeBanner?.classList.remove('hidden');
      stageContainer?.classList.remove('hidden');
      buildBookSpreadsHTML(SAMPLE_COMPENDIUM[isHe ? 'he' : 'en']);
    }
  });
}
