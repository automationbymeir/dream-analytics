/**
 * lucidSocialEngine.js
 * ---------------------------------------------------------------------------
 * Low-cost, high-craft automated Reels / Shorts / Carousel generator for
 * DreamCoach with triple-layer anti-repetition enforcement:
 *
 *   1. Curriculum & Category Ledger (`social_topic_ledger/{lang}` + `social_posts`):
 *      - Never repeats a `topicId`.
 *      - Never repeats any of the last 3 psychological categories.
 *      - Never repeats any of the last 4 visual worlds.
 *      - Alternates documentary narrator voices (`Aoede`, `Charon`, `Leda`, `Kore`).
 *   2. Negative-Constraint Prompting:
 *      - Injects the last 30 published hooks & insights into Gemini so new
 *        scripts cannot recycle metaphors, statistics, or morning questions.
 *   3. Post-Generation Trigram & Token Jaccard Novelty Verifier:
 *      - Computes similarity against all historical hooks & core insights.
 *      - Automatically rejects and regenerates on a fresh topic if similarity
 *        exceeds 0.28.
 *
 * Cost profile per full narrated 9:16 video:
 *   - 3 medium-format 9:16 stills via `gemini-2.5-flash-image`
 *   - 4 voiceover beats via `gemini-2.5-flash-preview-tts` (pure-Node WAV header)
 *   - 1 Remotion Lambda H.264 render (~25-35s video)
 *   -> ~$0.04 total per published Reel + YouTube Short (zero Veo, zero ElevenLabs).
 */

const admin = require('firebase-admin');
const axios = require('axios');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');
const fetch = require('node-fetch');
const { google } = require('googleapis');
const { renderMediaOnLambda, getRenderProgress } = require('@remotion/lambda/client');
const { logger } = require('firebase-functions');
const { CURRICULUM_TOPICS, VISUAL_WORLDS } = require('./socialCurriculum');
const { postGeminiGenerateContent, getVertexAccessToken } = require('./geminiClient');

function getDb() {
  return admin.firestore();
}
const STORAGE_BUCKET = 'dreamanalysis-39322.firebasestorage.app';
const GEMINI_TEXT_MODEL = 'gemini-2.5-flash';
const GEMINI_IMAGE_MODEL = 'gemini-2.5-flash-image';
const GEMINI_TTS_MODEL = 'gemini-2.5-flash-preview-tts';
const NARRATOR_VOICES = ['Aoede', 'Charon', 'Leda', 'Kore'];

// Shared ambient bed already hosted on DreamCoach production domain (0 ongoing audio cost!)
const AMBIENT_BED_URL = 'https://www.dream-analytics.com/audio/ambient-dawn.m4a';

// ─── Pure-Node 44-byte RIFF PCM WAV encoder (24kHz, 16-bit, Mono) ─────────────

function pcm24kToWavBuffer(pcmBuffer) {
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20);  // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// ─── Similarity & Novelty Verifier ────────────────────────────────────────────

