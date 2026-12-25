// scripts/build-blog-clusters.mjs
// Builds 12 bilingual (EN + HE) clinical topic-cluster essays (24 static pages),
// updates public/js/blog-fallback.js, public/blog.html, public/he/blog.html,
// public/blog-post.html, public/he/blog-post.html, public/sitemap.xml, and public/llms.txt.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE = 'https://www.dream-analytics.com';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ESSAYS = [
  {
    slug: 'dreaming-about-an-ex-years-later-psychology',
    published_at: '2026-12-24T08:30:00Z',
    hero_image: '/img/oneiric-portal.jpg',
    reading_min: 6,
    related_symbols: [
      { slug: 'dreaming-about-an-ex', en: 'Dreaming About an Ex', he: 'חלום על האקס או האקסית' },
      { slug: 'partner-cheating', en: 'Partner Infidelity', he: 'חלום על בגידה בזוגיות' },
      { slug: 'wedding-or-commitment', en: 'Weddings & Commitment', he: 'חלום על חתונה ומחויבות' },
      { slug: 'childhood-home', en: 'Childhood Home', he: 'חלום על בית הילדות' },
      { slug: 'stranger-or-shadow-figure', en: 'Shadow or Stranger', he: 'חלום על דמות זרה או צל' },
      { slug: 'doors-and-keys', en: 'Locked Doors & Keys', he: 'חלום על דלתות ומפתחות' }
    ],
    en: {
      title: 'Why You Still Dream About an Ex Years Later (Even in a Happy Relationship)',
      description: 'Depth psychology explains why former partners appear in dreams years after a breakup, how Jung reads an ex as an inner figure rather than secret longing, and how to decode what woke the memory.',
      category: { name: 'Relationships & Attachment', slug: 'relationships-and-attachment' },
      content_html: `
        <p>Few morning moments feel more disorienting than waking beside a partner you genuinely love after spending the night in a vivid conversation with someone you dated five or ten years ago. Many people immediately assume a <a href="/symbols/dreaming-about-an-ex/">dream about an ex</a> must signal hidden regret or unfinished romance. In clinical dream work, that literal reading is almost always off the mark.</p>
        <h2>1. Subjective Level vs. Objective Level (Carl Jung)</h2>
        <p>Carl Jung distinguished between reading a dream on the <em>objective level</em> (about the actual person in the external world) and reading it on the <em>subjective level</em> (where every character represents an aspect of the dreamer's own psyche). Once a former partner is no longer part of your daily life, the dreaming mind overwhelmingly uses their image on the subjective level.</p>
        <p>Ask yourself: <strong>who were you during the chapter of life you shared with that person?</strong> Sometimes an ex from university appears during a career pivot not because you miss them, but because your psyche is reaching back to the boldness, spontaneity, or vulnerability you carried at twenty-two. Conversely, an emotionally distant ex often surfaces when a new workplace or friendship quietly triggers the same self-silencing pattern you outgrew years ago.</p>
        <h2>2. Freudian Day-Residue and Emotional Rhymes</h2>
        <p>Sigmund Freud observed that dreams build nocturnal scenes around <em>day-residue</em>: subtle sensory or emotional impressions from the past forty-eight hours. A passing scent, a song in a cafe, or a minor moment of feeling unheard at dinner can act as an associative hook. If you felt momentarily sidelined yesterday, the mind may retrieve an earlier archive of <a href="/symbols/partner-cheating/">divided relational attention</a> or <a href="/symbols/childhood-home/">old attachment blueprints from your childhood home</a> to show where the bruise first formed.</p>
        <blockquote>An ex in a dream rarely asks you to reopen an old relationship; they arrive as shorthand for an emotional season your present life just brushed against.</blockquote>
        <h2>3. Three Common Scenarios and Their Meaning</h2>
        <ul>
          <li><strong>Getting back together or marrying an ex:</strong> In Jungian symbolism, <a href="/symbols/wedding-or-commitment/">weddings and commitment</a> represent <em>coniunctio</em>, the integration of two sides of yourself. Reconciling with an ex often marks making peace with a chapter you previously judged harshly.</li>
          <li><strong>Arguing or trying to unlock a door between you:</strong> Pairing an ex with <a href="/symbols/doors-and-keys/">locked doors or missing keys</a> points to boundary maintenance or closure you had to give yourself without ever receiving an external apology.</li>
          <li><strong>The ex morphs into an unfamiliar person:</strong> When a former partner blends into an <a href="/symbols/stranger-or-shadow-figure/">unknown stranger or inner counterpart</a>, the dream is highlighting an archetypal trait (such as creative independence or guardedness) rather than biographical history.</li>
        </ul>
        <h3>A Calm Morning Inquiry</h3>
        <p>Instead of feeling guilty at breakfast, jot down three words describing the atmosphere of that former chapter, then ask where one of those three qualities was missing or newly awakened in your week.</p>
      `,
      faqs: [
        {
          question: 'Should I feel guilty for dreaming about an ex while happily married?',
          answer: 'No. Dream imagery is involuntary associative memory, not conscious choice. Dream researchers consistently find that former partners serve as emotional bookmarks for how you felt during a specific era of your own development.'
        },
        {
          question: 'Why did I suddenly dream about a first love I have not thought of in a decade?',
          answer: 'First relationships imprint strong neural templates for novelty, vulnerability, and intimacy. Major life transitions, creative projects, or anniversaries often reactivate that template when you are stepping into unfamiliar emotional territory again.'
        }
      ]
    },
    he: {
      title: 'למה חולמים על האקס שנים אחרי הפרידה (גם כשנמצאים בזוגיות טובה)',
      description: 'מדריך פסיכולוגי מעמיק המסביר מדוע בני זוג לשעבר מופיעים בחלומות שנים אחרי הקשר, כיצד יונג קורא את האקס כדמות פנימית ולא כגעגוע סמוי, ואיך לזהות מה העיר את הזיכרון.',
      category: { name: 'זוגיות והתקשרות', slug: 'relationships-and-attachment' },
      content_html: `
        <p>מעט רגעי בוקר מבלבלים יותר מהתעוררות לצד בן או בת זוג שאנחנו אוהבים באמת, אחרי לילה שלם שבו שוחחנו בחלום מוחשי עם אקס מלפני חמש או עשר שנים. התגובה הראשונה של רוב האנשים ל<a href="/he/symbols/dreaming-about-an-ex/">חלום על האקס או האקסית</a> היא לחפש אשמה או לתהות אם נשאר שם רגש לא פתור. בפסיכולוגיית המעמקים, הקריאה המילולית הזו כמעט תמיד מחטיאה את הסיפור האמיתי.</p>
        <h2>1. קריאה סובייקטיבית מול אובייקטיבית אצל קארל יונג</h2>
        <p>קארל יונג הבחין בין פירוש חלום ברמה האובייקטיבית (שעוסק באדם הממשי בעולם החיצוני) לבין פירוש ברמה הסובייקטיבית, שבה כל דמות בחלום מייצגת חלק בתוך הנפש של החולם עצמו. כאשר אדם כבר אינו נוכח בחיי היומיום שלכם במשך שנים, תת-המודע משתמש בדמותו כמעט תמיד כקיצור דרך פנימי.</p>
        <p>השאלה המדויקת אינה "מה שלומו היום", אלא <strong>מי אתם הייתם בתקופת החיים שבה הייתם יחד?</strong> לעיתים אקס מתקופת הלימודים או הצבא מופיע באמצע שינוי קריירה משום שהנפש מבקשת להזכיר לכם את התעוזה, הקלילות או הספונטניות שהיו בכם בגיל עשרים. במקרים אחרים, דמות של קשר ביקורתי או מרוחק עולה דווקא כשסיטואציה בעבודה מפעילה מחדש דפוס ישן של ריצוי או צמצום עצמי.</p>
        <h2>2. שאריות היום והחרוז הרגשי של פרויד</h2>
        <p>זיגמונד פרויד הראה שחלומות נבנים סביב "שאריות יום": רשמים קטנים מ-48 השעות האחרונות. שיר אקראי ברכב, שיחה שבה הרגשתם שלא מקשיבים לכם עד הסוף, או תחושה רגעית של ריחוק יכולים לשמש כוו זיכרון. המוח מחפש בארכיון אירוע קודם עם מרקם רגשי דומה, ולעיתים מחבר אותו למוטיבים של <a href="/he/symbols/partner-cheating/">חשש מאובדן קשב זוגי</a> או לדפוסי שייכות מוקדמים מ<a href="/he/symbols/childhood-home/">בית הילדות</a>.</p>
        <blockquote>דמות מהעבר כמעט אף פעם לא מופיעה בחלום כדי להחזיר אתכם אחורה. היא מגיעה כסימנייה רגשית לתחושה שהתעוררה בשבוע הנוכחי שלכם.</blockquote>
        <h2>3. שלושה תרחישים נפוצים ומשמעותם</h2>
        <ul>
          <li><strong>חזרה לזוגיות או חתונה עם האקס:</strong> בשפה היונגיאנית <a href="/he/symbols/wedding-or-commitment/">חלום על חתונה ומחויבות</a> מסמל מיזוג של שני כוחות פנימיים. פיוס עם אקס בחלום משקף לרוב השלמה עם פרק חיים שעד היום שפטתם בחומרה.</li>
          <li><strong>ניסיון לפתוח דלת נעולה או שיחה שנתקעת:</strong> שילוב של בן זוג לשעבר עם <a href="/he/symbols/doors-and-keys/">דלתות נעולות או מפתחות חסרים</a> מצביע על הצבת גבול בריא או על סגירת מעגל שאתם מעניקים לעצמכם מבפנים.</li>
          <li><strong>האקס משתנה לדמות לא מוכרת:</strong> כשהפנים של האקס מתחלפות באמצע החלום ל<a href="/he/symbols/stranger-or-shadow-figure/">דמות זרה או דמות צל</a>, החלום עוסק בתכונה ארכיטיפית כמו עצמאות או שמירה על מרחק ולא באדם הביוגרפי.</li>
        </ul>
        <h3>תרגיל התבוננות קצר לבוקר</h3>
        <p>כתבו בשלוש מילים את האווירה שאפיינה אתכם באותה תקופה בעבר, ובדקו היכן אחת מהאיכויות האלו חסרה לכם או מתעוררת מחדש השבוע.</p>
      `,
      faqs: [
        {
          question: 'האם צריך להרגיש אשמה כשחולמים על אקס בזמן זוגיות טובה ויציבה?',
          answer: 'ממש לא. חלימה היא פעולה אסוציאטיבית לא-רצונית של המוח בזמן שנת REM. ברוב המכריע של המקרים הדמות מהעבר מייצגת תחושה או תקופה בחייכם ולא משאלה רומנטית סמויה.'
        },
        {
          question: 'למה חלמתי פתאום על אהבה ראשונה שלא חשבתי עליה עשר שנים?',
          answer: 'קשרים ראשונים מטביעים בזיכרון תבנית חזקה של ראשוניות, פגיעות והתרגשות. כניסה לפרויקט חדש, מעבר דירה או התחלה יצירתית מפעילים לעיתים את אותה תבנית רגשית מוקדמת.'
        }
      ]
    }
  },
  {
    slug: 'recurring-nightmares-imagery-rehearsal-therapy-irt',
    published_at: '2026-12-23T09:00:00Z',
    hero_image: '/img/oneiric-depths.jpg',
    reading_min: 7,
    related_symbols: [
      { slug: 'being-chased', en: 'Being Chased', he: 'חלום על מרדף או בריחה' },
      { slug: 'paralysis-or-losing-voice', en: 'Unable to Move or Scream', he: 'חלום על שיתוק או איבוד קול' },
      { slug: 'falling', en: 'Falling from Height', he: 'חלום על נפילה מגובה' },
      { slug: 'stranger-or-shadow-figure', en: 'Shadow Figure', he: 'חלום על דמות זרה או צל' },
      { slug: 'fire-and-burning-house', en: 'Fire & Burning Rooms', he: 'חלום על אש ושריפה' },
      { slug: 'dark-forest-or-night-path', en: 'Dark Forest or Night Path', he: 'חלום על יער חשוך או דרך לילית' }
    ],
    en: {
      title: 'How to Stop Recurring Nightmares: A Clinical Guide to Imagery Rehearsal Therapy (IRT)',
      description: 'Learn the evidence-based Imagery Rehearsal Therapy (IRT) protocol used by sleep clinicians to soften recurring nightmares of being chased, falling, or losing your voice without suppressing emotion.',
      category: { name: 'Sleep & Recall', slug: 'sleep-and-recall' },
      content_html: `
        <p>When the same high-tension dream wakes you month after month at 3:30 a.m., whether you are <a href="/symbols/being-chased/">running down an endless corridor</a>, <a href="/symbols/paralysis-or-losing-voice/">trying to shout while no sound leaves your throat</a>, or <a href="/symbols/falling/">dropping past a ledge</a>, sleep itself can start to feel adversarial. Modern sleep medicine offers a remarkably gentle, drug-free intervention with decades of clinical backing: <strong>Imagery Rehearsal Therapy (IRT)</strong>.</p>
        <h2>1. Why Recurring Nightmares Loop</h2>
        <p>Developed and studied extensively by sleep researcher Dr. Barry Krakow and colleagues, IRT recognizes that a chronic nightmare behaves like a learned neural habit loop. Even after the original waking stressor has changed, the sleeping brain replays the familiar threat script and cuts off right at the peak of panic. Because you wake up before the scene resolves, your nervous system never records an ending of agency or safety.</p>
        <p>From a Jungian angle, the loop persists for a parallel reason: as long as you flee from a <a href="/symbols/stranger-or-shadow-figure/">pursuing Shadow figure</a> or bolt out of a <a href="/symbols/fire-and-burning-house/">burning room</a> without turning to ask what wants to transform, the unconscious keeps knocking louder.</p>
        <h2>2. The 4-Step Bedtime IRT Protocol</h2>
        <ol>
          <li><strong>Write the recurring dream in daylight:</strong> Summarize the repeating scene in four or five plain sentences during a calm hour of the day, noting the exact moment tension spikes.</li>
          <li><strong>Choose one grounded pivot point:</strong> You do not need superhero powers or forced positivity. Instead, change one hinge of the plot so it feels believable to your body. If you are lost on a <a href="/symbols/dark-forest-or-night-path/">dark forest path</a>, imagine finding a heavy brass lantern whose warm beam reveals a stone trail home.</li>
          <li><strong>Turn toward rather than away:</strong> In chase dreams, one of the most effective pivots is stopping, planting both feet on solid pavement, and asking the pursuer in a steady voice, <em>"What did you come to hand me?"</em></li>
          <li><strong>Rehearse the new script for 60 seconds before sleep:</strong> Read or visualize only the revised version once each evening for five to seven nights. Do not rehearse the old nightmare at bedtime.</li>
        </ol>
        <blockquote>You are not censoring the unconscious when you re-script a nightmare; you are teaching the dreaming ego how to stay present inside the room.</blockquote>
        <h2>3. What Changes First</h2>
        <p>Most dreamers notice a subtle shift before the nightmare disappears altogether: the pursuer slows down, daylight enters the hallway, or your voice suddenly rings clear. Within two to three weeks of brief evening rehearsal, clinical trials show substantial drops in both nightmare frequency and morning cortisol arousal.</p>
      `,
      faqs: [
        {
          question: 'Does re-scripting a nightmare ignore its psychological message?',
          answer: 'Not when done thoughtfully. Good IRT first listens to what the recurring symbol points to in waking life, then gives your dreaming self an active, grounded response instead of helpless flight.'
        },
        {
          question: 'How long should I practice an IRT bedtime card?',
          answer: 'Sixty to ninety seconds of calm visualization right before turning off the light for 5 to 10 consecutive nights is usually enough for the sleeping brain to adopt the updated pathway.'
        }
      ]
    },
    he: {
      title: 'איך להרגיע חלומות רעים חוזרים: מדריך מעשי לשיטת השכתוב המודע (IRT)',
      description: 'הכירו את פרוטוקול Imagery Rehearsal Therapy (IRT) מתוך רפואת השינה המודרנית לשחרור סיוטים וחלומות חוזרים על מרדף, נפילה או איבוד קול בלי להדחיק את המסר הרגשי.',
      category: { name: 'מדעי השינה והזיכרון', slug: 'sleep-and-recall' },
      content_html: `
        <p>כאשר אותו חלום מתוח מעיר אתכם שוב ושוב באמצע הלילה, בין אם זה <a href="/he/symbols/being-chased/">מרדף במסדרון שלא נגמר</a>, ניסיון <a href="/he/symbols/paralysis-or-losing-voice/">לצעוק בלי שיוצא קול מהגרון</a> או <a href="/he/symbols/falling/">נפילה פתאומית מגובה</a>, עצם הכניסה למיטה עלולה להפוך לדרוכה. ברפואת השינה הקלינית קיימת גישה עדינה ומוכחת מחקרית שאינה דורשת תרופות ומאפשרת לשנות את הדפוס מהשורש: <strong>תרפיית חזרה בדימיון (Imagery Rehearsal Therapy או IRT)</strong>.</p>
        <h2>1. למה אותו סיוט חוזר בלופ?</h2>
        <p>מחקריו של ד"ר בארי קרקוב וחוקרי שינה נוספים הראו שסיוט כרוני מתנהג כמו מסלול עצבי שהפך להרגל אוטומטי. גם אחרי שהאירוע המעורר בחיי היומיום כבר חלף, המוח החולם מפעיל את אותו תסריט איום ומתעורר בדיוק בשיא הדופק. מכיוון שהיקיצה קוטעת את הסצנה באמצע, מערכת העצבים מעולם לא חוותה סיום שבו יש לכם קרקע יציבה ויכולת פעולה.</p>
        <p>בזווית היונגיאנית יש לכך סיבה משלימה: כל עוד אנחנו רק בורחים מפני <a href="/he/symbols/stranger-or-shadow-figure/">דמות צל רודפת</a> או נמלטים מתוך <a href="/he/symbols/fire-and-burning-house/">חדר בוער</a> בלי לעצור ולבדוק מה מבקש שינוי, הלא-מודע ממשיך לדפוק על הדלת בעוצמה גבוהה יותר.</p>
        <h2>2. ארבעת הצעדים של פרוטוקול IRT לפני השינה</h2>
        <ol>
          <li><strong>רישום קצר באור יום:</strong> כתבו את החלום החוזר בארבעה משפטים פשוטים בשעה רגועה של היום, וסמנו את הנקודה המדויקת שבה המתח מזנק.</li>
          <li><strong>בחירת נקודת מפנה אמינה לגוף:</strong> אין צורך בכוחות על או בסוף ורוד ומלאכותי. מספיק שינוי אחד שהגוף מאמין לו. אם אתם אבודים בתוך <a href="/he/symbols/dark-forest-or-night-path/">יער חשוך או שביל לילי</a>, דמיינו שאתם מדליקים פנס כבד שמאיר שביל אבן ברור החוצה.</li>
          <li><strong>תנועה של מפגש במקום מנוסה:</strong> בחלומות מרדף, אחד השינויים היעילים ביותר הוא לעצור, להניח שתי רגליים יציבות על הקרקע ולשאול את הדמות בקול שקט: <em>"מה באת למסור לי?"</em></li>
          <li><strong>קריאה של 60 שניות לפני כיבוי האור:</strong> במשך שבוע קראו או דמיינו בערב אך ורק את הגרסה המשוכתבת והרגועה, מבלי לשחזר לפני השינה את הסיוט הישן.</li>
        </ol>
        <blockquote>שכתוב מודע אינו מחיקה של תת-המודע. הוא מלמד את ה"אני" החולם להישאר נוכח בחדר במקום לברוח בבהלה.</blockquote>
        <h2>3. איך נראה השינוי בפועל</h2>
        <p>לעיתים קרובות השינוי הראשון מורגש עוד לפני שהחלום נעלם לגמרי: הקצב בחלום מואט, אור בוקר נכנס לחדר, או שהקול חוזר פתאום בצלילות מלאה. תוך שבועיים של תרגול קצר ניכרת בדרך כלל ירידה משמעותית בתדירות ההתעוררויות וברמת הדריכות בבוקר.</p>
      `,
      faqs: [
        {
          question: 'האם שכתוב החלום בשיטת IRT לא מתעלם מהמסר הפסיכולוגי שלו?',
          answer: 'להפך. קודם מקשיבים למה שהסמל מבקש להציף בחיי הערות, ואז מעניקים לנפש תגובה בוגרת ונוכחת במקום קיפאון או בריחה אוטומטית.'
        },
        {
          question: 'כמה זמן ביום צריך להקדיש לתרגול IRT?',
          answer: 'דקה אחת רגועה לפני השינה במשך 5 עד 10 לילות רצופים מספיקה לרוב כדי שהמוח החולם יאמץ את הנתיב החדש.'
        }
      ]
    }
  },
  {
    slug: 'pregnancy-birth-baby-dreams-jungian-meaning',
    published_at: '2026-12-21T10:00:00Z',
    hero_image: '/img/oneiric-archetype.jpg',
    reading_min: 6,
    related_symbols: [
      { slug: 'pregnancy-and-birth', en: 'Pregnancy & Birth', he: 'חלום על הריון ולידה' },
      { slug: 'baby-or-lost-child', en: 'Caring for a Baby', he: 'חלום על תינוק או ילד' },
      { slug: 'hidden-rooms-in-house', en: 'Hidden Sunlit Rooms', he: 'חלום על חדרים נסתרים בבית' },
      { slug: 'clear-vs-murky-water', en: 'Clear vs. Murky Water', he: 'חלום על מים צלולים או עכורים' },
      { slug: 'death-and-ending', en: 'Symbolic Death & Endings', he: 'חלום על מוות וסיום פרק' }
    ],
    en: {
      title: 'Pregnancy, Birth & Baby Dreams When You Are Not Pregnant: The Archetype of New Beginnings',
      description: 'Why people of every gender and age dream vividly of pregnancy, labor, or caring for a forgotten newborn, and how Jungian psychology reads gestation dreams during creative and personal transitions.',
      category: { name: 'Dream Symbolism', slug: 'dream-symbolism' },
      content_html: `
        <p>Dreams of discovering an unexpected pregnancy, going into labor, or holding a newborn appear across every age and gender, very often in seasons where literal parenthood is nowhere on your agenda. In depth psychology, <a href="/symbols/pregnancy-and-birth/">pregnancy and birth dreams</a> are primary metaphors for <strong>psychic gestation</strong>: something genuine has already taken root inside you and is growing on its own biological timetable before it is ready for public scrutiny.</p>
        <h2>1. Jung’s Divine Child Archetype</h2>
        <p>Carl Jung described the <em>Child archetype</em> as the symbol of futurity and nascent wholeness. When you dream of <a href="/symbols/baby-or-lost-child/">tending a newborn or suddenly remembering a baby you forgot to feed</a>, the psyche is pointing to a fragile new capacity, project, business idea, or gentler way of living that needs daily protection from your habitual overwork.</p>
        <p>Pay close attention to the emotional tone of the scene:</p>
        <ul>
          <li><strong>Quiet wonder in bright spaces:</strong> Pairing a birth dream with <a href="/symbols/hidden-rooms-in-house/">discovering an extra sunlit room</a> or <a href="/symbols/clear-vs-murky-water/">clear calm water</a> signals readiness to make tangible calendar room for a new chapter.</li>
          <li><strong>Forgotten or vulnerable infant:</strong> Realizing in panic that you left a baby unattended reflects creative guilt: an authentic priority you cared deeply about six months ago has been starved by urgent daily chores.</li>
          <li><strong>Endings paired with birth:</strong> It is remarkably common for <a href="/symbols/death-and-ending/">symbolic death or farewell dreams</a> to appear in the exact same week as pregnancy dreams. An old identity has to conclude so the new self has room to breathe.</li>
        </ul>
        <h2>2. Why Gestation Cannot Be Rushed</h2>
        <p>Freudian and Gestalt perspectives add a practical warning against premature exposure. In waking culture we are pressured to announce, monetize, or explain every new direction immediately. A pregnancy dream reminds the ego that certain inner shifts require a quiet, sheltered trimester before they meet external opinions.</p>
        <blockquote>When a dream hands you an infant, ask what newly born part of your waking life still needs warmth before it is asked to perform.</blockquote>
        <h3>Three Questions for Your Morning Journal</h3>
        <ol>
          <li>How far along did the pregnancy or child feel in the dream: newly discovered, ready to emerge, or neglected?</li>
          <li>What new creative, professional, or relational seed began quietly forming over the past three to nine months?</li>
          <li>What single boundary this week would protect that seed from routine noise?</li>
        </ol>
      `,
      faqs: [
        {
          question: 'Why do men and older adults also have vivid pregnancy or labor dreams?',
          answer: 'Because the dreaming mind speaks in embodied metaphors. Gestation and birth are humanity’s most universal image for carrying an inner idea, role, or transformation until it enters waking reality.'
        },
        {
          question: 'What does it mean if I forget I have a baby in my dream?',
          answer: 'Forgetting a baby in a dream rarely reflects literal irresponsibility; it highlights a cherished personal goal, creative practice, or vulnerable emotional need that got pushed aside by daily obligations.'
        }
      ]
    },
    he: {
      title: 'חלומות על הריון, לידה ותינוק גם כשלא מתכננים ילד: הפסיכולוגיה של התחלה חדשה',
      description: 'מדוע נשים וגברים בכל גיל חולמים באופן מוחשי על הריון, חדר לידה או טיפול בתינוק שנשכח, וכיצד הפסיכולוגיה היונגיאנית קוראת את סמל ההבשלה הפנימית.',
      category: { name: 'סמלים בחלום', slug: 'dream-symbolism' },
      content_html: `
        <p>חלומות שבהם מגלים פתאום בטן הריונית, נכנסים ללידה או מחזיקים תינוק זעיר מופיעים אצל נשים וגברים בכל שלבי החיים, פעמים רבות בתקופות שבהן הורות פיזית כלל אינה על הפרק. בפסיכולוגיית המעמקים, <a href="/he/symbols/pregnancy-and-birth/">חלומות על הריון ולידה</a> הם הדימוי הטבעי ביותר של הנפש לתהליך של <strong>הבשלה פנימית</strong>: שינוי אמיתי שכבר נבט בתוככם ומתפתח בקצב משלו לפני שהוא בשל להיחשף החוצה.</p>
        <h2>1. ארכיטיפ "הילד" אצל קארל יונג</h2>
        <p>קארל יונג זיהה בדמות התינוק והילד בחלום את סמל העתיד המתהווה של האדם. כאשר מופיע <a href="/he/symbols/baby-or-lost-child/">חלום על טיפול בתינוק או גילוי מבהיל ששכחתם להאכיל תינוק</a>, החלום מפנה זרקור אל יוזמה צעירה, כיוון יצירתי, עסק חדש או צד עדין יותר באישיות שזקוקים להגנה יומיומית מפני שגרת העומס הרגילה שלכם.</p>
        <p>המפתח לפירוש נמצא באווירה המדויקת של הסצנה:</p>
        <ul>
          <li><strong>לידה שקטה או פליאה בחלל מואר:</strong> כאשר ההריון או התינוק מופיעים יחד עם <a href="/he/symbols/hidden-rooms-in-house/">גילוי חדר מואר נוסף בבית</a> או ליד <a href="/he/symbols/clear-vs-murky-water/">מים צלולים ושקטים</a>, הנפש מסמנת בשלות לפנות זמן ממשי ביומן לפרק החדש.</li>
          <li><strong>תינוק שנשכח בעגלה או בחדר אחר:</strong> חלום מוכר מאוד שמבטא אשמה יצירתית: פרויקט או צורך אישי שהיה יקר לליבכם לפני חצי שנה נדחק הצידה לטובת מטלות דחופות של אחרים.</li>
          <li><strong>סיום ולידה באותו שבוע:</strong> לא במקרה <a href="/he/symbols/death-and-ending/">חלומות על סיום פרק או פרידה</a> מופיעים לעיתים סמוך מאוד לחלומות הריון. תפקיד ישן צריך להסתיים כדי שהזהות החדשה תקבל אוויר.</li>
        </ul>
        <h2>2. למה אסור להאיץ תהליך של הבשלה</h2>
        <p>גם פרויד וגם גישת הגשטאלט מזכירים שלא כל רעיון חדש חייב לצאת מיד לאור הזרקורים. בתרבות שממהרת לדרוש תוצאות והצהרות, חלום על הריון מזכיר שדברים בעלי ערך זקוקים לעיתים לתקופה שקטה ומוגנת לפני שהם פוגשים ביקורת חיצונית.</p>
        <blockquote>כשהחלום מניח בידיים שלכם תינוק, שאלו איזה חלק צעיר בחייכם זקוק עכשיו לשמירה ולחום לפני שמבקשים ממנו להוכיח את עצמו.</blockquote>
        <h3>שלוש שאלות קצרות ליומן הבוקר</h3>
        <ol>
          <li>באיזה שלב היה ההריון או התינוק בחלום: גילוי ראשוני, רגע הלידה, או תינוק שחיכה שתיגשו אליו?</li>
          <li>איזה כיוון חדש בעבודה, ביצירה או במערכות היחסים החל להתרקם בשקט בחודשים האחרונים?</li>
          <li>איזה גבול קטן השבוע ישמור על ההתחלה הזו מפני רעשי הרקע?</li>
        </ol>
      `,
      faqs: [
        {
          question: 'למה גם גברים או אנשים שמזמן סיימו להקים משפחה חולמים על הריון ולידה?',
          answer: 'משום ששפת החלום היא גופנית ומטאפורית. הריון ולידה הם הסמל האנושי הברור ביותר לנשיאה של רעיון, יצירה או שינוי זהות עד לרגע שבו הם יוצאים אל העולם.'
        },
        {
          question: 'מה אומר חלום מלחיץ שבו אני נזכר ששכחתי שיש לי תינוק?',
          answer: 'החלום אינו מעיד על חוסר אחריות במציאות, אלא מאותת על מטרה אישית חשובה, תחביב משמעותי או צורך רגשי עדין שהוזנחו תחת עומס המשימות השוטף.'
        }
      ]
    }
  },
  {
    slug: 'how-to-lucid-dream-dream-signs-morning-journal',
    published_at: '2026-12-19T08:45:00Z',
    hero_image: '/img/surreal-dawn-horizon.jpg',
    reading_min: 7,
    related_symbols: [
      { slug: 'flying', en: 'Flying or Floating', he: 'חלום על תעופה וריחוף' },
      { slug: 'broken-glass-or-mirror', en: 'Mirrors & Reflections', he: 'חלום על מראה או זכוכית' },
      { slug: 'doors-and-keys', en: 'Doors & Thresholds', he: 'חלום על דלתות ומפתחות' },
      { slug: 'stairs-and-bridges', en: 'Stairs & Bridges', he: 'חלום על מדרגות וגשרים' },
      { slug: 'losing-way-or-maze', en: 'Labyrinths & Mazes', he: 'חלום על מבוך או הליכה לאיבוד' },
      { slug: 'lost-phone-or-broken-screen', en: 'Unreadable Phone Screens', he: 'חלום על טלפון או מסך משובש' }
    ],
    en: {
      title: 'How to Lucid Dream Naturally Using Personal Dream Signs and a Morning Journal',
      description: 'Discover Dr. Stephen LaBerge’s MILD method and how tracking your recurring personal Dream Signs (phones, mirrors, doorways, and flight) triggers calm lucid awareness without disrupting deep sleep.',
      category: { name: 'Sleep & Recall', slug: 'sleep-and-recall' },
      content_html: `
        <p>Lucid dreaming, the quiet realization <em>"I am dreaming right now"</em> while remaining fully inside the dream scene, does not require middle-of-the-night alarms that fragment restorative sleep. As psychophysiologist Dr. Stephen LaBerge demonstrated at Stanford, sustainable lucidity grows directly out of two daytime habits: consistent morning recall and recognizing your own <strong>personal Dream Signs</strong>.</p>
        <h2>1. What Is a Personal Dream Sign?</h2>
        <p>Every dreamer’s mind has a signature set of architectural glitches and recurring props that almost never happen in waking life. Once you record ten to fifteen entries in a dream journal, two or three unmistakable markers emerge:</p>
        <ul>
          <li><strong>Technological &amp; text instability:</strong> Trying to dial a number or read a message on a <a href="/symbols/lost-phone-or-broken-screen/">phone screen whose digits keep shifting</a> is one of the most reliable modern triggers for sudden lucidity.</li>
          <li><strong>Optical &amp; gravity anomalies:</strong> Catching an unexpected reflection in a <a href="/symbols/broken-glass-or-mirror/">mirror or glass window</a>, or noticing your stride lengthen into effortless <a href="/symbols/flying/">low-altitude floating above the sidewalk</a>.</li>
          <li><strong>Impossible architecture:</strong> Stepping through <a href="/symbols/doors-and-keys/">a doorway that opens onto a different city</a>, climbing <a href="/symbols/stairs-and-bridges/">spiral stairs or bridges with missing landings</a>, or wandering an expanding <a href="/symbols/losing-way-or-maze/">airport or hotel maze</a>.</li>
        </ul>
        <h2>2. Pairing Daytime Reality Checks With Your Top Sign</h2>
        <p>Generic reality checks fail when performed mechanically. Instead, select the <strong>single most frequent symbol</strong> from your past month of recorded dreams. If doorways appear in forty percent of your dreams, pause twice during your waking afternoon whenever your hand touches a physical door handle, look closely at the grain of the wood, and ask genuinely: <em>"Could this moment be a dream?"</em></p>
        <blockquote>Lucidity is rarely about controlling the dream like a video game; at its deepest, it lets you stand calmly inside the unconscious and ask an honest question.</blockquote>
        <h2>3. Gentle MILD Intention Before Sleep</h2>
        <p>As you settle into bed, recall a dream from the previous morning and picture yourself noticing the exact Dream Sign that appeared in it. Repeat one quiet prospective-memory cue: <em>"The next time I see a shifting phone screen or unfamiliar staircase, I will remember I am dreaming."</em> When lucidity arrives, rub your dream hands together or touch a nearby wall in the scene to stabilize sensory detail and prevent premature waking from excitement.</p>
      `,
      faqs: [
        {
          question: 'Is lucid dreaming safe for sleep quality?',
          answer: 'Natural lucid dreaming cultivated through morning journaling and gentle bedtime intention (MILD) preserves normal sleep architecture. Sleep clinicians mainly caution against aggressive alarm-interruption techniques that cut short deep sleep.'
        },
        {
          question: 'What is the best thing to do once I become lucid in a dream?',
          answer: 'Beyond enjoying flight, try speaking respectfully with a dream figure or opening an unfamiliar door while asking, "What would be most helpful for me to understand right now?" The replies are often remarkably insightful.'
        }
      ]
    },
    he: {
      title: 'איך להגיע לחלום צלול באופן טבעי בעזרת סימני חלום אישיים ויומן בוקר',
      description: 'מדריך מעשי ומאוזן לחלימה צלולה לפי שיטת MILD של ד"ר סטיבן לה-ברז׳: איך לזהות את סימני החלום החוזרים שלכם (טלפון, מראות, דלתות ותעופה) מבלי לפגוע באיכות השינה.',
      category: { name: 'מדעי השינה והזיכרון', slug: 'sleep-and-recall' },
      content_html: `
        <p>חלום צלול, הרגע השקט שבו מתעוררת בתוך החלום ההבנה הבהירה <em>"אני חולם עכשיו"</em> מבלי להתעורר, אינו דורש שעונים מעוררים באמצע הלילה או טכניקות שמתישות את הגוף. מחקריו של חוקר השינה ד"ר סטיבן לה-ברז׳ מאוניברסיטת סטנפורד הראו שהדרך היציבה והבריאה ביותר לחלימה צלולה נשענת על שני הרגלים פשוטים: תיעוד בוקר קבוע וזיהוי <strong>סימני החלום האישיים (Dream Signs)</strong> שלכם.</p>
        <h2>1. מהו סימן חלום אישי?</h2>
        <p>לכל אדם יש "טביעת אצבע" ייחודית של פרטים חוזרים בחלום שכמעט אינם מתרחשים במציאות. אחרי רישום של עשרה עד חמישה-עשר חלומות ביומן, בולטים מיד שניים או שלושה מוטיבים קבועים:</p>
        <ul>
          <li><strong>מסכים וטקסטים שמשתנים מול העיניים:</strong> ניסיון לחייג או לקרוא הודעה ב<a href="/he/symbols/lost-phone-or-broken-screen/">טלפון שהמספרים בו מתחלפים בכל מבט</a> הוא אחד הטריגרים המובהקים ביותר לצלילות מודרנית.</li>
          <li><strong>חריגות בכוח הכבידה ובהשתקפות:</strong> מפגש מפתיע עם <a href="/he/symbols/broken-glass-or-mirror/">מראה או השתקפות זכוכית</a> שלא מתנהגת כרגיל, או צעד רגיל שהופך פתאום ל<a href="/he/symbols/flying/">ריחוף שקט מעל המדרכה</a>.</li>
          <li><strong>אדריכלות בלתי אפשרית:</strong> מעבר דרך <a href="/he/symbols/doors-and-keys/">דלת שנפתחת לעיר אחרת</a>, טיפוס ב<a href="/he/symbols/stairs-and-bridges/">מדרגות וגשרים שמשנים כיוון</a>, או שיטוט בתוך <a href="/he/symbols/losing-way-or-maze/">מבוך של מלון או שדה תעופה ענק</a>.</li>
        </ul>
        <h2>2. בדיקת מציאות שמחוברת לסמל האישי שלכם</h2>
        <p>בדיקות מציאות כלליות מאבדות השפעה כשעושים אותן באופן אוטומטי. במקום זאת, בחרו <strong>סמל אחד בלבד</strong> שחזר הכי הרבה ביומן החודשי שלכם. אם דלתות ומעברים מופיעים אצלכם בתדירות גבוהה, עצרו פעמיים במהלך היום כשכף היד נוגעת בידית של דלת, הביטו לרגע בסביבה ושאלו בכנות: <em>"האם ייתכן שהרגע הזה הוא חלום?"</em></p>
        <blockquote>הערך העמוק של חלום צלול אינו שליטה כוחנית בעלילה, אלא היכולת לעמוד בשקט בתוך הלא-מודע ולנהל איתו שיחה סקרנית.</blockquote>
        <h2>3. כוונה שקטה לפני השינה (שיטת MILD)</h2>
        <p>לפני העצימה לשינה, היזכרו בחלום מהבוקר האחרון ודמיינו את הרגע שבו סימן החלום הופיע בו. אמרו לעצמכם משפט קצר ובהיר של זיכרון עתידי: <em>"בפעם הבאה שאראה מסך טלפון משובש או גרם מדרגות זר, אזכור שאני חולם."</em> ברגע שהצלילות מופיעה בחלום, שפשפו בעדינות את כפות הידיים בחלום או געו בקיר קרוב כדי לייצב את התחושות ולמנוע יקיצה מהתרגשות.</p>
      `,
      faqs: [
        {
          question: 'האם חלימה צלולה פוגעת במנוחה הלילית?',
          answer: 'כאשר חלימה צלולה מתפתחת באופן טבעי מתוך יומן בוקר וכוונה רגועה לפני השינה, מחזורי השינה נשמרים במלואם. מומלץ להימנע משיטות אגרסיביות של קטיעת שינה עם שעונים מעוררים באמצע הלילה.'
        },
        {
          question: 'מה כדאי לעשות ברגע שמבינים שאנחנו בתוך חלום צלול?',
          answer: 'מעבר לחוויית התעופה, נסו לפנות בנימוס לדמות בחלום או לפתוח דלת מסקרנת ולשאול: "מה הכי חשוב שאבין עכשיו?" התשובות שעולות מתוך הנפש מפתיעות לעיתים קרובות בדיוקן.'
        }
      ]
    }
  },
  {
    slug: 'visitation-dreams-deceased-loved-ones-grief-psychology',
    published_at: '2026-12-16T09:15:00Z',
    hero_image: '/img/oneiric-portal.jpg',
    reading_min: 6,
    related_symbols: [
      { slug: 'deceased-loved-one', en: 'Deceased Loved One Visiting', he: 'חלום על אדם שנפטר' },
      { slug: 'childhood-home', en: 'Returning to Childhood Home', he: 'חלום על בית הילדות' },
      { slug: 'birds-and-owls', en: 'Birds & Winged Messengers', he: 'חלום על ציפורים וינשופים' },
      { slug: 'hospital-or-healing', en: 'Hospitals & Healing', he: 'חלום על בית חולים וריפוי' },
      { slug: 'clear-vs-murky-water', en: 'Clear Calm Water', he: 'חלום על מים צלולים' }
    ],
    en: {
      title: 'Visitation Dreams of Deceased Loved Ones: Continuing Bonds & Grief Psychology',
      description: 'Why dreams of a late parent, grandparent, or friend feel hyper-clear and peaceful, how bereavement researchers understand visitation dreams, and how to honor them in your journal.',
      category: { name: 'Relationships & Attachment', slug: 'relationships-and-attachment' },
      content_html: `
        <p>Unlike ordinary dreams packed with rapid scene jumps and fragmented logic, a <a href="/symbols/deceased-loved-one/">visitation dream of a deceased loved one</a> often carries an extraordinary stillness. The lighting is clear, the setting is frequently a familiar kitchen or <a href="/symbols/childhood-home/">childhood home</a>, and the departed parent, grandparent, or friend appears healthy, calm, and wholly present. Often they speak very few words, offering a reassuring look, an embrace, or a simple sentence like, <em>"I am alright, keep going."</em></p>
        <h2>1. Continuing Bonds in Modern Bereavement Research</h2>
        <p>Twentieth-century grief models once urged mourners to "sever ties" and move on. Contemporary bereavement psychology, led by researchers studying <em>Continuing Bonds</em> (such as Klass, Silverman, and Nickman) alongside Dr. Christopher Kerr’s clinical hospice research, demonstrates the opposite: healthy grief gradually transforms an external relationship into an enduring internal resource.</p>
        <p>When a loved one visits in a dream months or years after their passing, especially on the eve of a major decision, childbirth, move, or season of strain, your psyche is activating their <strong>internalized voice of steadiness and care</strong>.</p>
        <h2>2. Distress Dreams vs. Peaceful Visitations</h2>
        <ul>
          <li><strong>If they appear ill or still in a hospital:</strong> Early in bereavement, dreams set in <a href="/symbols/hospital-or-healing/">hospitals or recovery rooms</a> help the nervous system metabolize the shock of final weeks and the helplessness of not being able to change the medical outcome.</li>
          <li><strong>Symbolic messengers nearby:</strong> Dreamers frequently notice <a href="/symbols/birds-and-owls/">a quiet bird on a windowsill</a> or <a href="/symbols/clear-vs-murky-water/">still, sunlit water</a> in the same scene, classic images of emotional integration and perspective across thresholds.</li>
          <li><strong>Unspoken forgiveness:</strong> When the relationship in life was complicated, dreams often stage an ordinary, unhurried moment together so the heart can lay down chronic tension.</li>
        </ul>
        <blockquote>Whether someone holds a spiritual view, a psychological view, or room for both, the clinical fruit of a visitation dream is measured by the steadiness and warmth it leaves in waking life.</blockquote>
        <h3>Recording a Visitation Dream</h3>
        <p>Write down the exact posture, clothing, and facial expression of your loved one before interpreting anything. Then ask: <em>"Which quality that I admired in them am I being invited to embody myself this month?"</em></p>
      `,
      faqs: [
        {
          question: 'Why haven’t I dreamed about someone I miss deeply yet?',
          answer: 'Absence of dreams early in grief is very common and never reflects how deeply you loved someone. Heavy acute grief often guards sleep at first; vivid dreams frequently arrive months or even years later when the psyche has enough quiet space.'
        },
        {
          question: 'Why do deceased loved ones rarely speak long sentences in visitation dreams?',
          answer: 'REM dream communication relies primarily on emotional presence, gaze, and gesture rather than left-brain verbal speeches, which is why a single look or hug in such dreams feels so complete upon waking.'
        }
      ]
    },
    he: {
      title: 'חלומות ביקור של אדם קרוב שנפטר: פסיכולוגיית האבל והקשר המתמשך',
      description: 'מדוע חלומות שבהם מופיעים הורה, סב או חבר שנפטרו נחווים בצלילות יוצאת דופן ובשלווה עמוקה, מה אומר מחקר האבל העכשווי על "חלומות ביקור" ואיך לתעד אותם נכון.',
      category: { name: 'זוגיות והתקשרות', slug: 'relationships-and-attachment' },
      content_html: `
        <p>בניגוד לחלומות רגילים שקופצים בין זירות עמוסות וחסרות רצף, <a href="/he/symbols/deceased-loved-one/">חלום על אדם קרוב שנפטר</a> מתאפיין פעמים רבות בשקט ובבהירות שקשה לשכוח גם שנים אחר כך. התאורה בחדר ברורה, המפגש מתרחש לעיתים במטבח מוכר או ב<a href="/he/symbols/childhood-home/">בית הילדות</a>, והאדם היקר מופיע בריא, נינוח ומלא חיוניות. לא פעם נאמרים שם מעט מאוד מילים: חיבוק מוחשי, מבט מרגיע או משפט קצר ופשוט כמו <em>"הכול בסדר, תמשיך בדרך שלך."</em></p>
        <h2>1. גישת "הקשר המתמשך" במחקר האבל המודרני</h2>
        <p>בעבר נהגו לתאר עיבוד אבל כצורך "לשחרר ולהשאיר מאחור". הפסיכולוגיה העכשווית של השכול והאבל (גישת <em>Continuing Bonds</em> ומחקריו הקליניים של ד"ר כריסטופר קר) מראה תהליך אנושי ומדויק הרבה יותר: אבל בריא אינו מוחק את הקשר, אלא מתרגם נוכחות חיצונית שהסתיימה למשאב פנימי חי שמלווה אותנו מבפנים.</p>
        <p>כאשר הורה, סבתא או חבר קרוב מופיעים בחלום חודשים או שנים אחרי לכתם, במיוחד לפני צומת החלטה, לידה, מעבר או תקופה מאתגרת, הנפש מפגישה אתכם עם <strong>קול החוכמה, היציבות והאהבה שלהם שהופנם בתוככם</strong>.</p>
        <h2>2. ההבדל בין חלומות עיבוד ראשוניים לחלומות ביקור שלווים</h2>
        <ul>
          <li><strong>כשהם מופיעים עדיין חולים או זקוקים לעזרה:</strong> בחודשים הראשונים לאחר האובדן נפוצים חלומות שמתרחשים ב<a href="/he/symbols/hospital-or-healing/">בית חולים או סביב ניסיון ריפוי</a>. זוהי דרכה של מערכת העצבים לעכל בהדרגה את ההלם ואת חוסר האונים מול המציאות הרפואית.</li>
          <li><strong>סמלי מעבר ושקט סביב המפגש:</strong> חולמים רבים מתארים באותה סצנה גם <a href="/he/symbols/birds-and-owls/">ציפור שקטה על אדן החלון</a> או <a href="/he/symbols/clear-vs-murky-water/">מים צלולים ורגועים</a>, דימויים קלאסיים של השלמה ופרספקטיבה רחבה.</li>
          <li><strong>תיקון שקט של קשר מורכב:</strong> גם כשהיחסים בחיים לא היו פשוטים, החלום מאפשר לעיתים רגע יומיומי נטול מאבק שמאפשר ללב להניח משא ישן.</li>
        </ul>
        <blockquote>פסיכולוגיה עמוקה אינה מתווכחת עם החוויה האישית של החולם: המדד המשמעותי ביותר לחלום ביקור הוא מידת השקט, החום והכוח שהוא משאיר בכם בבוקר שאחרי.</blockquote>
        <h3>איך לתעד חלום ביקור ביומן</h3>
        <p>רשמו קודם את הפרטים הקטנים ביותר, כמו הבגד שלבשו, הבעת הפנים והתחושה הגופנית בחדר. לאחר מכן שאלו: <em>"איזו איכות שאהבתי אצלם החלום מזמין אותי להביא בעצמי אל השבוע הקרוב?"</em></p>
      `,
      faqs: [
        {
          question: 'למה אני מתגעגע מאוד לאדם קרוב שנפטר אבל עדיין לא חולם עליו?',
          answer: 'היעדר חלומות בתקופת אבל הוא תופעה נפוצה מאוד ואינו מעיד דבר על עוצמת האהבה או הגעגוע. בתקופות של כאב חד הנפש שומרת לעיתים מרחק מגרייה רגשית גבוהה בשינה, והחלומות מגיעים דווקא מאוחר יותר כשנוצר מרחב שקט יותר.'
        },
        {
          question: 'מדוע בחלומות כאלה הנפטרים כמעט לא מדברים הרבה אלא בעיקר מחייכים או מחבקים?',
          answer: 'בזמן שנת REM המוח מתקשר בעיקר דרך נוכחות רגשית, מבט ומגע ולא דרך נאומים מילוליים ארוכים, ולכן מבט אחד בחלום כזה מרגיש לעיתים שלם וברור יותר משיחה של שעה.'
        }
      ]
    }
  },
  {
    slug: 'gestalt-dreamwork-fritz-perls-speaking-as-dream-symbols',
    published_at: '2026-12-13T11:00:00Z',
    hero_image: '/img/oneiric-archetype.jpg',
    reading_min: 6,
    related_symbols: [
      { slug: 'snake', en: 'Snakes', he: 'חלום על נחש' },
      { slug: 'dog', en: 'Dogs', he: 'חלום על כלב' },
      { slug: 'cat', en: 'Cats', he: 'חלום על חתול' },
      { slug: 'hidden-rooms-in-house', en: 'Hidden Rooms', he: 'חלום על חדרים נסתרים' },
      { slug: 'clothes-and-shoes', en: 'Missing Shoes or Clothes', he: 'חלום על בגדים או נעליים' },
      { slug: 'missing-flight-or-train', en: 'Departing Train or Flight', he: 'חלום על פספוס רכבת או טיסה' }
    ],
    en: {
      title: 'Gestalt Dreamwork Explained: Why Speaking "As" Your Dream Symbol Unlocks Instant Clarity',
      description: 'Move beyond static dream dictionaries with Fritz Perls’s Gestalt first-person technique: speak in the present tense as the train, locked room, or animal in your dream to reclaim disowned energy.',
      category: { name: 'Analytical Psychology', slug: 'analytical-psychology' },
      content_html: `
        <p>When most people try to interpret a dream, they step outside it like a puzzle-solver consulting an index card. Psychiatrist <strong>Fritz Perls</strong>, founder of Gestalt therapy, proposed a radically direct alternative: every person, animal, wall, and weather pattern in your dream is a fragment of your own vitality. Instead of analyzing a symbol from a safe intellectual distance, Gestalt dreamwork invites you to <em>inhabit it in the first person, present tense</em>.</p>
        <h2>1. The "I Am..." First-Person Shift</h2>
        <p>Notice what happens emotionally when you switch from third-person reporting to first-person embodiment. Suppose you dreamed of missing a fast silver train while standing barefoot on a cold platform:</p>
        <ul>
          <li><strong>Speaking as the <a href="/symbols/missing-flight-or-train/">departing train</a>:</strong> <em>"I am sleek, punctual, and moving toward Berlin whether you are ready or not. I do not wait for hesitation."</em> Suddenly you hear your own relentless internal schedule.</li>
          <li><strong>Speaking as the <a href="/symbols/clothes-and-shoes/">missing shoes</a>:</strong> <em>"I stayed behind at home because your feet do not actually want to walk into that conference."</em> Within thirty seconds, what looked like an anxiety dream reveals honest waking ambivalence.</li>
        </ul>
        <h2>2. Reclaiming Projected Strength in Animal &amp; Space Dreams</h2>
        <p>Gestalt dialogue shines brightest with symbols that startle or puzzle us:</p>
        <ul>
          <li><strong>Animals &amp; instinct:</strong> Speaking as a <a href="/symbols/snake/">coiled snake</a> often uncovers grounded, unblinking boundary-setting; speaking as a <a href="/symbols/dog/">loyal or barking dog</a> clarifies relational trust; speaking as an <a href="/symbols/cat/">independent cat</a> reclaims unapologetic autonomy from people-pleasing.</li>
          <li><strong>Architecture:</strong> Speaking as a <a href="/symbols/hidden-rooms-in-house/">dusty hidden room</a> (<em>"I have high windows and morning light, waiting ten years for you to bring a desk in here"</em>) turns vague nostalgia into an actionable creative decision.</li>
        </ul>
        <blockquote>In Gestalt therapy, whatever you refuse to own in yourself shows up in your dreams wearing the costume of an obstacle.</blockquote>
        <h2>3. A 3-Minute Two-Chair Journal Exercise</h2>
        <p>Pick the object or figure in last night’s dream that felt most alien or charged. Write three lines beginning with <em>"I am [the symbol]..."</em> describing your shape, purpose, and complaint against the dreamer. Then write a two-line reply from your waking self, and look for where both voices actually want the same integrity.</p>
      `,
      faqs: [
        {
          question: 'How does Gestalt dreamwork differ from Jungian and Freudian analysis?',
          answer: 'Freud traces hidden wishes and past associations, and Jung maps universal archetypes, while Gestalt focuses immediately on the here-and-now experience by having you speak directly as each element of the dream.'
        },
        {
          question: 'Can I use Gestalt dialogue on inanimate objects in a dream?',
          answer: 'Yes. In fact, minor inanimate objects like a stuck zipper, an empty chair, a bridge, or a cracked mug often deliver the sharpest breakthroughs because our rational defenses do not expect insight from them.'
        }
      ]
    },
    he: {
      title: 'שיטת הגשטאלט לפירוש חלומות: איך דיאלוג בגוף ראשון עם סמלי החלום פותח תובנות מיידיות',
      description: 'מעבר למילוני סמלים קבועים: הכירו את טכניקת הגוף הראשון של פריץ פרלס בגשטאלט, שבה מדברים בהווה מתוך קולו של החפץ, החדר או החיה בחלום כדי להשיב אנרגיה ובהירות.',
      category: { name: 'פסיכולוגיה אנליטית', slug: 'analytical-psychology' },
      content_html: `
        <p>רוב האנשים ניגשים לחלום כמו לחידה מבחוץ ומחפשים פירוש מוכן מראש. הפסיכיאטר <strong>פריץ פרלס</strong>, מייסד תרפיית הגשטאלט, הציע מהפך פשוט ומדויק: כל דמות, חיה, קיר או חפץ שמופיעים בחלום נוצרו מתוך האנרגיה הנפשית שלכם. לכן, במקום לנתח את הסמל ממרחק שכלתני בטוח, גישת הגשטאלט מזמינה אתכם <em>להיכנס לתוכו ולדבר בשמו בגוף ראשון ובזמן הווה</em>.</p>
        <h2>1. המעבר שמפיל אסימון: "אני..."</h2>
        <p>שימו לב מה קורה ברגע שעוברים מדיווח מהצד לדיבור מתוך הסמל עצמו. נניח שחלמתם שאתם עומדים יחפים על רציף ומפספסים רכבת מהירה בשנייה האחרונה:</p>
        <ul>
          <li><strong>לדבר בתור <a href="/he/symbols/missing-flight-or-train/">הרכבת שיוצאת מהתחנה</a>:</strong> <em>"אני מהירה, מדויקת ודוהרת קדימה לפי לוח זמנים קשיח, ולא עוצרת בשביל התלבטויות."</em> ברגע אחד אתם שומעים בקול ברור את הדחף הפנימי שמנהל לכם את השבוע.</li>
          <li><strong>לדבר בתור <a href="/he/symbols/clothes-and-shoes/">הנעליים שנשארו בבית</a>:</strong> <em>"נשארתי מאחור כי הרגליים שלך בכלל לא שלמות עם הכיוון שאליו הרכבת הזו נוסעת."</em> תוך חצי דקה חלום שנראה כמו חרדת איחור חושף התלבטות כנה ובריאה.</li>
        </ul>
        <h2>2. השבת כוחות דרך חיות ומרחבים בחלום</h2>
        <p>הדיאלוג הגשטאלטי עובד בעוצמה מיוחדת מול סמלים שמעוררים בנו רתיעה או פליאה:</p>
        <ul>
          <li><strong>חיות ואינסטינקטים:</strong> דיבור מתוך קולו של <a href="/he/symbols/snake/">נחש דרוך</a> חושף לעיתים יכולת להציב גבול חד בלי להתנצל; דיבור בשם <a href="/he/symbols/dog/">כלב נאמן או נובח</a> מבהיר מה קורה לאמון שלכם בקשר קרוב; ודיבור בתור <a href="/he/symbols/cat/">חתול עצמאי</a> מחזיר חופש אישי למי שהתרגל לרצות את כולם.</li>
          <li><strong>חדרים ומבנים:</strong> כשנותנים קול ל<a href="/he/symbols/hidden-rooms-in-house/">חדר נסתר ומואר בדירה</a> (<em>"יש לי חלונות גדולים ושקט, ואני מחכה כבר שנים שתכניס לכאן שולחן עבודה משלך"</em>), געגוע מעורפל הופך להחלטה מעשית.</li>
        </ul>
        <blockquote>בגשטאלט, כל איכות או אמת שאנחנו מרחיקים מעצמנו ביום חוזרת בלילה בתחפושת של מכשול או דמות חיצונית.</blockquote>
        <h2>3. תרגיל כתיבה של שלוש דקות לבוקר</h2>
        <p>בחרו פרט אחד מהחלום האחרון שהרגיש זר, תקוע או טעון במיוחד. כתבו שלוש שורות שמתחילות במילים <em>"אני [הסמל]..."</em> ותארו מה התפקיד שלכם ומה אתם מנסים לומר לחולם. לאחר מכן ענו לו בשתי שורות בשמכם, ובדקו היכן שני הקולות מבקשים למעשה את אותו דיוק.</p>
      `,
      faqs: [
        {
          question: 'מה ההבדל בין גישת הגשטאלט לבין יונג ופרויד בפירוש חלומות?',
          answer: 'פרויד מתחקה אחר משאלות סמויות וזיכרונות עבר ויונג ממפה ארכיטיפים אוניברסליים, ואילו הגשטאלט עובד ישירות ב"כאן ועכשיו" דרך דיאלוג חי בגוף ראשון עם מרכיבי החלום.'
        },
        {
          question: 'אפשר לעשות דיאלוג גשטאלט גם עם חפץ דומם בחלום?',
          answer: 'בהחלט, ולעיתים דווקא חפצים קטנים כמו מנעול תקוע, גשר, כוס סדוקה או כיסא ריק מביאים את התובנה המפתיעה והכנה ביותר משום שאין לנו מולם הגנות מוקדמות.'
        }
      ]
    }
  },
  {
    slug: 'losing-control-dreams-failing-brakes-elevators-missed-flights',
    published_at: '2026-12-09T09:30:00Z',
    hero_image: '/img/oneiric-depths.jpg',
    reading_min: 7,
    related_symbols: [
      { slug: 'failing-brakes-out-of-control-car', en: 'Car Without Brakes', he: 'חלום על רכב ללא בלמים' },
      { slug: 'elevator-falling-or-rising', en: 'Malfunctioning Elevator', he: 'חלום על מעלית שנתקעת או צונחת' },
      { slug: 'missing-flight-or-train', en: 'Missing a Flight or Train', he: 'חלום על פספוס טיסה או רכבת' },
      { slug: 'late-for-important-event', en: 'Running Late to an Event', he: 'חלום על איחור לאירוע חשוב' },
      { slug: 'unprepared-for-exam', en: 'Unprepared for an Exam', he: 'חלום על מבחן ללא הכנה' },
      { slug: 'teeth-falling-out', en: 'Teeth Falling Out', he: 'חלום על נפילת שיניים' }
    ],
    en: {
      title: 'Failing Brakes, Rogue Elevators & Missed Flights: Decoding High-Achiever Control Dreams',
      description: 'Why conscientious professionals dream of steering from the back seat, elevators shooting through the roof, or arriving unprepared for an exam, and how your psyche signals burnout early.',
      category: { name: 'Dream Symbolism', slug: 'dream-symbolism' },
      content_html: `
        <p>Ask ten conscientious founders, clinicians, engineers, or parents what they dream about during intense quarters and a striking cluster appears almost immediately: pressing the brake pedal of a car that keeps rolling forward, riding an elevator that refuses to stop at the right floor, scrambling toward an airport gate with a bag that will not zip, or sitting down to a university final for a class they never attended.</p>
        <h2>1. Vehicles as the Trajectory of Ego Agency</h2>
        <p>In analytical and Gestalt dream psychology, vehicles mirror <em>how your waking life is currently moving</em>:</p>
        <ul>
          <li><strong><a href="/symbols/failing-brakes-out-of-control-car/">A car with soft or failing brakes</a> (or driving from the back seat):</strong> Your daily commitments have outpaced your ability to pause. Steering from the back seat points to carrying full responsibility for a project or household role whose rules someone else is setting.</li>
          <li><strong><a href="/symbols/elevator-falling-or-rising/">An elevator shooting past the top floor or dropping</a>:</strong> Unlike stairs, which represent step-by-step earned adjustment, elevators symbolize rapid vertical shifts in status, visibility, or mental abstraction that your nervous system has not yet grounded in the body.</li>
          <li><strong><a href="/symbols/missing-flight-or-train/">Missing a flight</a> or <a href="/symbols/late-for-important-event/">running endlessly late</a>:</strong> Beneath surface performance stress often sits healthy inner resistance: part of you is staging a quiet strike against a deadline or expectation you agreed to out of obligation.</li>
        </ul>
        <h2>2. Persona Fatigue: Exams and Crumbling Teeth</h2>
        <p>Two closely allied motifs join this cluster whenever external evaluation looms large: showing up <a href="/symbols/unprepared-for-exam/">unprepared for a school exam</a> decades after graduation and feeling <a href="/symbols/teeth-falling-out/">teeth loosen or crumble</a> during an important conversation. Both speak directly to <strong>Persona strain</strong>, the gap between the composed competence everyone expects of you and the natural human vulnerability you have had nowhere to set down.</p>
        <blockquote>High-achiever anxiety dreams are rarely prophecies of failure; they are an early dashboard light asking where you gave away the brake pedal.</blockquote>
        <h3>Turning the Signal Into Waking Relief</h3>
        <p>When any dream from this cluster visits twice in the same month, audit one concrete commitment on your calendar that has velocity without a clear stopping condition, and restore one deliberate pause you control.</p>
      `,
      faqs: [
        {
          question: 'Why do I still dream about failing a high-school math exam in my thirties or forties?',
          answer: 'School exams were the first arena where your brain learned external grading and time-pressured evaluation. Whenever an adult milestone triggers fear of being measured, the mind reuses its original testing stage.'
        },
        {
          question: 'What does driving a car from the passenger or back seat mean?',
          answer: 'It indicates feeling accountable for where your life, team, or family is heading while allowing habit, external expectations, or another person’s urgency to sit in the actual driver’s seat.'
        }
      ]
    },
    he: {
      title: 'רכב בלי בלמים, מעלית שדוהרת ופספוס טיסה: הפסיכולוגיה של חלומות אובדן שליטה ועומס',
      description: 'למה אנשים אחראיים והישגיים חולמים דווקא על נהיגה מהמושב האחורי, מעלית שלא עוצרת בקומה הנכונה או מבחן שלא התכוננו אליו, ואיך לזהות את איתות השחיקה בזמן.',
      category: { name: 'סמלים בחלום', slug: 'dream-symbolism' },
      content_html: `
        <p>אם תשאלו עשרה מנהלים, עצמאים, אנשי צוות או הורים עסוקים על מה הם חולמים בתקופות אינטנסיביות, תגלו אשכול סמלים שחוזר בדיוק כמעט מתמטי: לחיצה בכל הכוח על דוושת בלם של רכב שממשיך להתגלגל, מעלית שמאיצה מעבר לקומה האחרונה, ריצה לשער עלייה למטוס עם מזוודה שלא נסגרת, או כניסה לבחינת בגרות במקצוע שמעולם לא למדו.</p>
        <h2>1. כלי תחבורה כמדד לתנועה ולשליטה בחיי היומיום</h2>
        <p>בפסיכולוגיה האנליטית ובגשטאלט, אמצעי תחבורה בחלום משקפים את <em>הקצב והאופן שבהם החיים שלכם מתנהלים כרגע</em>:</p>
        <ul>
          <li><strong><a href="/he/symbols/failing-brakes-out-of-control-car/">רכב ללא בלמים</a> או נהיגה מהמושב האחורי:</strong> קצב ההתחייבויות שלכם עבר את היכולת לעצור ולנשום. נהיגה מהמושב האחורי מופיעה לעיתים קרובות כשאתם נושאים באחריות המלאה לתוצאה, אך מרגישים שמישהו אחר או אילוץ חיצוני מחזיק בהגה.</li>
          <li><strong><a href="/he/symbols/elevator-falling-or-rising/">מעלית שנתקעת, צונחת או פורצת מהגג</a>:</strong> בניגוד למדרגות שנבנות צעד אחר צעד, מעלית מסמלת קפיצה מהירה באחריות, בחשיפה או בעומס מחשבתי שהגוף עדיין לא הספיק לעגן בקרקע.</li>
          <li><strong><a href="/he/symbols/missing-flight-or-train/">פספוס טיסה ורכבת</a> או <a href="/he/symbols/late-for-important-event/">איחור מתמשך לאירוע</a>:</strong> מתחת ללחץ הזמן מסתתרת לא פעם אמביוולנטיות בריאה: חלק בתוככם מפעיל "שביתה איטלקית" שקטה מול יעד או מחויבות שלקחתם מתוך תחושת חובה ולא מבחירה שלמה.</li>
        </ul>
        <h2>2. עייפות המסכה התפקודית: מבחנים ונפילת שיניים</h2>
        <p>אל חלומות התנועה האלו מצטרפים כמעט תמיד שני סמלים קרובים: הגעה ל<a href="/he/symbols/unprepared-for-exam/">מבחן ללא הכנה</a> עשרים שנה אחרי סיום הלימודים, ותחושה של <a href="/he/symbols/teeth-falling-out/">נפילת שיניים או התפוררותן</a> מול אנשים. שניהם מבטאים שחיקה של <strong>הפרסונה</strong>: הפער בין החזות המתפקדת והחזקה שכולם מצפים לראות מכם לבין העייפות או הפגיעות שאין להן מקום ביום.</p>
        <blockquote>חלומות אובדן שליטה אצל אנשים מתפקדים אינם נבואה לכישלון. הם נורת בקרה מוקדמת שמבקשת להחזיר לכם את דוושת העצירה.</blockquote>
        <h3>איך להפוך את החלום להקלה מעשית</h3>
        <p>כאשר חלום מהמשפחה הזו מופיע פעמיים באותו חודש, בחרו משימה או פרויקט אחד ביומן שמתקדם מכוח האנרציה ללא גבול ברור, והחזירו לעצמכם נקודת עצירה אחת שנמצאת בשליטתכם המלאה.</p>
      `,
      faqs: [
        {
          question: 'למה אני עדיין חולם על בגרות במתמטיקה בגיל שלושים או ארבעים?',
          answer: 'בית הספר היה הזירה הראשונה שבה המוח למד מהי מדידה חיצונית תחת לחץ זמן. בכל פעם שאתגר בוגר מעורר תחושה שעומדים לבחון אותנו, הזיכרון משתמש בתפאורה המקורית המוכרת לו.'
        },
        {
          question: 'מה מסמלת נהיגה ברכב מתוך המושב האחורי בחלום?',
          answer: 'הדימוי מבטא תחושה שאתם אחראים לבטיחות ולכיוון של פרויקט, קריירה או תא משפחתי, בזמן שהרגלים ישנים או ציפיות של אחרים יושבים בפועל בכיסא הנהג.'
        }
      ]
    }
  },
  {
    slug: 'water-dreams-calm-sea-tidal-waves-flooding-unconscious',
    published_at: '2026-12-04T08:30:00Z',
    hero_image: '/img/surreal-dawn-horizon.jpg',
    reading_min: 6,
    related_symbols: [
      { slug: 'ocean-and-tidal-waves', en: 'Ocean & Tidal Waves', he: 'חלום על ים סוער וגלי ענק' },
      { slug: 'drowning-or-underwater', en: 'Breathing Underwater or Drowning', he: 'חלום על טביעה או נשימה מתחת למים' },
      { slug: 'clear-vs-murky-water', en: 'Clear vs. Murky Water', he: 'חלום על מים צלולים או עכורים' },
      { slug: 'storm-and-lightning', en: 'Storms & Lightning', he: 'חלום על סערה וברקים' },
      { slug: 'earthquake-or-collapsing-ground', en: 'Shifting Ground', he: 'חלום על רעידת אדמה' }
    ],
    en: {
      title: 'Water Dreams Decoded: What Calm Seas, Tidal Waves & Flooded Rooms Reveal About Your Emotional State',
      description: 'In Jungian and psychoanalytic dream interpretation, water is the primary mirror of emotion and the unconscious. Learn how depth, clarity, waves, and breathing underwater change the meaning.',
      category: { name: 'Dream Symbolism', slug: 'dream-symbolism' },
      content_html: `
        <p>Across nearly every psychological tradition, water serves as the most direct barometer of emotional life and the unconscious itself. Yet searching simply for "water dream meaning" misses everything essential, because ankle-deep crystal tide at dawn and a leaky ceiling flooding your living room tell two completely different psychological stories.</p>
        <h2>1. Reading the Three Axes of Water in Dreams</h2>
        <p>When recording a water dream, look at three physical qualities before reaching for an interpretation:</p>
        <ul>
          <li><strong>Clarity (<a href="/symbols/clear-vs-murky-water/">mirror-clear vs. murky or stagnant water</a>):</strong> Clear water reflects emotional honesty, even when the feeling is tender sadness. Murky, muddy, or backed-up plumbing points to unspoken resentment or grief that has had no clean outlet.</li>
          <li><strong>Scale &amp; motion (<a href="/symbols/ocean-and-tidal-waves/">open ocean and tidal waves</a>):</strong> Carl Jung viewed the deep sea as the classic image of the collective unconscious. Towering waves arrive when life transitions, grief, falling in love, or creative breakthroughs exceed what purely rational planning can contain. Notice whether the wave crashes destructively or lifts you onto higher ground.</li>
          <li><strong>Containment (indoor flooding vs. natural shoreline):</strong> Water rising inside bedrooms or hallways means emotional material has crossed into spaces where you normally try to stay purely functional.</li>
        </ul>
        <h2>2. The Surprise of Breathing Underwater</h2>
        <p>One of the most transformative dream motifs reported in clinical journals begins as <a href="/symbols/drowning-or-underwater/">sinking beneath deep water</a>, followed by the astonished discovery that you can inhale normally beneath the surface. Psychologically, this marks a turning point in resilience: an emotion you feared would overwhelm you turns out to be survivable once you stop fighting it.</p>
        <blockquote>You cannot flatten an ocean wave with willpower, but your dreaming posture toward the water shows how ready you are to trust deep feeling.</blockquote>
        <h2>3. Weather &amp; Ground Shifts Around the Water</h2>
        <p>When water dreams combine with <a href="/symbols/storm-and-lightning/">lightning storms</a> or <a href="/symbols/earthquake-or-collapsing-ground/">shifting coastal ground</a>, they often mark atmospheric catharsis: the release of weeks of held barometric tension, followed within days by sharper waking clarity.</p>
      `,
      faqs: [
        {
          question: 'Why do I dream of huge tsunami waves watching from a hotel window or balcony?',
          answer: 'Watching a massive wave from behind glass or an upper floor indicates witnessing powerful emotional change in your life while trying to maintain safe intellectual distance from feeling it directly.'
        },
        {
          question: 'What does a leaking ceiling or flooded bathroom in a dream symbolize?',
          answer: 'Domestic plumbing and ceilings reflect everyday emotional containment. Leaks usually appear when small daily stresses or unexpressed feelings begin seeping through a composed exterior.'
        }
      ]
    },
    he: {
      title: 'חלומות על מים, ים סוער, גלי ענק והצפה: המצפן המדויק ביותר למצב הרגשי שלכם',
      description: 'בפסיכולוגיה היונגיאנית והאנליטית המים הם הראי הישיר ביותר של עולם הרגש ותת-המודע. כך קוראים את ההבדל בין מים צלולים ועכורים, גלי צונאמי, הצפה בבית ונשימה מתחת למים.',
      category: { name: 'סמלים בחלום', slug: 'dream-symbolism' },
      content_html: `
        <p>בכל אסכולות פסיכולוגיית המעמקים, מים הם הברומטר הישיר והרגיש ביותר למצב הרגשי שלנו ולקשר עם הלא-מודע. יחד עם זאת, חיפוש כללי אחר "פירוש חלום על מים" מחמיץ את העיקר, משום הליכה יחפה במים שקופים בשעת בוקר מספרת סיפור נפשי הפוך לחלוטין מתקרה דולפת שמציפה את הסלון.</p>
        <h2>1. שלושת הצירים שקובעים את משמעות המים בחלום</h2>
        <p>כשמתעדים חלום עם מים, כדאי להתבונן תחילה בשלושה מאפיינים מוחשיים:</p>
        <ul>
          <li><strong>צלילות (<a href="/he/symbols/clear-vs-murky-water/">מים צלולים לעומת מים עכורים או עומדים</a>):</strong> מים שקופים מעידים על בהירות וכנות רגשית, גם כאשר הרגש עצמו הוא געגוע או עצב שקט. לעומתם, מים עכורים או סתימה שעולה על גדותיה מצביעים על תסכול או עומס שלא קיבלו ביטוי גלוי.</li>
          <li><strong>עוצמה ותנועה (<a href="/he/symbols/ocean-and-tidal-waves/">אוקיינוס פתוח וגלי ענק</a>):</strong> עבור קארל יונג, הים העמוק הוא הסמל הקלאסי של הלא-מודע הרחב. גל גבוה מופיע כששינוי חיים גדול, התאהבות, אבל או פריצה יצירתית גדולים יותר ממה שחשיבה לוגית מבוקרת יכולה להכיל לבדה.</li>
          <li><strong>גבולות המיכל (חוף טבעי מול הצפה בתוך הבית):</strong> מים שחדרו לחדר השינה או למסדרון מראים שהרגש חצה את המחיצות שבהן ניסיתם להישאר "ענייניים ומתפקדים בלבד".</li>
        </ul>
        <h2>2. הרגע המפתיע שבו מגלים שאפשר לנשום מתחת למים</h2>
        <p>אחד החלומות היפים והמשמעותיים ביותר ביומני חלומות מתחיל כחשש מפני <a href="/he/symbols/drowning-or-underwater/">שקיעה או טביעה במים עמוקים</a>, ואז מתרחש גילוי מפתיע: אתם לוקחים שאיפה ומגלים שאפשר לנשום מתחת לפני המים בשלווה מלאה. מבחינה פסיכולוגית זהו רגע של חוסן חדש, ההבנה שרגש שפחדתם שיציף אתכם אינו מפרק אתכם כשמפסיקים להיאבק בו.</p>
        <blockquote>אי אפשר להשטיח גל בים בכוח הרצון, אבל העמידה שלכם מול המים בחלום מגלה עד כמה אתם מוכנים לסמוך על עומק הרגש שלכם.</blockquote>
        <h2>3. סערה ותנודות קרקע סביב המים</h2>
        <p>כאשר חלום המים מלווה ב<a href="/he/symbols/storm-and-lightning/">סערת ברקים</a> או ב<a href="/he/symbols/earthquake-or-collapsing-ground/">תזוזה של הקרקע על קו החוף</a>, מדובר לעיתים קרובות בפורקן רגשי בריא אחרי שבועות של מתח אצור, שמבשר על התבהרות קרובה בערות.</p>
      `,
      faqs: [
        {
          question: 'מה אומר חלום חוזר על גל צונאמי ענק שרואים מתוך מרפסת או חלון גבוה?',
          answer: 'צפייה בגל אדיר מאחורי זכוכית או מקומה גבוהה משקפת מצב שבו אתם חשים תנועה רגשית חזקה בחייכם, אך מנסים עדיין להשקיף עליה ממרחק שכלתני מוגן.'
        },
        {
          question: 'מה מסמלת נזילה מהתקרה או הצפה בחדר האמבטיה בחלום?',
          answer: 'צנרת ותקרות בבית מייצגות את יכולת ההכלה היומיומית שלנו. נזילה מופיעה לרוב כשמתחים קטנים שלא דוברו מתחילים לחלחל מבעד לשגרה המאופקת.'
        }
      ]
    }
  },
  // Existing 4 foundational essays (retained in full and enriched with contextual symbol links)
  {
    slug: 'jungian-archetypes-shadow-anima-self',
    published_at: '2026-11-18T09:00:00Z',
    hero_image: '/img/oneiric-archetype.jpg',
    reading_min: 5,
    related_symbols: [
      { slug: 'stranger-or-shadow-figure', en: 'Shadow Figure', he: 'חלום על דמות צל' },
      { slug: 'being-chased', en: 'Being Chased', he: 'חלום על מרדף' },
      { slug: 'unprepared-for-exam', en: 'Unprepared for Exam', he: 'חלום על מבחן ללא הכנה' },
      { slug: 'naked-in-public', en: 'Naked in Public', he: 'חלום על עירום בציבור' },
      { slug: 'clothes-and-shoes', en: 'Clothes & Shoes', he: 'חלום על בגדים ונעליים' }
    ],
    en: {
      title: 'Decoding the Shadow, Anima & Self: A Practical Guide to Jungian Dream Archetypes',
      description: 'Learn how Carl Jung mapped recurring dream figures onto universal archetypes, and how recognizing the Shadow in your dreams unlocks waking emotional clarity.',
      category: { name: 'Analytical Psychology', slug: 'analytical-psychology' },
      content_html: `
        <p>When Carl Gustav Jung parted ways with Sigmund Freud, he proposed a decisive shift in how we listen to our nights: dreams are not merely encrypted disguises for forbidden wishes, but honest portraits of our inner psyche striving toward balance and wholeness.</p>
        <h2>1. The Shadow: What We Refuse to See</h2>
        <p>In dreams, <strong>The Shadow</strong> often appears as <a href="/symbols/being-chased/">a relentless pursuer</a>, an uninvited guest, or an <a href="/symbols/stranger-or-shadow-figure/">unknown stranger whose traits provoke disproportionate irritation or fear</a>. Jung observed that the Shadow carries not only disowned impulses, but also unlived creativity, healthy boundaries, and vitality we were taught to hide in order to fit in.</p>
        <blockquote>"Until you make the unconscious conscious, it will direct your life and you will call it fate." — C.G. Jung</blockquote>
        <h2>2. Persona vs. Authentic Self</h2>
        <p>Dreams of arriving <a href="/symbols/unprepared-for-exam/">unprepared for an exam</a>, standing <a href="/symbols/naked-in-public/">unmasked in public</a>, or wearing <a href="/symbols/clothes-and-shoes/">clothes that belong to someone else</a> frequently point to friction in the <strong>Persona</strong>: the social mask we maintain to belong and perform.</p>
        <h3>How to Work With an Archetypal Dream</h3>
        <ul>
          <li><strong>Capture waking feeling first:</strong> Was the encounter curious, tense, quiet, or liberating?</li>
          <li><strong>Notice architectural metaphors:</strong> Basements, attics, open thresholds, and shallow seas mirror layers of conscious access.</li>
          <li><strong>Ask the Gestalt question:</strong> If the Shadow figure had one plain sentence to tell your waking self today, what would it say?</li>
        </ul>
      `,
      faqs: [
        {
          question: 'Does a frightening Shadow dream mean something bad will happen?',
          answer: 'No. In Jungian psychology, urgent or unsettling dream imagery usually reflects an inner quality asking for conscious attention. Once acknowledged in waking life, the recurring tension typically softens.'
        },
        {
          question: 'How many dreams do I need to spot recurring archetypes?',
          answer: 'Even 5 to 10 recorded dreams over a single month reveal clear patterns in recurring settings, figures, and waking emotional shifts.'
        }
      ]
    },
    he: {
      title: 'הצל, הפרסונה והעצמי: מדריך מעשי לארכיטיפים של יונג בחלומות',
      description: 'כיצד קארל יונג מיפה דמויות חוזרות בחלום לארכיטיפים אוניברסליים, ואיך זיהוי "הצל" מוביל לבהירות רגשית בחיי היומיום.',
      category: { name: 'פסיכולוגיה אנליטית', slug: 'analytical-psychology' },
      content_html: `
        <p>כאשר קארל גוסטב יונג פיתח את דרכו העצמאית מזו של פרויד, הוא הציע שינוי עמוק באופן שבו אנו מקשיבים לחלומות: החלום אינו רק הצפנה של דחפים מודחקים, אלא דיוקן כנה של הנפש השואפת לאיזון ולשלמות פנימית.</p>
        <h2>1. הצל: החלקים שאנו נמנעים מלפגוש</h2>
        <p>בחלומות מופיע <strong>הצל</strong> לעיתים בתוך <a href="/he/symbols/being-chased/">חלום על מרדף</a>, כאורח לא קרוא או כ<a href="/he/symbols/stranger-or-shadow-figure/">דמות זרה שמעוררת בנו כעס ואי-נוחות לא מוסברים</a>. יונג הדגיש שהצל אינו מכיל רק פחדים, אלא גם יצירתיות, אסרטיביות והצבת גבולות בריאה שלמדנו להסתיר כדי לרצות את הסביבה.</p>
        <blockquote>"כל עוד לא תהפוך את הלא-מודע למודע, הוא יכוון את חייך ואתה תקרא לזה גורל." · קארל גוסטב יונג</blockquote>
        <h2>2. הפרסונה מול העצמי האותנטי</h2>
        <p>חלומות על הגעה ל<a href="/he/symbols/unprepared-for-exam/">מבחן ללא הכנה</a>, חשיפה של <a href="/he/symbols/naked-in-public/">עירום בציבור</a> או לבישת <a href="/he/symbols/clothes-and-shoes/">בגדים שאינם שייכים לנו</a> מצביעים לרוב על שחיקה ב<strong>פרסונה</strong>: המסכה התפקודית שאנו עוטים בעבודה ובחברה.</p>
        <h3>איך לעבוד עם חלום ארכיטיפי בבוקר</h3>
        <ul>
          <li><strong>תעדו תחילה את התחושה ביקיצה:</strong> האם המפגש עורר סקרנות, דריכות, הקלה או שקט?</li>
          <li><strong>שימו לב למרחבים ואדריכלות:</strong> מרתפים, חדרים נסתרים, פתחים וחופים משקפים שכבות שונות של נגישות רגשית.</li>
          <li><strong>שאלו את שאלת הגשטאלט:</strong> אילו הדמות בחלום הייתה אומרת לכם משפט אחד פשוט היום, מה הוא היה?</li>
        </ul>
      `,
      faqs: [
        {
          question: 'האם חלום מרתיע על דמות רודפת מנבא אירוע שלילי?',
          answer: 'כלל לא. בפסיכולוגיה היונגיאנית דימוי דחוף בחלום משקף איכות פנימית או החלטה שמבקשת תשומת לב מודעת. ברגע שמכירים בה בערות, המתח בחלומות החוזרים נוטה להירגע.'
        },
        {
          question: 'כמה חלומות צריך לתעד כדי לזהות דפוסים חוזרים?',
          answer: 'כבר 5 עד 10 חלומות מתועדים לאורך חודש אחד חושפים דפוסים ברורים של מקומות, דמויות ומעברים רגשיים.'
        }
      ]
    }
  },
  {
    slug: 'why-we-dream-of-falling-flying-hidden-rooms',
    published_at: '2026-11-04T09:00:00Z',
    hero_image: '/img/oneiric-depths.jpg',
    reading_min: 5,
    related_symbols: [
      { slug: 'falling', en: 'Falling from Height', he: 'חלום על נפילה מגובה' },
      { slug: 'flying', en: 'Flying or Floating', he: 'חלום על תעופה וריחוף' },
      { slug: 'hidden-rooms-in-house', en: 'Hidden Rooms in House', he: 'חלום על חדרים נסתרים בבית' },
      { slug: 'stairs-and-bridges', en: 'Stairs & Bridges', he: 'חלום על מדרגות וגשרים' },
      { slug: 'missing-flight-or-train', en: 'Missing a Train', he: 'חלום על פספוס רכבת' }
    ],
    en: {
      title: 'Falling, Flying & Hidden Rooms: What Classic Recurring Dreams Reveal',
      description: 'From sudden free-falls to discovering an unknown sunlit wing in your apartment, explore how Freudian and Gestalt lenses read humanity’s most common dreams.',
      category: { name: 'Dream Symbolism', slug: 'dream-symbolism' },
      content_html: `
        <p>Across languages and decades, certain dream motifs appear with remarkable consistency: gliding effortlessly above familiar streets, discovering an unlatched room behind everyday furniture, or <a href="/symbols/missing-flight-or-train/">missing a departing train by seconds</a>.</p>
        <h2>Discovering Unseen Rooms</h2>
        <p>In both Jungian and Gestalt dream work, a house or apartment frequently mirrors the dreamer's lived structure of self. <a href="/symbols/hidden-rooms-in-house/">Finding an untouched, sunlit room</a> often coincides with waking turning points where dormant talents, relationships, or creative capacities are ready to be inhabited.</p>
        <h2>Lucid Flight vs. Sudden Falling</h2>
        <p>Dreams of <a href="/symbols/falling/">falling from height</a> tend to cluster around weeks where waking responsibilities feel overstretched without support, whereas <a href="/symbols/flying/">flying dreams</a> often emerge when you step back from a long-standing constraint or gain fresh proportion on a dilemma.</p>
        <ul>
          <li><strong>Manifest storyline:</strong> The literal flight, <a href="/symbols/stairs-and-bridges/">stone staircase</a>, or station platform.</li>
          <li><strong>Latent emotional core:</strong> Where in your current week do you feel rushed, ungrounded, or newly relieved?</li>
        </ul>
      `,
      faqs: [
        {
          question: 'Why does the same dream repeat for months?',
          answer: 'Recurring dreams act like an unopened letter. They tend to repeat when an emotional conflict or practical decision remains postponed in waking life.'
        }
      ]
    },
    he: {
      title: 'נפילה, תעופה וחדרים נסתרים: מה מגלים החלומות הנפוצים ביותר',
      description: 'מנפילה פתאומית ועד גילוי חדר מואר שלא ידעתם שקיים בביתכם: כך קוראים פרויד, יונג וגשטאלט את המוטיבים שחוזרים אצל כולנו.',
      category: { name: 'סמלים בחלום', slug: 'dream-symbolism' },
      content_html: `
        <p>מעבר לשפות ולתרבויות, מוטיבים מסוימים מופיעים בעקביות מפתיעה: ריחוף שקט מעל רחובות מוכרים, גילוי דלת לא נעולה מאחורי ארון יומיומי, או <a href="/he/symbols/missing-flight-or-train/">איחור בשניות ספורות לרכבת היוצאת מהתחנה</a>.</p>
        <h2>גילוי חדרים חדשים בבית מוכר</h2>
        <p>בעבודת חלומות יונגיאנית ובגשטאלט, הבית מייצג לעיתים קרובות את מבנה העצמי שלנו. <a href="/he/symbols/hidden-rooms-in-house/">גילוי אגף מואר ושקט שלא הכרנו</a> מופיע פעמים רבות בתקופות מעבר שבהן יכולת חדשה, קשר או כיוון מקצועי בשלים לקבל מקום בחיינו.</p>
        <h2>תעופה צלולה לעומת נפילה פתאומית</h2>
        <p>חלומות על <a href="/he/symbols/falling/">נפילה מגובה</a> נוטים להצטבר בשבועות של עומס אחריות ללא רשת תמיכה מספקת, בעוד <a href="/he/symbols/flying/">חלומות תעופה וריחוף</a> מופיעים לרוב כשאנו משתחררים מאילוץ ממושך או מקבלים פרספקטיבה רחבה יותר על דילמה.</p>
        <ul>
          <li><strong>הסיפור הגלוי:</strong> <a href="/he/symbols/stairs-and-bridges/">המדרגות</a>, הרציף או הריחוף עצמו.</li>
          <li><strong>הגרעין הרגשי הסמוי:</strong> איפה השבוע הרגשתם חוסר קרקע, לחץ בזמן או הקלה חדשה?</li>
        </ul>
      `,
      faqs: [
        {
          question: 'מדוע אותו חלום חוזר שוב ושוב במשך חודשים?',
          answer: 'חלום חוזר פועל כמו מכתב שטרם נפתח. הוא נוטה לחזור כל עוד קונפליקט רגשי או בחירה מעשית בחיי היומיום נדחים ללא מענה.'
        }
      ]
    }
  },
  {
    slug: 'morning-dream-recall-ritual-neuroscience',
    published_at: '2026-10-21T09:00:00Z',
    hero_image: '/img/surreal-dawn-horizon.jpg',
    reading_min: 5,
    related_symbols: [
      { slug: 'doors-and-keys', en: 'Doors & Thresholds', he: 'חלום על דלתות ומפתחות' },
      { slug: 'clear-vs-murky-water', en: 'Clear Morning Water', he: 'חלום על מים צלולים' },
      { slug: 'birds-and-owls', en: 'Birds & Night Wisdom', he: 'חלום על ציפורים וינשופים' }
    ],
    en: {
      title: 'The 5-Minute Window: Neuroscience-Backed Habits for Vivid Dream Recall',
      description: 'Why 90% of dream memory vanishes within minutes of waking, and four simple bedside habits that double your morning recall within a single week.',
      category: { name: 'Sleep & Recall', slug: 'sleep-and-recall' },
      content_html: `
        <p>During REM sleep, neurochemical shifts in the prefrontal cortex and hippocampus alter how episodic memories are consolidated. The moment you check work messages or leap out of bed, incoming sensory noise overwrites fragile nocturnal traces.</p>
        <h2>The 4-Step Morning Recall Protocol</h2>
        <ol>
          <li><strong>Stay still for 30 seconds:</strong> Keep your eyes closed upon waking and replay the final scene or bodily feeling you remember.</li>
          <li><strong>Anchor three specifics:</strong> Whisper or jot down one place, one figure, and one feeling (for example: <a href="/symbols/doors-and-keys/">limestone doorway</a>, <a href="/symbols/clear-vs-murky-water/">shallow sea</a>, quiet relief).</li>
          <li><strong>Use voice dictation:</strong> Speaking a 20-second voice note captures emotional nuance twice as fast as typing with sleepy eyes.</li>
          <li><strong>Pair with a calendar cue:</strong> Attach a gentle morning reminder to your wake-up time so recall becomes automatic.</li>
        </ol>
      `,
      faqs: [
        {
          question: 'What if I feel like I never dream?',
          answer: 'Sleep laboratory research shows nearly everyone dreams multiple times every night during REM cycles; keeping a bedside journal or voice recorder typically restores conscious recall within 4 to 7 mornings.'
        }
      ]
    },
    he: {
      title: 'חלון חמש הדקות: הרגלי בוקר מוכחים מדעית לזכירת חלומות חדה',
      description: 'למה 90% מזיכרון החלום מתפוגג בדקות הראשונות מהיקיצה, וארבעה הרגלים פשוטים שמכפילים את זכירת החלומות תוך שבוע.',
      category: { name: 'מדעי השינה והזיכרון', slug: 'sleep-and-recall' },
      content_html: `
        <p>בזמן שנת REM חלים שינויים נוירו-כימיים בקליפת המוח הקדם-מצחית ובהיפוקמפוס המשפיעים על קידוד זיכרונות. ברגע שאנו בודקים הודעות בטלפון או קמים במהירות מהמיטה, קלט חושי חדש דורס את עקבות הזיכרון העדינים מהלילה.</p>
        <h2>פרוטוקול 4 הצעדים לבוקר</h2>
        <ol>
          <li><strong>הישארו ללא תנועה ל-30 שניות:</strong> השאירו עיניים עצומות ברגע היקיצה ושחזרו את התמונה או התחושה הגופנית האחרונה.</li>
          <li><strong>עגנו שלושה פרטים מוחשיים:</strong> לחשו או רשמו מקום אחד, דמות אחת ותחושה אחת (למשל: <a href="/he/symbols/doors-and-keys/">שער אבן</a>, <a href="/he/symbols/clear-vs-murky-water/">ים רדוד</a>, תחושת הקלה).</li>
          <li><strong>השתמשו בהקלטה קולית:</strong> הקלטת לחישה של 20 שניות לוכדת ניואנסים רגשיים מהר פי שניים מהקלדה בעיניים עייפות.</li>
          <li><strong>חברו תזכורת לשעת היקיצה:</strong> תזכורת בוקר קבועה מאמנת את המוח לייחס חשיבות לזיכרון החלום עוד במהלך הלילה.</li>
        </ol>
      `,
      faqs: [
        {
          question: 'מה אם נדמה לי שאני בכלל לא חולם?',
          answer: 'מחקרי מעבדת שינה מראים שכמעט כל אדם חולם מספר פעמים בכל לילה במחזורי REM. הנחת יומן או הקלטה קולית ליד המיטה משיבה בדרך כלל זכירה מודעת תוך 4 עד 7 בקרים.'
        }
      ]
    }
  },
  {
    slug: 'freud-manifest-vs-latent-dream-work-explained',
    published_at: '2026-10-08T09:00:00Z',
    hero_image: '/img/oneiric-portal.jpg',
    reading_min: 5,
    related_symbols: [
      { slug: 'doors-and-keys', en: 'Misplaced Keys & Locks', he: 'חלום על דלתות ומפתחות' },
      { slug: 'childhood-home', en: 'Childhood Home', he: 'חלום על בית הילדות' },
      { slug: 'money-gold-or-lost-wallet', en: 'Lost Wallet or Money', he: 'חלום על ארנק או כסף' }
    ],
    en: {
      title: 'Manifest Plot vs. Latent Wish: Understanding Freudian Dream-Work Today',
      description: 'A clear, modern look at Sigmund Freud’s condensation and displacement mechanisms, and how to separate a dream’s surface story from what sits underneath.',
      category: { name: 'Analytical Psychology', slug: 'analytical-psychology' },
      content_html: `
        <p>In <em>The Interpretation of Dreams</em>, Sigmund Freud introduced an enduring distinction between two layers of every dream: the <strong>manifest content</strong> (the literal scenes you remember at breakfast) and the <strong>latent content</strong> (the underlying wishes, tensions, and associations that assembled those scenes).</p>
        <h2>Condensation and Displacement</h2>
        <p>Why do dreams blend two different people into one composite character, or place your <a href="/symbols/childhood-home/">childhood kitchen</a> inside your current office? Freud called this <strong>condensation</strong>: the mind compresses several connected memories or conflicts into a single vivid image.</p>
        <p><strong>Displacement</strong> occurs when strong emotion shifts away from its real source onto a seemingly minor detail, such as worrying intensely in a dream about a <a href="/symbols/doors-and-keys/">misplaced key</a> or <a href="/symbols/money-gold-or-lost-wallet/">lost wallet</a> during a week of major career change.</p>
        <h3>Reading Your Own Dream-Work</h3>
        <ul>
          <li>Write the surface narrative without editing or judging odd details.</li>
          <li>Notice where the strongest emotional charge actually landed in the dream.</li>
          <li>Ask what recent waking conversation or "day residue" shares that exact emotional texture.</li>
        </ul>
      `,
      faqs: [
        {
          question: 'Do odd or trivial details in a dream actually matter?',
          answer: 'Often they matter most. Through displacement, the dreaming mind frequently places key emotional weight on a small object, threshold, or background detail rather than the obvious headline event.'
        }
      ]
    },
    he: {
      title: 'הסיפור הגלוי והמשאלה הסמויה: מלאכת החלום של פרויד בגובה העיניים',
      description: 'מבט בהיר ועדכני על מנגנוני העיבוי וההתקה של זיגמונד פרויד, וכיצד להבחין בין עלילת החלום לבין מה שמסתתר מתחתיה.',
      category: { name: 'פסיכולוגיה אנליטית', slug: 'analytical-psychology' },
      content_html: `
        <p>בספרו הקלאסי <em>פשר החלומות</em> הציג זיגמונד פרויד הבחנה יסודית בין שתי שכבות בכל חלום: <strong>התוכן הגלוי</strong> (הסצנות המילוליות שאנו זוכרים בבוקר) ו<strong>התוכן הסמוי</strong> (המתחים, המשאלות ו"שאריות היום" שהרכיבו את הסצנות הללו).</p>
        <h2>עיבוי והתקה</h2>
        <p>מדוע חלום ממזג שני אנשים שונים לדמות אחת, או ממקם את המטבח מ<a href="/he/symbols/childhood-home/">בית הילדות</a> בתוך מקום העבודה הנוכחי? פרויד כינה זאת <strong>עיבוי</strong>: הנפש דוחסת כמה זיכרונות וקשרים רגשיים לדימוי חי אחד.</p>
        <p><strong>התקה</strong> מתרחשת כאשר מטען רגשי חזק נודד ממקורו האמיתי אל פרט שולי לכאורה, כמו דאגה עזה בחלום ל<a href="/he/symbols/doors-and-keys/">מפתח שאבד</a> או ל<a href="/he/symbols/money-gold-or-lost-wallet/">ארנק חסר</a> דווקא בשבוע של שינוי משמעותי בקריירה או בזוגיות.</p>
        <h3>איך לקרוא את מלאכת החלום האישית שלכם</h3>
        <ul>
          <li>רשמו את הסיפור הגלוי מבלי לסנן פרטים מוזרים או חסרי היגיון.</li>
          <li>בדקו היכן בחלום הופיע הרגש החזק ביותר בפועל.</li>
          <li>שאלו איזו שיחה או מחשבה מ-24 השעות האחרונות נושאת בדיוק את אותו גוון רגשי.</li>
        </ul>
      `,
      faqs: [
        {
          question: 'האם פרטים קטנים ומוזרים בחלום באמת חשובים?',
          answer: 'לעיתים קרובות הם החשובים ביותר. באמצעות מנגנון ההתקה, הנפש החולמת מניחה משקל רגשי מרכזי דווקא על חפץ קטן, דלת או פרט רקע במקום על האירוע הדרמטי המרכזי.'
        }
      ]
    }
  }
];

