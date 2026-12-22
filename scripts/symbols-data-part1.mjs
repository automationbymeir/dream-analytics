// scripts/symbols-data-part1.mjs — Clinical Depth-Psychology Dream Symbol Dataset (Part 1: 15 Symbols, EN + HE)
export const SYMBOL_CATEGORIES = {
  body: { en: 'Body & Vulnerability', he: 'גוף ופגיעות' },
  motion: { en: 'Movement & Control', he: 'תנועה ושליטה' },
  animals: { en: 'Animals & Instinct', he: 'חיות ואינסטינקטים' },
  people: { en: 'Figures & Attachment', he: 'דמויות וקשרים' },
  elements: { en: 'Water, Fire & Nature', he: 'מים, אש וטבע' },
  spaces: { en: 'Spaces & Thresholds', he: 'מרחבים ומעברים' }
};

export const SYMBOLS_PART_1 = [
  {
    slug: 'teeth-falling-out',
    category: 'body',
    image: '/img/oneiric-archetype.jpg',
    related: ['naked-in-public', 'hair-loss-or-cutting', 'broken-glass-or-mirror'],
    en: {
      name: 'Teeth Falling Out',
      title: 'Teeth Falling Out Dream Meaning: Jungian, Freudian & Gestalt Psychology',
      metaDesc: 'Why do you dream of teeth crumbling or falling out? Explore clinical Jungian, Freudian, and Gestalt interpretations of tooth-loss dreams, variations, and waking triggers.',
      archetype: 'Threshold & Persona Transition',
      tension: 'Fear of visible vulnerability vs. shedding an outgrown role',
      summary: 'Dreaming that your teeth are loosening, crumbling, or falling into your palm is one of the most universal human dreams across cultures. Clinically, it rarely points to physical fear alone; instead, teeth sit at the boundary where we bite into life, speak, and present our social face, making tooth loss a vivid metaphor for life transitions, unspoken words, or sudden loss of control.',
      jung: 'In Jungian analysis, teeth guard the threshold of expression and personal agency. Just as children lose baby teeth before growing adult teeth, dreaming of teeth falling out frequently appears during major identity shifts (career changes, relationship turning points, new responsibilities) when an older Persona must give way before a more mature self settles in.',
      freud: 'Freud examined tooth-extraction and tooth-loss dreams in The Interpretation of Dreams as condensations of anxiety around potency, aging, and fear of losing status or attractiveness. When teeth crumble silently in the mouth, dream-work often dramatizes words or anger you held back to avoid conflict.',
      gestalt: 'In Gestalt dreamwork, you speak from the perspective of the falling teeth themselves ("I am letting go of my grip; I can no longer chew through what you keep forcing down"). The dream highlights an area of waking life where "biting off" obligations has exhausted your jaw and voice.',
      variations: [
        { case: 'Teeth crumbling into dust or gravel', meaning: 'Gradual erosion of confidence or unspoken resentment accumulating over weeks.' },
        { case: 'Pulling out a loose tooth yourself with relief', meaning: 'Active readiness to release an obligation, role, or argument that no longer fits.' },
        { case: 'Spitting teeth out in front of colleagues or family', meaning: 'Acute Persona anxiety around saying the wrong thing or losing composure publicly.' }
      ],
      question: 'Where in your waking week are you holding back something important you need to say, or outgrowing an image you still feel pressured to maintain?',
      draftStarter: 'Last night I dreamed that my front teeth suddenly felt loose and began falling into my hand while I tried to keep speaking normally...',
      faqs: [
        { q: 'Does dreaming of teeth falling out predict illness or bad luck?', a: 'No. Empirical sleep research links tooth-loss dreams primarily to psychological transitions, social vulnerability, and occasionally nocturnal jaw clenching (bruxism), never to superstition or prophecy.' },
        { q: 'Why do teeth-falling-out dreams feel so physically real?', a: 'During REM sleep, mild trigeminal nerve feedback from jaw tension can blend with emotional stress networks, giving the dream extraordinary tactile realism.' }
      ]
    },
    he: {
      name: 'חלום על נפילת שיניים',
      title: 'חלום על נפילת שיניים: פירוש פסיכולוגי מעמיק לפי יונג, פרויד וגשטאלט',
      metaDesc: 'חלמתם שנופלות או מתפוררות לכם השיניים? גלו מה אומר חלום על נפילת שיניים בפסיכולוגיית המעמקים של יונג, פרויד וגשטאלט, מה ההבדל בין וריאציות החלום ומה השאלה לחיי הערות.',
      archetype: 'סף מעבר והתפרקות הפרסונה',
      tension: 'חשש מאובדן שליטה ותדמית מול היפרדות מתפקיד שכבר קטן עליכם',
      summary: 'חלום שבו השיניים מתנדנדות, מתפוררות או נושרות אל תוך כף היד הוא אחד החלומות הנפוצים והמוחשיים ביותר בעולם. מבחינה פסיכולוגית, השיניים יושבות בדיוק על הצומת שבין דיבור, תדמית חברתית והיכולת "לנגוס" במציאות ולהתמודד איתה, ולכן החלום מופיע כמעט תמיד ברגעי שינוי, עומס או מילים שנבלעו בבטן.',
      jung: 'לפי קארל יונג, חלום על נשירת שיניים מסמן לעיתים קרובות תקופת חניכה ומעבר. ממש כפי שילד מאבד שיני חלב כדי לפנות מקום לשיניים קבועות, הנפש מציגה נשירה כשזהות ישנה ("פרסונה" שכבר לא מתאימה לכם) מתפרקת לפני שהזהות הבוגרת החדשה התייצבה במלואה.',
      freud: 'פרויד התייחס לחלומות על שיניים כאל ביטוי מרוכז של חרדה מפני אובדן כוח, מעמד או שליטה, לצד מתח סביב דיבור ותוקפנות מודחקת. כאשר השיניים נשברות בתוך הפה בזמן ניסיון לדבר, מלאכת החלום ממחישה אמירה חריפה או כעס שבלמתם כדי לשמור על שקט תעשייתי.',
      gestalt: 'בגישת הגשטאלט נותנים קול לשיניים עצמן: "החזקנו חזק מדי לאורך זמן רב מדי, ועכשיו אנחנו מרפות". החלום מפנה זרקור למקום בחיי היומיום שבו אתם נושכים שפתיים או מנסים ללעוס משימה שמכבידה עליכם.',
      variations: [
        { case: 'שיניים שמתפוררות לאבקה בתוך הפה', meaning: 'שחיקה שקטה של ביטחון עצמי או תסכול מצטבר סביב נושא שלא נאמר בקול.' },
        { case: 'שליפה יזומה של שן מתנדנדת עם תחושת הקלה', meaning: 'בשלות פנימית לשחרר מחויבות, קשר או הרגל שכבר סיימו את תפקידם.' },
        { case: 'נפילת שיניים קדמיות מול אנשים או בעבודה', meaning: 'רגישות גבוהה לביקורת חיצונית וחשש מחשיפת חולשה מול הסביבה.' }
      ],
      question: 'איזו אמירה כנה אתם מחזיקים כרגע מאחורי שיניים חשוקות, או איזו תדמית ישנה כבר מבקשת מכם להרפות ממנה?',
      draftStarter: 'חלמתי בלילה שהשיניים הקדמיות שלי מתחילות להתנדנד ולנשור אל כף היד שלי בזמן שניסיתי להמשיך לדבר כרגיל...',
      faqs: [
        { q: 'האם חלום על נפילת שיניים מבשר משהו רע?', a: 'ממש לא. מחקרי שינה ופסיכולוגיה קלינית מראים שחלומות על שיניים קשורים לתקופות מעבר, עומס רגשי ולעיתים להידוק לסתות בלילה, ואין להם שום משמעות נבואית שלילית.' },
        { q: 'למה החלום על שיניים מרגיש מוחשי כל כך בגוף?', a: 'בזמן שנת REM המוח קולט לעיתים מתח שרירי עדין מאזור הלסת ומשלב אותו עם רשתות הרגש, מה שיוצר תחושת מגע מציאותית במיוחד.' }
      ]
    }
  },
  {
    slug: 'snake',
    category: 'animals',
    image: '/img/oneiric-depths.jpg',
    related: ['spiders-and-insects', 'dark-forest-or-night-path', 'clear-vs-murky-water'],
    en: {
      name: 'Snakes',
      title: 'Snake Dream Meaning: Jungian Transformation, Shadow & Freudian Analysis',
      metaDesc: 'Dreamed about a snake biting, watching, or shedding its skin? Discover how Jung, Freud, and Gestalt psychology interpret snakes in dreams.',
      archetype: 'Instinctual Renewal & The Shadow',
      tension: 'Vigilance toward hidden threat vs. transformative life energy',
      summary: 'Few dream figures carry as much voltage as a snake. Because snakes move silently close to the ground and shed their skin whole, the dreaming mind uses them whenever raw instinct, unspoken boundary violations, or deep personal renewal rises from beneath rational awareness.',
      jung: 'Jung viewed the serpent as an autonomous voice of the deep unconscious and nervous system. When rational plans diverge too sharply from your gut truth, a snake appears in dreams either as a warning signal or as an emblem of healing and individuation (like the Asclepian staff) shedding an old skin.',
      freud: 'In classical Freudian dream-work, the serpent condenses forbidden desire, erotic vitality, and repressed rivalry. A snake hiding under a bed or inside familiar rooms often points to an impulse or suspicion within an intimate relationship that waking politeness refuses to name.',
      gestalt: 'Gestalt asks you to notice the snake’s exact posture: is it coiled defensively, striking, or resting calmly? Becoming the snake in first person often reveals grounded boundary energy ("Do not step here without paying attention") that you need to reclaim in waking life.',
      variations: [
        { case: 'A snake biting your hand or ankle', meaning: 'A sharp wake-up call regarding something you are touching or a direction you are walking that violates your intuition.' },
        { case: 'A calm or brightly colored snake watching you', meaning: 'Creative vitality, healing recovery, and quiet intuitive wisdom asking to be trusted.' },
        { case: 'Many snakes tangled inside your house', meaning: 'Overwhelming interpersonal boundary issues or competing anxieties inside your private sphere.' }
      ],
      question: 'What subtle gut signal have you been stepping around politely this month that now demands direct attention?',
      draftStarter: 'I dreamed of a quiet, vivid snake emerging inside a familiar room while I stood frozen watching how it moved...',
      faqs: [
        { q: 'Is a snake bite in a dream always negative?', a: 'Not in depth psychology. A dream snake bite often acts like an emotional inoculation: a sudden jolt forcing awareness onto an issue you were ignoring.' },
        { q: 'What does killing or escaping a snake in a dream mean?', a: 'It typically reflects trying to suppress an uncomfortable instinct, fear, or truth through willpower rather than examining what triggered it.' }
      ]
    },
    he: {
      name: 'חלום על נחש',
      title: 'חלום על נחש: פירוש פסיכולוגי לפי יונג, פרויד וגשטאלט',
      metaDesc: 'חלמתם על נחש בבית, הכשת נחש או נחש רגוע שמביט בכם? קראו את הפירוש הפסיכולוגי המלא לחלום על נחש לפי יונג (התחדשות והצל), פרויד וגשטאלט.',
      archetype: 'אינסטינקט עמוק, התחדשות והצל',
      tension: 'דריכות מול סכנה סמויה לעומת אנרגיית ריפוי והשלת עור ישן',
      summary: 'הנחש הוא אחד הסמלים העוצמתיים ביותר בעולם החלומות. בגלל תנועתו השקטה על הקרקע והיכולת להשיל את עורו, הלא-מודע משתמש בנחש כשאינטואיציה חדה, גבול שנחצה או כוח חיים גולמי מבקשים לפרוץ את השליטה השכלתנית.',
      jung: 'יונג ראה בנחש נציג ישיר של מערכת העצבים העתיקה והלא-מודע העמוק. נחש מופיע בחלום לעיתים קרובות כשהשכל מוביל אתכם בכיוון שמנוגד לתחושת הבטן שלכם, או כסמל של ריפוי והתחדשות (השלת עור ישן) בדומה למטה אסקלפיוס בעולם הרפואה.',
      freud: 'בפרשנות הפרוידיאנית, הנחש מרכז בתוכו תשוקה, יצריות מודחקת או קונפליקט אינטימי שלא קיבל מילים. נחש שמסתתר מתחת למיטה או בתוך חדר מוכר מרמז לא פעם על חשד, משיכה או מתח זוגי שהתודעה היומיומית מעדיפה להדחיק.',
      gestalt: 'בגשטאלט מתבוננים בהתנהגות המדויקת של הנחש בחלום: האם הוא תוקף, מתגונן או נח בשקט? הזדהות עם קולו של הנחש חושפת לעיתים יכולת הצבת גבולות חדה וברורה שחסרה לכם כרגע מול הסביבה.',
      variations: [
        { case: 'הכשת נחש ביד או ברגל', meaning: 'קריאת השכמה חדה לגבי דבר שאתם נוגעים בו או צעד שאתם עושים בניגוד לאינטואיציה שלכם.' },
        { case: 'נחש שקט או צבעוני שצופה בכם בלי לתקוף', meaning: 'אנרגיית ריפוי, חיוניות ואינטואיציה שקטה שמבקשת שתקשיבו לה בלי פחד.' },
        { case: 'נחש בתוך הבית או חדר השינה', meaning: 'מתח רגשי או גבול אישי שנחצה בתוך המרחב האינטימי או המשפחתי הקרוב.' }
      ],
      question: 'מאיזו תחושת בטן מדויקת התעלמתם באחרונה מתוך נימוס או הרגל, והיא מבקשת מכם כעת ערנות מלאה?',
      draftStarter: 'חלמתי שראיתי נחש נע בשקט בתוך חדר מוכר ועמדתי דרוך כדי להבין אם הוא מסוכן או רגוע...',
      faqs: [
        { q: 'האם הכשת נחש בחלום היא סימן רע?', a: 'בפסיכולוגיית המעמקים הכשה בחלום מתפקדת לרוב כ"זריקת התעוררות" של הנפש: איתות חד שנועד לעצור התעלמות מנושא שמצריך טיפול.' },
        { q: 'מה אומר חלום על נחש שמשיל את עורו?', a: 'זהו אחד מסמלי ההתחדשות החיוביים ביותר בחלומות, ומצביע על סיום תקופה מכבידה ויציאה מתוך דפוס ישן.' }
      ]
    }
  },
  {
    slug: 'falling',
    category: 'motion',
    image: '/img/surreal-dawn-horizon.jpg',
    related: ['flying', 'elevator-falling-or-rising', 'failing-brakes-out-of-control-car'],
    en: {
      name: 'Falling from Height',
      title: 'Falling Dream Meaning: Why We Dream of Falling (Psychology & Neuroscience)',
      metaDesc: 'Woke up jolting from a falling dream? Learn what falling from cliffs, buildings, or stairs means in Jungian, Freudian, and Gestalt dream psychology.',
      archetype: 'Surrender of Over-Control',
      tension: 'Grip on certainty vs. groundlessness during change',
      summary: 'Falling dreams yank us awake with a racing pulse because they strip away solid ground in an instant. Psychologically, they cluster around moments when external scaffolding (job certainty, perfectionism, a familiar routine) shifts faster than your nervous system has processed.',
      jung: 'Jung noted that falling often compensates for psychological inflation or rigid perfectionism: when the waking ego climbs too high into mental control and "holding everything together," the dream restores gravity, inviting you back down to human scale and emotional honesty.',
      freud: 'Freud connected falling dreams both to childhood vestibular memories of being swung and caught, and to moral or emotional "giving in" — the anxious wish to stop striving, let go of strict self-restraint, and be caught by someone else.',
      gestalt: 'Rather than fighting the drop, Gestalt asks what happens in the dream if you stop flailing mid-air. Often the terror lives in the resistance to letting go rather than the landing itself.',
      variations: [
        { case: 'Slipping off a ledge while holding on with fingertips', meaning: 'Exhaustion from trying to maintain standards or control an outcome single-handedly.' },
        { case: 'Falling into water rather than hard ground', meaning: 'Transitioning from rigid mental control into deep emotional feeling.' },
        { case: 'Sudden fall right as you drift to sleep (hypnic jerk)', meaning: 'Physiological transition from muscular tension into sleep, amplified by daytime stress.' }
      ],
      question: 'Where in your life are you white-knuckling control because trusting the landing feels unsafe?',
      draftStarter: 'I dreamed the ground gave way beneath my feet on a high ledge and felt the sudden rush of falling through open air...',
      faqs: [
        { q: 'What happens if you hit the ground in a falling dream?', a: 'The myth that hitting the ground is dangerous is completely false. Dreamers who allow themselves to land often discover the ground turns soft or transitions into a new scene of relief.' },
        { q: 'Why do I jerk awake when dreaming of falling?', a: 'As muscles relax entering sleep or during intense REM vestibular simulation, the brainstem can misread relaxation as losing balance and fire a protective myoclonic reflex.' }
      ]
    },
    he: {
      name: 'חלום על נפילה מגובה',
      title: 'חלום על נפילה: למה חולמים שנופלים ומה המשמעות הפסיכולוגית?',
      metaDesc: 'התעוררתם בבהלה מחלום על נפילה מצוק, בניין או מדרגות? גלו מה אומר חלום על נפילה לפי יונג, פרויד, גשטאלט ומדעי המוח.',
      archetype: 'שחרור אחיזת-יתר וקרקוע',
      tension: 'הצורך להחזיק הכל בשליטה מול חוסר ודאות בשינוי',
      summary: 'חלומות נפילה מעירים אותנו בדופק מהיר משום שהם שומטים ברגע אחד את הקרקע מתחת לרגליים. מבחינה קלינית הם מופיעים בתקופות שבהן תחושת היציבות משתנה או כשעומס האחריות והשליטה היומיומית מגיע לקצה.',
      jung: 'אצל יונג, נפילה מגובה מאזנת לעיתים עמדה נפשית תובענית או פרפקציוניסטית מדי: כשהאגו מתאמץ להחזיק הכל מלמעלה ללא טעויות, החלום מחזיר את כוח הכבידה ומזמין חזרה לקרקע אנושית ומציאותית יותר.',
      freud: 'פרויד קישר חלומות נפילה מצד אחד לזיכרונות גופניים מוקדמים מילדות, ומצד שני למשאלה סמויה ומעוררת חרדה "להרפות מהמשמעת העצמית", לוותר על המאבק המתמיד ולאפשר למישהו אחר לתפוס ולהחזיק אתכם.',
      gestalt: 'בגשטאלט בודקים מה קורה בחלום אם מפסיקים להיאבק באוויר: פעמים רבות החרדה אינה מהנחיתה עצמה אלא מהפחד לאבד אחיזה ולוותר על שליטה מוחלטת.',
      variations: [
        { case: 'החלקה מקצה גג או צוק תוך ניסיון להיאחז בקצות האצבעות', meaning: 'עייפות עמוקה מניסיון להחזיק לבד משימה, קשר או ציפייה גבוהה מדי.' },
        { case: 'נפילה מגובה אל תוך מים עמוקים', meaning: 'מעבר חד משליטה שכלית מאומצת אל מפגש ישיר עם רגשות שנמנעתם מהם.' },
        { case: 'תחושת מעידה רגע אחרי ההירדמות', meaning: 'תגובה עצבית טבעית (קפיצת הירדמות) שמואצת בימים של מתח פיזי ודריכות.' }
      ],
      question: 'איפה בחיי הערות אתם מחזיקים חזק מדי מתוך פחד שברגע שתרפו קצת הכל יקרוס?',
      draftStarter: 'חלמתי שעמדתי במקום גבוה ופתאום איבדתי אחיזה והרגשתי צניחה חדה באוויר הפתוח...',
      faqs: [
        { q: 'מה אומר חלום שבו נופלים וגם נוחתים על הקרקע?', a: 'בניגוד למיתוס הישן, נחיתה בחלום אינה מסוכנת כלל; להפך, חולמים שנוחתים מגלים לרוב שהקרקע יציבה ושממנה מתחיל שלב רגוע וברור יותר.' },
        { q: 'למה הגוף קופץ פיזית ברגע הנפילה בחלום?', a: 'במעבר משרירים מתוחים להרפיה של שינה, מערכת שיווי המשקל במוח מפרשת לעיתים הרפיה פתאומית כנפילה ושולחת אות הגנה מהיר לשרירים.' }
      ]
    }
  },
  {
    slug: 'flying',
    category: 'motion',
    image: '/img/oneiric-portal.jpg',
    related: ['falling', 'birds-and-owls', 'ocean-and-tidal-waves'],
    en: {
      name: 'Flying or Floating',
      title: 'Flying Dream Meaning: Lucid Perspective, Agency & Psychological Freedom',
      metaDesc: 'What does it mean to fly or hover in a dream? Explore Jungian, Freudian, and Gestalt meanings of effortless flight vs. struggling to stay airborne.',
      archetype: 'Transcendent Perspective & Agency',
      tension: 'Creative liberation vs. escaping heavy earthly commitments',
      summary: 'Flying dreams often leave a lingering morning glow of lightness and possibility. In depth psychology, elevation reflects a shift in vantage point: seeing an entangled situation from above, discovering unexpected personal agency, or craving breathing room from heavy duty.',
      jung: 'Jung interpreted flight in two complementary ways: positively, it marks burgeoning lucidity and psychological perspective over a problem that previously trapped you; cautiously, flying too high without landing can signal escaping into intellect or fantasy instead of doing grounded relational work.',
      freud: 'Freud viewed weightless flight as classic wish-fulfillment rooted in early physical play and a longing to break free from gravity-like rules, inhibitions, and parental or institutional authority.',
      gestalt: 'Notice how you fly in the dream: effortless gliding, swimming through air, or anxiously flapping below power lines. The mechanics of flight mirror how free or constrained your creative autonomy currently feels.',
      variations: [
        { case: 'Effortless gliding over landscapes or water', meaning: 'Growing self-trust, emotional clarity, and proportional perspective over recent stress.' },
        { case: 'Struggling to stay airborne or hitting wires/ceilings', meaning: 'Self-doubt, external bureaucracy, or internalized rules capping your momentum.' },
        { case: 'Flying away from a pursuer below', meaning: 'Using intellect or detachment to rise out of an emotional confrontation.' }
      ],
      question: 'Which knot in your waking week looks overwhelming at street level, yet becomes simple when viewed from higher altitude?',
      draftStarter: 'In my dream I leaned forward into cool air, lifted off the ground effortlessly, and glided over the streets below...',
      faqs: [
        { q: 'Are flying dreams linked to lucid dreaming?', a: 'Yes. Flying dreams strongly correlate with spontaneous lucidity because defying gravity often triggers the metacognitive realization "I am dreaming."' },
        { q: 'Why couldn’t I fly high in my dream?', a: 'Low ceilings, power lines, or heavy legs in flight dreams reflect perceived practical constraints or hesitation about claiming fuller autonomy.' }
      ]
    },
    he: {
      name: 'חלום על תעופה וריחוף',
      title: 'חלום על תעופה וריחוף: פירוש פסיכולוגי של חופש, פרספקטיבה וחלימה צלולה',
      metaDesc: 'חלמתם שאתם עפים או מרחפים מעל העיר או הים? גלו מה משמעות חלום על תעופה לפי יונג, פרויד וגשטאלט, ומה ההבדל בין מעוף חופשי לקושי להתרומם.',
      archetype: 'פרספקטיבה רחבה וחופש פנימי',
      tension: 'שחרור יצירתי ומבט-על מול נטייה להתנתק מקשיי הקרקע',
      summary: 'חלומות תעופה משאירים לעיתים קרובות תחושת רווחה וקלילות גם שעות אחרי ההתעוררות. בפסיכולוגיה, היכולת להתרומם מעל הקרקע מבטאת שינוי זווית ראייה: מעבר מהסתבכות בפרטים הקטנים למבט רחב ובהיר, או צורך עמוק במרחב נשימה.',
      jung: 'יונג ראה בתעופה שני פנים משלימים: מצד אחד גילוי כוחות חדשים ויכולת להתעלות מעל פלונטר רגשי שהעיק עליכם; ומצד שני תזכורת לבדוק שאינכם בורחים גבוה מדי אל רעיונות ודמיון במקום לנחות וליישם אותם במציאות.',
      freud: 'פרויד פירש ריחוף ותעופה כהגשמת משאלה של שחרור מחוקים נוקשים, ביקורת עצמית וכובד האחריות היומיומית, עם הד רגשי לחוויית החופש המוקדמת של הילדות.',
      gestalt: 'בגשטאלט שמים לב לאופן התעופה: האם אתם דואים בביטחון, שוחים באוויר במאמץ, או נתקלים בחוטי חשמל ותקרה נמוכה? אופן המעוף משקף במדויק עד כמה אתם מרגישים חופשיים להמריא כרגע בחייכם.',
      variations: [
        { case: 'דאייה שקטה ונינוחה מעל נופים או מים', meaning: 'בהירות רגשית, ביטחון ביכולות שלכם והשגת פרופורציה בריאה מול אתגר.' },
        { case: 'קושי להחזיק גובה או היתקלות בתקרה ובכבלים', meaning: 'תחושה שאילוצים חיצוניים או ספק עצמי בולמים יוזמה שאתם רוצים להוביל.' },
        { case: 'המראה לאוויר כדי לחמוק ממישהו על הקרקע', meaning: 'שימוש בריחוק שכלי כדי להימנע מעימות רגשי ישיר.' }
      ],
      question: 'איזה עניין שמעסיק אתכם השבוע נראה סבוך מאוד מגובה הרחוב, אבל נעשה פשוט וברור כשמסתכלים עליו מלמעלה?',
      draftStarter: 'חלמתי שנשענתי קדימה אל תוך האוויר והצלחתי להמריא ולרחף בשקט מעל הבתים והכבישים...',
      faqs: [
        { q: 'האם חלום על תעופה קשור לחלימה צלולה?', a: 'בהחלט. תעופה היא אחד הטריגרים הנפוצים ביותר לחלימה צלולה, משום שהריחוף מעורר במוח את ההבנה המודעת "רגע, אני בעצם חולם".' },
        { q: 'מה אומר חלום שבו מנסים לעוף אבל הרגליים כבדות?', a: 'החלום משקף פער בין שאיפה להתקדם ולהשתחרר לבין מחויבות או עייפות שעדיין מושכות אתכם למטה.' }
      ]
    }
  },
  {
    slug: 'being-chased',
    category: 'motion',
    image: '/img/oneiric-archetype.jpg',
    related: ['stranger-or-shadow-figure', 'paralysis-or-losing-voice', 'dark-forest-or-night-path'],
    en: {
      name: 'Being Chased',
      title: 'Being Chased Dream Meaning: Shadow Pursuit & Avoidance in Depth Psychology',
      metaDesc: 'Running from an unseen pursuer, monster, or stranger in your dream? Learn why chase dreams recur and how Jungian and Gestalt therapy resolve them.',
      archetype: 'The Pursuing Shadow',
      tension: 'Flight from an unacknowledged emotion vs. turning to face it',
      summary: 'Chase dreams are the hallmark of emotional avoidance. What pursues you down hallways or dark streets is almost never an external enemy; its energy is proportional to how hard you are running from an emotion, decision, or unlived part of yourself during the day.',
      jung: 'To Jung, the pursuer is the textbook Shadow: an emotion (anger, grief, ambition, vulnerability) that your conscious identity exiled. The faster you flee from it, the more menacing it grows; the moment a dreamer stops, turns around, and asks "What do you want from me?", the figure consistently shrinks or speaks clearly.',
      freud: 'Freud observed that chase dreams often invert internal impulses into external threats — instead of feeling "an unacceptable urge or fear is rising inside me," dream-work projects it outward as somebody chasing you.',
      gestalt: 'In Gestalt work, you switch chairs and become the pursuer. Dreamers are often astonished to discover that the "chaser" is simply trying to hand back a forgotten boundary, deadline, or truth they dropped behind them.',
      variations: [
        { case: 'Running with heavy, slow-motion legs', meaning: 'REM motor atonia blended with ambivalence: part of you knows running away will not solve the issue.' },
        { case: 'Hiding quietly while footsteps pass outside', meaning: 'Hoping a difficult conversation or obligation will blow over without direct confrontation.' },
        { case: 'Turning around to confront the pursuer', meaning: 'Psychological breakthrough and readiness to integrate an avoided feeling.' }
      ],
      question: 'If you stopped running this week and turned toward the exact conversation or feeling you have been postponing, what would it ask of you?',
      draftStarter: 'I dreamed someone was chasing me through winding corridors while my legs felt heavy and I kept looking for a door to lock...',
      faqs: [
        { q: 'Why do my legs move in slow motion during chase dreams?', a: 'During REM sleep your brainstem inhibits physical leg movement (REM atonia). When you try to sprint in a dream, the lack of proprioceptive feedback translates into a heavy underwater sensation.' },
        { q: 'How do you stop recurring chase dreams?', a: 'In Imagery Rehearsal Therapy (IRT), rehearsing turning around safely and asking the pursuer why it is following you frequently resolves recurring chase dreams within days.' }
      ]
    },
    he: {
      name: 'חלום על מרדף או בריחה',
      title: 'חלום על מרדף ובריחה: ממה אנחנו בורחים בחלום לפי יונג וגשטאלט?',
      metaDesc: 'חולמים שרודפים אחריכם והרגליים כבדות? גלו מה מסמל חלום על מרדף או בריחה בפסיכולוגיית המעמקים ואיך עוצרים חלומות מרדף חוזרים.',
      archetype: 'הצל הרודף והימנעות רגשית',
      tension: 'בריחה מרגש או מהחלטה לא פתורה מול עצירה למפגש ישיר',
      summary: 'חלום על מרדף הוא הביטוי הקלאסי ביותר להימנעות. הדמות או הכוח שרודפים אחריכם בסמטאות או במסדרונות כמעט אף פעם אינם אויב חיצוני: עוצמת המרדף בחלום גדלה בדיוק ביחס למאמץ שאתם משקיעים ביומיום כדי לא לפגוש רגש, שיחה או החלטה מסוימת.',
      jung: 'אצל יונג, הרודף הוא "הצל" במלוא תפארתו: חלק באישיות (כעס מוצדק, פחד, שאפתנות או פגיעות) שהרחקתם מהתודעה. ככל שבורחים ממנו הוא נראה מאיים יותר, אך ברגע שהחולם נעצר, מסתובב ושואל "מה אתה רוצה ממני?", הדמות כמעט תמיד מתרככת וחושפת מסר ברור.',
      freud: 'פרויד הראה שמלאכת החלום הופכת דחף או חרדה פנימיים לאיום חיצוני: קל יותר לנפש לחלום על בריחה מדמות זרה מאשר להודות שיש בתוכנו רצון או פחד שקשה לנו לשאת.',
      gestalt: 'בתרגיל גשטאלט קלאסי מבקשים מהחולם לדבר בקולו של הרודף: "אני רץ אחריך רק כדי שתקשיב סוף סוף למה שהשארת מאחור". כך מתגלה שהרודף מנסה להחזיר לכם אמת או גבול ששכחתם.',
      variations: [
        { case: 'ריצה שבה הרגליים כבדות כמו מתחת למים', meaning: 'שילוב של שיתוק שרירי שנת REM עם תחושה פנימית שהבריחה עצמה אינה הפתרון.' },
        { case: 'הסתתרות בארון או מאחורי דלת נעולה', meaning: 'תקווה שקונפליקט או מטלה מעיקה יחלפו מעצמם בלי שתצטרכו להתעמת איתם.' },
        { case: 'עצירה והסתובבות אל מול הדמות הרודפת', meaning: 'סימן לבשלות נפשית ולאומץ להתמודד ישירות עם מה שהודחק.' }
      ],
      question: 'מאיזו שיחה, החלטה או רגש אתם מתאמצים להתרחק השבוע, ומה יקרה אם תעצרו ותביטו בהם ישירות?',
      draftStarter: 'חלמתי שמישהו רודף אחריי ברחובות מתפתלים וכל כמה שניסיתי לרוץ מהר יותר הרגליים שלי הרגישו כבדות...',
      faqs: [
        { q: 'למה אי אפשר לרוץ מהר בחלומות מרדף?', a: 'בזמן שנת חלום (REM) המוח משבית את תנועת השרירים כדי שלא נרוץ פיזית במיטה. היעדר המשוב מהשרירים מתורגם בחלום לתחושה של רגליים כבדות או ריצה בבוץ.' },
        { q: 'איך מפסיקים חלום מרדף שחוזר על עצמו?', a: 'בפרוטוקול הקליני IRT מתרגלים בדמיון לפני השינה עצירה בטוחה בחלום ושאלה רגועה לדמות הרודפת; ברוב המקרים הדפוס החוזר נעלם תוך זמן קצר.' }
      ]
    }
  },
  {
    slug: 'dreaming-about-an-ex',
    category: 'people',
    image: '/img/surreal-dawn-horizon.jpg',
    related: ['partner-cheating', 'deceased-loved-one', 'hidden-rooms-in-house'],
    en: {
      name: 'Dreaming About an Ex',
      title: 'Dreaming About an Ex Meaning: Why Past Partners Appear in Dreams',
      metaDesc: 'Dreamed about an ex years later even though you moved on? Discover why Jungian and Gestalt psychology say dreams of an ex are rarely about wanting them back.',
      archetype: 'Inner Figure & Emotional Echo',
      tension: 'Nostalgia or unfinished attachment vs. meeting an old version of yourself',
      summary: 'Waking up from a vivid dream about an ex-partner — especially years later or while happily partnered — often sparks unnecessary guilt or confusion. Clinically, an ex in a dream usually functions as emotional shorthand for who YOU were during that chapter of your life.',
      jung: 'Jung distinguished between "objective" dreams (about the literal person) and "subjective" dreams (where the person symbolizes an inner quality or Anima/Animus projection). An ex from your early twenties often appears when the spontaneity, vulnerability, or defensive pattern of that era gets reactivated today.',
      freud: 'Freud noted how recent "day residue" (a song, a familiar argument tone, feeling unseen at work) hooks onto an older emotional memory trace, borrowing the ex’s face to stage an older relational wish or wound.',
      gestalt: 'Ask yourself: "What three adjectives describe my ex in that dream?" Those three traits almost always describe a part of your own emotional energy currently neglected or stirred up in waking life.',
      variations: [
        { case: 'Getting back together with an ex and feeling uneasy', meaning: 'Warning against slipping back into an old people-pleasing or self-abandoning habit.' },
        { case: 'Calm, peaceful closure conversation with an ex', meaning: 'Internal emotional integration and genuine nervous-system release of past tension.' },
        { case: 'Dreaming of a first love years into a happy marriage', meaning: 'Longing for youthful lightness, novelty, or passionate aliveness inside your present life.' }
      ],
      question: 'Which feeling or version of yourself from that chapter of life was reactivated by something that happened in the past 48 hours?',
      draftStarter: 'Out of nowhere I dreamed about my ex-partner as if we were casually talking in a familiar place, and woke up wondering why...',
      faqs: [
        { q: 'Does dreaming about my ex mean I secretly want them back?', a: 'Rarely. Unless the breakup is fresh, the dreaming brain uses an ex as a symbolic file-folder for an emotional state (passion, rejection, youth, or boundary tension) triggered in your current week.' },
        { q: 'Should I feel guilty dreaming about an ex while in a relationship?', a: 'No. Dreams are involuntary associative syntheses, not conscious choices; examining what emotional quality the ex represents actually strengthens self-awareness in your current relationship.' }
      ]
    },
    he: {
      name: 'חלום על האקס או האקסית',
      title: 'חלום על האקס: למה חולמים על בן זוג לשעבר גם שנים אחרי הפרידה?',
      metaDesc: 'חלמתם על האקס או האקסית למרות שכבר המשכתם הלאה? גלו למה בפסיכולוגיה חלום על האקס כמעט תמיד קשור לגרסה שלכם מאותה תקופה ולא לרצון לחזור.',
      archetype: 'הד רגשי ודמות פנימית',
      tension: 'זיכרון לא סגור מול מפגש עם החלק שבכם מתקופת הקשר ההוא',
      summary: 'התעוררות מחלום מוחשי על אקס או אקסית, במיוחד שנים אחרי הפרידה או כשאתם בזוגיות טובה ויציבה, מעוררת לעיתים בלבול או רגשות אשם מיותרים. בפסיכולוגיה קלינית, דמות האקס משמשת את המוח בעיקר כקיצור דרך רגשי אל **מי שאתם הייתם** באותה תקופת חיים.',
      jung: 'יונג הבחין בין פירוש אובייקטיבי (על האדם עצמו) לפירוש סובייקטיבי, שבו הדמות מייצגת חלק בתוככם. אקס מתקופת הנעורים או תחילת שנות העשרים מופיע לא פעם כשמתעורר בכם היום געגוע לספונטניות, חיוניות או להפך: כשדפוס הגנה ישן מאותה תקופה מופעל מחדש.',
      freud: 'לפי פרויד, "שאריות יום" קטנות מהיומיים האחרונים (טון דיבור מוכר, תחושת חוסר הערכה, שיר אקראי) נקשרות לעקבת זיכרון ישנה ושאולות את פניו של האקס כדי להמחיז פצע ישן או משאלה לקרבה.',
      gestalt: 'בגשטאלט שואלים: "אילו שלוש תכונות בלטו באקס בתוך החלום?" ברוב המכריע של המקרים, שלוש התכונות הללו מתארות איכות שלכם עצמכם שמבקשת כעת מקום או תשומת לב.',
      variations: [
        { case: 'חזרה לזוגיות עם האקס מלווה בתחושת אי-נוחות בחלום', meaning: 'תמרור אזהרה פנימי מפני חזרה להרגל ישן של ויתור עצמי או ריצוי.' },
        { case: 'שיחה רגועה ומפויסת עם אקס מהעבר', meaning: 'עיבוד והשלמה אמיתית של מערכת העצבים עם פרק שהסתיים.' },
        { case: 'חלום על אהבה ראשונה בזמן זוגיות יציבה בהווה', meaning: 'צורך בחידוש, קלילות או התרגשות רעננה בתוך שגרת החיים הנוכחית.' }
      ],
      question: 'איזו תחושה או איזו גרסה שלכם מאותה תקופה בחיים הופעלה מחדש בעקבות משהו שקרה ביומיים האחרונים?',
      draftStarter: 'חלמתי במפתיע על האקס שלי כאילו אנחנו נפגשים ומדברים כרגיל במקום מוכר, והתעוררתי עם תחושה משונה...',
      faqs: [
        { q: 'האם חלום על האקס אומר שאני עדיין רוצה לחזור אליו?', a: 'ברוב המקרים ממש לא. מלבד בתקופה הסמוכה לפרידה, המוח משתמש בדמות האקס כ"תיקיית זיכרון" שמייצגת תחושה מסוימת (תשוקה, חוסר ביטחון, נעורים או הצבת גבול) שהתעוררה השבוע.' },
        { q: 'האם צריך להרגיש אשמה כשחולמים על אקס בזמן זוגיות?', a: 'כלל לא. חלומות אינם בחירה מודעת אלא עיבוד אסוציאטיבי של הרגש; הבנת החסר או התחושה שהחלום סימן דווקא תורמת לבהירות ולקרבה בקשר הנוכחי.' }
      ]
    }
  },
  {
    slug: 'ocean-and-tidal-waves',
    category: 'elements',
    image: '/img/surreal-dawn-horizon.jpg',
    related: ['clear-vs-murky-water', 'storm-and-lightning', 'flying'],
    en: {
      name: 'Ocean, Floods & Tidal Waves',
      title: 'Ocean & Tidal Wave Dream Meaning: Emotional Depth in Jungian Psychology',
      metaDesc: 'Dreaming of a giant tsunami wave, rising ocean tide, or peaceful sea? Explore how depth psychology decodes ocean and flood dreams.',
      archetype: 'The Collective Unconscious & Emotional Surge',
      tension: 'Fear of emotional overwhelm vs. learning to surf deep feeling',
      summary: 'Across literature and clinical dream research, vast bodies of water mirror the scale and current of emotional life. While calm coastal water signals regulation and receptivity, towering tidal waves appear when accumulated grief, awe, or life transition outgrows the small seawall of daily routine.',
      jung: 'For Jung, the ocean is the supreme symbol of the collective unconscious — the vast matrix from which ego consciousness rises like a small island. A tsunami dream indicates an archetypal surge of energy (grief, Major life change, falling in love, burnout) demanding humility rather than rigid control.',
      freud: 'Freud linked deep oceanic motion to primary maternal containment, oceanic longing, and overwhelming affective tides pushing against conscious defenses.',
      gestalt: 'Compare where you stand relative to the wave: watching through glass from a high hotel window shows intellectualizing strong emotion from a safe distance, whereas diving through the wave marks active emotional resilience.',
      variations: [
        { case: 'A towering wave approaching the shore without crashing yet', meaning: 'Anticipatory anxiety before an unavoidable life event or emotional conversation.' },
        { case: 'Breathing unexpectedly underwater after submerging', meaning: 'Discovering you can survive and navigate intense feelings you feared would drown you.' },
        { case: 'Vast mirror-calm ocean at dawn', meaning: 'Nervous-system integration, inner spaciousness, and deep emotional peace.' }
      ],
      question: 'What large wave of feeling are you watching through glass right now instead of letting yourself feel in safe measure?',
      draftStarter: 'I stood facing the ocean as an immense wall of water rose on the horizon while everyone on the beach froze...',
      faqs: [
        { q: 'Why are tsunami dreams so common after stressful periods?', a: 'Researchers call tsunami dreams a classic post-stress or transitional motif: once acute crisis passes or peaks, suppressed emotion rises all at once like a tidal wave.' },
        { q: 'What does breathing underwater in a dream signify?', a: 'It is a remarkably positive resilience marker indicating emotional adaptability inside unfamiliar or intense territory.' }
      ]
    },
    he: {
      name: 'חלום על ים סוער, גלים או הצפה',
      title: 'חלום על ים, גלי ענק וצונאמי: הפירוש הפסיכולוגי של מים והצפה רגשית',
      metaDesc: 'חלמתם על גל ענק בים, צונאמי או ים שקט ורחב? גלו מה מסמלים הים וההצפה בחלום לפי יונג, פרויד וגשטאלט.',
      archetype: 'הלא-מודע העמוק וגאות רגשית',
      tension: 'פחד מהצפה רגשית מול היכולת לצוף ולנוע עם השינוי',
      summary: 'הים הרחב הוא הסמל הקלאסי ביותר לעולם הרגש ולמעמקי הנפש. בעוד חוף רגוע משקף ויסות והקשבה פנימית, גלי ענק והצפות מופיעים בחלום כשרגשות שהצטברו לאורך זמן (שינוי גדול, עומס, אבל או התרגשות) עולים על גדות השגרה המאופקת.',
      jung: 'עבור יונג, האוקיינוס מייצג את הלא-מודע הקולקטיבי הרחב, שממנו התודעה היומיומית מבצבצת כמו אי קטן. גל ענק בחלום מעיד על תנועה נפשית חזקה שמבקשת ענווה והסתגלות במקום ניסיון לעצור את המים בכוח.',
      freud: 'פרויד קישר את תנועת הים והמים העמוקים לכמיהה ראשונית להכלה ולדחפים רגשיים עזים שמבקשים לעקוף את מנגנוני ההגנה הרגילים.',
      gestalt: 'בגשטאלט בוחנים את המיקום שלכם מול הגל: צפייה בגל ענק מבעד לחלון זכוכית בבניין גבוה משקפת התבוננות שכלית מרוחקת על סערה רגשית, בעוד כניסה למים או גלישה על הגל מבטאות חוסן ויכולת נשיאה.',
      variations: [
        { case: 'גל צונאמי ענק שמתקרב לחוף בטרם נשבר', meaning: 'מתח וציפייה דרוכה לקראת שינוי משמעותי או שיחה טעונה שכבר אי אפשר לדחות.' },
        { case: 'גילוי מפתיע שאתם מצליחים לנשום מתחת למים', meaning: 'גילוי כוחות פנימיים והבנה שאתם מסוגלים לשאת עומק רגשי שחששתם שיטביע אתכם.' },
        { case: 'ים שקט וצלול עד האופק באור בוקר', meaning: 'איזון רגשי, רווחה פנימית וחיבור רגוע לעצמכם.' }
      ],
      question: 'באיזה גל רגשי גדול אתם צופים כרגע מבעד לזכוכית, ומה יאפשר לכם לפגוש אותו במינון בטוח?',
      draftStarter: 'חלמתי שעמדתי על החוף ומול העיניים שלי התרומם גל עצום מהים בזמן שניסיתי למצוא מקום גבוה...',
      faqs: [
        { q: 'למה חולמים על צונאמי בתקופות של עומס או שינוי?', a: 'במחקרי חלומות קליניים גל ענק הוא המוטיב המובהק ביותר להצטברות רגשית: כשהחזקתם פאסון לאורך תקופה מאתגרת, הרגש שנאגר עולה בלילה כתמונת גאות גדולה.' },
        { q: 'מה אומר חלום שבו נושמים מתחת למים?', a: 'זהו סימן מצוין לחוסן נפשי ולהסתגלות: הנפש מאותתת שגם בתוך מצב עמוק ולא מוכר יש לכם חמצן ויכולת תנועה.' }
      ]
    }
  },
  {
    slug: 'hidden-rooms-in-house',
    category: 'spaces',
    image: '/img/oneiric-portal.jpg',
    related: ['broken-glass-or-mirror', 'elevator-falling-or-rising', 'dreaming-about-an-ex'],
    en: {
      name: 'Discovering Hidden Rooms',
      title: 'Hidden Rooms in a House Dream Meaning: Jungian Architecture of the Self',
      metaDesc: 'Found a secret door or forgotten wing in your house in a dream? Learn why Jung called the house dream a direct blueprint of expanding potential.',
      archetype: 'Unlived Potential & Inner Architecture',
      tension: 'Habitual self-definition vs. claiming forgotten talents and space',
      summary: 'Opening an unlatched door behind a bookcase or hallway and finding sunlit rooms you somehow forgot existed is one of the most exhilarating dreams in depth psychology. Because a house represents the structure of your psyche, newly discovered rooms reveal capacities, memories, or creative dimensions ready to be inhabited.',
      jung: 'Jung famously realized his entire theory of the layered psyche through his own multi-story house dream. New rooms on upper floors or sunlit wings point to emerging conscious potentials; subterranean cellars point to foundational ancestral and instinctive roots.',
      freud: 'Freud saw secret chambers and locked doors as architectural metaphors for compartmentalized memories, private desires, and curiosity about family or personal history.',
      gestalt: 'Notice the condition of the newly found room: dusty and neglected, brightly furnished, or under renovation? Speaking as the room ("I have been waiting here behind your daily routine for years") immediately clarifies which talent or longing wants occupancy.',
      variations: [
        { case: 'Bright, spacious rooms you didn’t know belonged to your apartment', meaning: 'Untapped creative, leadership, or emotional capacity ready to take up waking space.' },
        { case: 'Dusty attic or sealed basement room', meaning: 'Stored memories or older emotional chapters asking for gentle airing and review.' },
        { case: 'Childhood home expanding into unfamiliar corridors', meaning: 'Outgrowing early family conditioning into a larger adult identity.' }
      ],
      question: 'Which capability or desire in your life have you treated like closed storage space that is now ready to have its windows opened?',
      draftStarter: 'In my dream I noticed an unlatched door in my apartment that opened into a whole sunlit wing of rooms I had forgotten belonged to me...',
      faqs: [
        { q: 'Why do I keep dreaming of the same imaginary house with extra rooms?', a: 'Recurring dream houses ("dreamscapes") represent your stable internal map of selfhood updating over time as you grow.' },
        { q: 'What if the hidden room feels eerie rather than welcoming?', a: 'An eerie or dark hidden room simply means that part of your history or potential feels unfamiliar because you have avoided visiting it for a long time.' }
      ]
    },
    he: {
      name: 'חלום על חדרים נסתרים בבית',
      title: 'חלום על חדרים נסתרים בבית: פירוש פסיכולוגי לארכיטקטורת הנפש',
      metaDesc: 'חלמתם שגיליתם דלת סודית או אגף חדרים שלם שלא ידעתם שקיים בבית שלכם? גלו מה מסמל הבית וחדריו הנסתרים לפי קארל יונג וגשטאלט.',
      archetype: 'פוטנציאל לא ממומש ומבנה העצמי',
      tension: 'הגבולות המוכרים של השגרה מול כישרונות ומרחבים שמחכים להתגלות',
      summary: 'גילוי דלת צדדית מאחורי ארון או מסדרון שמובילה אל חדרים מוארים ושלמים ששכחתם שהם חלק מהדירה שלכם הוא אחד החלומות המרתקים והמעצימים ביותר. מאחר שהבית בחלום מייצג את מבנה האישיות והעצמי, חדרים חדשים מסמנים יכולות, יצירתיות או רבדים רגשיים שהגיע הזמן לאכלס.',
      jung: 'יונג פיתח את תפיסת מבנה הנפש שלו בעקבות חלום מפורסם על בית בן כמה קומות. חדרים חדשים ומוארים בקומות העליונות מצביעים על התפתחות ופוטנציאל חדש שמבשיל בכם, בעוד מרתף עתיק מפנה אל שורשים וזיכרונות עמוקים.',
      freud: 'פרויד ראה בחדרים נעולים ובדלתות נסתרות ביטוי למידור נפשי: זיכרונות, סודות או משאלות פרטיות שהנפש שמרה בחדר צדדי הרחק מעיני היומיום.',
      gestalt: 'בגשטאלט מתבוננים במצב החדר שגיליתם: האם הוא מואר ומוכן למגורים, מאובק ומוזנח, או בשיפוצים? מצב החדר משקף בדיוק באיזה מצב נמצא החלק שבכם שחיכה מעבר לקיר השגרה.',
      variations: [
        { case: 'אגף מואר ומרווח שמתגלה פתאום כחלק מהדירה שלכם', meaning: 'יכולת יצירתית, מקצועית או רגשית חדשה שבשלה לתפוס מקום ממשי בחייכם.' },
        { case: 'מרתף ישן או עליית גג מאובקת שלא פתחתם שנים', meaning: 'זיכרון או פרק רגשי מהעבר שמבקש אוורור, סדר והתבוננות רגועה.' },
        { case: 'בית הילדות שמתרחב למסדרונות חדשים ולא מוכרים', meaning: 'צמיחה מתוך התבניות המשפחתיות הישנות אל זהות בוגרת ועצמאית יותר.' }
      ],
      question: 'איזה כישרון, תחום עניין או צד באישיות שלכם השארתם סגור מאחורי דלת השגרה, והוא מבקש כעת שתפתחו בו חלון?',
      draftStarter: 'חלמתי שמצאתי בדירה שלי דלת שלא שמתי לב אליה קודם, ומאחוריה התגלו חדרים מוארים וגדולים שלא זכרתי ששייכים לי...',
      faqs: [
        { q: 'למה אני חוזר בחלומות לאותו בית דמיוני שוב ושוב?', a: 'בתים חוזרים בחלום משמשים כמפה פנימית קבועה של העצמי; שינויים בבית לאורך החודשים משקפים בזמן אמת את השינויים שאתם עוברים.' },
        { q: 'מה אומר חדר נסתר שמרגיש חשוך או מרתיע?', a: 'החושך בחדר אינו איום אלא חוסר היכרות: זהו אזור רגשי שנמנעתם מלבקר בו זמן רב, וברגע שמכניסים אליו אור ותשומת לב הרתיעה פוחתת.' }
      ]
    }
  },
  {
    slug: 'deceased-loved-one',
    category: 'people',
    image: '/img/oneiric-depths.jpg',
    related: ['dreaming-about-an-ex', 'birds-and-owls', 'clear-vs-murky-water'],
    en: {
      name: 'Deceased Loved One Visiting',
      title: 'Dreaming of a Deceased Loved One: Grief Integration & Psychological Meaning',
      metaDesc: 'Had a vivid visitation dream of a parent, grandparent, or friend who passed away? Explore clinical bereavement and Jungian perspectives on dreams of the deceased.',
      archetype: 'Internalized Wisdom & Continuing Bond',
      tension: 'Grief and longing vs. carrying forward their living qualities within you',
      summary: 'Dreams in which a deceased parent, partner, or friend appears calm, healthy, and vividly present ("visitation dreams") are reported by the majority of bereaved adults. Contemporary bereavement psychology recognizes these dreams as a healthy mechanism of "continuing bonds" and emotional regulation.',
      jung: 'In Jungian work, an ancestor or beloved mentor appearing steady and luminous represents internalized wisdom — the Wise Old Man/Woman or protective inner figure reminding you of enduring values during a current crossroads.',
      freud: 'Freud wrote in Mourning and Melancholia about the gradual work of grief, through which external attachment transforms into living memory; dreams allow unspoken goodbyes, forgiveness, or reassurance to take shape.',
      gestalt: 'Pay close attention to the deceased person’s expression or single sentence in the dream. Speaking from their chair often delivers the exact compassionate advice you already hold inside yourself but struggled to believe.',
      variations: [
        { case: 'They appear healthy, peaceful, and reassure you ("I am okay")', meaning: 'Deep nervous-system comfort and healthy integration of grief.' },
        { case: 'Dreaming they are alive again, while feeling confused because you recall they died', meaning: 'Active cognitive reconciliation between emotional attachment and the reality of loss.' },
        { case: 'They appear during a major life decision years later', meaning: 'Activating their internalized guidance, courage, or values as you cross a new threshold.' }
      ],
      question: 'Which quality of strength, warmth, or perspective that you admired in them is your own psyche calling on you to embody right now?',
      draftStarter: 'I dreamed my late loved one sat across from me looking calm, healthy, and completely real, and we shared a quiet moment...',
      faqs: [
        { q: 'Why do visitation dreams feel sharper and calmer than ordinary dreams?', a: 'Hospice and sleep studies note that visitation dreams engage deep autobiographical and emotional-regulation circuits, giving them unusual coherence and long-lasting morning recall.' },
        { q: 'Why did my deceased relative seem upset or silent in the dream?', a: 'Silence or concern typically mirrors your own unresolved guilt, self-criticism, or worry about a current life choice viewed through their eyes.' }
      ]
    },
    he: {
      name: 'חלום על אדם שנפטר',
      title: 'חלום על אדם שנפטר: פירוש פסיכולוגי לחלומות ביקור, געגוע והפנמה',
      metaDesc: 'חלמתם על קרוב אהוב שנפטר שהופיע בריא, רגוע ומוחשי? קראו מה אומר המחקר הקליני ופסיכולוגיית המעמקים של יונג על חלומות על נפטרים.',
      archetype: 'הקשר המתמשך והחוכמה המופנמת',
      tension: 'כאב הגעגוע והאובדן מול הנוכחות החיה של ערכיהם בתוככם',
      summary: 'חלומות שבהם הורה, סב, חבר או אדם קרוב שנפטר מופיע צלול, בריא ושליו ("חלומות ביקור") מוכרים מאוד במחקרי אבל ושינה. הפסיכולוגיה המודרנית רואה בהם תהליך בריא ומרפא של עיבוד געגוע ושימור הקשר הפנימי עם הדמות האהובה.',
      jung: 'בגישה היונגיאנית, דמות קרובה מהעבר שמופיעה בחלום בשקט ובבהירות מייצגת לעיתים את ארכיטיפ החוכמה הפנימית: הקול המלווה, המגן והערכי שהפנמתם ממנה, ושמתעורר בכם דווקא כשאתם ניצבים בצומת החלטה בחייכם.',
      freud: 'פרויד תיאר את עבודת האבל כתהליך הדרגתי שבו הקשר החיצוני הופך לזיכרון חי ומופנם; החלום מאפשר לנפש להשלים מילים שלא נאמרו, לבקש סליחה או לחוות רגע של נחמה.',
      gestalt: 'בגשטאלט מקשיבים למבט או למשפט הבודד שנאמר בחלום. כשמדובבים את הדמות מתגלה לא פעם העצה החומלת והמדויקת שכבר קיימת בתוככם, אך הייתם זקוקים לקולה המוכר כדי להאמין בה.',
      variations: [
        { case: 'הנפטר מופיע בריא, מחייך או מרגיע שהכל בסדר', meaning: 'עיבוד רגשי מיטיב והקלה עמוקה של מערכת העצבים בתוך תהליך הגעגוע.' },
        { case: 'תחושה בחלום שהוא חי לצד פליאה כי זכרתם שנפטר', meaning: 'מפגש טבעי בין הזיכרון הרגשי החי לבין ההכרה השכלית במציאות הפרידה.' },
        { case: 'הופעה של אדם שנפטר שנים רבות אחרי, בערב החלטה חשובה', meaning: 'התעוררות התכונות, החום או האומץ שספגתם ממנו כמשענת לצעד הבא שלכם.' }
      ],
      question: 'איזו תכונה של חוסן, חמלה או בהירות שאהבתם באותו אדם הנפש שלכם מזמינה אתכם להביא לידי ביטוי השבוע?',
      draftStarter: 'חלמתי שאדם יקר לי שנפטר ישב מולי במראה בריא, שלו ומציאותי לחלוטין, והייתה בינינו שיחה שקטה...',
      faqs: [
        { q: 'למה חלומות על אדם שנפטר מרגישים אמיתיים ובהירים יותר מחלום רגיל?', a: 'מחקרים קליניים מראים שחלומות אלו מפעילים במקביל רשתות זיכרון ביוגרפי עמוק ורשתות ויסות רגשי, ולכן הם נחרטים בזיכרון הבוקר בצלילות יוצאת דופן.' },
        { q: 'מה אומר חלום שבו הנפטר שותק או נראה מודאג?', a: 'שתיקה או דאגה של הדמות משקפות בדרך כלל ביקורת עצמית, התלבטות או דאגה פנימית שלכם לגבי נושא שמעסיק אתכם כיום.' }
      ]
    }
  },
  {
    slug: 'unprepared-for-exam',
    category: 'spaces',
    image: '/img/oneiric-archetype.jpg',
    related: ['missing-flight-or-train', 'naked-in-public', 'paralysis-or-losing-voice'],
    en: {
      name: 'Unprepared for an Exam',
      title: 'Unprepared for an Exam Dream Meaning: Why High Achievers Have Test Dreams',
      metaDesc: 'Still dreaming you forgot a final exam or class years after graduating? Discover why conscientious people have recurring exam dreams and what they mean.',
      archetype: 'The Inner Evaluator',
      tension: 'Impostor anxiety & external judgment vs. trusting lived competence',
      summary: 'Walking into an exam hall decades after finishing school — only to realize you never attended the course or cannot read the paper — ironically happens most often to capable, conscientious adults. Sleep studies show test dreams spike whenever you step into higher visibility or self-evaluation.',
      jung: 'Jung noted that school and exam dreams place the adult ego back in the pupil’s chair whenever life demands an initiation you cannot cram for intellectually — parenting, leadership, creative risk, or deeper emotional honesty.',
      freud: 'Surprisingly, Freud observed in The Interpretation of Dreams that exam-anxiety dreams almost always replay subjects or degrees you ALREADY passed in real life! Dream-work subtly reassures the anxious mind: "You panicked before too, yet you passed."',
      gestalt: 'Identify who wrote the syllabus in your dream. Speaking as the stern proctor or blank exam sheet exposes harsh perfectionist standards that nobody in waking life actually demands of you.',
      variations: [
        { case: 'Realizing at semester’s end you forgot you were enrolled in a class', meaning: 'Feeling a neglected area of life (health, creativity, relationship) has quietly piled up.' },
        { case: 'Unable to find the right classroom before time runs out', meaning: 'Role ambiguity or unclear expectations in a new project or career step.' },
        { case: 'Pen stops working or text blurs on the exam sheet', meaning: 'Mental fatigue and over-preparation blocking natural intuition.' }
      ],
      question: 'Whose imaginary grading rubric are you measuring yourself against this week, and have you noticed you already passed harder tests before?',
      draftStarter: 'Years after finishing school, I dreamed I sat down for a final exam and realized I had forgotten to attend the class all semester...',
      faqs: [
        { q: 'Why do I still dream of high school or university exams years later?', a: 'Early academic exams were the nervous system’s first vivid template for public evaluation, so the brain reuses that familiar stage whenever adult responsibility rises.' },
        { q: 'Do lazy or unprepared people get exam dreams more?', a: 'Actually the opposite: sleep research consistently finds recurring exam dreams are most common among responsible, high-performing individuals.' }
      ]
    },
    he: {
      name: 'חלום על מבחן ללא הכנה',
      title: 'חלום על מבחן שלא התכוננתם אליו: למה זה קורה גם שנים אחרי הלימודים?',
      metaDesc: 'חולמים שנכנסתם לבחינת בגרות או תואר ושכחתם ללמוד כל הסמסטר? גלו מה פרויד ויונג גילו על חלומות מבחן אצל אנשים אחראיים.',
      archetype: 'השופט הפנימי וחרדת הערכה',
      tension: 'ביקורת עצמית ותסמונת המתחזה מול אמון בניסיון שכבר צברתם',
      summary: 'כניסה לכיתת בחינה שנים רבות אחרי סיום התיכון או האוניברסיטה, תוך גילוי מבהיל שלא נכחתם באף שיעור כל השנה, מופיעה באופן אירוני דווקא אצל אנשים אחראיים ובעלי סטנדרטים גבוהים. החלום צף כשאתם עומדים בפני שלב שבו אתם מרגישים חשופים להערכה.',
      jung: 'לפי יונג, החזרה אל ספסל הלימודים מסמנת "בחינת בגרות" של החיים הבוגרים (קפיצה מקצועית, הורות, יצירה עצמאית) שאי אפשר לשנן אליה חומר מראש אלא צריך לגדול לתוכה.',
      freud: 'פרויד גילה ממצא מפתיע במיוחד בספרו "פשר החלומות": אנשים כמעט תמיד חולמים על מבחן שבמציאות הם **כבר עברו בהצלחה**! במילים אחרות, מתחת לחרדה מסתתר מסר מרגיע של הלא-מודע: "גם אז פחדת שלא תצליח, ובסוף עמדת בזה".',
      gestalt: 'בגשטאלט בודקים מי הבוחן בחדר ומה כתוב בטופס. לעיתים קרובות מגלים שאת המבחן הנוקשה ביותר בחייכם כרגע חיבר המבקר הפנימי שלכם ולא אף גורם חיצוני.',
      variations: [
        { case: 'גילוי בסוף השנה שנרשמתם לקורס ושכחתם להגיע אליו', meaning: 'תחושה שתחום מסוים בחיים (בריאות, קשר אישי, פרויקט) נדחק הצידה ומבקש התייחסות.' },
        { case: 'שיטוט במסדרונות בלי למצוא את חדר הבחינה בזמן', meaning: 'חוסר בהירות לגבי מה מצופה מכם בתפקיד או במצב חדש.' },
        { case: 'העט מפסיק לכתוב או השאלות מטושטשות על הדף', meaning: 'עומס מחשבתי שמפריע לכם לסמוך על הידע הטבעי שכבר יש לכם.' }
      ],
      question: 'לפי איזה סרגל ציונים מחמיר אתם שופטים את עצמכם השבוע, והאם זכרתם שכבר עברתם בהצלחה מבחנים מורכבים לא פחות?',
      draftStarter: 'חלמתי שאני נכנס לכיתת מבחן חשוב ומגלה שלא למדתי אליו בכלל ולא ידעתי איך להתחיל לענות...',
      faqs: [
        { q: 'למה חולמים על בית הספר גם עשרים שנה אחרי סיום הלימודים?', a: 'תקופת המבחנים הראשונה בחיים נצרבת במערכת העצבים כתבנית הבסיסית של עמידה למבחן, ולכן המוח שולף את אותה תפאורה בכל פעם שמתעורר אתגר חדש.' },
        { q: 'האם חלום על כישלון במבחן מעיד על חוסר מוכנות?', a: 'במחקרי שינה נמצא בדיוק להפך: חלומות מבחן נפוצים במיוחד אצל אנשים מצפוניים ומוכנים מאוד שנוטים להחמיר עם עצמם.' }
      ]
    }
  },
  {
    slug: 'pregnancy-and-birth',
    category: 'body',
    image: '/img/surreal-dawn-horizon.jpg',
    related: ['baby-or-lost-child', 'hidden-rooms-in-house', 'clear-vs-murky-water'],
    en: {
      name: 'Pregnancy & Birth',
      title: 'Pregnancy Dream Meaning: Symbolic Gestation & Creative Birth in Psychology',
      metaDesc: 'Dreamed of being pregnant or giving birth unexpectedly? Learn how Jungian, Freudian, and Gestalt psychology interpret pregnancy dreams across all life stages.',
      archetype: 'Creative Gestation & Emergence',
      tension: 'Patience with an incubating inner shift vs. anxiety over new responsibility',
      summary: 'Dreaming of pregnancy or childbirth happens across genders and life stages, often when literal parenthood isn’t remotely on the radar. Psychologically, pregnancy is the purest bodily image of gestation: an idea, venture, identity shift, or deeper commitment growing quietly inside you before it enters public daylight.',
      jung: 'In Jungian symbolism, carrying new life marks the gestation of a "new attitude" or creative work emerging from the union of conscious effort and unconscious inspiration. Rushing it causes anxiety; protecting its developmental timeline brings vitality.',
      freud: 'Freud acknowledged both literal reproductive wishes/anxieties and symbolic creative ambition, noting how bodily fullness condenses anticipation, vulnerability, and pride around bringing something personal into the world.',
      gestalt: 'Speaking as the unborn life in the dream clarifies what stage your real-life project or personal transformation has reached: early conception, heavy ninth-month readiness, or overdue delivery.',
      variations: [
        { case: 'Discovering an unexpected late-stage pregnancy in the dream', meaning: 'A long-incubating change or project is much closer to reality than you consciously realized.' },
        { case: 'Painless, calm birth in a quiet room', meaning: 'Natural readiness to launch a new chapter without forcing it.' },
        { case: 'Anxiety about not knowing how to care for the newborn', meaning: 'Normal vulnerability around sustaining a new role or creative responsibility once it launches.' }
      ],
      question: 'What new chapter, project, or truer way of living has been quietly gestating inside you and is now asking to be brought into the world?',
      draftStarter: 'I dreamed I suddenly realized I was pregnant and close to giving birth, feeling a mix of surprise, awe, and responsibility...',
      faqs: [
        { q: 'Why do people with no plans for children dream of pregnancy?', a: 'Because the dreaming mind translates abstract psychological development ("something new is growing inside my life") into concrete bodily metaphor.' },
        { q: 'What does dreaming someone else is pregnant mean?', a: 'It can reflect sensing growth in that person, or projecting a new creative quality of your own onto someone who already embodies it.' }
      ]
    },
    he: {
      name: 'חלום על הריון ולידה',
      title: 'חלום על הריון ולידה: פירוש פסיכולוגי של הבשלה, יצירה והתחלה חדשה',
      metaDesc: 'חלמתם על הריון מפתיע או לידה? גלו מה מסמלים הריון ולידה בחלום לפי יונג, פרויד וגשטאלט גם כשאין שום תכנון להריון במציאות.',
      archetype: 'הבשלה פנימית והולדת פרק חדש',
      tension: 'ציפייה לצמיחה ויצירה חדשה מול חשש מהאחריות שהיא דורשת',
      summary: 'חלומות על הריון ולידה מופיעים אצל נשים וגברים בכל גיל, פעמים רבות ללא כל קשר להריון פיזי במציאות. בשפת הלא-מודע, הריון הוא הדימוי המדויק ביותר לתהליך של הבשלה: רעיון, שינוי מקצועי, החלטה אישית או יצירה שצומחים בתוככם בשקט לפני שהם יוצאים לאור העולם.',
      jung: 'לפי יונג, נשיאת חיים חדשים בחלום מבטאת היווצרות של עמדה נפשית חדשה או פרויקט משמעותי שנולד מהמפגש בין מחשבה מודעת להשראה עמוקה, ודורש סבלנות והגנה עד לרגע הנכון לצאת החוצה.',
      freud: 'פרויד התייחס הן למשאלות וחרדות ממשיות סביב הורות והגוף, והן לסמליות היצירתית של נשיאת דבר אישי ויקר שבנייתו מלווה בהתרגשות ובפגיעות.',
      gestalt: 'בגשטאלט בודקים באיזה שלב נמצא ההריון בחלום: גילוי ראשוני מפתיע, חודש תשיעי מתקדם או רגע הלידה עצמו. השלב בחלום משקף באיזו מידת בשלות נמצא השינוי האמיתי בחייכם.',
      variations: [
        { case: 'גילוי פתאומי של הריון מתקדם בחלום', meaning: 'שינוי או רעיון שהתבשל בכם מתחת לפני השטח קרוב הרבה יותר למימוש ממה שחשבתם.' },
        { case: 'לידה רגועה וטבעית שמשאירה תחושת הקלה', meaning: 'בשלות מלאה להוציא לאור מהלך חדש בחיים בלי להיאבק בו.' },
        { case: 'דאגה בחלום סביב השאלה איך לטפל ברך הנולד', meaning: 'חשש בריא וטבעי מהאחריות שנדרשת כדי לטפח התחלה חדשה אחרי רגע ההשקה.' }
      ],
      question: 'איזה רעיון, שינוי או פרק חדש בחייכם מתבשל בכם בשקט בתקופה האחרונה וכבר מתקרב לרגע שבו צריך לתת לו מקום בעולם?',
      draftStarter: 'חלמתי שגיליתי במפתיע שאני בהריון מתקדם והרגשתי שילוב חזק של התרגשות, פליאה ואחריות...',
      faqs: [
        { q: 'למה חולמים על הריון גם כשבכלל לא מתכננים ילדים?', a: 'משום שהמוח החולם מתרגם תהליכים מופשטים של התפתחות וצמיחה ("משהו חדש נוצר בתוכי") לדימוי הגופני המוחשי ביותר של יצירת חיים.' },
        { q: 'מה אומר חלום שבו מישהי אחרת בהריון?', a: 'לעיתים זו קליטה אינטואיטיבית של שינוי שעובר על אותה דמות, ולעיתים השלכה של איכות חדשה שמתפתחת בכם על אדם שמייצג אותה עבורכם.' }
      ]
    }
  },
  {
    slug: 'partner-cheating',
    category: 'people',
    image: '/img/oneiric-depths.jpg',
    related: ['dreaming-about-an-ex', 'broken-glass-or-mirror', 'stranger-or-shadow-figure'],
    en: {
      name: 'Partner Infidelity',
      title: 'Dreaming Your Partner Cheated Meaning: Attachment & Attention Psychology',
      metaDesc: 'Woke up angry or hurt after dreaming your partner cheated? Learn why relationship psychologists say infidelity dreams usually point to "third-party" attention drains.',
      archetype: 'Attachment Alarm & Divided Presence',
      tension: 'Fear of emotional displacement vs. asking directly for shared presence',
      summary: 'Few dreams spill over into morning mood faster than dreaming your partner was unfaithful. Yet clinical relationship research consistently shows infidelity dreams are rarely psychic warnings about literal cheating; most often, the "other person" symbolizes whatever has been stealing shared attention — workaholism, screens, stress, or unspoken distance.',
      jung: 'In Jungian analysis, betrayal in a dream can also play out internally: where are you betraying your own core values or sidelining emotional intimacy in favor of routine duty?',
      freud: 'Freud noted that jealousy dreams frequently disguise vulnerability, insecurity about one’s own desirability, or displaced curiosity and tension within the bond.',
      gestalt: 'Notice your partner’s demeanor in the dream — indifferent, apologetic, or oblivious? Sharing the vulnerable feeling underneath the dream ("I missed feeling close to you this week") turns morning friction into real connection.',
      variations: [
        { case: 'Partner casually ignoring you for a faceless stranger', meaning: 'Feeling second-place to your partner’s schedule, phone, or stress load.' },
        { case: 'Dreaming that YOU were the one unfaithful', meaning: 'Guilt over investing vital energy elsewhere, or craving a missing spark of autonomy.' },
        { case: 'Recurring betrayal dreams triggered by past relationship wounds', meaning: 'Old attachment alarms firing to protect you as current intimacy deepens.' }
      ],
      question: 'What "third thing" (workload, exhaustion, unspoken topic) has quietly come between you and emotional closeness this week?',
      draftStarter: 'I woke up unsettled from a vivid dream that my partner was being unfaithful right in front of me and acting as if nothing was wrong...',
      faqs: [
        { q: 'Do cheating dreams mean my partner is actually cheating?', a: 'In clinical practice, almost never by themselves. They measure your emotional sense of distance, vulnerability, or competing priorities inside the relationship.' },
        { q: 'How should I talk about an infidelity dream without starting an argument?', a: 'Frame it around the waking need rather than accusation: "I had an anxious dream that reminded me how much I miss uninterrupted time together this week."' }
      ]
    },
    he: {
      name: 'חלום על בגידה של בן או בת זוג',
      title: 'חלום על בגידה: למה חולמים שבן או בת הזוג בוגדים ומה זה באמת אומר?',
      metaDesc: 'התעוררתם נסערים מחלום על בגידה בזוגיות? גלו למה מטפלים זוגיים ופסיכולוגים מסבירים שחלומות בגידה משקפים בדרך כלל "גורם שלישי" שגוזל קשב ולא בגידה אמיתית.',
      archetype: 'איתות התקשרות וקשב מפוצל',
      tension: 'חשש מריחוק רגשי מול בקשה ישירה לקרבה ולנוכחות',
      summary: 'מעט חלומות זולגים אל מצב הרוח של הבוקר בעוצמה כמו חלום על בגידה של בן או בת הזוג. עם זאת, מחקרים בזוגיות ובשינה מראים שחלום כזה כמעט אף פעם אינו "נבואה" על בגידה במציאות; ברוב המקרים "הצלע השלישית" בחלום מייצגת עומס עבודה, מסכים, דאגות או מרחק רגשי עדין שהצטבר השבוע.',
      jung: 'מזווית יונגיאנית, מוטיב הבגידה נבחן גם פנימה: באיזה מקום בחייכם אתם מרגישים שאתם "בוגדים" בצרכים האמיתיים שלכם או דוחקים הצידה אינטימיות לטובת מטלות?',
      freud: 'פרויד הצביע על כך שחלומות קנאה מכסים לא פעם על פגיעות שקטה, צורך באישור לכך שאתם רצויים, או מתח שלא קיבל ביטוי מילולי ישיר בקשר.',
      gestalt: 'בגשטאלט שמים לב לתחושה המדויקת בחלום: בעיקר כשבן הזוג בחלום נראה אדיש או לא שם לב לכאב שלכם. שיתוף רגוע של הצורך שמתחת לחלום ("הרגשתי שהיינו רחוקים השבוע והתגעגעתי") הופך את החלום להזדמנות לקרבה במקום לוויכוח.',
      variations: [
        { case: 'בן או בת הזוג מתעלמים מכם בחלום לטובת דמות חסרת פנים', meaning: 'תחושה שקשב וזמן איכות נגזלים כרגע על ידי עבודה, לחץ או שגרה עמוסה.' },
        { case: 'חלום שבו אתם עצמכם בוגדים ומרגישים אשמה', meaning: 'קונפליקט סביב השקעת אנרגיה מחוץ לקשר או צורך בחופש וביטוי אישי שלא קיבלו מקום.' },
        { case: 'חלום בגידה שחוזר בעקבות פגיעה מקשר קודם', meaning: 'מערכת ההגנה הישנה מופעלת דווקא כשהקשר הנוכחי נעשה משמעותי וקרוב יותר.' }
      ],
      question: 'איזה "גורם שלישי" יומיומי (עומס, עייפות או נושא שלא דובר) תפס מקום ביניכם השבוע והשאיר אתכם עם געגוע לנוכחות מלאה?',
      draftStarter: 'התעוררתי עם מועקה מחלום מוחשי שבו בן/בת הזוג שלי בגדו בי והתנהגו כאילו הכל רגיל לגמרי...',
      faqs: [
        { q: 'האם חלום על בגידה אומר שבוגדים בי במציאות?', a: 'בניסיון הקליני כמעט אף פעם לא בפני עצמו. החלום מודד את מדד הקרבה והביטחון הרגשי שאתם חווים השבוע, ולא עובדות חיצוניות.' },
        { q: 'כדאי לספר לבן או בת הזוג על החלום?', a: 'כן, כל עוד משתפים אותו כרגש אישי ולא כהאשמה: "חלמתי חלום שהציף לי כמה חסר לי זמן שקט של שנינו השבוע".' }
      ]
    }
  },
  {
    slug: 'failing-brakes-out-of-control-car',
    category: 'motion',
    image: '/img/oneiric-portal.jpg',
    related: ['falling', 'missing-flight-or-train', 'elevator-falling-or-rising'],
    en: {
      name: 'Car Without Brakes',
      title: 'Car Brakes Failing Dream Meaning: Pace, Burnout & Agency in Psychology',
      metaDesc: 'Dreaming of driving from the backseat or pressing car brakes that won’t stop? Explore clinical Jungian and Gestalt meanings of out-of-control vehicle dreams.',
      archetype: 'Unchecked Momentum & Ego Steering',
      tension: 'Relentless forward pace vs. reclaiming the driver’s seat and brakes',
      summary: 'Pressing the brake pedal to the floor while the car keeps rolling — or trying to steer from the backseat — is the modern psyche’s sharpest diagnostic for unsustainable pace. A vehicle in dreams represents how you propel your daily life forward; failing brakes mean your schedule or commitments lack a reliable stopping boundary.',
      jung: 'In Jungian symbolism, the vehicle is the ego’s container through collective demands. Driving from the passenger or backseat indicates letting family expectations, algorithms, or workplace momentum steer choices that require your conscious hands on the wheel.',
      freud: 'Freud linked runaway motion to the tension between drive momentum and inhibitory regulation: wanting to keep accelerating while fearing a collision if you don’t slow down.',
      gestalt: 'Notice who else is in the car and where you are seated. Reclaiming the front seat and checking what prevents the brake from engaging translates directly into saying "no" to an overcommitted week.',
      variations: [
        { case: 'Brakes feel spongy and slow the car barely inches before impact', meaning: 'Chronic brinkmanship and relying on last-minute adrenaline to get through obligations.' },
        { case: 'Trying to steer the wheel from the backseat', meaning: 'Holding responsibility for an outcome without claiming full decision-making authority.' },
        { case: 'Someone else driving recklessly while you sit trapped beside them', meaning: 'Feeling swept along by a partner’s, boss’s, or team’s pace against your own judgment.' }
      ],
      question: 'Where in your current schedule has your "brake pedal" stopped working because you feel unable to pause or decline?',
      draftStarter: 'I dreamed I was driving down a steep road and pressed the brake pedal all the way down, yet the car kept rolling forward...',
      faqs: [
        { q: 'Why do I dream of driving from the backseat so often?', a: 'Backseat-driving dreams appear whenever you feel accountable for where your life or project is heading while letting external expectations dictate the steering.' },
        { q: 'Are failing-brake dreams an early sign of burnout?', a: 'Frequently yes. Therapists treat recurring brake-failure dreams as an early somatic warning that your recovery boundaries need reinforcement.' }
      ]
    },
    he: {
      name: 'חלום על רכב ללא בלמים',
      title: 'חלום על רכב בלי בלמים או נהיגה מהמושב האחורי: פירוש פסיכולוגי',
      metaDesc: 'חלמתם שאתם לוחצים על הברקס והרכב ממשיך להידרדר, או נוהגים מהמושב האחורי? גלו מה מסמל אובדן שליטה ברכב לפי יונג וגשטאלט.',
      archetype: 'תאוצת יתר והנהגה עצמית',
      tension: 'קצב חיים שקשה לעצור מול הצורך להחזיר את הידיים להגה',
      summary: 'לחיצה עד הסוף על דוושת הבלם כשהרכב ממשיך לגלוש קדימה, או ניסיון מוזר לנהוג מהמושב האחורי, הם אחד האיתותים המדויקים ביותר של הנפש המודרנית לעומס יתר. הרכב בחלום מייצג את האופן שבו אתם מניעים את חיי היומיום שלכם; בלמים שלא עובדים מסמנים שקצב המחויבויות הנוכחי חסר גבול עצירה אמיתי.',
      jung: 'מזווית יונגיאנית, המכונית היא כלי ההתנהלות של האגו בעולם. נהיגה ממושב הנוסע או מהמושב האחורי מראה שנתתם לציפיות הסביבה, להרגל או לאינרציה של העבודה לנווט מהלכים שדורשים את הנוכחות המובילה שלכם.',
      freud: 'פרויד קישר תנועה ללא מעצורים למתח שבין דחף ההתקדמות והישגיות לבין מנגנוני הוויסות שמתריעים מפני התנגשות או שחיקה.',
      gestalt: 'בגשטאלט בודקים מי עוד יושב ברכב ולאן ממהרים להגיע. הזיהוי של הרגע שבו הבלמים נחלשים מתרגם במציאות להצבת גבול פשוטה ולעצירה יזומה בשבוע עמוס מדי.',
      variations: [
        { case: 'הברקס חלש והרכב עוצר סנטימטרים ספורים לפני פגיעה', meaning: 'התנהלות על קצה האדרנלין והסתמכות קבועה על פתרונות של הרגע האחרון.' },
        { case: 'ניסיון לאחוז בהגה מתוך המושב האחורי', meaning: 'נשיאה באחריות לתוצאה בלי לקחת לעצמכם את מלוא הסמכות להחליט.' },
        { case: 'אדם אחר נוהג בפראות כשאתם יושבים לידו חסרי אונים', meaning: 'תחושה שאתם נגררים אחרי הקצב או ההחלטות של אדם אחר בניגוד לשיקול דעתכם.' }
      ],
      question: 'באיזה תחום בלו"ז שלכם דוושת העצירה נשחקה באחרונה, ואיפה נדרשת כעת האטה יזומה לפני הצומת הבא?',
      draftStarter: 'חלמתי שאני נוהג בירידה ולוחץ בכל הכוח על הבלמים, אבל המכונית ממשיכה להתגלגל קדימה בלי לעצור...',
      faqs: [
        { q: 'מה אומר חלום חוזר על נהיגה מהמושב האחורי?', a: 'זהו סמל קלאסי למצב שבו אתם מרגישים אחראים למסלול החיים או הפרויקט שלכם, אבל בפועל מאפשרים לנסיבות או לאחרים להחזיק בהגה.' },
        { q: 'האם חלום על רכב בלי בלמים קשור לשחיקה (Burnout)?', a: 'לעיתים קרובות מאוד כן. מטפלים רואים בחלומות אלו סימן מקדים מועיל שמזמין לאזן עומסים לפני שמגיעים לתשישות.' }
      ]
    }
  },
  {
    slug: 'clear-vs-murky-water',
    category: 'elements',
    image: '/img/oneiric-depths.jpg',
    related: ['ocean-and-tidal-waves', 'hidden-rooms-in-house', 'snake'],
    en: {
      name: 'Clear vs. Murky Water',
      title: 'Water Dream Meaning: Clear Pools, Flooded Rooms & Murky Water Psychology',
      metaDesc: 'What does clear water vs. muddy or leaking water inside a house mean in a dream? Explore Jungian, Freudian, and Gestalt water symbolism.',
      archetype: 'The Emotional Mirror',
      tension: 'Emotional clarity & flow vs. stagnant or leaking unspoken feelings',
      summary: 'Water takes the exact clarity and shape of whatever holds your emotional life right now. Crystal-clear pools reflect emotional transparency and self-contact; muddy floodwater or ceiling leaks indoors point to feelings seeping into places where you tried to keep things strictly tidy and rational.',
      jung: 'Jung called water "the commonest symbol for the unconscious." Stepping into clear shallow water signals conscious partnership with deep feeling, whereas stagnant or murky water invites patience until stirred sediment settles.',
      freud: 'Freud traced indoor water dreams both to bodily memories and to emotional overflow breaking past polite compartmentalization.',
      gestalt: 'Notice both the clarity AND containment of the water: water inside a calm stone basin feels restorative, whereas water leaking down living-room walls points directly to an emotional issue quietly saturating home life.',
      variations: [
        { case: 'Walking through shallow, mirror-clear water with calm relief', meaning: 'Lucid emotional honesty and gentle nervous-system renewal.' },
        { case: 'Water leaking through ceilings or flooding bathroom floors', meaning: 'Suppressed household or personal stress spilling over containment boundaries.' },
        { case: 'Swimming across murky water unable to see the bottom', meaning: 'Navigating an uncertain transition where trust must precede full visibility.' }
      ],
      question: 'If the water in your dream reflected your emotional clarity this week, is it asking to be aired out, contained, or simply allowed to settle?',
      draftStarter: 'I dreamed of walking into water whose clarity and stillness immediately shifted how my whole body felt...',
      faqs: [
        { q: 'What does a flooded bathroom or leaking ceiling mean in a dream?', a: 'Bathrooms represent private emotional release and cleansing; flooding there usually signals you have lacked private space to decompress emotional buildup.' },
        { q: 'Why did muddy water turn clear later in my dream?', a: 'Sediment settling into clear water reflects active emotional processing during REM sleep resolving daytime confusion.' }
      ]
    },
    he: {
      name: 'חלום על מים צלולים או עכורים',
      title: 'חלום על מים: מים צלולים, מים עכורים או הצפה בבית לפי הפסיכולוגיה',
      metaDesc: 'מה ההבדל בין חלום על מים צלולים ושקטים לבין מים עכורים או נזילה מהתקרה? מדריך פסיכולוגי מלא לסמל המים בחלומות.',
      archetype: 'מראת הרגש והלא-מודע',
      tension: 'שקיפות וזרימה רגשית מול רגשות עכורים או דולפים שלא קיבלו מענה',
      summary: 'מים בחלום מקבלים בדיוק את הצורה ואת מידת הצלילות של עולם הרגש שלכם באותו שבוע. מים שקטים ושקופים מבטאים חיבור נקי ונינוח לרגש, בעוד מים עכורים או נזילה שמתפשטת בתוך הבית מצביעים על תחושה שמחלחלת אל מרחב שניסיתם לשמור מסודר ומאופק.',
      jung: 'יונג הגדיר את המים כסמל הישיר והנפוץ ביותר של הלא-מודע. הליכה במים רדודים וצלולים מסמלת דיאלוג בריא בין התודעה לרגש, ואילו מים עכורים מזמינים להמתין בסבלנות עד שהסערה תשקע והקרקעית תתבהר.',
      freud: 'פרויד ראה בחלומות על מים זורמים או פורצים ביטוי לרגשות ולדחפים שעוקפים את מחסומי האיפוק היומיומי ומבקשים פורקן.',
      gestalt: 'בגשטאלט בודקים שני דברים: את צלילות המים ואת הכלי שמכיל אותם. מים בבריכה שקטה מרפאים ומחדשים, בעוד מים שדולפים מקירות הסלון מסמנים מתח ביתי או אישי שכבר אי אפשר לטייח.',
      variations: [
        { case: 'הליכה או שחייה במים צלולים ושקטים כמו מראה', meaning: 'בהירות פנימית, כנות רגשית והתחדשות של מערכת העצבים.' },
        { case: 'הצפה בחדר האמבטיה או נזילת מים מהתקרה בבית', meaning: 'עומס רגשי שהצטבר ללא מרחב אוורור ומתחיל לזלוג אל שגרת היומיום.' },
        { case: 'חציית מים עכורים שלא רואים בהם את הקרקעית', meaning: 'תקופת מעבר שבה עדיין אין ודאות מלאה ונדרשת תנועה זהירה צעד אחר צעד.' }
      ],
      question: 'אילו המים שהופיעו בחלום היו מדד לצלילות הרגשית שלכם השבוע, האם הם מבקשים כרגע שקט כדי לשקוע או פתח ניקוז כן?',
      draftStarter: 'חלמתי שאני נכנס למים ומבחין מיד בצבע, בצלילות ובתחושה שהם מעוררים בי...',
      faqs: [
        { q: 'מה אומר חלום על הצפה בשירותים או במקלחת?', a: 'חדר הרחצה מסמל בחלום מרחב פרטי של ניקוי ופורקן רגשי; הצפה בו מאותתת בדרך כלל שלא היה לכם השבוע זמן פרטי אמיתי לעבד ולהשתחרר.' },
        { q: 'מה המשמעות כשמים עכורים הופכים לצלולים במהלך החלום?', a: 'זהו סימן נפלא לכך שעצם העיבוד הרגשי בשנת ה-REM הצליח לעשות סדר בבלבול שליווה אתכם ביום.' }
      ]
    }
  },
  {
    slug: 'dog',
    category: 'animals',
    image: '/img/surreal-dawn-horizon.jpg',
    related: ['cat', 'snake', 'baby-or-lost-child'],
    en: {
      name: 'Dogs',
      title: 'Dog Dream Meaning: Loyalty, Boundaries & Protective Instincts in Psychology',
      metaDesc: 'Dreamed of a friendly dog, lost puppy, or barking guard dog? Explore how Jungian, Freudian, and Gestalt psychology interpret dogs in dreams.',
      archetype: 'Faithful Instinct & Relational Trust',
      tension: 'Warm companionship & self-loyalty vs. neglected or defensive boundaries',
      summary: 'Because dogs have walked beside humans for millennia as companions and guardians, a dog in a dream mirrors how you relate to loyalty, trust, and protective instinct — both in close friendships and toward yourself.',
      jung: 'In mythology and Jungian depth work, dogs stand at thresholds as faithful guides between conscious life and instinctual intuition. A healthy, affectionate dog reflects trustworthy inner guidance; a starving or injured dog reveals neglect of your own emotional warmth and basic needs.',
      freud: 'Freud noted that domesticated animals often stand in for close relational bonds, conditioned conscience, or fiercely guarded territory when anger feels unsafe to express directly.',
      gestalt: 'Listen to the dog’s bark or posture: is it welcoming someone home, warning an intruder off your porch, or whimpering behind a closed door?',
      variations: [
        { case: 'Warm, playful dog greeting you faithfully', meaning: 'Strong self-loyalty, supportive friendship, and grounded emotional warmth.' },
        { case: 'Growling or biting dog blocking a path', meaning: 'Either an activated defensive boundary or self-attacking inner hostility toward an instinct.' },
        { case: 'Searching for a lost or neglected dog', meaning: 'Feeling disconnected from simple joy, trust, or devoted companionship.' }
      ],
      question: 'How faithfully have you been guarding your own wellbeing and boundaries this week?',
      draftStarter: 'I dreamed of a dog approaching me whose expression and behavior felt unmistakably personal...',
      faqs: [
        { q: 'What does dreaming of a childhood pet dog mean?', a: 'A beloved past dog often visits dreams during lonely or demanding stretches to reactivate unconditional warmth and emotional safety.' },
        { q: 'Why was an aggressive dog barking at me in my dream?', a: 'An aggressive dog typically embodies fierce anger — either someone else’s hostility you sensed during the day or your own protective anger asking to guard a boundary.' }
      ]
    },
    he: {
      name: 'חלום על כלב',
      title: 'חלום על כלב: פירוש פסיכולוגי של נאמנות, אמון והצבת גבולות',
      metaDesc: 'חלמתם על כלב ידידותי, כלב נובח או גור שהלך לאיבוד? קראו מה מסמל כלב בחלום לפי פסיכולוגיית המעמקים של יונג, פרויד וגשטאלט.',
      archetype: 'האינסטינקט הנאמן ושמירת הגבול',
      tension: 'חברות, אמון ונאמנות לעצמכם מול הזנחת צרכים או דריכות מגוננת',
      summary: 'מאחר שהכלב מלווה את האדם אלפי שנים כחבר נאמן וכשומר סף, הופעתו בחלום משקפת כמעט תמיד את מצב האמון, הנאמנות והאינסטינקט המגונן בחייכם — הן בקשרים הקרובים שלכם והן בנאמנות שלכם לעצמכם.',
      jung: 'בפסיכולוגיה היונגיאנית הכלב הוא מדריך נאמן שעומד על הגבול בין התודעה לאינטואיציה הטבעית. כלב רגוע ושמח מעיד על קשר טוב עם האינסטינקט הבריא שלכם, ואילו כלב פצוע או רעב מאותת שהזנחתם את הצורך הבסיסי שלכם בחום, מנוחה והגנה.',
      freud: 'פרויד ראה בחיות מבויתות ייצוג של קשרי התקשרות קרובים או של דחף תוקפני מרוסן שמתפרץ בנביחה כשגבול אישי נחצה.',
      gestalt: 'בגשטאלט מקשיבים למה שהכלב עושה: האם הוא מקבל את פניכם בשמחה, מתריע בנביחה מול זר בפתח, או מבקש שתוציאו אותו לחופשי?',
      variations: [
        { case: 'כלב חם וידידותי שרץ לקראתכם בשמחה', meaning: 'חיבור בריא לאמון, חברות מיטיבה ונאמנות פנימית לעצמכם.' },
        { case: 'כלב חשוף שיניים שנובח או נושך', meaning: 'גבול שנפרץ ומעורר כעס מגונן, או קונפליקט חד עם אדם בסביבתכם.' },
        { case: 'חיפוש אחרי כלב שאבד או נשכח מאחור', meaning: 'געגוע לפשטות, לשמחה טבעית או לתחושת ביטחון ושייכות שהתרחקתם ממנה.' }
      ],
      question: 'עד כמה הייתם נאמנים השבוע לעצמכם ולגבולות שמגנים על השקט הנפשי שלכם?',
      draftStarter: 'חלמתי שכלב התקרב אליי והמבט או ההתנהגות שלו השאירו בי תחושה חזקה וברורה...',
      faqs: [
        { q: 'מה אומר חלום על כלב אהוב מהילדות?', a: 'כלב מהעבר מופיע לרוב בתקופות של עומס או בדידות כדי להזכיר לנפש תחושת קבלה ללא תנאי וביטחון רגשי פשוט.' },
        { q: 'מה מסמלת נשיכת כלב בחלום?', a: 'נשיכה מצביעה בדרך כלל על פגיעה באמון או על כעס חד (שלכם או של אדם קרוב) שלא זכה להתייחסות בזמן.' }
      ]
    }
  }
];