function extractTrigrams(str) {
  const norm = String(str || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const set = new Set();
  if (norm.length < 3) return set;
  for (let i = 0; i <= norm.length - 3; i++) {
    set.add(norm.slice(i, i + 3));
  }
  return set;
}

function jaccardSimilarity(a, b) {
  const setA = extractTrigrams(a);
  const setB = extractTrigrams(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter++;
  }
  return inter / (setA.size + setB.size - inter);
}

function tokenJaccard(a, b) {
  const tokenize = (s) => new Set(
    String(s || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3)
  );
  const setA = tokenize(a);
  const setB = tokenize(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const x of setA) {
    if (setB.has(x)) inter++;
  }
  return inter / (setA.size + setB.size - inter);
}

function checkScriptNovelty(candidate, historyEntries) {
  const candHook = `${candidate.hookMain || ''} ${candidate.hookHighlight || ''}`.trim();
  const candCore = `${candidate.beat2Main || ''} ${candidate.beat3Part1 || ''} ${candidate.selfCheckNote || ''}`.trim();
  const candQuestion = String(candidate.selfCheckNote || '').trim();
  let maxHookSim = 0;
  let maxCoreSim = 0;
  let maxQuestionSim = 0;
  let matchedTopic = null;

  for (const h of historyEntries) {
    const hSim = jaccardSimilarity(candHook, h.hookText || '');
    const cSim = jaccardSimilarity(candCore, h.coreText || '');
    const qSim = candQuestion && h.questionText ? tokenJaccard(candQuestion, h.questionText) : 0;
    if (hSim > maxHookSim) {
      maxHookSim = hSim;
      matchedTopic = h.topicId;
    }
    if (cSim > maxCoreSim) {
      maxCoreSim = cSim;
      matchedTopic = h.topicId;
    }
    if (qSim > maxQuestionSim) {
      maxQuestionSim = qSim;
      matchedTopic = h.topicId;
    }
  }

  const isNovel = maxHookSim <= 0.28 && maxCoreSim <= 0.28 && maxQuestionSim <= 0.32;
  return {
    isNovel,
    maxSimilarity: Number(Math.max(maxHookSim, maxCoreSim, maxQuestionSim).toFixed(3)),
    maxHookSim: Number(maxHookSim.toFixed(3)),
    maxCoreSim: Number(maxCoreSim.toFixed(3)),
    maxQuestionSim: Number(maxQuestionSim.toFixed(3)),
    matchedTopic
  };
}

// ─── Pure Deterministic Category-Balanced Topic Ranker ────────────────────────

const ALL_CATEGORIES = [
  'relationships',
  'body_somatic',
  'spaces_architecture',
  'time_thresholds',
  'nature_elements',
  'neuroscience_recall',
  'lucid_irt',
  'archetypes_jung'
];

function rankTopicsForHistory(topics, history) {
  const usedTopicIds = new Set((history || []).map((h) => h.topicId).filter(Boolean));
  const lastSeenIndexByCat = new Map(ALL_CATEGORIES.map((cat, idx) => [cat, -100 + idx]));
  (history || []).forEach((h, idx) => {
    if (h.category) lastSeenIndexByCat.set(h.category, idx);
  });

  const unusedTopics = topics.filter((t) => !usedTopicIds.has(t.id));
  unusedTopics.sort((a, b) => {
    const scoreA = lastSeenIndexByCat.get(a.category) ?? -50;
    const scoreB = lastSeenIndexByCat.get(b.category) ?? -50;
    return scoreA - scoreB;
  });
  return { unusedTopics, usedTopicIds };
}

// ─── Ledger Reader & Topic Picker ─────────────────────────────────────────────

async function selectUniqueTopicAndWorld(lang) {
  const db = getDb();
  const ledgerRef = db.collection('social_topic_ledger').doc(lang);
  const [ledgerSnap, postsSnap] = await Promise.all([
    ledgerRef.get(),
    db.collection('social_posts')
      .where('language', '==', lang)
      .limit(80)
      .get()
      .catch(() => ({ docs: [] }))
  ]);

  const ledger = ledgerSnap.exists ? ledgerSnap.data() : {};
  const history = Array.isArray(ledger.history) ? ledger.history : [];

  postsSnap.docs.forEach((d) => {
    const data = d.data();
    if (data.hookHeadline && !history.some((h) => h.hookText === data.hookHeadline || (data.topicId && h.topicId === data.topicId))) {
      history.push({
        topicId: data.topicId || d.id,
        category: data.category || '',
        hookText: data.hookHeadline,
        coreText: data.coreInsight || '',
        questionText: data.questionText || ''
      });
    }
  });

  const recentCategories = history.slice(-3).map((h) => h.category).filter(Boolean);
  const recentWorlds = history.slice(-4).map((h) => h.visualWorldId).filter(Boolean);
  const postCounter = Number(ledger.totalPublished || 0);

  const { unusedTopics, usedTopicIds } = rankTopicsForHistory(CURRICULUM_TOPICS, history);

  let selectedTopic = null;
  let backupTopics = [];
  if (unusedTopics.length > 0) {
    selectedTopic = unusedTopics[0];
    // Pick backup topics from distinct categories in case novelty check requests a pivot
    const seenCats = new Set([selectedTopic.category]);
    for (const cand of unusedTopics.slice(1)) {
      if (!seenCats.has(cand.category)) {
        backupTopics.push(cand);
        seenCats.add(cand.category);
        if (backupTopics.length >= 2) break;
      }
    }
  } else {
    // All 64 exhausted after ~5-6 months -> synthesize a brand-new clinical topic via Gemini!
    selectedTopic = await synthesizeFreshCurriculumTopic(lang, usedTopicIds, history, recentCategories);
  }

  // Pick visual world not used in last 4 runs
  const worldCandidates = VISUAL_WORLDS.filter((w) => !recentWorlds.includes(w.id));
  const selectedWorld = (worldCandidates.length > 0 ? worldCandidates : VISUAL_WORLDS)[postCounter % Math.max(1, worldCandidates.length || VISUAL_WORLDS.length)];
  const selectedVoice = NARRATOR_VOICES[postCounter % NARRATOR_VOICES.length];

  // 80% Unbranded Value-First Voiceover Story (4 out of every 5 posts), 20% 3-Lens Product Showcase (every 5th post)
  const format = (postCounter % 5 === 4) ? 'product_3lens' : 'unbranded_story';

  return {
    ledgerRef,
    history,
    usedTopicIds,
    postCounter,
    selectedTopic,
    backupTopics,
    selectedWorld,
    selectedVoice,
    format
  };
}

async function synthesizeFreshCurriculumTopic(lang, usedTopicIds, history, recentCategories) {
  const recentHooks = history.slice(-40).map((h) => `- ${h.hookText}`).join('\n');
  const prompt = `Invent ONE specific, relatable, psychologically rich dream phenomenon or REM sleep insight that is COMPLETELY DIFFERENT from all previously covered topics below.
Avoid categories: ${recentCategories.join(', ')}.
Previously covered hooks (DO NOT overlap):
${recentHooks}

Return STRICT JSON:
{
  "id": "unique_snake_case_slug",
  "category": "one of: relationships, body_somatic, spaces_architecture, time_thresholds, nature_elements, neuroscience_recall, lucid_irt, archetypes_jung",
  "angle": "Specific Jungian, Freudian, Gestalt, or sleep-neuroscience mechanism",
  "he": "תיאור הנושא בעברית",
  "en": "Topic summary in English"
}`;
  const res = await postGeminiGenerateContent({
    modelKind: 'text',
    payload: {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.85, thinkingConfig: { thinkingBudget: 0 } }
    },
    timeoutMs: 30000
  });
  const parsed = JSON.parse(res.data.candidates[0].content.parts[0].text);
  const slug = usedTopicIds.has(parsed.id) ? `${parsed.id}_${Date.now().toString(36)}` : parsed.id;
  return { ...parsed, id: slug };
}

// ─── Script Authoring with Novelty Verification ──────────────────────────────

