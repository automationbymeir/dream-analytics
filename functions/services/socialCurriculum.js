/**
 * socialCurriculum.js
 * ---------------------------------------------------------------------------
 * 64 distinct, clinically grounded dream & sleep-psychology topics across
 * 8 orthogonal categories and 12 distinct architectural/natural visual worlds.
 * Used by lucidSocialEngine.js alongside Firestore ledger + trigram similarity
 * verification to guarantee zero repetition across automated Reels & Shorts.
 */

const VISUAL_WORLDS = [
  {
    id: 'linen_sea_window',
    shots: [
      'Vertical 9:16 medium-format film photograph of an open linen-curtained limestone window overlooking calm misty sea at dawn, natural warm sunlight, Kinfolk aesthetic, no people, no text.',
      'Vertical 9:16 medium-format film photograph of morning sunbeams falling across a quiet wooden floor and woven chair beside a balcony overlooking still water, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a calm shallow shoreline at sunrise with mirror-flat water reflecting pale pastel sky, fine-art photography, no people, no text.'
    ]
  },
  {
    id: 'mediterranean_arch_courtyard',
    shots: [
      'Vertical 9:16 medium-format film photograph of a sunlit plaster archway corridor leading to a quiet courtyard with a single olive tree, architectural digest aesthetic, no people, no text.',
      'Vertical 9:16 medium-format film photograph of warm morning shadow geometry on limestone stairs descending into a peaceful sunlit patio, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a quiet stone bench beside a still reflecting pool in early morning light, no people, no text.'
    ]
  },
  {
    id: 'marble_basin_mirror',
    shots: [
      'Vertical 9:16 medium-format film photograph of concentric water ripples in a carved stone basin beside a softly misted mirror in morning daylight, tactile minimalism, no people, no text.',
      'Vertical 9:16 medium-format film photograph of morning daylight refracting through a clear glass carafe onto a pale travertine table, fine-art still life, no people, no text.',
      'Vertical 9:16 medium-format film photograph of an open doorway revealing morning mist over a quiet garden terrace, no people, no text.'
    ]
  },
  {
    id: 'quiet_railway_dawn',
    shots: [
      'Vertical 9:16 medium-format film photograph of an empty minimalist stone railway platform at golden dawn overlooking calm coastal mist, architectural surrealism, no people, no text.',
      'Vertical 9:16 medium-format film photograph of morning light streaming through tall arched train station windows onto empty travertine floor, no people, no text.',
      'Vertical 9:16 medium-format film photograph of parallel train tracks disappearing gently into soft morning coastal fog, serene fine-art film, no people, no text.'
    ]
  },
  {
    id: 'sunlit_library_study',
    shots: [
      'Vertical 9:16 medium-format film photograph of a quiet European study at dawn with tall bookshelves, an open leather notebook on oak desk, and soft dust motes in sunlight, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a brass key resting on a pale stone windowsill bathed in early morning sun, fine-art macro composition, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a slightly ajar tall wooden door spilling warm morning daylight into a calm hallway, no people, no text.'
    ]
  },
  {
    id: 'misty_pine_ridge',
    shots: [
      'Vertical 9:16 medium-format film photograph of a quiet wooden boardwalk winding into serene morning mountain mist among tall pines, fine-art landscape, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a still alpine lake at first light reflecting snow-dusted peaks like a mirror, calm atmospheric photography, no people, no text.',
      'Vertical 9:16 medium-format film photograph of stone steps emerging from morning fog onto a sunlit overlook above the clouds, no people, no text.'
    ]
  },
  {
    id: 'glass_atrium_elevator',
    shots: [
      'Vertical 9:16 medium-format film photograph looking up inside a serene modern travertine and glass atrium bathed in warm sunrise light, architectural photography, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a minimalist rooftop terrace at dawn overlooking a quiet sleeping city skyline in golden mist, no people, no text.',
      'Vertical 9:16 medium-format film photograph of soft morning light casting long calm shadows across a minimalist concrete and oak gallery space, no people, no text.'
    ]
  },
  {
    id: 'desert_dunes_twilight',
    shots: [
      'Vertical 9:16 medium-format film photograph of smooth untouched sand dunes at pale blue-rose dawn light with a single freestanding limestone doorway frame, surreal fine art, no people, no text.',
      'Vertical 9:16 medium-format film photograph of a calm desert oasis pool reflecting the first amber light of morning, serene medium-format film, no people, no text.',
      'Vertical 9:16 medium-format film photograph of wind-rippled pale sand meeting shallow turquoise morning water, minimal fine-art photography, no people, no text.'
    ]
  }
];