// Verify 100% of referenced symbol slugs exist in public/symbols/
const existingSymbols = new Set(
  fs.readdirSync(path.join(PUBLIC_DIR, 'symbols')).filter((name) =>
    fs.statSync(path.join(PUBLIC_DIR, 'symbols', name)).isDirectory()
  )
);
for (const essay of ESSAYS) {
  for (const sym of essay.related_symbols) {
    if (!existingSymbols.has(sym.slug)) {
      throw new Error(`Missing symbol slug "${sym.slug}" in essay "${essay.slug}"`);
    }
  }
  const hrefMatches = [
    ...essay.en.content_html.matchAll(/href="\/symbols\/([^"/]+)\/"/g),
    ...essay.he.content_html.matchAll(/href="\/he\/symbols\/([^"/]+)\/"/g)
  ];
  for (const m of hrefMatches) {
    if (!existingSymbols.has(m[1])) {
      throw new Error(`Broken inline symbol link "${m[1]}" in essay "${essay.slug}"`);
    }
  }
}
console.log(`Verified all inline and chip symbol slugs across ${ESSAYS.length} bilingual essays.`);

function renderSymbolClusterBlock(essay, isHe) {
  const prefix = isHe ? '/he/symbols' : '/symbols';
  const heading = isHe ? 'מדריכי סמלים קשורים באטלס' : 'Explore Related Guides in the Dream Symbol Atlas';
  const sub = isHe
    ? 'העמיקו בפירוש היונגיאני, הפרוידיאני והגשטאלטי לכל אחד מהסמלים המוזכרים במאמר:'
    : 'Compare side-by-side Jungian, Freudian, and Gestalt readings for the motifs discussed in this essay:';
  const chips = essay.related_symbols
    .map(
      (s) =>
        `<a href="${prefix}/${s.slug}/" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F6F8FB] hover:bg-[#EBEEF5] border border-[#111420]/10 text-xs font-semibold text-[#111420] no-underline transition-colors"><img src="/img/symbols/${s.slug}.webp" alt="" width="22" height="22" loading="lazy" decoding="async" class="w-5 h-5 object-contain"/><span>${esc(isHe ? s.he : s.en)}</span></a>`
    )
    .join('');
  return `
      <aside class="not-prose rounded-2xl p-5 bg-white border border-[#111420]/10 space-y-3 my-7">
        <div class="space-y-1">
          <span class="block text-xs font-bold text-[#2E466E] uppercase tracking-wider">${heading}</span>
          <p class="text-xs text-[#465066] m-0">${sub}</p>
        </div>
        <div class="flex flex-wrap gap-2">${chips}</div>
      </aside>`;
}