async function authorVerifiedUnbrandedScript({ lang, topic, backupTopics = [], history }) {
  const isHe = lang === 'he';
  const forbiddenSummary = history
    .slice(-30)
    .map((h) => `• [${h.topicId}] ${h.hookText} -> ${String(h.coreText || '').slice(0, 90)}`)
    .join('\n');

  const candidateTopics = [topic, ...backupTopics];
  for (let attempt = 0; attempt < 3; attempt++) {
    const activeTopic = candidateTopics[Math.min(attempt, candidateTopics.length - 1)] || topic;
    const prompt = `You are a gifted depth-psychology documentary storyteller writing a 25-32 second UNBRANDED organic vertical video script.
Language: ${isHe ? 'Fluent, natural, human Israeli Hebrew (NO em-dashes, NO robotic translationese, NO emojis)' : 'Fluent, warm, editorial English (NO emojis, NO generic AI clichés)'}.

Assigned Topic ID: "${activeTopic.id}"
Topic: "${isHe ? activeTopic.he : activeTopic.en}"
Clinical / Psychological Angle to Teach: "${activeTopic.angle}"

CRITICAL ANTI-REPETITION RULES:
1. Beats 1, 2, and 3 MUST BE 100% UNBRANDED — do NOT mention DreamCoach or any app in Beats 1-3. Deliver pure, memorable psychological value and a concrete morning self-reflection question.
2. NEVER repeat any statistic, metaphor, opening phrasing, or self-check question from these previous videos:
${forbiddenSummary || '(First video in ledger)'}
${attempt > 0 ? '3. IMPORTANT: Your previous draft overlapped with an earlier script. Use completely different vocabulary, opening hook structure, and morning reflection question!' : ''}

Return STRICT JSON with this exact structure:
{
  "voBeat1": "Spoken sentence 1 (4-6 seconds): Immediate relatable hook question or surprising myth-breaker about this exact dream.",
  "hookMain": "First part of on-screen caption for Beat 1 (5-8 words)",
  "hookHighlight": "Highlighted punch phrase of Beat 1 (2-5 words)",

  "voBeat2": "Spoken sentence 2 (5-7 seconds): Explain what most people misunderstand vs what sleep/depth psychology actually sees here.",
  "beat2Eyebrow": "${isHe ? '2-3 מילים (למשל: פסיכולוגיה של החלום)' : '2-3 word uppercase kicker'}",
  "beat2Main": "First part of Beat 2 caption (6-10 words)",
  "beat2Highlight": "Highlighted core truth of Beat 2 (3-5 words)",

  "voBeat3": "Spoken sentences 3-4 (8-10 seconds): Deepen through ${activeTopic.angle} and give the viewer one practical question to ask themselves today.",
  "beat3Eyebrow1": "${isHe ? 'זווית העומק' : 'DEPTH INSIGHT'}",
  "beat3Part1": "Caption for first half of Beat 3 (5-8 words)",
  "beat3Highlight1": "Highlighted phrase (2-5 words)",
  "beat3Eyebrow2": "${isHe ? 'שאלה לעצמכם הבוקר' : 'MORNING SELF-CHECK'}",
  "beat3Part2": "Short lead-in caption (3-7 words)",
  "selfCheckNote": "1 sharp, practical self-reflection question the viewer can use right now (10-16 words)",

  "voOffer": "${isHe ? 'משפט סיום רגוע וטבעי (5-6 שניות) שמזמין לכתוב או להקליט חלום כזה בדרים קואוץ׳ ולקבל שלוש זוויות פסיכולוגיות בחינם.' : 'Calm, natural 6-second closing sentence inviting them to write or whisper their morning dream on DreamCoach for three free psychological perspectives.'}",
  "offerHeadline": "${isHe ? 'כותרת הצעה קצרה ורלוונטית לנושא (4-6 מילים)' : 'Short topic-relevant closing headline (4-7 words)'}",
  "offerBody": "${isHe ? 'כתבו או הקליטו את החלום בבוקר וקבלו פירוש לפי יונג, פרויד וגשטאלט יחד עם איור חלום אישי.' : 'Write or whisper your dream upon waking for a Jungian, Freudian & Gestalt reading plus custom dream art.'}",

  "youtubeTitle": "Compelling Shorts title under 68 chars (no clickbait all-caps, include #Shorts at end)",
  "socialCaption": "Rich 3-4 line social caption summarizing the insight + soft invitation to try 3 free readings at www.dream-analytics.com${isHe ? '/he' : ''} + 5 relevant hashtags"
}`;

    const res = await postGeminiGenerateContent({
      modelKind: 'text',
      payload: {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.78 + attempt * 0.08,
          maxOutputTokens: 2048,
          thinkingConfig: { thinkingBudget: 0 }
        }
      },
      timeoutMs: 45000
    });

    const script = JSON.parse(res.data.candidates[0].content.parts[0].text);
    const novelty = checkScriptNovelty(script, history);
    logger.info(`[lucidSocialEngine] Script attempt ${attempt + 1} for ${activeTopic.id}: isNovel=${novelty.isNovel}, maxSim=${novelty.maxSimilarity}`);
    if (novelty.isNovel) {
      return { script, novelty, finalTopic: activeTopic };
    }
  }
  throw new Error('Novelty verification rejected 3 consecutive drafts; aborting to guarantee zero repetition.');
}

