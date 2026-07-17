"""
Gemini AI helper — wraps google-generativeai with safe fallbacks.
All prompts go through call_gemini(); if the API key is missing,
quota is exceeded, or the call fails, the function returns None
so callers fall back to their rule-based responses.
"""
import os
import google.generativeai as genai
from django.conf import settings

_model = None

# Models to try in order — first one that works for this account is used
_MODEL_CANDIDATES = [
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-flash-latest',
    'gemini-2.0-flash-001',
]


def _get_model():
    """Lazily initialize the Gemini model once, trying candidates in order."""
    global _model
    if _model is not None:
        return _model

    api_key = getattr(settings, 'GEMINI_API_KEY', None) or os.environ.get('GEMINI_API_KEY')
    if not api_key:
        return None

    genai.configure(api_key=api_key)

    for name in _MODEL_CANDIDATES:
        try:
            candidate = genai.GenerativeModel(name)
            # Quick probe — list_models is cheap
            candidate.generate_content(
                'hi',
                generation_config=genai.types.GenerationConfig(max_output_tokens=5),
            )
            _model = candidate
            print(f'[Gemini] Using model: {name}')
            return _model
        except Exception as e:
            err = str(e)
            if '429' in err or 'quota' in err.lower():
                # Quota hit — the key is valid, just rate-limited; cache first candidate
                _model = genai.GenerativeModel(_MODEL_CANDIDATES[0])
                print(f'[Gemini] Quota hit on probe ({name}), will retry on requests.')
                return _model
            # Model not available for this account — try next
            print(f'[Gemini] Model {name} unavailable: {err[:80]}')

    return None


def call_gemini(prompt: str, max_tokens: int = 512) -> str | None:
    """
    Send a prompt to Gemini and return the text response.
    Returns None if the API key is absent, quota is exceeded, or the call fails.
    """
    model = _get_model()
    if model is None:
        return None
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                max_output_tokens=max_tokens,
                temperature=0.7,
            )
        )
        return response.text.strip()
    except Exception as exc:
        err = str(exc)
        if '429' in err or 'quota' in err.lower():
            print('[Gemini] Quota exceeded — using fallback response.')
        else:
            print(f'[Gemini] Error: {exc}')
        return None
