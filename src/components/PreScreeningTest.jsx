import React, { useState } from 'react';
import { Volume2, ArrowRight, CheckCircle, XCircle, Lightbulb, Loader2 } from 'lucide-react';
import { t } from '../i18n/translations';
import { fetchHint } from '../services/aiService';

const SCREENING_QUESTIONS = [
  {
    id: 'alphabet_recognition',
    category: 'Alphabet Recognition',
    question: 'Which letter is this?',
    type: 'visual',
    content: 'A',
    options: ['A', 'B', 'C', 'D'],
    correct: 'A',
    skill: 'alphabet',
  },
  {
    id: 'letter_sound',
    category: 'Letter Sounds',
    question: 'Which letter makes the sound "buh"?',
    type: 'audio',
    content: 'B',
    options: ['B', 'D', 'P', 'T'],
    correct: 'B',
    skill: 'phonics',
  },
  {
    id: 'simple_word',
    category: 'Word Recognition',
    question: 'What word is this?',
    type: 'visual',
    content: 'CAT',
    options: ['CAT', 'CAR', 'CUT', 'COT'],
    correct: 'CAT',
    skill: 'reading',
  },
  {
    id: 'number_recognition',
    category: 'Number Recognition',
    question: 'Which number is this?',
    type: 'visual',
    content: '5',
    options: ['3', '5', '7', '9'],
    correct: '5',
    skill: 'numbers',
  },
  {
    id: 'pattern_matching',
    category: 'Pattern Recognition',
    question: 'What comes next: A, B, A, B, ?',
    type: 'visual',
    content: 'A B A B _',
    options: ['A', 'B', 'C', 'D'],
    correct: 'A',
    skill: 'memory',
  },
  {
    id: 'simple_sentence',
    category: 'Sentence Understanding',
    question: 'Which word completes: "The cat sits on the ___"',
    type: 'visual',
    content: 'The cat sits on the ___',
    options: ['mat', 'map', 'man', 'mad'],
    correct: 'mat',
    skill: 'reading',
  },
  {
    id: 'sound_matching',
    category: 'Sound Matching',
    question: 'Which word starts with the same sound as "sun"?',
    type: 'audio',
    content: 'sun',
    options: ['soap', 'moon', 'run', 'fun'],
    correct: 'soap',
    skill: 'phonics',
  },
  {
    id: 'direction',
    category: 'Spatial Awareness',
    question: 'Which arrow points UP?',
    type: 'visual',
    content: '↑ ↓ ← →',
    options: ['↑', '↓', '←', '→'],
    correct: '↑',
    skill: 'writing',
  },
];