async function authorVerifiedProduct3LensScript({ lang, topic, backupTopics = [], history }) {
  const isHe = lang === 'he';
  const forbiddenSummary = history.slice(-25).map((h) => `• [${h.topicId}] ${h.hookText}`).join('\n');

  const candidateTopics = [topic, ...backupTopics];
  for (let attempt = 0; attempt < 3; attempt++) {
    const activeTopic = candidateTopics[Math.min(attempt, candidateTopics.length - 1)] || topic;
    const prompt = `Write a crisp 16-second 3-Psychologist Dream Comparison Reel script in ${isHe ? 'natural Israeli Hebrew (no em-dashes, no emojis)' : 'editorial English (no emojis)'}.
Topic: "${isHe ? activeTopic.he : activeTopic.en}" (${activeTopic.angle}).
Do NOT repeat any of these previous hooks or metaphors:
${forbiddenSummary || '(None)'}

Return STRICT JSON:
{
  "hookEyebrow": "${isHe ? 'חלום נפוץ · 3 זוויות עומק' : 'COMMON DREAM · 3 CLINICAL LENSES'}",
  "hookHeadline": "First 2-4 words of hook question",
  "hookAccentWord": "Key dream motif question mark (2-4 words)",
  "hookSub": "1 short line inviting them to compare 3 schools of psychology",
  "act2Title": "Short title for the 3 lenses comparison",
  "jungText": "Jungian interpretation in 16-22 words",
  "freudText": "Freudian / day-residue interpretation in 16-22 words",
  "gestaltText": "First-person voice speaking AS the dream symbol in quotes + 1 short question (16-22 words)",
  "composerDraft": "Realistic first-person dream sentence matching this topic (12-16 words)",
  "ctaHeadline": "${isHe ? 'מה החלום מהלילה מספר עליכם?' : 'Decode What Your Night Is Saying'}",
  "ctaSub": "${isHe ? 'כתבו או הקליטו בבוקר · 3 פירושי עומק ואיור אישי בחינם' : 'Voice or text morning journal · 3 free depth readings/mo'}",
  "youtubeTitle": "Compelling Shorts title under 68 chars ending with #Shorts",
  "socialCaption": "Engaging caption comparing Jung, Freud & Gestalt on this dream + www.dream-analytics.com${isHe ? '/he' : ''} + 5 hashtags"
}`;

    const res = await postGeminiGenerateContent({
      modelKind: 'text',
      payload: {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.75 + attempt * 0.08, thinkingConfig: { thinkingBudget: 0 } }
      },
      timeoutMs: 40000
    });
    const script = JSON.parse(res.data.candidates[0].content.parts[0].text);
    const novelty = checkScriptNovelty({
      hookMain: script.hookHeadline,
      hookHighlight: script.hookAccentWord,
      beat2Main: script.jungText,
      beat3Part1: script.gestaltText,
      selfCheckNote: script.composerDraft
    }, history);
    if (novelty.isNovel) {
      return { script, novelty, finalTopic: activeTopic };
    }
  }
  throw new Error('Novelty verification rejected 3 consecutive 3-lens drafts; aborting to guarantee zero repetition.');
}

// ─── Storage Uploaders for Generated Plates & Gemini TTS WAVs ─────────────────

async function uploadBufferToFirebaseStorage(buffer, destPath, contentType) {
  const bucket = admin.storage().bucket(STORAGE_BUCKET);
  const file = bucket.file(destPath);
  const token = crypto.randomUUID();
  await file.save(buffer, {
    resumable: false,
    metadata: {
      contentType,
      cacheControl: 'public, max-age=604800',
      metadata: { firebaseStorageDownloadTokens: token }
    }
  });
  await file.makePublic().catch(() => {});
  return `https://firebasestorage.googleapis.com/v0/b/${STORAGE_BUCKET}/o/${encodeURIComponent(destPath)}?alt=media&token=${token}`;
}

const IMAGE_SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
];

const SYMBOL_DEEP_LINK_RULES = [
  { slug: 'teeth-falling-out', rx: /\b(teeth|tooth|dental|crumbling)\b/i },
  { slug: 'dreaming-about-an-ex', rx: /\b(ex\b|former partner|old flame|breakup)/i },
  { slug: 'hidden-rooms-in-house', rx: /\b(hidden room|extra room|secret room|unseen wing|attic)/i },
  { slug: 'being-chased', rx: /\b(chased|pursuer|running away|pursuit)/i },
  { slug: 'falling', rx: /\b(falling|free[- ]?fall|hypnic|cliff|ledge)\b/i },
  { slug: 'flying', rx: /\b(flying|floating|levitat|gliding)\b/i },
  { slug: 'ocean-and-tidal-waves', rx: /\b(tidal|tsunami|ocean|giant wave|sea wave)/i },
  { slug: 'failing-brakes-out-of-control-car', rx: /\b(brake|back seat|steering|out of control car)/i },
  { slug: 'elevator-falling-or-rising', rx: /\b(elevator|lift)\b/i },
  { slug: 'missing-flight-or-train', rx: /\b(missed flight|missing flight|departing train|missed train|airport)/i },
  { slug: 'paralysis-or-losing-voice', rx: /\b(scream|voice|paralys|mute|frozen)/i },
  { slug: 'deceased-loved-one', rx: /\b(deceased|visitation|departed|late parent|grief)/i },
  { slug: 'pregnancy-and-birth', rx: /\b(pregnan|birth|labor)\b/i },
  { slug: 'baby-or-lost-child', rx: /\b(baby|newborn|infant|forgotten child)\b/i },
  { slug: 'lost-phone-or-broken-screen', rx: /\b(phone|dial|texting|screen)\b/i },
  { slug: 'doors-and-keys', rx: /\b(door|key|lock|threshold)\b/i },
  { slug: 'stairs-and-bridges', rx: /\b(stair|bridge)\b/i },
  { slug: 'unprepared-for-exam', rx: /\b(exam|test|school|classroom)\b/i },
  { slug: 'naked-in-public', rx: /\b(naked|unclothed|exposed in public)\b/i },
  { slug: 'snake', rx: /\b(snake|serpent)\b/i },
  { slug: 'dog', rx: /\b(dog|puppy)\b/i },
  { slug: 'cat', rx: /\b(cat|kitten)\b/i },
  { slug: 'fire-and-burning-house', rx: /\b(fire|burning|smoke|flame)\b/i },
  { slug: 'drowning-or-underwater', rx: /\b(underwater|drown|submerg)\b/i },
  { slug: 'clear-vs-murky-water', rx: /\b(clear water|murky water|flooded|plumbing|water)\b/i },
  { slug: 'childhood-home', rx: /\b(childhood home|old house|family house)\b/i },
  { slug: 'broken-glass-or-mirror', rx: /\b(mirror|broken glass|reflection)\b/i },
  { slug: 'hair-loss-or-cutting', rx: /\b(hair)\b/i },
  { slug: 'late-for-important-event', rx: /\b(running late|late for)\b/i },
  { slug: 'partner-cheating', rx: /\b(cheating|infidelity|betrayal)\b/i },
  { slug: 'wedding-or-commitment', rx: /\b(wedding|marriag|bride|groom)\b/i },
  { slug: 'money-gold-or-lost-wallet', rx: /\b(wallet|money|coins|passport)\b/i },
  { slug: 'clothes-and-shoes', rx: /\b(shoes|barefoot|wrong clothes|wardrobe)\b/i },
  { slug: 'hospital-or-healing', rx: /\b(hospital|wound|healing)\b/i },
  { slug: 'losing-way-or-maze', rx: /\b(lost in|maze|labyrinth)\b/i },
  { slug: 'storm-and-lightning', rx: /\b(storm|lightning|thunder)\b/i },
  { slug: 'dark-forest-or-night-path', rx: /\b(forest|woods|night path)\b/i },
  { slug: 'birds-and-owls', rx: /\b(bird|owl|wing)\b/i },
  { slug: 'spiders-and-insects', rx: /\b(spider|insect|web)\b/i },
  { slug: 'death-and-ending', rx: /\b(symbolic death|ending)\b/i },
  { slug: 'earthquake-or-collapsing-ground', rx: /\b(earthquake|collapsing ground)\b/i },
  { slug: 'stranger-or-shadow-figure', rx: /\b(shadow|stranger|archetype)\b/i },
];

