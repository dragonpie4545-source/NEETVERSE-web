import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { WEEKLY_STUDY_HOURS } from '../data/seedData';
import type {
  ChapterProgressState,
  MockAttempt,
  QuestionAttemptLog,
  Subject,
  SyllabusChapter,
} from '../types';
import {
  calculateChapterCompletion,
  calculateOverallAccuracy,
  calculatePredictedScore,
  calculateSubjectProgress,
  SUBJECTS,
} from '../utils/neetLogic';

interface AnalyticsViewProps {
  attempts: MockAttempt[];
  chapters: SyllabusChapter[];
  chapterProgress: Record<string, ChapterProgressState>;
  questionHistory: QuestionAttemptLog[];
}

export function AnalyticsView({
  attempts,
  chapters,
  chapterProgress,
  questionHistory,
}: AnalyticsViewProps) {
  const predicted = calculatePredictedScore(attempts, 0);
  const accuracy = calculateOverallAccuracy(attempts);
  const subjectProgress = useMemo(
    () => calculateSubjectProgress(chapters, chapterProgress),
    [chapters, chapterProgress],
  );

  // Filter short quick drills out of the /720 Mock Score Trend when full mocks exist
  const scoreTrendData = useMemo(() => {
    const fullMocks = attempts.filter(
      (a) => a.subject === 'Full Syllabus' || a.totalQuestions >= 45,
    );
    const source = (fullMocks.length > 0 ? fullMocks : attempts).slice(0, 8).reverse();
    return source.map((a, idx) => ({
      name: a.title.includes('#') ? a.title.split('(')[0].trim() : `Mock ${idx + 1}`,
      score: a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 720) : 0,
    }));
  }, [attempts]);

  const subjectAccuracy = useMemo(() => {
    const totals: Record<Subject, { correct: number; total: number }> = {
      Physics: { correct: 0, total: 0 },
      Chemistry: { correct: 0, total: 0 },
      Botany: { correct: 0, total: 0 },
      Zoology: { correct: 0, total: 0 },
    };
    questionHistory.forEach((h) => {
      totals[h.subject].total += 1;
      if (h.isCorrect) totals[h.subject].correct += 1;
    });
    return SUBJECTS.map((sub) => ({
      subject: sub,
      accuracy: totals[sub].total === 0 ? subjectProgress[sub].pct : Math.round((totals[sub].correct / totals[sub].total) * 100),
      completion: subjectProgress[sub].pct,
    }));
  }, [questionHistory, subjectProgress]);

  const weakChapters = useMemo(() => {
    return chapters
      .map((ch) => ({
        id: ch.id,
        chapter: ch.chapter,
        subject: ch.subject,
        weightage: ch.weightage,
        pct: calculateChapterCompletion(ch, chapterProgress[ch.id]),
      }))
      .filter((c) => c.weightage === 'High' && c.pct < 50)
      .slice(0, 6);
  }, [chapters, chapterProgress]);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Performance Analytics
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track weekly study consistency, mock score projections, subject accuracy, and high-weightage weak chapters.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-blue-500/10 text-center">
            <div className="text-xl font-display font-bold tabular-nums text-blue-600 dark:text-sky-400">
              {predicted}/720
            </div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Projected Score</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 text-center">
            <div className="text-xl font-display font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {accuracy}%
            </div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Mock Accuracy</div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Full Mock Score Trend (/720)</h3>
            <p className="text-xs text-slate-500">Short quick drills are excluded when full mocks exist.</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoreTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[360, 720]} ticks={[360, 450, 540, 630, 720]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, color: '#f8fafc', fontSize: 12 }}
                />
                <Line type="monotone" dataKey="score" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Weekly Study Hours vs Target</h3>
            <p className="text-xs text-slate-500">Target line: 6.5 hrs/day baseline</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_STUDY_HOURS}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 10, color: '#f8fafc', fontSize: 12 }}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Subject Accuracy &amp; Completion</h3>
          <div className="space-y-4">
            {subjectAccuracy.map((s) => (
              <div key={s.subject} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">{s.subject}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    Completion {s.completion}% · Accuracy {s.accuracy}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full" style={{ width: `${s.completion}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            High-Weightage Weakness Radar
          </h3>
          <div className="space-y-2.5">
            {weakChapters.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{c.chapter}</div>
                  <div className="text-[11px] text-slate-500">{c.subject} · High Weightage</div>
                </div>
                <span className="text-xs font-mono font-bold tabular-nums text-amber-500 shrink-0">{c.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
