"""
AI Coach views — three endpoints:

  POST /api/ai/chat/          — child-facing AI tutor chatbot
  POST /api/ai/parent-report/ — LLM-generated parent narrative report
  POST /api/ai/hint/          — contextual hint for a question/activity
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

from apps.profiles.models import Profile
from apps.activities.models import TestResult, LessonCompleted, GamePlayed, ActivityLog
from .gemini import call_gemini


# ─── helpers ──────────────────────────────────────────────────────────────────

def _build_learner_summary(user_id: str) -> dict:
    """Collect a compact learner snapshot from the DB."""
    try:
        profile = Profile.objects.get(id=user_id)
    except Profile.DoesNotExist:
        return {}

    tests = TestResult.objects.filter(profile_id=user_id).order_by('test_id', '-completed_at')
    seen, scores = set(), {}
    for t in tests:
        if t.test_id not in seen:
            seen.add(t.test_id)
            scores[t.test_id] = t.score

    lessons_done = list(
        LessonCompleted.objects.filter(profile_id=user_id)
        .values_list('lesson_id', flat=True).distinct()
    )
    games_done = list(
        GamePlayed.objects.filter(profile_id=user_id)
        .values_list('game_id', flat=True).distinct()
    )

    return {
        'username':       profile.username,
        'total_xp':       profile.total_xp,
        'streak':         profile.streak_count,
        'test_scores':    scores,
        'lessons_done':   lessons_done,
        'games_done':     games_done,
        'unlocked_alpha': profile.unlocked_alpha_count,
    }


# ─── Smart rule-based fallback for chat ──────────────────────────────────────

def _smart_fallback(message: str, username: str, xp: int, streak: int,
                    scores: dict, learner: dict) -> str:
    """
    Context-aware fallback responses when Gemini is unavailable.
    Covers the most common things kids actually ask.
    """
    m = message.lower().strip()
    lessons_done = learner.get('lessons_done', [])
    games_done   = learner.get('games_done', [])
    unlocked     = learner.get('unlocked_alpha', 0)

    # ── Greetings ─────────────────────────────────────────────────────────────
    if any(w in m for w in ['hello', 'hi', 'hey', 'hiya', 'howdy']):
        return f"Hi {username}! 👋 Ready to blast off into learning? 🚀 Ask me anything about letters, words, or sounds!"

    # ── How am I doing / progress ─────────────────────────────────────────────
    if any(w in m for w in ['how am i', 'my progress', 'how i doing', 'doing well', 'my score', 'my xp']):
        if xp == 0:
            return f"You're just getting started, {username}! 🌟 Complete a lesson or a game to earn your first XP. Every journey starts with one step!"
        avg = sum(scores.values()) / len(scores) if scores else 0
        level = "amazing" if avg >= 80 else "great" if avg >= 60 else "good"
        return (f"You're doing {level}, {username}! ⭐ You've earned {xp} XP"
                f"{f', kept a {streak}-day streak' if streak > 1 else ''}"
                f", and completed {len(lessons_done)} lesson(s). Keep it up! 🚀")

    # ── What should I learn / what to do ─────────────────────────────────────
    if any(w in m for w in ['what should i', 'what to learn', 'what to do', 'where to start',
                             'next lesson', 'suggest', 'recommend']):
        if not lessons_done:
            return "Start with the 🔤 Alphabets lesson — it's the foundation of everything! Then try Phonics Basics. You'll be a reading star in no time! 🌟"
        if 'alphabets' in lessons_done and 'phonics' not in lessons_done:
            return "Great job finishing Alphabets! 🎉 Try Phonics Basics next — it teaches you what sounds each letter makes. That's the secret to reading! 🔊"
        if 'phonics' in lessons_done and 'simplewords' not in lessons_done:
            return "You know your letter sounds — now try Simple Words! 📖 You'll learn to put sounds together to read real words like 'cat' and 'dog'. 🐱"
        return f"You're making great progress, {username}! Try a game next — games help you practise what you've learned in a fun way. 🎮 Which one sounds exciting?"

    # ── Phonics questions ─────────────────────────────────────────────────────
    if any(w in m for w in ['phonics', 'sound', 'letter sound', 'what sound']):
        return ("Phonics is how letters make sounds! 🔊 For example, the letter B says 'buh', "
                "and S says 'sss'. When you put sounds together, they make words — like 'c-a-t' makes CAT! 🐱 "
                "Try the Phonics Basics lesson to practise! ⭐")

    # ── Alphabet questions ────────────────────────────────────────────────────
    if any(w in m for w in ['alphabet', 'letter', 'abc', 'a b c']):
        return (f"There are 26 letters in the English alphabet, from A to Z! 🔤 "
                f"You've unlocked {unlocked} so far — amazing! "
                "Each letter has a shape and a sound. Try the Alphabet Tracing lesson to practise writing them! ✏️")

    # ── Reading questions ─────────────────────────────────────────────────────
    if any(w in m for w in ['read', 'reading', 'word', 'sentence', 'book']):
        return ("Reading is like a superpower! 📖 Start by learning letter sounds (phonics), "
                "then blend them together to make words. Short words like 'cat', 'dog', and 'sun' are a great start. "
                "Try the Simple Words lesson! 🌟")

    # ── Numbers questions ─────────────────────────────────────────────────────
    if any(w in m for w in ['number', 'count', 'math', 'maths', '1', '2', '3']):
        return ("Numbers are fun! 🔢 Try to count objects around you — like fingers, toys, or stars. "
                "The Numbers lesson will teach you to recognise 1 to 10. You'll be a counting champion! 🏆")

    # ── Games ─────────────────────────────────────────────────────────────────
    if any(w in m for w in ['game', 'play', 'fun', 'games']):
        played = len(games_done)
        if played == 0:
            return "Games are the best way to practise! 🎮 Try Memory Match first — it helps you remember letters and words. Go to the Games section and give it a go! 🚀"
        return (f"You've already played {played} game(s) — nice work! 🎮 "
                "Try Sound Match to practise letter sounds, or Word Builder to put letters together. Each game earns you XP! ⭐")

    # ── Streak / XP questions ─────────────────────────────────────────────────
    if any(w in m for w in ['streak', 'xp', 'points', 'reward', 'stars', 'level']):
        return (f"You have {xp} XP and a {streak}-day streak! 🔥 "
                "You earn XP by completing lessons, games, and tests. The longer your streak, the stronger you get! "
                "Come back every day to keep it going! 🚀")

    # ── Help / what can you do ────────────────────────────────────────────────
    if any(w in m for w in ['help', 'what can you', 'who are you', 'what are you', 'cosmo']):
        return (f"I'm Cosmo, your space learning buddy! 🚀 I can help you with letters, sounds, words, and reading. "
                "Ask me things like 'What is phonics?', 'What should I learn next?', or 'How am I doing?' — "
                "I'm always here for you, {username}! ⭐")

    # ── Encouragement / feelings ──────────────────────────────────────────────
    if any(w in m for w in ['hard', 'difficult', 'cant', "can't", 'stuck', 'confused',
                             'dont know', "don't know", 'too hard', 'give up']):
        return (f"It's okay to find things tricky, {username} — that means your brain is working hard! 💪 "
                "Take a deep breath and try again. Even the best readers started just like you. "
                "You've already earned {xp} XP — that proves you CAN do it! 🌟")

    if any(w in m for w in ['good', 'great', 'awesome', 'done', 'finished', 'completed', 'yay', 'yes']):
        return f"That's fantastic, {username}! 🎉 You're on fire! Keep going — every lesson makes you a stronger reader. What do you want to try next? 🚀"

    if any(w in m for w in ['thank', 'thanks', 'thank you', 'ty']):
        return f"You're so welcome, {username}! 😊 That's what I'm here for. Now go show those letters who's boss! 🚀⭐"

    if any(w in m for w in ['bye', 'goodbye', 'see you', 'later', 'cya']):
        return f"Bye, {username}! 👋 See you next time! Keep practising and you'll be a reading superstar! 🌟🚀"

    # ── Specific letter questions (e.g. "what is A", "tell me about B") ───────
    letter_map = {
        'a': ('A', 'ay', 'apple 🍎'),  'b': ('B', 'buh', 'ball ⚽'),
        'c': ('C', 'kuh', 'cat 🐱'),   'd': ('D', 'duh', 'dog 🐶'),
        'e': ('E', 'eh', 'egg 🥚'),    'f': ('F', 'fuh', 'fish 🐟'),
        'g': ('G', 'guh', 'goat 🐐'),  'h': ('H', 'huh', 'hat 🎩'),
        'i': ('I', 'ih', 'igloo 🏔️'), 'j': ('J', 'juh', 'jump 🦘'),
        'k': ('K', 'kuh', 'kite 🪁'),  'l': ('L', 'luh', 'lion 🦁'),
        'm': ('M', 'muh', 'moon 🌙'),  'n': ('N', 'nuh', 'nest 🪺'),
        'o': ('O', 'oh', 'orange 🍊'), 'p': ('P', 'puh', 'penguin 🐧'),
        'q': ('Q', 'kwuh', 'queen 👑'),'r': ('R', 'ruh', 'rocket 🚀'),
        's': ('S', 'sss', 'sun ☀️'),   't': ('T', 'tuh', 'tree 🌳'),
        'u': ('U', 'uh', 'umbrella ☂️'),'v': ('V', 'vuh', 'van 🚐'),
        'w': ('W', 'wuh', 'wave 🌊'),  'x': ('X', 'eks', 'x-ray 🩻'),
        'y': ('Y', 'yuh', 'yak 🐃'),   'z': ('Z', 'zzz', 'zebra 🦓'),
    }
    for letter, (cap, sound, example) in letter_map.items():
        if (f'what is {letter}' in m or f'tell me about {letter}' in m
                or f'letter {letter}' in m or m.strip() == letter):
            return (f"The letter {cap} makes the sound '{sound}'! 🔤 "
                    f"A great word that starts with {cap} is {example}. "
                    f"Can you think of another word that starts with {cap}? ⭐")

    # ── Default — varied so it doesn't feel repetitive ────────────────────────
    import random
    defaults = [
        f"That's a great question, {username}! 🤔 Try exploring the Lessons section — you might find the answer there! 📚",
        f"Ooh, I love your curiosity, {username}! 🌟 Keep asking questions — that's how the best learners grow! 🚀",
        f"Hmm, let me think... 💭 Ask me about letters, sounds, words, or your progress — I know all about those! ⭐",
        f"You're so inquisitive, {username}! 🧠 Try the Phonics or Alphabet lesson and come back to tell me what you learned! 🎉",
        f"Great thinking, {username}! 💡 The best way to find out is to try a lesson or a game. Which one looks fun to you? 🎮",
    ]
    return random.choice(defaults)


# ─── 1. Child-facing AI tutor chat ────────────────────────────────────────────

class AIChatView(APIView):
    """
    POST /api/ai/chat/
    Body: { "message": "...", "context": { ... optional extra context } }
    Returns: { "reply": "...", "source": "gemini"|"fallback" }
    """

    def post(self, request):
        message = (request.data.get('message') or '').strip()
        if not message:
            return Response({'error': 'message is required'}, status=status.HTTP_400_BAD_REQUEST)

        learner = _build_learner_summary(request.user.id)
        username = learner.get('username', 'Explorer')
        xp       = learner.get('total_xp', 0)
        streak   = learner.get('streak', 0)
        scores   = learner.get('test_scores', {})

        score_lines = '\n'.join(
            f'  - {k}: {v}/100' for k, v in scores.items()
        ) or '  - No tests completed yet'

        prompt = f"""You are "Cosmo", a friendly and encouraging AI tutor for a dyslexia learning app called Dys-Learn. 