function resolveSymbolDeepLink(topic, lang) {
  const hay = `${topic?.id || ''} ${topic?.en || ''} ${topic?.angle || ''}`.replace(/_/g, ' ');
  const prefix = lang === 'he' ? 'https://www.dream-analytics.com/he/symbols' : 'https://www.dream-analytics.com/symbols';
  for (const rule of SYMBOL_DEEP_LINK_RULES) {
    if (rule.rx.test(hay)) return `${prefix}/${rule.slug}/`;
  }
  return `${prefix}/`;
}

async function generateVerticalPlate(prompt, runId, idx, cleanWorldFallbackPrompt = '') {
  const promptsToTry = [
    `Vertical 9:16 editorial architectural & atmospheric fine-art photography, calm natural morning light, no people in distress, no text, no watermarks. ${prompt}`,
  ];
  if (cleanWorldFallbackPrompt) {
    promptsToTry.push(
      `Vertical 9:16 calm surreal architectural & nature photography at dawn, museum fine-art aesthetic, no text, no watermarks. ${cleanWorldFallbackPrompt}`
    );
  }

  for (const candidatePrompt of promptsToTry) {
    try {
      const res = await postGeminiGenerateContent({
        modelKind: 'image',
        payload: {
          contents: [{ role: 'user', parts: [{ text: candidatePrompt }] }],
          safetySettings: IMAGE_SAFETY_SETTINGS,
          generationConfig: {
            responseModalities: ['IMAGE'],
            imageConfig: { aspectRatio: '9:16' }
          }
        },
        timeoutMs: 55000
      });
      const part = (res.data?.candidates?.[0]?.content?.parts || []).find((p) => p.inlineData?.data);
      if (part) {
        const mime = part.inlineData.mimeType || 'image/png';
        const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : 'png';
        const buf = Buffer.from(part.inlineData.data, 'base64');
        return uploadBufferToFirebaseStorage(buf, `social-renders/${runId}/plate_${idx}.${ext}`, mime);
      }
    } catch (err) {
      logger.warn(`[lucidSocialEngine] gemini-2.5-flash-image attempt failed on plate ${idx}: ${err.message}`);
    }
  }

  // Secondary Vertex AI Imagen 3 (9:16) fallback so image safety filters never abort a scheduled Reel
  const fallbackText = cleanWorldFallbackPrompt || prompt.replace(/^Subtle symbolic connection to:[^.]+\.\s*/i, '');
  const token = await getVertexAccessToken();
  const imagenRes = await axios.post(
    'https://us-central1-aiplatform.googleapis.com/v1/projects/dreamanalysis-39322/locations/us-central1/publishers/google/models/imagen-3.0-generate-002:predict',
    {
      instances: [{
        prompt: `Vertical 9:16 serene fine-art architectural and coastal dawn photography, natural film grain, no text, no watermarks. ${fallbackText}`
      }],
      parameters: {
        sampleCount: 1,
        aspectRatio: '9:16',
        safetySetting: 'block_only_high',
        personGeneration: 'allow_adult'
      }
    },
    {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      timeout: 55000
    }
  );
  const pred = imagenRes.data?.predictions?.[0];
  if (!pred?.bytesBase64Encoded) {
    throw new Error('No image returned by gemini-2.5-flash-image or Vertex Imagen 3 fallback');
  }
  const mime = pred.mimeType || 'image/png';
  const ext = mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : 'png';
  const buf = Buffer.from(pred.bytesBase64Encoded, 'base64');
  return uploadBufferToFirebaseStorage(buf, `social-renders/${runId}/plate_${idx}.${ext}`, mime);
}