// 1. Write public/js/blog-fallback.js
const blogPostsEN = ESSAYS.map((e) => ({
  slug: e.slug,
  title: e.en.title,
  description: e.en.description,
  category: e.en.category,
  published_at: e.published_at,
  reading_min: e.reading_min,
  author: { name: 'DreamCoach Editorial' },
  hero_image: e.hero_image,
  content_html: (e.en.content_html.trim() + '\n' + renderSymbolClusterBlock(e, false)).trim(),
  faqs: e.en.faqs
}));

const blogPostsHE = ESSAYS.map((e) => ({
  slug: e.slug,
  title: e.he.title,
  description: e.he.description,
  category: e.he.category,
  published_at: e.published_at,
  reading_min: e.reading_min,
  author: { name: 'מערכת DreamCoach' },
  hero_image: e.hero_image,
  content_html: (e.he.content_html.trim() + '\n' + renderSymbolClusterBlock(e, true)).trim(),
  faqs: e.he.faqs
}));

const fallbackJs = `// blog-fallback.js — DreamCoach Editorial Essays & Psychological Guides (EN + HE)
export const BLOG_POSTS = ${JSON.stringify(blogPostsEN, null, 2)};

export const BLOG_POSTS_HE = ${JSON.stringify(blogPostsHE, null, 2)};

export const FALLBACK_POSTS = BLOG_POSTS;
`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'js', 'blog-fallback.js'), fallbackJs, 'utf8');
console.log(`Wrote public/js/blog-fallback.js (${blogPostsEN.length} EN + ${blogPostsHE.length} HE essays).`);