You are talking to a child named {username} who is learning to read and write English.

Learner profile:
- Total XP earned: {xp}
- Day streak: {streak} days
- Test scores:
{score_lines}

Rules:
1. Keep answers SHORT (2-4 sentences max).
2. Use simple words a young child can understand.
3. Be enthusiastic, warm, and positive.
4. If the child asks about a letter, word, or sound, explain it clearly.
5. If they ask something unrelated to learning, gently redirect them.
6. Never mention AI, models, or technology — you are just their friendly tutor Cosmo 🚀.
7. End every reply with a small encouraging phrase.

Child says: "{message}"

Cosmo replies:"""

        reply = call_gemini(prompt, max_tokens=200)

        if reply:
            return Response({'reply': reply, 'source': 'gemini'})

        # ── Smart rule-based fallback (used when Gemini quota is exhausted) ──
        return Response({
            'reply':  _smart_fallback(message, username, xp, streak, scores, learner),
            'source': 'fallback'
        })


# ─── 2. AI-generated parent report ────────────────────────────────────────────

class AIParentReportView(APIView):
    """
    POST /api/ai/parent-report/
    Body: { "screening_results": { ... } }  (optional, enriches the report)
    Returns: { "narrative": "...", "strengths": [...], "next_steps": [...], "source": "..." }
    """

    def post(self, request):
        learner   = _build_learner_summary(request.user.id)
        screening = request.data.get('screening_results', {})

        username     = learner.get('username', 'Your child')
        xp           = learner.get('total_xp', 0)
        streak       = learner.get('streak', 0)
        scores       = learner.get('test_scores', {})
        lessons_done = learner.get('lessons_done', [])
        games_done   = learner.get('games_done', [])
        unlocked     = learner.get('unlocked_alpha', 0)

        score_text = ', '.join(f'{k}: {v}%' for k, v in scores.items()) or 'No tests yet'
        screening_scores = screening.get('scores', {})
        screening_text = ', '.join(f'{k}: {v}%' for k, v in screening_scores.items()) if screening_scores else 'Not available'
        overall_score  = screening.get('overallScore', 'N/A')
        risk_level     = screening.get('riskLevel', 'Not assessed')

        prompt = f"""You are an educational AI assistant generating a progress report for parents of a child using a dyslexia learning app called Dys-Learn.