const CURRICULUM_TOPICS = [
  // 1. relationships
  { id: 'person_from_past', category: 'relationships', angle: 'Jungian projection & Gestalt emotional shorthand', he: 'חלום פתאומי על אדם שלא דיברתם איתו שנים', en: 'Suddenly dreaming about someone you haven’t spoken to in years' },
  { id: 'ex_partner_happy_life', category: 'relationships', angle: 'Freudian day-residue vs unintegrated self-state', he: 'למה אקס מופיע בחלום דווקא כשטוב לכם בזוגיות נוכחית', en: 'Why an ex appears in your dreams right when your current life is thriving' },
  { id: 'silent_argument_loved_one', category: 'relationships', angle: 'Gestalt internal dialogue between two inner parts', he: 'ויכוח בחלום עם אדם קרוב שבמציאות הכל רגוע מולו', en: 'Arguing in a dream with someone you get along with in waking life' },
  { id: 'faceless_familiar_stranger', category: 'relationships', angle: 'Jungian Anima/Animus & emerging inner quality', he: 'דמות חסרת פנים בחלום שמרגישה מוכרת ובטוחה לגמרי', en: 'Meeting a faceless stranger in a dream who feels deeply familiar' },
  { id: 'protecting_unknown_child', category: 'relationships', angle: 'Jungian nascent creative project or vulnerable new chapter', he: 'חלום שבו אתם שומרים על תינוק או ילד שאינכם מכירים', en: 'Dreaming of caring for or protecting a child you don’t recognize' },
  { id: 'deceased_relative_calm_visit', category: 'relationships', angle: 'Clinical grief integration & internalized wisdom figure', he: 'ביקור שקט ורגוע בחלום של אדם קרוב שנפטר', en: 'A calm, ordinary visit in a dream from a loved one who passed away' },
  { id: 'being_ignored_in_crowd', category: 'relationships', angle: 'Self-silencing in waking boundaries', he: 'לדבר בחלום מול חדר מלא כשאף אחד לא שומע או מגיב', en: 'Speaking in a crowded room in a dream while nobody seems to hear you' },
  { id: 'apology_never_received', category: 'relationships', angle: 'Emotional closure rehearsal during REM sleep', he: 'חלום שבו מישהו סוף סוף מתנצל בפניכם על אירוע ישן', en: 'Dreaming someone finally apologizes for an old hurt' },

  // 2. body_somatic
  { id: 'teeth_loose_crumbling', category: 'body_somatic', angle: 'Gestalt capacity to bite into decisions & unspoken words', he: 'חלום על שיניים מתנדנדות או נשברות ותקופות מעבר שקטות', en: 'Dreaming your teeth are loose or crumbling during life transitions' },
  { id: 'heavy_legs_slow_running', category: 'body_somatic', angle: 'REM atonia bleeding into dream narrative + cognitive overload', he: 'למה בחלום הרגליים מרגישות כבדות כמו עופרת כשמנסים לרוץ', en: 'Why your legs feel heavy as lead when trying to run in a dream' },
  { id: 'muted_scream_lost_voice', category: 'body_somatic', angle: 'Throat muscle REM inhibition + waking self-censorship', he: 'לנסות לצעוק או לקרוא לעזרה בחלום כשלא יוצא שום קול', en: 'Trying to shout in a dream when no sound comes out of your throat' },
  { id: 'hypnic_jerk_falling', category: 'body_somatic', angle: 'Vestibular transition & letting go of hyper-control', he: 'תחושת הנפילה הפתאומית רגע לפני שנרדמים או באמצע הלילה', en: 'Sudden falling dreams and why they spike when you try to control everything' },
  { id: 'effortless_low_altitude_flying', category: 'body_somatic', angle: 'Psychological perspective shift above emotional drama', he: 'ריחוף שקט בגובה נמוך מעל רחובות מוכרים בחלום', en: 'Gliding effortlessly a few feet above familiar streets in a dream' },
  { id: 'looking_in_blurry_mirror', category: 'body_somatic', angle: 'Identity recalibration & shifting self-image', he: 'להביט במראה בחלום ולראות השתקפות מטושטשת או שונה', en: 'Looking into a mirror in a dream and seeing a shifted reflection' },
  { id: 'breathing_underwater', category: 'body_somatic', angle: 'Emotional resilience inside overwhelming seasons', he: 'הרגע המפתיע בחלום שבו מגלים שאפשר לנשום מתחת למים', en: 'Discovering in a dream that you can breathe calmly underwater' },
  { id: 'barefoot_in_public', category: 'body_somatic', angle: 'Dropping the social Persona vs raw authenticity', he: 'לגלות באמצע היום בחלום שיצאתם יחפים לרחוב', en: 'Realizing mid-dream that you walked out into public barefoot' },

  // 3. spaces_architecture
  { id: 'hidden_room_in_apartment', category: 'spaces_architecture', angle: 'Jungian architecture of psyche & dormant talent ready for use', he: 'גילוי חדר נסתר ומואר בתוך הדירה או הבית שלכם', en: 'Discovering an extra sunlit room hidden inside your own home' },
  { id: 'childhood_home_adult_self', category: 'spaces_architecture', angle: 'Comparing current decision rules against early family scripts', he: 'חזרה לבית הילדות בחלום כשאתם כבר בגילכם הבוגר היום', en: 'Standing inside your childhood home as your present adult self' },
  { id: 'elevator_overshooting_floor', category: 'spaces_architecture', angle: 'Pacing mismatch between ambition and nervous system safety', he: 'מעלית שממשיכה לעלות מעבר לקומה שלכם או נוסעת הצידה', en: 'An elevator shooting past your floor or moving sideways' },
  { id: 'endless_hotel_corridors', category: 'spaces_architecture', angle: 'Liminal transition phase between two life identities', he: 'שיטוט במסדרונות ארוכים של מלון בחיפוש אחרי מספר החדר', en: 'Wandering endless hotel corridors searching for your room number' },
  { id: 'no_privacy_glass_walls', category: 'spaces_architecture', angle: 'Boundary fatigue & overexposure to others’ expectations', he: 'חדרים עם קירות זכוכית או חוסר פרטיות מוחלט בחלום', en: 'Rooms with glass walls or missing doors when you want privacy' },
  { id: 'crumbling_stairs_gap', category: 'spaces_architecture', angle: 'Imposter syndrome before stepping into new authority', he: 'מדרגות עם רווחים גדולים או מעקה חסר בדרך לקומה גבוהה', en: 'Climbing a staircase with missing steps on the way to an upper floor' },
  { id: 'attic_vs_basement', category: 'spaces_architecture', angle: 'Jungian vertical axis: forgotten memories vs intellectual ideals', he: 'ההבדל הפסיכולוגי המפתיע בין חלום על מרתף לחלום על עליית גג', en: 'The psychological difference between basement dreams and attic dreams' },
  { id: 'house_flooded_calm_water', category: 'spaces_architecture', angle: 'Feelings entering rational domestic routine without danger', he: 'מים צלולים ושקטים שממלאים את רצפת הסלון בלי לגרום נזק', en: 'Clear calm water covering your living room floor without causing damage' },

  // 4. time_thresholds
  { id: 'missing_train_or_flight', category: 'time_thresholds', angle: 'Freudian hidden relief of NOT boarding an externally imposed path', he: 'איחור לרכבת או לטיסה כשבתוך החלום אין בכלל פאניקה', en: 'Missing a train or flight — and why it sometimes hides unconscious relief' },
  { id: 'unprepared_school_exam', category: 'time_thresholds', angle: 'Self-evaluation trigger years after graduating', he: 'למה חולמים על מבחן שלא למדנו אליו גם עשר שנים אחרי הלימודים', en: 'Dreaming of a final exam you never studied for, decades after graduating' },
  { id: 'phone_cant_dial_numbers', category: 'time_thresholds', angle: 'Prefrontal cortex offline in REM + need for inner self-reliance', he: 'למה אי אפשר להקליד מספר נכון בטלפון בתוך חלום', en: 'Why smartphones and keypads refuse to dial properly inside dreams' },
  { id: 'packing_suitcase_forever', category: 'time_thresholds', angle: 'Difficulty letting go of old obligations before a move', he: 'לארוז מזוודה בחלום שוב ושוב בלי להספיק לסגור אותה בזמן', en: 'Endlessly packing a suitcase in a dream as departure time approaches' },
  { id: 'forgetting_password_or_key', category: 'time_thresholds', angle: 'Searching for permission you already hold', he: 'חיפוש אחרי מפתח או קוד כניסה למקום ששייך לכם', en: 'Searching for a key or passcode to a place that already belongs to you' },
  { id: 'unlocked_threshold_hesitation', category: 'time_thresholds', angle: 'Gestalt habit of double-checking when the path is already open', he: 'לעמוד בחלום מול שער או דלת לא נעולה ולהסס אם להיכנס', en: 'Standing before an unlocked door in a dream and hesitating to walk through' },
  { id: 'returning_to_old_job', category: 'time_thresholds', angle: 'Old workplace stress pattern triggered by a new situation', he: 'לחלום שחזרתם לעבוד במקום עבודה שעזבתם מזמן', en: 'Dreaming you are back working a shift at a job you quit years ago' },
  { id: 'clock_jumping_hours', category: 'time_thresholds', angle: 'Subjective time dilation in REM & deadline pressure', he: 'להסתכל בשעון בחלום ולראות שהשעה קפצה בארבע שעות ברגע', en: 'Glancing at a clock in a dream and watching hours jump in seconds' },

  // 5. nature_elements
  { id: 'car_brakes_not_stopping', category: 'nature_elements', angle: 'Momentum outpacing conscious rest rather than impending failure', he: 'ללחוץ על הבלמים ברכב בחלום כשהמכונית ממשיכה לגלוש לאט', en: 'Pressing the brakes in a dream while the car keeps rolling forward' },
  { id: 'driving_from_backseat', category: 'nature_elements', angle: 'Letting others steer a personal life decision', he: 'לגלות באמצע נסיעה בחלום שאתם מנסים לנהוג מהמושב האחורי', en: 'Realizing mid-drive in a dream that you are steering from the backseat' },
  { id: 'giant_wave_behind_glass', category: 'nature_elements', angle: 'Observing big emotion through intellectual distance', he: 'צפייה בגל ים ענק מתוך מרפסת זכוכית סגורה ובטוחה', en: 'Watching a towering ocean wave from behind a quiet glass window' },
  { id: 'bridge_disappearing_into_fog', category: 'nature_elements', angle: 'Trusting the next 3 steps without seeing the whole year', he: 'הליכה על גשר שהקצה השני שלו עטוף בערפל בוקר שקט', en: 'Crossing a bridge whose far side disappears into calm morning mist' },
  { id: 'night_sky_two_moons', category: 'nature_elements', angle: 'Jungian union of opposites & heightened creative intuition', he: 'להרים ראש בחלום אל שמיים עם שני ירחים או כוכבים קרובים במיוחד', en: 'Looking up in a dream at a sky holding two moons or vivid close stars' },
  { id: 'calm_forest_single_path', category: 'nature_elements', angle: 'Simplification after mental clutter', he: 'מעבר מרחוב סואן אל שביל יער שקט ומואר בחלום אחד', en: 'Stepping out of a noisy street directly onto a silent sunlit forest path' },
  { id: 'rain_falling_indoors', category: 'nature_elements', angle: 'Emotional release finally permitted inside safe boundaries', he: 'גשם עדין שיורד בתוך חדר סגור בלי להרוס שום דבר', en: 'Gentle rain falling inside an indoor room without damaging anything' },
  { id: 'sunset_turning_instant_dawn', category: 'nature_elements', angle: 'Accelerated psychological recovery across sleep cycles', he: 'חושך שמתחלף בזריחה בהירה בתוך שנייה אחת בחלום', en: 'Nighttime turning into bright dawn light within a single breath' },

  // 6. neuroscience_recall
  { id: 'five_minute_evaporation_window', category: 'neuroscience_recall', angle: 'Norepinephrine silence in REM & why staying still saves 80% more recall', he: 'למה 90% מהחלום נמחק ברגע שזזים מהכרית ואיך לעצור את זה', en: 'Why 90% of a dream vanishes the second you move your head on the pillow' },
  { id: 'freud_day_residue_48h', category: 'neuroscience_recall', angle: 'Day-residue vs dream-lag effect (events from 1 or 5-7 days ago)', he: 'חוק 48 השעות והשבוע: איך המוח בוחר אילו אירועים להכניס לחלום', en: 'The Dream-Lag Effect: why events resurface in dreams 6 days later' },
  { id: 'late_morning_vivid_rem', category: 'neuroscience_recall', angle: 'Longer REM cycles in the final 2 hours of sleep', he: 'למה החלומות של שבת בבוקר מרגישים כמו סרט קולנוע באורך מלא', en: 'Why your final hour of morning sleep produces cinema-length vivid dreams' },
  { id: 'whisper_vs_typing_recall', category: 'neuroscience_recall', angle: 'Blue light & motor activation disrupting fragile hippocampal trace', he: 'למה לחישה קולית בעיניים עצומות שומרת פי שניים יותר פרטי חלום מהקלדה', en: 'Why whispering a dream with eyes closed preserves twice as much detail as typing' },
  { id: 'emotional_thermostat_rem', category: 'neuroscience_recall', angle: 'Matthew Walker overnight therapy: stripping adrenaline from memory', he: 'איך שנת החלום מפרקת את עוקץ החרדה מזיכרונות של היום הקודם', en: 'How REM sleep strips raw adrenaline off yesterday’s difficult memories' },
  { id: 'recurring_theme_different_set', category: 'neuroscience_recall', angle: 'Same underlying emotional schema wearing new costumes', he: 'כשאתם חולמים עלילה שונה לגמרי אבל מתעוררים עם אותה תחושה מוכרת', en: 'Different dream plots that leave the exact same waking feeling' },
  { id: 'problem_solving_incubation', category: 'neuroscience_recall', angle: 'Dream incubation: planting one clear question before sleep', he: 'טכניקת הדגירה: איך לשאול שאלה אחת לפני השינה ולקבל כיוון בחלום', en: 'Dream Incubation: how asking one quiet question before bed shapes REM' },
  { id: 'why_generic_dictionaries_fail', category: 'neuroscience_recall', angle: 'Personal associative network vs medieval superstition lists', he: 'למה מילוני חלומות גנריים מטעים ואיך בונים מילון סמלים אישי', en: 'Why generic dream dictionaries fail — and how your brain builds a private lexicon' },

  // 7. lucid_irt
  { id: 'personal_dream_sign_lucidity', category: 'lucid_irt', angle: 'Stephen LaBerge personal Dream Signs for effortless lucid awareness', he: 'איך זיהוי סמל חוזר אחד ביומן פותח את הדלת לחלימה צלולה טבעית', en: 'How spotting your #1 personal Dream Sign unlocks natural lucid dreaming' },
  { id: 'clinical_irt_60_seconds', category: 'lucid_irt', angle: 'Imagery Rehearsal Therapy (IRT) rewriting recurring nightmares', he: 'פרוטוקול 60 השניות לפני השינה שמפסיק סיוט חוזר בתוך שבועיים', en: 'The 60-second clinical IRT bedtime script that stops recurring nightmares' },
  { id: 'turning_around_to_face_chaser', category: 'lucid_irt', angle: 'Gestalt & lucid integration: asking a pursuing figure what it carries', he: 'מה קורה בחלום רדיפה כשעוצרים ומסתובבים לשאול את הדמות מה היא רוצה', en: 'What happens in a chase dream when you stop and ask what it wants' },
  { id: 'reading_text_twice_reality_check', category: 'lucid_irt', angle: 'Instability of printed words in REM as a lucid trigger', he: 'בדיקת המציאות הפשוטה של קריאת שורה פעמיים כדי לדעת שאתם חולמים', en: 'Why looking away from a clock or sentence twice reveals you are dreaming' },
  { id: 'unfinished_dream_continuation', category: 'lucid_irt', angle: 'Waking Gestalt dialogue to complete a cut-off morning dream', he: 'התעוררתם באמצע חלום מרתק? כך משלימים את המסר שלו בערות', en: 'Woke up right before the dream ended? How Gestalt completes the scene' },
  { id: 'false_awakening_loop', category: 'lucid_irt', angle: 'Anticipatory morning anxiety creating simulated morning routines', he: 'התעוררות כוזבת: כשחולמים שכבר קמתם, התארגנתם והתחלתם את היום', en: 'False awakenings: why your brain dreams your entire morning routine' },
  { id: 'sleep_paralysis_calm_exit', category: 'lucid_irt', angle: 'Understanding REM-wake overlap & toe/breath focus to dissolve fear', he: 'מה באמת קורה בגוף בשיתוק שינה ואיך יוצאים ממנו ברוגע תוך שניות', en: 'What actually causes sleep paralysis and the calm 10-second way out' },
  { id: 'transforming_anxiety_dream_ending', category: 'lucid_irt', angle: 'Agency rehearsal changing next week’s stress response', he: 'איך שינוי מודע של סוף חלום מלחיץ משנה גם את הביטחון ביום שלמחרת', en: 'How rewriting one stressful dream ending calms your waking week' },

  // 8. archetypes_jung
  { id: 'jung_shadow_annoying_character', category: 'archetypes_jung', angle: 'The Jungian Shadow disguised as an irritating dream character', he: 'למה הדמות שהכי מעצבנת אתכם בחלום היא לרוב "הצל" היונגיאני שלכם', en: 'Why the most irritating character in your dream is often your Jungian Shadow' },
  { id: 'friendly_wild_animal_threshold', category: 'archetypes_jung', angle: 'Instinctual vitality & befriending untamed energy', he: 'פגישה שקטה בחלום עם חיית בר שלא תוקפת אלא מביטה בכם ברוגע', en: 'Meeting a calm wild animal in a dream that watches you without attacking' },
  { id: 'wise_guide_brief_sentence', category: 'archetypes_jung', angle: 'The Self / Wise Guide archetype distilling intuition into one line', he: 'כשדמות בחלום אומרת לכם משפט קצר אחד שנשאר בראש כל היום', en: 'When a dream figure speaks a single sentence that lingers all morning' },
  { id: 'losing_uniform_or_badge', category: 'archetypes_jung', angle: 'Outgrowing an old social Persona', he: 'לאבד בחלום תג, מדים או תיק עבודה כשאתם לקראת שלב חדש בחיים', en: 'Losing your work bag or uniform in a dream as you outgrow an old role' },
  { id: 'finding_hidden_gold_or_stone', category: 'archetypes_jung', angle: 'Jungian Self symbol found in an ordinary place', he: 'למצוא חפץ נדיר או אבן זוהרת דווקא במקום הכי יומיומי בחלום', en: 'Finding a luminous object in the most ordinary corner of a dream' },
  { id: 'gestalt_every_object_is_you', category: 'archetypes_jung', angle: 'Fritz Perls core principle: speaking as the inanimate object in the dream', he: 'התרגיל של פריץ פרלס: למה החפץ הדומם בחלום חשוב יותר מהאנשים שבו', en: 'Fritz Perls’ secret: why an object in your dream reveals more than the people' },
  { id: 'seasonal_shift_across_30_dreams', category: 'archetypes_jung', angle: 'Longitudinal dream series revealing growth invisible in single nights', he: 'מה יונג גילה כשקרא 30 חלומות של אותו אדם ברצף כמו ספר אחד', en: 'What Jung discovered by reading 30 dreams in sequence like chapters of one book' },
  { id: 'water_depth_progression', category: 'archetypes_jung', angle: 'Tracking symbol evolution from distant water to walking through clear shallows', he: 'כך יודעים שסוגיה רגשית נפתרה לפי האופן שבו המים משתנים מחלום לחלום', en: 'How changing water across your dreams reveals emotional healing over months' }
];

module.exports = {
  CURRICULUM_TOPICS,
  VISUAL_WORLDS,
};
