import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BrainCircuit,
  CheckCircle2,
  Lock,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  PlanId,
  PreferredLanguage,
  QuestionAttemptLog,
  QuestionDifficulty,
  QuestionSource,
  QuestionType,
  QuizQuestion,
  Subject,
} from '../types';
import { canAccessFeature, filterQuestionBank, SUBJECTS } from '../utils/neetLogic';

interface QuestionBankViewProps {
  baseQuestions: QuizQuestion[];
  aiQuestions: QuizQuestion[];
  bookmarks: string[];
  mistakeIds: string[];
  questionHistory: QuestionAttemptLog[];
  planId: PlanId;
  preferredLanguage: PreferredLanguage;
  onToggleBookmark: (id: string) => void;
  onRecordAttempt: (question: QuizQuestion, selectedIndex: number, isCorrect: boolean) => void;
  onAddAiQuestions: (questions: QuizQuestion[]) => void;
  onRequestUpgrade: (featureName: string, requiredPlan: 'plus' | 'pro') => void;
  onAskAiExplain: (question: QuizQuestion, wrongChoice: string) => void;
}

export function QuestionBankView({
  baseQuestions,
  aiQuestions,
  bookmarks,
  mistakeIds,
  questionHistory,
  planId,
  preferredLanguage,
  onToggleBookmark,
  onRecordAttempt,
  onAddAiQuestions,
  onRequestUpgrade,
  onAskAiExplain,
}: QuestionBankViewProps) {
  const [subject, setSubject] = useState<'All' | Subject>('All');
  const [chapter, setChapter] = useState('All');
  const [difficulty, setDifficulty] = useState<'All' | QuestionDifficulty>('All');
  const [source, setSource] = useState<'All' | QuestionSource>('All');
  const [questionType, setQuestionType] = useState<'All' | QuestionType>('All');
  const [viewMode, setViewMode] = useState<'all' | 'bookmarks' | 'mistakes' | 'history'>('all');
  const [search, setSearch] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const [genTopic, setGenTopic] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const allQuestions = useMemo(() => [...aiQuestions, ...baseQuestions], [aiQuestions, baseQuestions]);

  const chapters = useMemo(() => {
    const set = new Set<string>();
    allQuestions.forEach((q) => {
      if (subject === 'All' || q.subject === subject) set.add(q.chapter);
    });
    return ['All', ...Array.from(set)];
  }, [allQuestions, subject]);

  const filtered = useMemo(
    () =>
      filterQuestionBank(
        allQuestions,
        {
          subject,
          chapter,
          difficulty,
          source,
          questionType,
          onlyBookmarked: viewMode === 'bookmarks',
          onlyMistakes: viewMode === 'mistakes',
          search,
        },
        new Set(bookmarks),
        new Set(mistakeIds),
      ),
    [allQuestions, subject, chapter, difficulty, source, questionType, viewMode, search, bookmarks, mistakeIds],
  );

  const sessionStats = useMemo(() => {
    const total = questionHistory.length;
    const correct = questionHistory.filter((h) => h.isCorrect).length;
    const incorrect = total - correct;
    const netMarks = correct * 4 - incorrect;
    const accuracy = total === 0 ? 0 : Math.round((correct / total) * 100);
    return { total, correct, incorrect, netMarks, accuracy };
  }, [questionHistory]);

  const handleSelectOption = (q: QuizQuestion, optionIdx: number) => {
    if (answers[q.id] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));
    onRecordAttempt(q, optionIdx, optionIdx === q.correctIndex);
  };

  const handleGenerateAiMcqs = async () => {
    if (!canAccessFeature(planId, 'ai_question_gen')) {
      onRequestUpgrade('AI Question Generator', 'pro');
      return;
    }
    const topic = genTopic.trim() || (chapter !== 'All' ? chapter : 'Cell Cycle and Division');
    setGenLoading(true);
    setGenError(null);
    try {
      const res = await fetch('/api/gemini/generate-mcqs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          subject: subject === 'All' ? 'Botany' : subject,
          difficulty: difficulty === 'All' ? 'Moderate' : difficulty,
          count: 3,
          language: preferredLanguage,
        }),
      });
      const data = (await res.json()) as { questions?: QuizQuestion[]; error?: string };
      if (!res.ok) {
        setGenError(data.error || 'Could not generate MCQs right now.');
        return;
      }
      if (data.questions && data.questions.length > 0) {
        onAddAiQuestions(data.questions);
        setGenTopic('');
        setSource('All');
        setViewMode('all');
      } else {
        setGenError('No valid questions were returned. Please try again.');
      }
    } catch {
      setGenError('Network error while contacting AI Question Generator.');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Stats */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            NEET Question Bank &amp; Mistake Notebook
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Verified PYQs (with exam year) are strictly separated from NCERT Practice and AI-Generated questions. Marking: +4 / -1.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">{sessionStats.accuracy}%</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Accuracy</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-lg font-display font-bold tabular-nums text-blue-600 dark:text-sky-400">{sessionStats.netMarks}</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Net Marks</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-lg font-display font-bold tabular-nums text-rose-500">{mistakeIds.length}</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Mistakes</div>
          </div>
        </div>
      </div>

      {/* Mode Tabs + AI Generator Bar */}
      <div className="flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `All Questions (${allQuestions.length})` },
            { id: 'bookmarks', label: `Bookmarked (${bookmarks.length})` },
            { id: 'mistakes', label: `Mistake Notebook (${mistakeIds.length})` },
            { id: 'history', label: `Practice History (${questionHistory.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as typeof viewMode)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                  : 'glass-panel text-slate-600 dark:text-slate-300 hover:border-blue-500/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            placeholder="Topic for AI MCQs..."
            className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs w-48 focus:outline-none focus:border-violet-500"
          />
          <button
            type="button"
            onClick={handleGenerateAiMcqs}
            disabled={genLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {canAccessFeature(planId, 'ai_question_gen') ? <Sparkles className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>{genLoading ? 'Generating...' : 'Generate AI MCQs'}</span>
          </button>
        </div>
      </div>

      {genError && (
        <div className="p-3 rounded-xl border border-amber-400/40 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{genError}</span>
        </div>
      )}

      {viewMode !== 'history' ? (
        <>
          {/* Filters */}
          <div className="glass-panel rounded-xl p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value as 'All' | Subject);
                setChapter('All');
              }}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              <option value="All">All Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            <select
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              {chapters.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Chapters' : c}</option>
              ))}
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'All' | QuestionDifficulty)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              <option value="All">All Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Moderate">Moderate</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={source}
              onChange={(e) => setSource(e.target.value as 'All' | QuestionSource)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              <option value="All">All Sources</option>
              <option value="Verified PYQ">Verified PYQ</option>
              <option value="NCERT Practice">NCERT Practice</option>
              <option value="AI-Generated">AI-Generated</option>
            </select>

            <select
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value as 'All' | QuestionType)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              <option value="All">All Types</option>
              <option value="Single Correct">Single Correct</option>
              <option value="Assertion-Reason">Assertion-Reason</option>
              <option value="Statement-Based">Statement-Based</option>
              <option value="Match the Following">Match the Following</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full pl-8 pr-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>
          </div>

          {/* Question Cards */}
          <div className="space-y-4">
            {filtered.map((q) => {
              const selected = answers[q.id];
              const isAnswered = selected !== undefined;
              const isBookmarked = bookmarks.includes(q.id);
              const isCorrect = selected === q.correctIndex;

              const sourceStyle =
                q.source === 'Verified PYQ'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : q.source === 'AI-Generated'
                    ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
                    : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30';

              return (
                <article key={q.id} className="glass-panel rounded-2xl p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className={`px-2 py-0.5 rounded border font-semibold ${sourceStyle}`}>
                        {q.source === 'Verified PYQ' && q.examYear ? `Verified PYQ · NEET ${q.examYear}` : q.source}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {q.subject} · {q.chapter} · {q.difficulty} · {q.questionType}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(q.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer shrink-0"
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-white whitespace-pre-line font-medium">
                    {q.prompt}
                  </p>

                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      let cls = 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-950/60 hover:border-blue-500/50 text-slate-800 dark:text-slate-200';
                      if (isAnswered) {
                        if (idx === q.correctIndex) {
                          cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-200';
                        } else if (idx === selected) {
                          cls = 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-200';
                        } else {
                          cls = 'border-slate-200 dark:border-slate-800 opacity-60 text-slate-500';
                        }
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(q, idx)}
                          className={`px-4 py-3 rounded-xl border text-left text-xs sm:text-sm transition-colors flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${cls}`}
                        >
                          <span className="font-mono font-bold text-slate-400 shrink-0">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span>{isCorrect ? 'Correct (+4 marks)' : 'Incorrect (-1 mark) · Added to Mistake Notebook'}</span>
                        </div>
                        {!isCorrect && (
                          <button
                            type="button"
                            onClick={() => onAskAiExplain(q, q.options[selected] || 'wrong option')}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-600/15 text-violet-700 dark:text-violet-300 text-xs font-semibold cursor-pointer"
                          >
                            <BrainCircuit className="w-3.5 h-3.5" /> Explain Mistake with AI
                          </button>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}

            {filtered.length === 0 && (
              <div className="glass-panel rounded-xl p-10 text-center text-sm text-slate-500">
                No questions match your current filters or notebook tab.
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 text-sm font-semibold">
            Recent Practice History
          </div>
          {questionHistory.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No attempts logged yet.</div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
              {questionHistory.map((item, i) => (
                <div key={`${item.questionId}-${i}`} className="px-5 py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{item.subject} · {item.chapter}</div>
                    <div className="text-slate-500">{item.source} · {new Date(item.answeredAt).toLocaleString()}</div>
                  </div>
                  <span className={`font-mono font-bold ${item.isCorrect ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {item.isCorrect ? '+4' : '-1'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
