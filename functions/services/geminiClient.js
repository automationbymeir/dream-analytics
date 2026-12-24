/**
 * geminiClient.js
 * ---------------------------------------------------------------------------
 * Unified Gemini client for DreamCoach Cloud Functions (`dreamanalysis-39322`).
 * Automatically fails over from Google AI Studio (`GEMINI_API_KEY`) to
 * Google Cloud Vertex AI (`aiplatform.googleapis.com` via instance metadata OAuth)
 * whenever AI Studio prepayment credits are depleted (`HTTP 402`), rate-limited (`429`),
 * or unavailable — guaranteeing uninterrupted Dream Reflections, Illustrations,
 * Audio Transcription, and Automated Instagram/YouTube Reels.
 */

const axios = require('axios');

const GCP_PROJECT = 'dreamanalysis-39322';

const ENDPOINTS = {
  text: {
    studioUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    vertexUrl: `https://aiplatform.googleapis.com/v1beta1/projects/${GCP_PROJECT}/locations/global/publishers/google/models/gemini-3-flash-preview:generateContent`,
  },
  image: {
    studioUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
    vertexUrl: `https://us-central1-aiplatform.googleapis.com/v1beta1/projects/${GCP_PROJECT}/locations/us-central1/publishers/google/models/gemini-2.5-flash-image:generateContent`,
  },
  tts: {
    studioUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent',
    vertexUrl: `https://us-central1-aiplatform.googleapis.com/v1beta1/projects/${GCP_PROJECT}/locations/us-central1/publishers/google/models/gemini-2.5-flash-preview-tts:generateContent`,
  },
};

let cachedGcpToken = null;
let cachedGcpTokenExpiresAt = 0;
let studioCooldownUntil = 0;

async function getVertexAccessToken() {
  const now = Date.now();
  if (cachedGcpToken && now < cachedGcpTokenExpiresAt) {
    return cachedGcpToken;
  }
  const res = await axios.get(
    'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
    { headers: { 'Metadata-Flavor': 'Google' }, timeout: 8000 }
  );
  const token = res.data?.access_token;
  const expiresInSec = Number(res.data?.expires_in || 3000);
  if (!token) throw new Error('Failed to retrieve GCP metadata access token for Vertex AI');
  cachedGcpToken = token;
  cachedGcpTokenExpiresAt = now + Math.max(60, expiresInSec - 300) * 1000;
  return token;
}

function normalizeVertexPayload(payload) {
  const cloned = { ...payload };
  if (Array.isArray(cloned.contents)) {
    cloned.contents = cloned.contents.map((c) => ({
      role: c.role || 'user',
      ...c,
    }));
  }
  if (cloned.systemInstruction && !cloned.systemInstruction.role) {
    cloned.systemInstruction = {
      role: 'system',
      ...cloned.systemInstruction,
    };
  }
  return cloned;
}

async function postGeminiGenerateContent({ modelKind = 'text', payload, timeoutMs = 60000 }) {
  const spec = ENDPOINTS[modelKind] || ENDPOINTS.text;
  const normalizedPayload = normalizeVertexPayload(payload);
  const studioKey = (process.env.GEMINI_API_KEY || '').trim();

  if (studioKey && Date.now() >= studioCooldownUntil) {
    try {
      return await axios.post(
        `${spec.studioUrl}?key=${studioKey}`,
        normalizedPayload,
        { headers: { 'Content-Type': 'application/json' }, timeout: timeoutMs }
      );
    } catch (studioErr) {
      const status = studioErr.response?.status;
      const errMsg = studioErr.response?.data?.error?.message || studioErr.message;
      console.warn(`[geminiClient/${modelKind}] AI Studio failed (HTTP ${status || 'ERR'}): ${errMsg} -> falling over to Vertex AI`);
      if (status === 402 || status === 403) {
        // Skip depleted AI Studio key for 60 minutes in this warm container
        studioCooldownUntil = Date.now() + 60 * 60 * 1000;
      }
    }
  }

  const token = await getVertexAccessToken();
  return axios.post(
    spec.vertexUrl,
    normalizedPayload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      timeout: timeoutMs,
    }
  );
}

module.exports = {
  postGeminiGenerateContent,
  getVertexAccessToken,
};