async function generateGeminiTtsWav(text, voiceName, runId, beatIdx) {
  const res = await postGeminiGenerateContent({
    modelKind: 'tts',
    payload: {
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } }
      }
    },
    timeoutMs: 45000
  });
  const inline = res.data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) throw new Error(`Gemini TTS returned empty audio for beat ${beatIdx}`);
  const pcmBuf = Buffer.from(inline.data, 'base64');
  const durationSeconds = pcmBuf.length / (24000 * 2);
  const wavBuf = pcm24kToWavBuffer(pcmBuf);
  const url = await uploadBufferToFirebaseStorage(wavBuf, `social-renders/${runId}/vo_${beatIdx}.wav`, 'audio/wav');
  return { url, durationSeconds };
}

// ─── Remotion Lambda Render & Social Publishers ───────────────────────────────

async function renderOnRemotionLambda(composition, inputProps) {
  const serveUrl = (process.env.DREAM_REMOTION_SERVE_URL || '').trim();
  const functionName = (process.env.DREAM_REMOTION_FUNCTION_NAME || 'remotion-render-4-0-452-mem3008mb-disk2048mb-900sec').trim();
  if (!serveUrl) throw new Error('DREAM_REMOTION_SERVE_URL is not configured');

  if (process.env.REMOTION_AWS_ACCESS_KEY_ID) {
    process.env.REMOTION_AWS_ACCESS_KEY_ID = process.env.REMOTION_AWS_ACCESS_KEY_ID.trim();
  }
  if (process.env.REMOTION_AWS_SECRET_ACCESS_KEY) {
    process.env.REMOTION_AWS_SECRET_ACCESS_KEY = process.env.REMOTION_AWS_SECRET_ACCESS_KEY.trim();
  }

  const { renderId, bucketName } = await renderMediaOnLambda({
    region: 'us-east-1',
    functionName,
    serveUrl,
    composition,
    inputProps,
    codec: 'h264',
    imageFormat: 'jpeg',
    maxRetries: 2,
    privacy: 'public',
    framesPerLambda: 220,
  });

  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    const prog = await getRenderProgress({ renderId, bucketName, functionName, region: 'us-east-1' });
    if (prog.fatalErrorEncountered) {
      throw new Error(`Remotion Lambda fatal error: ${prog.errors?.[0]?.message || 'unknown'}`);
    }
    if (prog.done) return prog.outputFile;
  }
  throw new Error('Remotion Lambda render timed out');
}

async function publishToYouTubeShorts({ videoUrl, title, description, lang }) {
  const secretPath = path.join(__dirname, '..', 'dreamcoach_yt_secret.json');
  const tokenPath = path.join(__dirname, '..', 'dreamcoach_yt_tokens.json');
  if (!fs.existsSync(secretPath) || !fs.existsSync(tokenPath)) {
    throw new Error('YouTube OAuth files missing');
  }
  const secrets = JSON.parse(fs.readFileSync(secretPath, 'utf8'));
  const tokens = JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
  const cfg = secrets.web || secrets.installed;
  const oauth2 = new google.auth.OAuth2(cfg.client_id, cfg.client_secret, cfg.redirect_uris[0]);
  oauth2.setCredentials(tokens);
  const youtube = google.youtube({ version: 'v3', auth: oauth2 });

  const tmpPath = path.join(os.tmpdir(), `dc-short-${Date.now()}.mp4`);
  const videoRes = await fetch(videoUrl);
  fs.writeFileSync(tmpPath, await videoRes.buffer());

  try {
    const res = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: {
          title: String(title || 'Dream Psychology #Shorts').slice(0, 95),
          description,
          defaultLanguage: lang,
          defaultAudioLanguage: lang,
          tags: lang === 'he'
            ? ['חלומות', 'פירוש חלומות', 'פסיכולוגיה', 'שינה', 'יונג', 'DreamCoach', 'Shorts']
            : ['dreams', 'dream psychology', 'sleep science', 'Carl Jung', 'Gestalt', 'DreamCoach', 'Shorts'],
          categoryId: '27' // Education
        },
        status: { privacyStatus: 'public', selfDeclaredMadeForKids: false }
      },
      media: { mimeType: 'video/mp4', body: fs.createReadStream(tmpPath) }
    });
    return { videoId: res.data.id, url: `https://www.youtube.com/shorts/${res.data.id}` };
  } finally {
    try { fs.unlinkSync(tmpPath); } catch (_) {}
  }
}

async function publishToInstagramReels({ videoUrl, caption }) {
  const igUserId = (process.env.DREAM_IG_USER_ID || '').trim();
  const token = (process.env.DREAM_IG_ACCESS_TOKEN || '').trim();
  if (!igUserId || !token) {
    return { skipped: true, reason: 'IG credentials not set' };
  }
  const containerRes = await fetch(`https://graph.facebook.com/v20.0/${igUserId}/media`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ media_type: 'REELS', video_url: videoUrl, caption, access_token: token, share_to_feed: true })
  });
  const container = await containerRes.json();
  if (container.error) throw new Error(`IG container error: ${JSON.stringify(container.error)}`);

  const creationId = container.id;
  for (let i = 0; i < 36; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    const stRes = await fetch(`https://graph.facebook.com/v20.0/${creationId}?fields=status_code&access_token=${token}`);
    const st = await stRes.json();
    if (st.status_code === 'FINISHED') break;
    if (st.status_code === 'ERROR') throw new Error('IG Reels media processing failed');
  }

  const pubRes = await fetch(`https://graph.facebook.com/v20.0/${igUserId}/media_publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ creation_id: creationId, access_token: token })
  });
  const pub = await pubRes.json();
  if (pub.error) throw new Error(`IG publish error: ${JSON.stringify(pub.error)}`);
  return { postId: pub.id, url: `https://www.instagram.com/reel/${pub.id}/` };
}

// ─── Main Orchestrator ────────────────────────────────────────────────────────

