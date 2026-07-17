import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, TrendingUp, Star, CheckCircle, BookOpen, Gamepad2,
  Brain, Activity, Clock, Award, Flame, Trophy, RefreshCw, FileText,
  AlertTriangle, Target, Sparkles, Loader2, Bot,
} from 'lucide-react';
import { t } from '../i18n/translations';
import { fetchProgress } from '../services/api';
import { fetchAIParentReport } from '../services/aiService';
import { generateScreeningReport } from '../services/lessonGenerator';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function relativeTime(isoString) {
  if (!isoString) return 'Recently';
  const diff  = Date.now() - new Date(isoString).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 2)   return 'Just now';
  if (mins  < 60)  return `${mins} mins ago`;
  if (hours < 24)  return `${hours} hours ago`;
  return `${days} day${days > 1 ? 's' : ''} ago`;
}

const ACTION_META = {
  login:             { Icon: CheckCircle, color: '#4f46e5', label: 'Logged in' },
  task_complete:     { Icon: Star,        color: '#f59e0b', label: 'Completed task' },
  lesson_complete:   { Icon: BookOpen,    color: '#34d399', label: 'Finished lesson' },
  game_complete:     { Icon: Gamepad2,    color: '#818cf8', label: 'Completed game' },
  test_complete:     { Icon: Trophy,      color: '#f472b6', label: 'Completed test' },
  alphabet_unlocked: { Icon: Brain,       color: '#67e8f9', label: 'Unlocked letter' },
  number_unlocked:   { Icon: Brain,       color: '#fb923c', label: 'Unlocked number' },
  tracing_complete:  { Icon: CheckCircle, color: '#a3e635', label: 'Traced letter' },
};
function getActionMeta(action) {
  return ACTION_META[action] || { Icon: Activity, color: '#94a3b8', label: action };
}

function getSkillLevel(type, progress) {
  const tests    = progress?.testsCompleted ?? [];
  const getScore = (id) => tests.find(t => t.id === id)?.score ?? 0;
  if (type === 'reading')  {
    const score = Math.max(getScore('reading'), getScore('sightwords'));
    return score > 0 ? Math.min(score, 100) : Math.round(((progress?.unlockedAlpha ?? 0) / 26) * 30);
  }
  if (type === 'writing')   return Math.round(((progress?.unlockedAlpha ?? 0) / 26) * 100);
  if (type === 'listening') {
    const score = getScore('phonics');
    return score > 0 ? Math.min(score, 100) : ((progress?.gamesCompleted ?? []).includes('sound') ? 50 : 0);
  }
  if (type === 'memory')    return Math.min(Math.round(((progress?.gamesCompleted ?? []).length / 6) * 100), 100);
  return 0;
}

function buildStats(progress, tr) {
  return [
    { Icon: Star,     bg: '#fefce8', color: '#f59e0b', label: tr('totalScore'),    value: `${progress?.totalXP ?? 0} XP` },
    { Icon: BookOpen, bg: '#f0fdf4', color: '#34d399', label: tr('lessonsViewed'), value: (progress?.lessonsCompleted ?? []).length },
    { Icon: Gamepad2, bg: '#eff6ff', color: '#60a5fa', label: tr('gamesPlayed'),   value: (progress?.gamesCompleted ?? []).length },
    { Icon: Award,    bg: '#fdf4ff', color: '#c084fc', label: tr('testsMastered'), value: `${(progress?.testsCompleted ?? []).length} / 7` },
    { Icon: Flame,    bg: '#fff1f2', color: '#f87171', label: tr('currentStreak'), value: `${progress?.streak?.count ?? 0} ${tr('days')}` },
  ];
}

