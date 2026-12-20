import { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, Flag, Play, RotateCcw } from 'lucide-react';
import type { MockAttempt, PlanId, QuizQuestion, Subject } from '../types';
import { formatCountdown, scoreMockTest, SUBJECTS } from '../utils/neetLogic';

interface MockTestViewProps {
  questions: QuizQuestion[];
  planId: PlanId;
  pastAttempts: MockAttempt[];
  onSaveAttempt: (attempt: MockAttempt) => void;
  onRequestUpgrade: (featureName: string, requiredPlan: 'plus' | 'pro') => void;
}

type TestMode = 'full' | 'subject' | 'chapter';

export function MockTestView({
  questions,
  planId,
  pastAttempts,
  onSaveAttempt,
  onRequestUpgrade,
}: MockTestViewProps) {
  const [mode, setMode] = useState<TestMode>('subject');
  const [selectedSubject, setSelectedSubject] = useState<Subject>('Botany');
  const [markingCorrect, setMarkingCorrect] = useState(4);
  const [markingIncorrect, setMarkingIncorrect] = useState(1);

  const [active, setActive] = useState(false);
  const [testTitle, setTestTitle] = useState('');
  const [testQuestions, setTestQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [reviewIds, setReviewIds] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [durationAllocated, setDurationAllocated] = useState(180 * 60);
  const [resultSummary, setResultSummary] = useState<ReturnType<typeof scoreMockTest> | null>(null);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [active]);

  const startTest = (chosenMode: TestMode) => {
    if (chosenMode === 'full' && planId === 'free') {
      onRequestUpgrade('Full 180-Minute NEET Mock Tests', 'plus');
      return;
    }

    let pool = questions;
    let title = 'Full Syllabus NEET Simulation';
    let minutes = 180;

    if (chosenMode === 'subject') {
      pool = questions.filter((q) => q.subject === selectedSubject);
      if (pool.length === 0) pool = questions.slice(0, 6);
      title = `${selectedSubject} Sectional Test`;
      minutes = 45;
    } else if (chosenMode === 'chapter') {
      pool = questions.slice(0, Math.min(8, questions.length));
      title = 'High-Yield Chapter Drill';
      minutes = 20;
    } else {
      title = 'NEETVERSE 180-Min Full Mock';
      minutes = 180;
    }

    setMode(chosenMode);
    setTestTitle(title);
    setTestQuestions(pool);
    setAnswers({});
    setReviewIds(new Set());
    setCurrentIdx(0);
    setResultSummary(null);
    setDurationAllocated(minutes * 60);
    setSecondsLeft(minutes * 60);
    setActive(true);
  };

  const submitTest = () => {
    const summary = scoreMockTest(testQuestions, answers, markingCorrect, markingIncorrect);
    setResultSummary(summary);
    setActive(false);

    const attempt: MockAttempt = {
      id: `mock-${Date.now()}`,
      ownerId: 'local',
      title: testTitle,
      subject: mode === 'full' ? 'Full Syllabus' : selectedSubject,
      totalQuestions: summary.totalQuestions,
      correct: summary.correct,
      incorrect: summary.incorrect,
      skipped: summary.skipped,
      score: summary.score,
      maxScore: summary.maxScore,
      durationSeconds: Math.max(1, durationAllocated - secondsLeft),
      completedAt: new Date().toISOString(),
      markingCorrect,
      markingIncorrect,
    };
    onSaveAttempt(attempt);
  };

  const toggleReview = (id: string) => {
    setReviewIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const currentQ = testQuestions[currentIdx];
  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v !== undefined).length,
    [answers],
  );

  if (active && currentQ) {
    const isMarked = reviewIds.has(currentQ.id);
    return (
      <div className="space-y-4">
        <div className="glass-panel rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono text-sky-500 uppercase">{testTitle}</div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Question {currentIdx + 1} of {testQuestions.length} · Marking +{markingCorrect} / -{markingIncorrect}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-sm tabular-nums text-blue-600 dark:text-sky-400">
              <Clock className="w-4 h-4" />
              {formatCountdown(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={submitTest}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>{currentQ.subject} · {currentQ.chapter}</span>
              <span>{currentQ.source === 'Verified PYQ' && currentQ.examYear ? `PYQ ${currentQ.examYear}` : currentQ.source}</span>
            </div>

            <p className="text-base font-medium leading-relaxed text-slate-900 dark:text-white whitespace-pre-line">
              {currentQ.prompt}
            </p>

            <div className="space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const selected = answers[currentQ.id] === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                    className={`w-full px-4 py-3.5 rounded-xl border text-left text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-blue-500 bg-blue-500/15 text-blue-900 dark:text-sky-100'
                        : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/60 hover:border-blue-400'
                    }`}
                  >
                    <span className="font-mono font-bold text-slate-400">{String.fromCharCode(65 + idx)}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleReview(currentQ.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                    isMarked
                      ? 'border-violet-500 bg-violet-500/20 text-violet-700 dark:text-violet-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" /> {isMarked ? 'Marked for Review' : 'Mark for Review'}
                </button>
                <button
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: undefined }))}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Clear Response
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() =>
                    currentIdx < testQuestions.length - 1 ? setCurrentIdx((i) => i + 1) : submitTest()
                  }
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {currentIdx < testQuestions.length - 1 ? 'Save & Next' : 'Finish & Score'}
                </button>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Question Palette</h3>
            <div className="grid grid-cols-5 gap-2">
              {testQuestions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                const marked = reviewIds.has(q.id);
                let color = 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300';
                if (marked) color = 'bg-violet-500/20 border-violet-500 text-violet-600 dark:text-violet-300';
                else if (answered) color = 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-lg border text-xs font-mono font-bold tabular-nums cursor-pointer ${color} ${
                      idx === currentIdx ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-slate-500 space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800 tabular-nums">
              <div>Answered: {answeredCount}</div>
              <div>Marked for Review: {reviewIds.size}</div>
              <div>Unattempted: {testQuestions.length - answeredCount}</div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 space-y-2">
        <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
          Mock Test Centre
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Simulate exam conditions with a 180-minute timer, configurable marking scheme, question palette, and Mark for Review.
        </p>
      </div>

      {resultSummary && (
        <div className="glass-panel rounded-2xl p-6 border border-emerald-500/30 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-display font-bold text-lg">
              <Award className="w-5 h-5" />
              <span>Test Evaluated: {testTitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setResultSummary(null)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Dismiss
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
              <div className="text-2xl font-display font-bold tabular-nums text-blue-600 dark:text-sky-400">
                {resultSummary.score} / {resultSummary.maxScore}
              </div>
              <div className="text-xs text-slate-500">Score</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
              <div className="text-2xl font-display font-bold tabular-nums text-emerald-500">{resultSummary.correct}</div>
              <div className="text-xs text-slate-500">Correct</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
              <div className="text-2xl font-display font-bold tabular-nums text-rose-500">{resultSummary.incorrect}</div>
              <div className="text-xs text-slate-500">Incorrect</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-center">
              <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">{resultSummary.accuracyPct}%</div>
              <div className="text-xs text-slate-500">Accuracy</div>
            </div>
          </div>
        </div>
      )}

      {/* Marking Config */}
      <div className="glass-panel rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs">
        <span className="font-semibold text-slate-900 dark:text-white">Marking Scheme:</span>
        <label className="flex items-center gap-2">
          <span className="text-slate-500">Correct (+)</span>
          <input
            type="number"
            min={1}
            max={10}
            value={markingCorrect}
            onChange={(e) => setMarkingCorrect(Math.max(1, Number(e.target.value) || 4))}
            className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 tabular-nums"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-slate-500">Incorrect (-)</span>
          <input
            type="number"
            min={0}
            max={5}
            value={markingIncorrect}
            onChange={(e) => setMarkingIncorrect(Math.max(0, Number(e.target.value) || 0))}
            className="w-16 px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 tabular-nums"
          />
        </label>
      </div>

      {/* Launch Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase text-violet-500">Full Simulation · 180 min</div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">Full-Length NEET Mock</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Complete Physics, Chemistry, Botany, and Zoology paper with full exam timer and palette.
              {planId === 'free' ? ' Requires NEETVERSE Plus.' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => startTest('full')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> {planId === 'free' ? 'Unlock with Plus' : 'Start 180-Min Mock'}
          </button>
        </div>

        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-xs font-mono uppercase text-sky-500">Sectional · 45 min</div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">Subject Test</h3>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as Subject)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => startTest('subject')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Launch Subject Test
          </button>
        </div>

        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase text-emerald-500">Rapid Drill · 20 min</div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">Chapter Quick Test</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Free mixed high-yield drill to sharpen speed and reduce negative marking errors.
            </p>
          </div>
          <button
            type="button"
            onClick={() => startTest('chapter')}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-semibold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Start Quick Drill
          </button>
        </div>
      </div>

      {/* Attempt History */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold">
          Past Mock Test Attempts
        </div>
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
          {pastAttempts.map((m) => (
            <div key={m.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {m.title}
                </div>
                <div className="text-slate-500 mt-0.5">
                  {m.subject} · {m.correct}C / {m.incorrect}W / {m.skipped}S · {new Date(m.completedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="font-mono font-bold text-sm tabular-nums text-blue-600 dark:text-sky-400">
                {m.score} / {m.maxScore}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