// 2. Build static pre-rendered HTML for all 12 EN & 12 HE essays
function buildArticlePageHTML(post, isHe) {
  const canonUrl = `${SITE}${isHe ? '/he' : ''}/blog/${post.slug}/`;
  const enUrl = `${SITE}/blog/${post.slug}/`;
  const heUrl = `${SITE}/he/blog/${post.slug}/`;
  const absImg = `${SITE}${post.hero_image}`;
  const fullTitle = `${post.title} | DreamCoach`;
  const dateFmt = new Date(post.published_at).toLocaleDateString(isHe ? 'he-IL' : 'en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const readTimeLabel = isHe ? `${post.reading_min || 6} דק׳ קריאה` : `${post.reading_min || 6} min read`;

  const ldGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: post.title,
        description: post.description,
        inLanguage: isHe ? 'he-IL' : 'en-US',
        image: absImg,
        datePublished: post.published_at,
        dateModified: '2026-12-24T12:00:00Z',
        author: { '@type': 'Organization', name: post.author.name },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE}/#organization`,
          name: 'DreamCoach',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: `${SITE}/img/favicon-512x512.png`, width: 512, height: 512 }
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonUrl }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: isHe ? 'ראשי' : 'Home', item: isHe ? `${SITE}/he/` : `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: isHe ? 'מאמרים' : 'Essays', item: isHe ? `${SITE}/he/blog` : `${SITE}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonUrl }
        ]
      },
      ...(post.faqs && post.faqs.length
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: post.faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer }
              }))
            }
          ]
        : [])
    ]
  };

  const faqDetails = (post.faqs || [])
    .map(
      (f) => `
    <details class="dc-accordion rounded-2xl bg-[#F6F8FB] border border-[#111420]/10 group" open>
      <summary class="flex justify-between items-center gap-3 p-4 text-sm font-semibold text-[#111420]">
        <span>${esc(f.question)}</span>
        <span class="material-symbols-outlined text-[#2E466E] group-open:rotate-180 transition-transform shrink-0" aria-hidden="true">expand_more</span>
      </summary>
      <div class="px-4 pb-4 text-[#465066] text-sm leading-relaxed">
        <p class="m-0">${esc(f.answer)}</p>
      </div>
    </details>`
    )
    .join('');

  const relatedEssays = (isHe ? blogPostsHE : blogPostsEN)
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3)
    .map(
      (r) => `
      <a href="${isHe ? '/he' : ''}/blog/${r.slug}/" class="dc-card dc-card-interactive rounded-2xl p-5 border border-[#111420]/10 no-underline flex flex-col justify-between gap-3">
        <div class="space-y-1.5">
          <span class="block text-[11px] font-semibold text-[#2E466E]">${esc(r.category.name)}</span>
          <h3 class="font-headline text-lg text-[#111420] leading-snug m-0">${esc(r.title)}</h3>
        </div>
        <span class="text-xs font-semibold text-[#2E466E]">${isHe ? 'לקריאת המאמר ←' : 'Read Essay →'}</span>
      </a>`
    )
    .join('');

  const fontLink = isHe
    ? 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&family=Rubik:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap'
    : 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Montserrat:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap';

  const articleCss = isHe
    ? `
    .article-body { color: #2b3346; font-size: 1.05rem; line-height: 1.88; }
    .article-body h2 { font-size: clamp(1.45rem, 2.6vw, 1.9rem); font-weight: 700; color: #111420; margin-top: 2.2rem; margin-bottom: 0.75rem; line-height: 1.25; }
    .article-body h3 { font-size: clamp(1.2rem, 2vw, 1.45rem); font-weight: 700; color: #2e466e; margin-top: 1.75rem; margin-bottom: 0.65rem; }
    .article-body p { margin-bottom: 1.2rem; }
    .article-body ul, .article-body ol { margin-bottom: 1.4rem; padding-inline-start: 1.5rem; }
    .article-body ul { list-style-type: disc; }
    .article-body ol { list-style-type: decimal; }
    .article-body li { margin-bottom: 0.5rem; }
    .article-body strong { color: #111420; font-weight: 600; }
    .article-body blockquote { border-inline-start: 3px solid #2e466e; padding: 0.85rem 1.25rem; margin: 1.65rem 0; background: #ffffff; border-radius: 1rem 0 0 1rem; color: #111420; }
    .article-body > p a, .article-body li a { color: #2e466e; text-decoration: underline; text-underline-offset: 3px; }`
    : `
    .article-body { color: #2b3346; font-size: 1.06rem; line-height: 1.85; }
    .article-body h2 { font-family: 'Instrument Serif', Georgia, serif; font-size: clamp(1.9rem, 3.2vw, 2.45rem); font-weight: 400; color: #111420; margin-top: 2.4rem; margin-bottom: 0.85rem; line-height: 1.12; }
    .article-body h3 { font-family: 'Instrument Serif', Georgia, serif; font-size: clamp(1.45rem, 2.4vw, 1.8rem); font-weight: 400; color: #2e466e; margin-top: 1.9rem; margin-bottom: 0.7rem; }
    .article-body p { margin-bottom: 1.3rem; }
    .article-body ul, .article-body ol { margin-bottom: 1.5rem; padding-inline-start: 1.5rem; }
    .article-body ul { list-style-type: disc; }
    .article-body ol { list-style-type: decimal; }
    .article-body li { margin-bottom: 0.5rem; }
    .article-body strong { color: #111420; font-weight: 600; }
    .article-body blockquote { border-inline-start: 3px solid #2e466e; padding: 0.85rem 1.25rem; margin: 1.75rem 0; background: #ffffff; border-radius: 0 1rem 1rem 0; color: #111420; font-style: italic; }
    .article-body > p a, .article-body li a { color: #2e466e; text-decoration: underline; text-underline-offset: 3px; }`;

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
  <title id="meta-title">${esc(fullTitle)}</title>
  <meta id="meta-description" name="description" content="${esc(post.description)}"/>
  <link rel="icon" href="/favicon.ico" sizes="48x48"/>
  <link rel="icon" type="image/png" sizes="48x48" href="/img/favicon-48x48.png"/>
  <link rel="icon" type="image/png" sizes="96x96" href="/img/favicon-96x96.png"/>
  <link rel="icon" type="image/png" sizes="192x192" href="/img/favicon-192x192.png"/>
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"/>
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>
  <link id="meta-canonical" rel="canonical" href="${canonUrl}"/>
  <link rel="alternate" hreflang="en" href="${enUrl}"/>
  <link rel="alternate" hreflang="he" href="${heUrl}"/>
  <link rel="alternate" hreflang="x-default" href="${enUrl}"/>
  <meta property="og:type" content="article"/>
  <meta property="og:site_name" content="DreamCoach"/>
  <meta property="og:locale" content="${isHe ? 'he_IL' : 'en_US'}"/>
  <meta property="og:locale:alternate" content="${isHe ? 'en_US' : 'he_IL'}"/>
  <meta id="og-title" property="og:title" content="${esc(fullTitle)}"/>
  <meta id="og-description" property="og:description" content="${esc(post.description)}"/>
  <meta id="og-url" property="og:url" content="${canonUrl}"/>
  <meta id="og-image" property="og:image" content="${absImg}"/>
  <meta property="og:image:width" content="1200"/>
  <meta property="og:image:height" content="630"/>
  <meta name="twitter:card" content="summary_large_image"/>
  <meta id="tw-title" name="twitter:title" content="${esc(fullTitle)}"/>
  <meta id="tw-description" name="twitter:description" content="${esc(post.description)}"/>
  <meta name="twitter:image" content="${SITE}/img/og-lucid-dawn.jpg"/>
  <script id="dynamic-article-ld" type="application/ld+json">${JSON.stringify(ldGraph)}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="${fontLink}" rel="stylesheet"/>
  <link rel="stylesheet" href="/css/tailwind.min.css?v=12"/>
  <link rel="stylesheet" href="/css/dreamcoach.css?v=12"/>
  <link rel="expect" href="#main-content" blocking="render"/>
  <style>${articleCss}
  </style>