// ─── AI Report card ───────────────────────────────────────────────────────────
function AIReportCard({ progress }) {
  const [report,  setReport]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [fetched, setFetched] = useState(false);

  const generate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const screening = progress?.preScreeningResults ?? {};
      const data = await fetchAIParentReport(screening);
      setReport(data);
      setFetched(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [progress]);

  if (!fetched && !loading) {
    return (
      <div style={{
        background: 'linear-gradient(135deg, rgba(79,70,229,0.12), rgba(129,140,248,0.06))',
        border: '1px solid rgba(129,140,248,0.3)',
        borderRadius: 16,
        padding: '1.5rem',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🤖</div>
        <h3 style={{ color: '#c7d2fe', fontWeight: 800, margin: '0 0 0.4rem', fontSize: '1rem' }}>
          AI Progress Report
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.1rem', lineHeight: 1.5 }}>
          Generate a personalised narrative report powered by Google Gemini — written for parents, not data analysts.
        </p>
        <button
          onClick={generate}
          style={{
            padding: '0.6rem 1.4rem',
            borderRadius: 50,
            border: 'none',
            background: 'linear-gradient(135deg, #4f46e5, #818cf8)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.88rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontFamily: 'var(--font-main)',
          }}
        >
          <Sparkles size={16} /> Generate AI Report
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{
        background: 'rgba(15,23,42,0.6)',
        border: '1px solid rgba(129,140,248,0.2)',
        borderRadius: 16,
        padding: '2rem',
        textAlign: 'center',
      }}>
        <Loader2 size={32} color="#818cf8" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ color: '#94a3b8', marginTop: '0.8rem', fontSize: '0.88rem' }}>
          Cosmo is writing your report… ✨
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: 'rgba(239,68,68,0.08)',
        border: '1px solid rgba(239,68,68,0.3)',
        borderRadius: 16,
        padding: '1.2rem',
      }}>
        <p style={{ color: '#f87171', fontSize: '0.85rem', margin: 0 }}>⚠️ {error}</p>
        <button
          onClick={generate}
          style={{ marginTop: '0.7rem', background: 'none', border: '1px solid rgba(239,68,68,0.4)', color: '#f87171', padding: '0.3rem 0.8rem', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem' }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!report) return null;

  const sourceLabel = report.source === 'gemini' ? '✨ Gemini AI' : report.source === 'fallback' ? '📋 Auto-generated' : '🤖 AI';

  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(79,70,229,0.1), rgba(129,140,248,0.05))',
      border: '1px solid rgba(129,140,248,0.3)',
      borderRadius: 16,
      padding: '1.4rem',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, color: '#c7d2fe', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bot size={20} color="#818cf8" /> AI Progress Report
        </h3>
        <span style={{ fontSize: '0.72rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: 10 }}>
          {sourceLabel}
        </span>
      </div>

      {/* Narrative */}
      <p style={{ color: '#cbd5e1', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: '1.1rem', whiteSpace: 'pre-line' }}>
        {report.narrative}
      </p>

      {/* Strengths */}
      {report.strengths?.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ color: '#34d399', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            💪 Strengths
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.7 }}>
            {report.strengths.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>
      )}

      {/* Areas to improve */}
      {report.areas_to_improve?.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ color: '#fb923c', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            🎯 Areas to Focus On
          </h4>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.7 }}>
            {report.areas_to_improve.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      )}

      {/* Next steps */}
      {report.next_steps?.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ color: '#818cf8', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            🚀 Next Steps for Parents
          </h4>
          <ol style={{ margin: 0, paddingLeft: '1.2rem', color: '#94a3b8', fontSize: '0.83rem', lineHeight: 1.7 }}>
            {report.next_steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </div>
      )}

      {/* Encouragement */}
      {report.encouragement && (
        <div style={{
          marginTop: '0.8rem',
          padding: '0.7rem 1rem',
          borderRadius: 10,
          background: 'rgba(52,211,153,0.1)',
          border: '1px solid rgba(52,211,153,0.25)',
          color: '#34d399',
          fontSize: '0.83rem',
          fontStyle: 'italic',
        }}>
          {report.encouragement}
        </div>
      )}

      {/* Re-generate */}
      <button
        onClick={generate}
        style={{
          marginTop: '1rem',
          background: 'none',
          border: '1px solid rgba(129,140,248,0.3)',
          color: '#818cf8',
          padding: '0.3rem 0.9rem',
          borderRadius: 20,
          cursor: 'pointer',
          fontSize: '0.78rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.3rem',
          fontFamily: 'var(--font-main)',
        }}
      >
        <RefreshCw size={12} /> Regenerate
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function ParentsPortal({ onBack, progress: propProgress, language }) {
  const tr = (key) => t(language, key);

  const [liveProgress, setLiveProgress] = useState(propProgress);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const refresh = () => {
    setLoading(true);
    setError(null);
    fetchProgress()
      .then(data  => { setLiveProgress(data); setLoading(false); })
      .catch(err  => { setError(err.message);  setLoading(false); });
  };

  useEffect(() => { refresh(); }, []);

  const progress = liveProgress;

  const testsCompleted = progress?.testsCompleted ?? [];
  const weeklyStars    = progress?.weeklyStars    ?? 0;
  const sessionLog     = progress?.sessionLog     ?? [];

  const SKILLS = [
    { label: tr('reading'),  type: 'reading',   color: '#f472b6' },
    { label: tr('writing'),  type: 'writing',   color: '#67e8f9' },
    { label: tr('auditory'), type: 'listening', color: '#fb923c' },
    { label: tr('memory'),   type: 'memory',    color: '#4ade80' },
  ];
  const STATS = buildStats(progress, tr);

  return (
    <div className="pp-root">

      {/* ── HEADER ─────────────────────────────────────────────── */}
      <div className="pp-header">
        <button className="pp-header-back" onClick={onBack}>
          <ChevronLeft size={18} /> {tr('backToStudent')}
        </button>
        <h1 className="pp-header-title">
          <TrendingUp size={30} /> {tr('analyticsTitle')}
        </h1>
        <p className="pp-header-sub">{tr('analyticsSubtitle')}</p>
        <button
          onClick={refresh}
          style={{
            marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            background: 'none', border: '1px solid #a5b4fc', borderRadius: '20px',
            padding: '0.3rem 0.9rem', color: '#818cf8', cursor: 'pointer', fontSize: '0.85rem',
          }}
        >
          <RefreshCw size={14} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        {error && (
          <p style={{ color: '#f87171', fontSize: '0.85rem', marginTop: '0.3rem' }}>
            ⚠️ Could not refresh: {error}
          </p>
        )}
      </div>

      <div className="pp-content">

        {/* ── TOP STATS ─────────────────────────────────────────── */}
        <div className="pp-stats-grid">
          {STATS.map(({ Icon, bg, color, label, value }) => (
            <div key={label} className="pp-stat-card" style={{ borderLeft: `4px solid ${color}` }}>
              <div className="pp-stat-icon" style={{ background: bg }}>
                <Icon size={28} color={color} />
              </div>
              <div>
                <div className="pp-stat-label">{label}</div>
                <div className="pp-stat-value">{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── AI REPORT (full-width) ─────────────────────────────── */}
        <div style={{ marginBottom: '1.5rem' }}>
          <AIReportCard progress={progress} />
        </div>

        {/* ── SKILL BARS + PRE-SCREENING + INSIGHTS ─────────────── */}
        <div className="pp-two-col">
          <div className="pp-card">
            <h2 className="pp-card-title">
              <Brain size={22} color="#818cf8" /> {tr('skillDev')}
            </h2>
            {SKILLS.map(skill => {
              const val  = getSkillLevel(skill.type, progress);
              const desc = val >= 75 ? tr('good') : val >= 40 ? tr('improving') : tr('beginner');
              return (
                <div key={skill.type} className="pp-skill-item">
                  <div className="pp-skill-label-row">
                    <span>{skill.label}</span>
                    <span style={{ color: skill.color, fontWeight: 700, fontSize: '0.85rem' }}>{desc} ({val}%)</span>
                  </div>
                  <div className="pp-skill-track">
                    <div className="pp-skill-fill" style={{ width: `${val}%`, background: skill.color }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── PRE-SCREENING REPORT ──────────────────────────────── */}
          {progress?.preScreeningCompleted && progress?.preScreeningResults && (() => {
            const report = generateScreeningReport(progress.preScreeningResults, 'Student');
            return (
              <div className="pp-card" style={{ background: '#f0fdf4', borderColor: '#86efac' }}>
                <h2 className="pp-card-title" style={{ color: '#16a34a' }}>
                  <FileText size={22} color="#16a34a" /> Pre-Screening Report
                </h2>
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, color: '#166534' }}>Overall Score:</span>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#16a34a' }}>{report.overallScore}%</span>
                  </div>
                  <div style={{
                    padding: '0.5rem 1rem', borderRadius: '8px', textAlign: 'center', fontWeight: 700,
                    background: report.riskLevel === 'High' ? '#fef2f2' : report.riskLevel === 'Moderate' ? '#fffbeb' : '#f0fdf4',
                    color: report.riskLevel === 'High' ? '#dc2626' : report.riskLevel === 'Moderate' ? '#d97706' : '#16a34a',
                    border: `1px solid ${report.riskLevel === 'High' ? '#fca5a5' : report.riskLevel === 'Moderate' ? '#fcd34d' : '#86efac'}`
                  }}>
                    {report.riskLevel === 'High' && <AlertTriangle size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />}
                    Risk Level: {report.riskLevel}
                  </div>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ color: '#166534', marginBottom: '0.5rem', fontSize: '0.9rem' }}>Skill Analysis:</h4>
                  {report.skillAnalysis.map(skill => (
                    <div key={skill.skill} style={{ marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 600 }}>{skill.skill}:</span>
                        <span style={{ color: skill.score >= 70 ? '#16a34a' : skill.score >= 40 ? '#d97706' : '#dc2626' }}>
                          {skill.score}% - {skill.status}
                        </span>
                      </div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{skill.feedback}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ color: '#166534', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                    <Target size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
                    Recommended Lessons:
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {report.lessonPlanDetails.map(lesson => (
                      <span key={lesson.id} style={{
                        padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.8rem',
                        background: '#dcfce7', color: '#166534', border: '1px solid #86efac',
                      }}>
                        {lesson.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
                  <strong>Assessment:</strong> {report.riskAssessment}
                </div>
              </div>
            );
          })()}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="pp-insight" style={{ background: '#fffbeb', borderColor: '#fcd34d' }}>
              <h3 className="pp-insight-title" style={{ color: '#d97706' }}>{tr('strengths')}</h3>
              <p className="pp-insight-text">
                {testsCompleted.length > 0
                  ? `${progress?.username || 'Your child'} has completed ${testsCompleted.length} test(s) and earned ${progress?.totalXP ?? 0} XP total.`
                  : "Your child is just getting started! Encourage them to try the Alphabet Lesson first."}
              </p>
            </div>
            <div className="pp-insight" style={{ background: '#fdf4ff', borderColor: '#d8b4fe' }}>
              <h3 className="pp-insight-title" style={{ color: '#7c3aed' }}>{tr('recommended')}</h3>
              <p className="pp-insight-text">
                {(progress?.lessonsCompleted ?? []).length === 0
                  ? 'Start with the Alphabets lesson and Phonics Basics for a strong foundation.'
                  : 'Keep up the daily streak — consistency is the biggest predictor of success!'}
              </p>
            </div>
            <div className="pp-insight" style={{ background: '#f0fdf4', borderColor: '#86efac' }}>
              <h3 className="pp-insight-title" style={{ color: '#16a34a' }}>
                ⭐ {language === 'ta' ? 'இந்த வாரம்' : 'This Week'}
              </h3>
              <p className="pp-insight-text" style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d' }}>
                {weeklyStars} {language === 'ta' ? 'நட்சத்திரங்கள்' : 'Stars'}
              </p>
            </div>
          </div>
        </div>

        {/* ── TEST HISTORY ─────────────────────────────────────────── */}
        <div className="pp-card" style={{ marginBottom: '1.5rem' }}>
          <h2 className="pp-card-title">
            <Trophy size={22} color="#f472b6" /> {tr('testHistory')}
          </h2>
          {testsCompleted.length === 0 ? (
            <p style={{ color: 'var(--surf-muted)', textAlign: 'center', padding: '1.5rem 0' }}>{tr('noTests')}</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="pp-table">
                <thead>
                  <tr>{['Test', tr('score'), tr('date')].map(h => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {testsCompleted.map((tc) => {
                    const pct   = tc.score;
                    const color = pct >= 80 ? '#16a34a' : pct >= 50 ? '#d97706' : '#dc2626';
                    const bg    = pct >= 80 ? '#f0fdf4' : pct >= 50 ? '#fffbeb' : '#fff1f2';
                    return (
                      <tr key={tc.id}>
                        <td style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                          {tc.id.replace(/([a-z])([A-Z])/g, '$1 $2')}
                        </td>
                        <td><span className="pp-score-badge" style={{ background: bg, color }}>{tc.score} pts</span></td>
                        <td style={{ color: 'var(--surf-muted)', fontSize: '0.9rem' }}>{tc.date}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── ACTIVITY TIMELINE ─────────────────────────────────────── */}
        <div className="pp-card">
          <h2 className="pp-card-title">
            <Activity size={22} color="#60a5fa" /> {tr('activityLog')}
          </h2>
          {sessionLog.length === 0 ? (
            <p style={{ color: 'var(--surf-muted)', textAlign: 'center', padding: '1.5rem 0' }}>{tr('noActivity')}</p>
          ) : (
            <div className="pp-timeline">
              {sessionLog.slice(0, 20).map((act, i) => {
                const meta = getActionMeta(act.action);
                const Icon = meta.Icon;
                return (
                  <div key={i} className="pp-timeline-item">
                    <div className="pp-timeline-icon" style={{ background: meta.color }}>
                      <Icon size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="pp-timeline-name">
                        {meta.label}{act.detail ? `: ${act.detail}` : ''}
                      </div>
                      <div className="pp-timeline-time">
                        <Clock size={12} /> {relativeTime(act.date)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