Learner: {username}
Total XP earned: {xp}
Day streak: {streak} days
Alphabet letters unlocked: {unlocked}/26
Lessons completed: {', '.join(lessons_done) or 'none yet'}
Games played: {', '.join(games_done) or 'none yet'}
Test scores: {score_text}

Pre-screening assessment:
- Overall score: {overall_score}
- Risk level: {risk_level}
- Skill scores: {screening_text}

Write a warm, professional parent report with exactly this JSON structure (return ONLY valid JSON, no markdown, no code fences):
{{
  "narrative": "2-3 paragraph plain-English summary of the child's progress and learning journey so far",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "areas_to_improve": ["area 1", "area 2"],
  "next_steps": ["actionable step for parents 1", "actionable step 2", "actionable step 3"],
  "encouragement": "One warm closing sentence for the parent"
}}"""

        raw = call_gemini(prompt, max_tokens=700)

        if raw:
            import json, re
            # Strip any accidental markdown code fences
            clean = re.sub(r'```(?:json)?', '', raw).strip().strip('`').strip()
            try:
                data = json.loads(clean)
                data['source'] = 'gemini'
                return Response(data)
            except json.JSONDecodeError:
                # Return the raw text as the narrative if JSON parse fails
                return Response({
                    'narrative': raw,
                    'strengths': [],
                    'areas_to_improve': [],
                    'next_steps': [],
                    'encouragement': 'Keep encouraging your child — every step counts!',
                    'source': 'gemini_raw'
                })

        # Rule-based fallback
        avg = sum(scores.values()) / len(scores) if scores else 0
        narrative = (
            f"{username} has earned {xp} XP and maintained a {streak}-day streak on Dys-Learn. "
            f"They have completed {len(lessons_done)} lesson(s) and played {len(games_done)} game(s). "
        )
        if avg >= 70:
            narrative += "Overall test performance is strong — keep up the great work!"
        elif avg >= 40:
            narrative += "They are making steady progress. Consistent daily practice will help them improve further."
        else:
            narrative += "They are just getting started. Short, regular sessions will build confidence quickly."

        return Response({
            'narrative':        narrative,
            'strengths':        ['Consistent engagement', 'XP growth', f'{unlocked} letters unlocked'],
            'areas_to_improve': ['Phonics practice', 'Regular test completion'],
            'next_steps':       [
                'Set aside 15 minutes daily for Dys-Learn sessions',
                'Encourage your child to complete at least one test per week',
                'Celebrate every XP milestone — even small wins matter'
            ],
            'encouragement':    'Every session builds a stronger foundation. You\'re doing great! 🌟',
            'source':           'fallback'
        })


# ─── 3. Contextual hint for a question ────────────────────────────────────────

class AIHintView(APIView):
    """
    POST /api/ai/hint/
    Body: { "question": "...", "skill": "phonics|alphabet|reading|...", "content": "..." }
    Returns: { "hint": "...", "source": "gemini"|"fallback" }
    """
    permission_classes = [AllowAny]   # hints work even for pre-screening (not yet in DB)

    def post(self, request):
        question = (request.data.get('question') or '').strip()
        skill    = (request.data.get('skill')    or 'reading').strip()
        content  = (request.data.get('content')  or '').strip()

        if not question:
            return Response({'error': 'question is required'}, status=status.HTTP_400_BAD_REQUEST)

        prompt = f"""You are Cosmo, a friendly AI tutor for young children learning to read and write English with dyslexia.

A child is stuck on this question:
Question: "{question}"
Content shown: "{content}"
Skill being tested: {skill}

Give a short, clear HINT (do NOT give the answer directly). 
- Use very simple words.
- 1-2 sentences only.
- Be encouraging.
- Think aloud with the child (e.g. "Let's think about the first sound...").

Hint:"""

        hint = call_gemini(prompt, max_tokens=80)

        if hint:
            return Response({'hint': hint, 'source': 'gemini'})

        skill_hints = {
            'alphabet': "Look carefully at the shape of each letter. Does it have curves or just straight lines? 🔤",
            'phonics':  "Say each letter sound out loud slowly — the first sound is a big clue! 🔊",
            'reading':  "Try saying the word slowly, one sound at a time. Does it match one of the choices? 📖",
            'numbers':  "Count the dots or objects carefully, one by one! 🔢",
            'memory':   "Look for a pattern — does it keep repeating? Try saying it aloud! 🧠",
            'writing':  "Think about which direction you move your pencil first. Up, down, or sideways? ✏️",
        }
        return Response({
            'hint':   skill_hints.get(skill, "Take your time — read each option carefully! You've got this! ⭐"),
            'source': 'fallback'
        })