</head>
<body class="min-h-screen flex flex-col selection:bg-[#2E466E]/15">
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5QQXB6LT" title="Google Tag Manager" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

  <header data-dc-shell class="dc-header">
    <div class="dc-header-inner">
      <div></div>
      <div class="dc-header-center">
        <a href="${isHe ? '/he/' : '/'}" class="dc-brand">
          <img src="/img/logo-crescent.png" alt="" width="34" height="34" class="dc-brand-logo"/>
          <span class="dc-brand-text" dir="ltr"><strong>Dream</strong><span>Coach</span></span>
        </a>
      </div>
      <div></div>
    </div>
  </header>

  <main id="main-content" class="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 md:py-14 space-y-8">

    <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs text-[#6C768C]">
      <a href="${isHe ? '/he/' : '/'}" class="hover:text-[#2E466E] transition-colors no-underline">${isHe ? 'ראשי' : 'Home'}</a>
      <span aria-hidden="true">/</span>
      <a href="${isHe ? '/he/blog' : '/blog'}" class="hover:text-[#2E466E] transition-colors no-underline">${isHe ? 'מאמרים' : 'Essays'}</a>
      <span aria-hidden="true">/</span>
      <span id="breadcrumb-title" class="text-[#111420] truncate max-w-[14rem] sm:max-w-xs">${esc(post.title)}</span>
    </nav>

    <article class="space-y-8">
      <header class="space-y-4">
        <span id="post-category" class="inline-block font-mono-meta text-[#2E466E] px-3 py-1 rounded-full bg-[#2E466E]/10 border border-[#2E466E]/20">${esc(post.category.name)}</span>
        <h1 id="post-title" class="font-headline text-3xl ${isHe ? 'sm:text-4xl' : 'sm:text-5xl'} text-[#111420] leading-tight m-0">${esc(post.title)}</h1>
        <div class="flex flex-wrap items-center gap-3 text-xs text-[#6C768C] pt-1 border-b border-[#111420]/10 pb-5">
          <span id="post-date">${esc(dateFmt)}</span>
          <span aria-hidden="true">·</span>
          <span id="post-author">${esc(post.author.name)}</span>
          <span aria-hidden="true">·</span>
          <span id="reading-time">${esc(readTimeLabel)}</span>
        </div>
      </header>

      <div id="post-hero" class="rounded-3xl overflow-hidden dc-card aspect-video w-full">
        <img id="post-hero-img" src="${esc(post.hero_image)}" alt="${esc(post.title)}" fetchpriority="high" class="w-full h-full object-cover"/>
      </div>

      <div id="post-content" class="article-body">
        ${post.content_html}
      </div>

      <section id="post-faq" class="dc-card rounded-3xl p-6 sm:p-8 space-y-4 mt-10">
        <h2 class="font-headline text-2xl ${isHe ? '' : 'sm:text-3xl '}text-[#111420] m-0">${isHe ? 'שאלות נפוצות' : 'Frequently Asked Questions'}</h2>
        <div id="faq-list" class="space-y-3">${faqDetails}</div>
      </section>
    </article>

    <section class="space-y-4 pt-4">
      <h2 class="font-headline text-2xl text-[#111420] m-0">${isHe ? 'מאמרי עומק נוספים' : 'Continue Reading'}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${relatedEssays}</div>
    </section>

    <section class="dc-card rounded-3xl p-8 sm:p-10 text-center border border-[#111420]/12 space-y-4 mt-10">
      <p class="font-mono-meta text-[#2E466E] m-0">${isHe ? 'יומן חלומות אישי' : 'MORNING DREAM JOURNAL'}</p>
      <h2 class="font-headline text-2xl ${isHe ? 'sm:text-3xl' : 'sm:text-4xl'} text-[#111420] max-w-xl mx-auto m-0">
        ${isHe ? 'מה נשאר איתכם מהחלום של הלילה?' : 'Reflect on What Lingered From Last Night'}
      </h2>
      <p class="text-[#465066] text-sm sm:text-base max-w-lg mx-auto leading-relaxed m-0">
        ${isHe
          ? 'כתבו או הקליטו את החלום וקבלו עיון פסיכולוגי רגוע לפי יונג, פרויד וגשטאלט יחד עם איור חלום אישי.'
          : 'Write or voice-dictate your dream for a calm Jungian, Freudian, and Gestalt reflection with custom dream art.'}
      </p>
      <div class="flex flex-wrap items-center justify-center gap-3.5 pt-2">
        <a href="${isHe ? '/he/' : '/'}" class="btn-gold">${isHe ? 'פתיחת יומן הבוקר' : 'Open Morning Journal'}</a>
        <a href="${isHe ? '/he/symbols/' : '/symbols/'}" class="btn-ghost">${isHe ? 'אטלס 72 הסמלים' : '72-Symbol Atlas'}</a>
        <a href="${isHe ? '/he/blog' : '/blog'}" class="btn-ghost">${isHe ? 'לכל המאמרים ←' : '← All Essays'}</a>
      </div>
    </section>

  </main>

  <footer class="dc-footer"></footer>
  <script type="module" src="/js/ui-shell.js?v=13"></script>
  <script src="/js/native-overrides.js?v=14"></script>
</body>
</html>`;
}

for (const post of blogPostsEN) {
  const dir = path.join(PUBLIC_DIR, 'blog', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildArticlePageHTML(post, false), 'utf8');
}
for (const post of blogPostsHE) {
  const dir = path.join(PUBLIC_DIR, 'he', 'blog', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), buildArticlePageHTML(post, true), 'utf8');
}
console.log(`Pre-rendered ${blogPostsEN.length + blogPostsHE.length} static essay pages.`);

// 3. Update public/blog.html, public/he/blog.html, public/blog-post.html, public/he/blog-post.html
function renderIndexCards(posts, isHe) {
  return posts
    .map((post, idx) => {
      const dateStr = new Date(post.published_at).toLocaleDateString(isHe ? 'he-IL' : 'en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      const loadingAttr = idx < 2 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
      const href = `${isHe ? '/he' : ''}/blog/${post.slug}/`;
      const h2Size = isHe ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl';
      const cta = isHe ? 'לקריאת המאמר ←' : 'Read Essay →';
      return `<a href="${href}" class="dc-card dc-card-interactive rounded-3xl flex flex-col overflow-hidden no-underline group">
      <div class="relative aspect-[16/9] w-full overflow-hidden bg-[#EBEEF5]">
        <img src="${esc(post.hero_image)}" alt="${esc(post.title)}" ${loadingAttr} class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
      </div>
      <div class="p-6 sm:p-7 flex flex-col flex-1">
        <span class="font-mono-meta text-[#2E466E] mb-2">${esc(post.category.name)}</span>
        <h2 class="font-headline ${h2Size} text-[#111420] leading-snug mb-2.5 group-hover:text-[#2E466E] transition-colors m-0">${esc(post.title)}</h2>
        <p class="text-[#465066] text-sm leading-relaxed mb-6 flex-1 m-0">${esc(post.description)}</p>
        <div class="flex items-center justify-between pt-4 border-t border-[#111420]/10 text-xs text-[#6C768C]">
          <span>${esc(dateStr)}</span>
          <span class="text-[#2E466E] font-semibold group-hover:underline">${cta}</span>
        </div>
      </div>
    </a>`;
    })
    .join('\n');
}

function updateBlogIndexFile(filePath, posts, isHe) {
  let html = fs.readFileSync(filePath, 'utf8');
  html = html.replace(
    /(<section[^>]*id="posts-grid"[^>]*>)[\s\S]*?(<\/section>)/,
    `$1\n${renderIndexCards(posts, isHe)}\n$2`
  );
  html = html.replace(/\/js\/blog-fallback\.js\?v=\d+/g, '/js/blog-fallback.js?v=10');
  html = html.replace(
    /card\.href\s*=\s*`\/(?:he\/)?blog\/\$\{encodeURIComponent\(post\.slug\)\}\/?`/g,
    isHe ? 'card.href = `/he/blog/${encodeURIComponent(post.slug)}/`' : 'card.href = `/blog/${encodeURIComponent(post.slug)}/`'
  );
  fs.writeFileSync(filePath, html, 'utf8');
}

updateBlogIndexFile(path.join(PUBLIC_DIR, 'blog.html'), blogPostsEN, false);
updateBlogIndexFile(path.join(PUBLIC_DIR, 'he', 'blog.html'), blogPostsHE, true);

for (const bpFile of [path.join(PUBLIC_DIR, 'blog-post.html'), path.join(PUBLIC_DIR, 'he', 'blog-post.html')]) {
  if (fs.existsSync(bpFile)) {
    let bp = fs.readFileSync(bpFile, 'utf8');
    bp = bp.replace(/\/js\/blog-fallback\.js\?v=\d+/g, '/js/blog-fallback.js?v=10');
    bp = bp.replace(
      /const canonUrl = `https:\/\/www\.dream-analytics\.com(\/he)?\/blog\/\$\{encodeURIComponent\(post\.slug\)\}`;?/g,
      'const canonUrl = `https://www.dream-analytics.com$1/blog/${encodeURIComponent(post.slug)}/`;'
    );
    fs.writeFileSync(bpFile, bp, 'utf8');
  }
}
console.log('Updated blog.html, he/blog.html, blog-post.html, and he/blog-post.html.');

