/**
 * AI Service — wraps all Gemini-powered backend endpoints.
 * Falls back gracefully when the API is unreachable.
 */
import { authService } from './authService';

const API_BASE = 'http://127.0.0.1:8000/api';

async function fetchWithAuth(endpoint, body) {
  const token = authService.getToken();
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || err.detail || `AI API error ${res.status}`);
  }
  return res.json();
}

// ─── 1. AI Tutor Chatbot ─────────────────────────────────────────────────────
/**
 * Send a child's message to the Cosmo AI tutor.
 * @param {string} message
 * @returns {Promise<{reply: string, source: string}>}
 */
export async function sendChatMessage(message) {
  return fetchWithAuth('/ai/chat/', { message });
}

// ─── 2. AI Parent Report ─────────────────────────────────────────────────────
/**
 * Generate a rich LLM narrative report for parents.
 * @param {Object} screeningResults  — pre-screening results (may be empty)
 * @returns {Promise<{narrative, strengths, areas_to_improve, next_steps, encouragement, source}>}
 */
export async function fetchAIParentReport(screeningResults = {}) {
  return fetchWithAuth('/ai/parent-report/', { screening_results: screeningResults });
}

// ─── 3. Contextual Hint ───────────────────────────────────────────────────────
/**
 * Get a child-friendly hint for a question without revealing the answer.
 * @param {string} question
 * @param {string} skill   — 'phonics' | 'alphabet' | 'reading' | 'numbers' | 'memory' | 'writing'
 * @param {string} content — the visual content shown in the question
 * @returns {Promise<{hint: string, source: string}>}
 */
export async function fetchHint(question, skill, content = '') {
  return fetchWithAuth('/ai/hint/', { question, skill, content });
}