async function runLucidSocialPost({
  language = 'he',
  forceFormat = null,
  dryRun = false,
  skipPublish = false,
  trigger = 'scheduled'
} = {}) {
  const lang = language === 'en' ? 'en' : 'he';
  const isHe = lang === 'he';
  const runId = `${Date.now()}-lucid-${lang}`;

  // 1. Select guaranteed-unseen topic, non-repeating category, visual world & voice
  const selection = await selectUniqueTopicAndWorld(lang);
  const {
    ledgerRef,
    history,
    postCounter,
    selectedTopic: initialTopic,
    backupTopics,
    selectedWorld,
    selectedVoice
  } = selection;
  const format = forceFormat || selection.format;

  logger.info(`[lucidSocialEngine] Run ${runId} | topic=${initialTopic.id} | cat=${initialTopic.category} | world=${selectedWorld.id} | format=${format} | dryRun=${dryRun}`);

  let scriptBundle;
  if (format === 'product_3lens') {
    scriptBundle = await authorVerifiedProduct3LensScript({ lang, topic: initialTopic, backupTopics, history });
  } else {
    scriptBundle = await authorVerifiedUnbrandedScript({ lang, topic: initialTopic, backupTopics, history });
  }
  const { script, novelty, finalTopic } = scriptBundle;
  const selectedTopic = finalTopic || initialTopic;

  const hookSummary = format === 'product_3lens'
    ? `${script.hookHeadline} ${script.hookAccentWord}`.trim()
    : `${script.hookMain} ${script.hookHighlight}`.trim();
  const coreSummary = format === 'product_3lens'
    ? `${script.jungText} ${script.gestaltText}`.trim()
    : `${script.beat2Main} ${script.beat2Highlight} ${script.selfCheckNote}`.trim();
  const questionText = format === 'product_3lens'
    ? String(script.composerDraft || '').trim()
    : String(script.selfCheckNote || '').trim();

  // Persist topic ledger update immediately so even concurrent or dry-run tests advance cleanly when commitLedger !== false
  const newLedgerEntry = {
    topicId: selectedTopic.id,
    category: selectedTopic.category,
    visualWorldId: selectedWorld.id,
    voice: selectedVoice,
    format,
    hookText: hookSummary,
    coreText: coreSummary,
    questionText,
    noveltyMaxSim: novelty.maxSimilarity,
    createdAt: new Date().toISOString()
  };

  if (dryRun) {
    // In dryRun mode, verify script & novelty + optionally persist if requested, without spending Lambda/publish quota
    return {
      success: true,
      dryRun: true,
      runId,
      language: lang,
      format,
      topic: selectedTopic,
      visualWorldId: selectedWorld.id,
      voice: selectedVoice,
      novelty,
      hookSummary,
      coreSummary,
      questionText,
      script
    };
  }

  const logRef = getDb().collection('social_posts').doc(runId);
  await logRef.set({
    runId,
    site: 'dream-analytics',
    language: lang,
    trigger,
    format,
    topicId: selectedTopic.id,
    category: selectedTopic.category,
    visualWorldId: selectedWorld.id,
    voice: selectedVoice,
    hookHeadline: hookSummary,
    coreInsight: coreSummary,
    questionText,
    noveltyMaxSim: novelty.maxSimilarity,
    status: 'generating_assets',
    createdAt: new Date().toISOString()
  });

  try {
    let compositionId;
    let inputProps;

    if (format === 'unbranded_story') {
      // Generate 3 vertical 9:16 plates + 4 Gemini TTS WAV beats in parallel!
      const topicMood = `Subtle symbolic connection to: ${selectedTopic.en}. `;
      const [plate1, plate2, plate3, vo1, vo2, vo3, vo4] = await Promise.all([
        generateVerticalPlate(topicMood + selectedWorld.shots[0], runId, 1, selectedWorld.shots[0]),
        generateVerticalPlate(topicMood + selectedWorld.shots[1], runId, 2, selectedWorld.shots[1]),
        generateVerticalPlate(topicMood + selectedWorld.shots[2], runId, 3, selectedWorld.shots[2]),
        generateGeminiTtsWav(script.voBeat1, selectedVoice, runId, 1),
        generateGeminiTtsWav(script.voBeat2, selectedVoice, runId, 2),
        generateGeminiTtsWav(script.voBeat3, selectedVoice, runId, 3),
        generateGeminiTtsWav(script.voOffer, selectedVoice, runId, 4),
      ]);

      const fps = 30;
      const b1End = Math.ceil((vo1.durationSeconds + 0.35) * fps);
      const b2End = b1End + Math.ceil((vo2.durationSeconds + 0.35) * fps);
      const b3DurFrames = Math.ceil((vo3.durationSeconds + 0.45) * fps);
      const b3End = b2End + b3DurFrames;
      const totalFrames = b3End + Math.ceil((vo4.durationSeconds + 0.7) * fps);
      const b3Mid = Math.floor(b3DurFrames * 0.48);

      compositionId = isHe ? 'UnbrandedValueReelHe' : 'UnbrandedValueReelEn';
      inputProps = {
        language: lang,
        totalFrames,
        beats: [
          {
            startFrame: 0,
            endFrame: b1End,
            voFile: vo1.url,
            imageFile: plate1,
            zoomDirection: 'in',
            captions: [{ fromOffset: 0, toOffset: b1End, mainText: script.hookMain, highlightText: script.hookHighlight }]
          },
          {
            startFrame: b1End,
            endFrame: b2End,
            voFile: vo2.url,
            imageFile: plate2,
            zoomDirection: 'out',
            captions: [{
              fromOffset: 0,
              toOffset: b2End - b1End,
              eyebrow: script.beat2Eyebrow,
              mainText: script.beat2Main,
              highlightText: script.beat2Highlight
            }]
          },
          {
            startFrame: b2End,
            endFrame: b3End,
            voFile: vo3.url,
            imageFile: plate3,
            zoomDirection: 'in',
            captions: [
              {
                fromOffset: 0,
                toOffset: b3Mid,
                eyebrow: script.beat3Eyebrow1,
                mainText: script.beat3Part1,
                highlightText: script.beat3Highlight1
              },
              {
                fromOffset: b3Mid + 1,
                toOffset: b3DurFrames,
                eyebrow: script.beat3Eyebrow2,
                mainText: script.beat3Part2,
                selfCheckNote: script.selfCheckNote
              }
            ]
          }
        ],
        offerStartFrame: b3End,
        offerVoFile: vo4.url,
        offerHeadline: script.offerHeadline,
        offerBody: script.offerBody,
        offerBadge: isHe ? '3 פירושי עומק בחינם מדי חודש ←' : '3 Free Depth Readings Every Month →',
        offerDomain: isHe ? 'www.dream-analytics.com/he' : 'www.dream-analytics.com'
      };
    } else {
      // 16s 3-Psychologist Product Showcase format
      const plate1 = await generateVerticalPlate(
        `Subtle symbolic connection to: ${selectedTopic.en}. ` + selectedWorld.shots[0],
        runId,
        1,
        selectedWorld.shots[0]
      );
      compositionId = isHe ? 'LucidSocialReelHe' : 'LucidSocialReelEn';
      inputProps = {
        language: lang,
        hookEyebrow: script.hookEyebrow,
        hookHeadline: script.hookHeadline,
        hookAccentWord: script.hookAccentWord,
        hookSub: script.hookSub,
        heroImageFile: plate1,
        act2Title: script.act2Title,
        cards: [
          {
            tag: isHe ? '01 · קארל יונג (ארכיטיפים)' : '01 · CARL JUNG · ARCHETYPES',
            accent: '#2E466E',
            avatarFile: 'jung.png',
            text: script.jungText
          },
          {
            tag: isHe ? '02 · זיגמונד פרויד (הרובד הסמוי)' : '02 · SIGMUND FREUD · LATENT WISH',
            accent: '#C4684F',
            avatarFile: 'freud.png',
            text: script.freudText
          },
          {
            tag: isHe ? '03 · קול הסמל (דיאלוג גשטאלט)' : '03 · LIVE GESTALT VOICE',
            accent: '#9DC0DF',
            avatarFile: 'logo-crescent.png',
            text: script.gestaltText
          }
        ],
        composerDraft: script.composerDraft,
        composerBtn: isHe ? 'פירוש החלום ←' : 'Reflect on Dream →',
        ctaHeadline: script.ctaHeadline,
        ctaSub: script.ctaSub,
        ctaDomain: isHe ? 'dream-analytics.com/he' : 'dream-analytics.com'
      };
    }

    await logRef.update({ status: 'rendering_video', compositionId });
    const videoUrl = await renderOnRemotionLambda(compositionId, inputProps);
    await logRef.update({ status: 'rendered', videoUrl });

    // Commit permanent anti-repetition ledger now that assets & render succeeded
    const updatedHistory = [...history.slice(-140), newLedgerEntry];
    await ledgerRef.set({
      language: lang,
      totalPublished: postCounter + 1,
      lastTopicId: selectedTopic.id,
      lastCategory: selectedTopic.category,
      updatedAt: new Date().toISOString(),
      history: updatedHistory
    }, { merge: true });

    const symbolDeepLink = resolveSymbolDeepLink(selectedTopic, lang);
    const homeDeepLink = isHe ? 'https://www.dream-analytics.com/he/' : 'https://www.dream-analytics.com/';
    const youtubeSeoFooter = isHe
      ? `\n\nמדריך פסיכולוגי מלא לסמל החלום: ${symbolDeepLink}\nיומן חלומות בוקר (3 פירושים בחינם מדי חודש): ${homeDeepLink}`
      : `\n\nFull psychological symbol guide: ${symbolDeepLink}\nMorning Dream Journal (3 free readings/mo): ${homeDeepLink}`;
    const igSeoLine = isHe
      ? `\nמדריך הסמלים המלא: ${symbolDeepLink.replace('https://', '')}`
      : `\nSymbol Atlas guide: ${symbolDeepLink.replace('https://', '')}`;

    const publishResults = {};
    if (!skipPublish) {
      try {
        publishResults.youtube = await publishToYouTubeShorts({
          videoUrl,
          title: script.youtubeTitle,
          description: `${script.socialCaption}${youtubeSeoFooter}`,
          lang
        });
      } catch (ytErr) {
        logger.error('[lucidSocialEngine] YouTube publish error:', ytErr.message);
        publishResults.youtube = { error: ytErr.message };
      }

      try {
        publishResults.instagram = await publishToInstagramReels({
          videoUrl,
          caption: `${script.socialCaption}${igSeoLine}`
        });
      } catch (igErr) {
        logger.error('[lucidSocialEngine] Instagram publish error:', igErr.message);
        publishResults.instagram = { error: igErr.message };
      }
    }

    await logRef.update({
      status: 'success',
      skipPublish,
      results: publishResults,
      completedAt: new Date().toISOString()
    });

    return {
      success: true,
      runId,
      language: lang,
      format,
      topicId: selectedTopic.id,
      category: selectedTopic.category,
      novelty,
      videoUrl,
      results: publishResults
    };
  } catch (err) {
    logger.error('[lucidSocialEngine] Failed:', err);
    await logRef.update({
      status: 'error',
      error: err.message || String(err),
      completedAt: new Date().toISOString()
    });
    throw err;
  }
}

module.exports = {
  runLucidSocialPost,
  checkScriptNovelty,
  rankTopicsForHistory,
};