// 4. Update public/sitemap.xml idempotently
const sitemapPath = path.join(PUBLIC_DIR, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');

// Remove old blog essay entries and any prior compendium entries so we write clean canonical ones
sitemap = sitemap.replace(/\s*<!-- DREAM_BLOG_CLUSTERS_START -->[\s\S]*?<!-- DREAM_BLOG_CLUSTERS_END -->/g, '');
sitemap = sitemap.replace(/\s*<url>\s*<loc>https:\/\/www\.dream-analytics\.com(?:\/he)?\/blog\/[^<]+<\/loc>[\s\S]*?<\/url>/g, '');
sitemap = sitemap.replace(/\s*<url>\s*<loc>https:\/\/www\.dream-analytics\.com(?:\/he)?\/compendium\.html<\/loc>[\s\S]*?<\/url>/g, '');

const blogAndCompendiumEntries = [
  '  <!-- DREAM_BLOG_CLUSTERS_START -->',
  `  <url>
    <loc>${SITE}/compendium.html</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/compendium.html"/>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/compendium.html"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/compendium.html"/>
    <lastmod>2026-12-24</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`,
  `  <url>
    <loc>${SITE}/he/compendium.html</loc>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/compendium.html"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/compendium.html"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/compendium.html"/>
    <lastmod>2026-12-24</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.85</priority>
  </url>`,
  ...ESSAYS.flatMap((e) => [
    `  <url>
    <loc>${SITE}/blog/${e.slug}/</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/blog/${e.slug}/"/>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/blog/${e.slug}/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/blog/${e.slug}/"/>
    <lastmod>2026-12-24</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
    `  <url>
    <loc>${SITE}/he/blog/${e.slug}/</loc>
    <xhtml:link rel="alternate" hreflang="he" href="${SITE}/he/blog/${e.slug}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}/blog/${e.slug}/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/blog/${e.slug}/"/>
    <lastmod>2026-12-24</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`
  ]),
  '  <!-- DREAM_BLOG_CLUSTERS_END -->'
].join('\n');

sitemap = sitemap.replace(
  /(<url>\s*<loc>https:\/\/www\.dream-analytics\.com\/he\/blog<\/loc>[\s\S]*?<\/url>)/,
  `$1\n${blogAndCompendiumEntries}`
);
fs.writeFileSync(sitemapPath, sitemap, 'utf8');

const urlCount = (sitemap.match(/<loc>/g) || []).length;
console.log(`Updated public/sitemap.xml (${urlCount} total canonical URLs).`);

// 5. Update public/llms.txt
const llmsPath = path.join(PUBLIC_DIR, 'llms.txt');
let llms = fs.readFileSync(llmsPath, 'utf8');

if (!llms.includes('compendium.html')) {
  llms = llms.replace(
    '- [Plans & Pricing](https://www.dream-analytics.com/pricing.html)',
    '- [Plans & Pricing](https://www.dream-analytics.com/pricing.html)\n- [DreamCoach Editions — Quarterly & Annual Printed Dream Book](https://www.dream-analytics.com/compendium.html)'
  );
  llms = llms.replace(
    '- [מסלולים ומחירים](https://www.dream-analytics.com/he/pricing.html)',
    '- [מסלולים ומחירים](https://www.dream-analytics.com/he/pricing.html)\n- [מהדורת ספר החלומות האישי להדפסה (PDF)](https://www.dream-analytics.com/he/compendium.html)'
  );
}

const featuredSection = [
  '## Featured Psychological Essays (12 Bilingual Guides — English & Hebrew)',
  ...ESSAYS.map((e) => `- [${e.en.title}](${SITE}/blog/${e.slug}/): ${e.en.description}`),
  ...ESSAYS.map((e) => `- [${e.he.title}](${SITE}/he/blog/${e.slug}/): ${e.he.description}`)
].join('\n');

llms = llms.replace(
  /## Featured Psychological Essays[\s\S]*?(?=\n## Clinical Dream Symbol Atlas)/,
  `${featuredSection}\n`
);
fs.writeFileSync(llmsPath, llms, 'utf8');
console.log('Updated public/llms.txt with DreamCoach Editions and all 12 bilingual essays.');