export default function PreScreeningTest({ speakText, onComplete, language }) {
  const tr = (key) => t(language, key);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers,         setAnswers]         = useState({});
  const [showResult,      setShowResult]      = useState(false);
  const [selectedOption,  setSelectedOption]  = useState(null);

  // AI hint state
  const [hint,        setHint]        = useState(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);

  const currentQ = SCREENING_QUESTIONS[currentQuestion];
  const progress = (currentQuestion / SCREENING_QUESTIONS.length) * 100;

  const handleAnswer = (option) => {
    if (selectedOption) return;
    setSelectedOption(option);
    setHint(null);
    setHintVisible(false);
    const isCorrect = option === currentQ.correct;
    speakText(isCorrect ? 'Correct!' : `The answer is ${currentQ.correct}`);
    setAnswers(prev => ({
      ...prev,
      [currentQ.id]: { selected: option, correct: isCorrect, skill: currentQ.skill },
    }));
    setTimeout(() => {
      setSelectedOption(null);
      if (currentQuestion < SCREENING_QUESTIONS.length - 1) {
        setCurrentQuestion(q => q + 1);
      } else {
        setShowResult(true);
      }
    }, 1500);
  };

  const handleGetHint = async () => {
    if (hintLoading || hint) {
      setHintVisible(v => !v);
      return;
    }
    setHintLoading(true);
    try {
      const data = await fetchHint(currentQ.question, currentQ.skill, currentQ.content);
      setHint(data.hint);
      setHintVisible(true);
      speakText(data.hint);
    } catch {
      setHint("Think carefully and take your time! You can do it! ⭐");
      setHintVisible(true);
    } finally {
      setHintLoading(false);
    }
  };

  const calculateResults = () => {
    const skillScores = {};
    SCREENING_QUESTIONS.forEach(q => {
      if (!skillScores[q.skill]) skillScores[q.skill] = { total: 0, correct: 0 };
      skillScores[q.skill].total++;
      if (answers[q.id]?.correct) skillScores[q.skill].correct++;
    });
    const skillPercentages = {};
    Object.keys(skillScores).forEach(skill => {
      const { total, correct } = skillScores[skill];
      skillPercentages[skill] = Math.round((correct / total) * 100);
    });
    const avgScore = Object.values(skillPercentages).reduce((a, b) => a + b, 0) / Object.values(skillPercentages).length;
    let riskLevel = 'Low';
    if (avgScore < 40) riskLevel = 'High';
    else if (avgScore < 70) riskLevel = 'Moderate';
    const recommendations = [];
    if (skillPercentages.alphabet < 70) recommendations.push('alphabets');
    if (skillPercentages.phonics  < 70) recommendations.push('phonics');
    if (skillPercentages.reading  < 70) recommendations.push('simplewords');
    if (skillPercentages.numbers  < 70) recommendations.push('numbers');
    if (skillPercentages.writing  < 70) recommendations.push('alphabets');
    if (skillPercentages.memory   < 70) recommendations.push('listening');
    if (recommendations.length === 0) recommendations.push('phonics', 'simplewords', 'reading');
    return {
      scores: skillPercentages,
      overallScore: Math.round(avgScore),
      riskLevel,
      recommendations,
      totalQuestions: SCREENING_QUESTIONS.length,
      correctAnswers: Object.values(answers).filter(a => a.correct).length,
    };
  };

  // ── Results screen ──────────────────────────────────────────────────────────
  if (showResult) {
    const results = calculateResults();
    const riskColor = results.riskLevel === 'High' ? '#f87171' : results.riskLevel === 'Moderate' ? '#fbbf24' : '#34d399';
    return (
      <div className="ps-root">
        <div className="ps-container">
          <div className="ps-header">
            <h1>🎉 Pre-Screening Complete!</h1>
            <p>Here are the assessment results</p>
          </div>

          <div className="ps-score-card">
            <div className="ps-score-big">{results.overallScore}%</div>
            <div className="ps-score-label">Overall Score</div>
            <div className={`ps-risk-badge ps-risk-${results.riskLevel.toLowerCase()}`}>
              Risk Level: {results.riskLevel}
            </div>
          </div>

          <div className="ps-skills-grid">
            {Object.entries(results.scores).map(([skill, score]) => (
              <div key={skill} className="ps-skill-item">
                <div className="ps-skill-name">{skill.charAt(0).toUpperCase() + skill.slice(1)}</div>
                <div className="ps-skill-bar">
                  <div
                    className="ps-skill-fill"
                    style={{ width: `${score}%`, background: score >= 70 ? '#34d399' : score >= 40 ? '#f59e0b' : '#f87171' }}
                  />
                </div>
                <div className="ps-skill-score">{score}%</div>
              </div>
            ))}
          </div>

          <div className="ps-recommendations">
            <h3>📚 Recommended Lessons</h3>
            <div className="ps-rec-list">
              {results.recommendations.map(rec => (
                <div key={rec} className="ps-rec-item">
                  <CheckCircle size={20} color="#34d399" />
                  <span>{rec.charAt(0).toUpperCase() + rec.slice(1)}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="ps-complete-btn" onClick={() => onComplete(results)}>
            Continue to Learning Portal
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    );
  }

  // ── Question screen ─────────────────────────────────────────────────────────
  return (
    <div className="ps-root">
      <div className="ps-container">

        {/* Progress bar */}
        <div className="ps-progress">
          <div className="ps-progress-bar">
            <div className="ps-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="ps-progress-text">
            Question {currentQuestion + 1} of {SCREENING_QUESTIONS.length}
          </div>
        </div>

        <div className="ps-category">{currentQ.category}</div>

        <div className="ps-question-card">
          {/* Question row */}
          <div className="ps-question">
            <button className="ps-speak-btn" onClick={() => speakText(currentQ.question)}>
              <Volume2 size={24} />
            </button>
            <span>{currentQ.question}</span>
          </div>

          {/* Content display */}
          <div className="ps-content">
            <div className="ps-content-display">{currentQ.content}</div>
          </div>

          {/* AI Hint button */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <button
              onClick={handleGetHint}
              disabled={!!selectedOption}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.4rem 1rem',
                borderRadius: 20,
                border: '1px solid rgba(251,191,36,0.4)',
                background: hintVisible ? 'rgba(251,191,36,0.15)' : 'rgba(251,191,36,0.08)',
                color: '#fbbf24',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: selectedOption ? 'default' : 'pointer',
                opacity: selectedOption ? 0.4 : 1,
                fontFamily: 'var(--font-main)',
                transition: 'all 0.15s',
              }}
            >
              {hintLoading
                ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                : <Lightbulb size={14} />
              }
              {hintLoading ? 'Getting hint…' : hint ? (hintVisible ? 'Hide hint' : 'Show hint') : 'Get AI Hint 🤖'}
            </button>
          </div>

          {/* Hint bubble */}
          {hintVisible && hint && (
            <div style={{
              margin: '0 0 1rem',
              padding: '0.75rem 1rem',
              borderRadius: 12,
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.3)',
              color: '#fde68a',
              fontSize: '0.88rem',
              lineHeight: 1.55,
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-start',
            }}>
              <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>🚀</span>
              <span>{hint}</span>
            </div>
          )}

          {/* Answer options */}
          <div className="ps-options">
            {currentQ.options.map((option) => {
              let statusClass = '';
              if (selectedOption === option) {
                statusClass = option === currentQ.correct ? 'ps-option-correct' : 'ps-option-wrong';
              }
              return (
                <button
                  key={option}
                  className={`ps-option ${statusClass}`}
                  onClick={() => !selectedOption && handleAnswer(option)}
                  disabled={!!selectedOption}
                >
                  {option}
                  {selectedOption === option && (
                    <span className="ps-option-icon">
                      {option === currentQ.correct ? <CheckCircle size={20} /> : <XCircle size={20} />}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="ps-footer">
          <span className="ps-hint">Tap an answer to continue</span>
        </div>

      </div>
    </div>
  );
}
