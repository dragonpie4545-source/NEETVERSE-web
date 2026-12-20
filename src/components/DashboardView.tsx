import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Crown,
  Flame,
  Plus,
  Quote,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MOTIVATIONAL_QUOTES, UPCOMING_TESTS } from '../data/seedData';
import type {
  ChapterProgressState,
  MockAttempt,
  Priority,
  RouteId,
  StudySessionLog,
  StudyTask,
  Subject,
  SyllabusChapter,
  UserProfile,
} from '../types';
import {
  calculatePredictedScore,
  calculateSubjectProgress,
  computeTaskCompletion,
  getDaysUntilNeet,
  SUBJECTS,
  validateTaskInput,
} from '../utils/neetLogic';

interface DashboardViewProps {
  profile: UserProfile;
  tasks: StudyTask[];
  chapters: SyllabusChapter[];
  chapterProgress: Record<string, ChapterProgressState>;
  studyLogs: StudySessionLog[];
  mockAttempts: MockAttempt[];
  onToggleTask: (id: string) => void;
  onAddTask: (title: string, subject: Subject, chapter: string, durationMinutes: number, priority: Priority) => void;
  onDeleteTask: (id: string) => void;
  onNavigate: (route: RouteId) => void;
}

const SUBJECT_ACCENT: Record<Subject, { bar: string; text: string; bg: string }> = {
  Physics: { bar: 'bg-sky-500', text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-500/10' },
  Chemistry: { bar: 'bg-violet-500', text: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-500/10' },
  Botany: { bar: 'bg-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  Zoology: { bar: 'bg-indigo-500', text: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/10' },
};

export function DashboardView({
  profile,
  tasks,
  chapters,
  chapterProgress,
  studyLogs,
  mockAttempts,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onNavigate,
}: DashboardViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Physics');
  const [chapter, setChapter] = useState('');
  const [duration, setDuration] = useState('45');
  const [priority, setPriority] = useState<Priority>('High');
  const [showAdd, setShowAdd] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const daysLeft = getDaysUntilNeet(profile.examYear);
  const predictedScore = calculatePredictedScore(mockAttempts, 0);
  const taskStats = computeTaskCompletion(tasks);
  const subjectStats = calculateSubjectProgress(chapters, chapterProgress);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMinutes = studyLogs
    .filter((l) => l.dateKey === todayKey)
    .reduce((sum, l) => sum + l.durationMinutes, 0);
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, profile.dailyGoalMinutes)) * 100));

  const quote = MOTIVATIONAL_QUOTES[new Date().getDate() % MOTIVATIONAL_QUOTES.length];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const dur = Number.parseInt(duration, 10);
    const errors = validateTaskInput(title, chapter, dur);
    if (errors) {
      setFormError(Object.values(errors)[0]);
      return;
    }
    onAddTask(title.trim(), subject, chapter.trim(), dur, priority);
    setTitle('');
    setChapter('');
    setDuration('45');
    setFormError(null);
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Countdown */}
      <section className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-sky-400">
            <span>NEET UG {profile.examYear}</span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span>Plan: {profile.planId === 'pro' ? 'PRO' : profile.planId === 'plus' ? 'PLUS' : 'FREE'}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {profile.displayName}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Quote className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
            <span>
              {quote.text} <span className="text-slate-400">— {quote.author}</span>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="px-5 py-3.5 rounded-xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 border border-blue-500/20 dark:border-sky-400/25 text-center min-w-[130px]">
            <div className="text-3xl font-display font-bold tabular-nums text-blue-600 dark:text-sky-400">
              {daysLeft}
            </div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Days to NEET
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('mock')}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/20 transition-all whitespace-nowrap cursor-pointer"
          >
            <span>Start Mock Test</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Primary KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Today&apos;s Study</span>
            <Clock className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {(todayMinutes / 60).toFixed(1)}h{' '}
            <span className="text-sm font-normal text-slate-500">/ {(profile.dailyGoalMinutes / 60).toFixed(1)}h</span>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Study Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {profile.streakDays} <span className="text-sm font-normal text-slate-500">days</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">Keep logging blocks daily</div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Projected Score</span>
            <Sparkles className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {predictedScore} <span className="text-sm font-normal text-slate-500">/ 720</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 tabular-nums">Target: {profile.targetScore}</div>
        </div>

        <div className="glass-panel rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span>Today&apos;s Targets</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
            {taskStats.completed} <span className="text-sm font-normal text-slate-500">/ {taskStats.total}</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 tabular-nums">{taskStats.pct}% complete</div>
        </div>
      </section>

      {/* 4 Subject Progress Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
            Subject Mastery — Class 11 &amp; 12
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('syllabus')}
            className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Open Full Syllabus
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUBJECTS.map((sub) => {
            const st = subjectStats[sub];
            const style = SUBJECT_ACCENT[sub];
            return (
              <button
                key={sub}
                type="button"
                onClick={() => onNavigate('syllabus')}
                className="glass-panel rounded-xl p-5 text-left hover:border-blue-500/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${style.text}`}>{sub}</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {st.completedChapters}/{st.totalChapters} ch
                  </span>
                </div>
                <div className="mt-3 text-3xl font-display font-bold tabular-nums text-slate-900 dark:text-white">
                  {st.pct}%
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${style.bar} transition-all`} style={{ width: `${st.pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Targets + Quick Module Grid */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                Today&apos;s Study Targets &amp; Pending Tasks
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {taskStats.minutesDone} of {taskStats.minutesTotal} planned minutes completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Target</span>
            </button>
          </div>

          {showAdd && (
            <form onSubmit={handleCreateTask} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Task title (e.g. Revise Lac Operon)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  placeholder="Chapter name"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as Subject)}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={480}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="Minutes"
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm tabular-nums"
                />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              {formError && <p className="text-xs text-rose-500">{formError}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-1.5 text-xs text-slate-500 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                  Save Target
                </button>
              </div>
            </form>
          )}

          <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
            {tasks.length === 0 ? (
              <p className="py-6 text-sm text-slate-500 text-center">No targets scheduled today. Add your first task above.</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {task.subject} · {task.chapter} · <span className="tabular-nums">{task.durationMinutes} min</span> · {task.priority}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="glass-panel rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-sky-500" />
                Upcoming Tests
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('mock')}
                className="text-xs font-semibold text-blue-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Open Centre
              </button>
            </div>
            <div className="space-y-2.5">
              {UPCOMING_TESTS.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{t.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{t.date} · {t.duration}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('mock')}
                    className="px-2.5 py-1 rounded-md text-xs font-semibold text-blue-600 dark:text-sky-400 bg-blue-500/10 hover:bg-blue-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Launch
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'tutor' as RouteId, label: 'AI NEET Tutor', desc: 'Ask in Hinglish', icon: BrainCircuit },
              { id: 'books' as RouteId, label: 'Book Pass', desc: 'Smart Reader', icon: BookOpen },
              { id: 'backlog' as RouteId, label: 'Backlog', desc: 'Auto-Schedule', icon: Clock },
              { id: 'subscription' as RouteId, label: 'Plans & QR', desc: 'Free / ₹49 / ₹99', icon: Crown },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="glass-panel rounded-xl p-4 text-left hover:border-blue-500/40 transition-colors cursor-pointer"
              >
                <card.icon className="w-5 h-5 text-blue-600 dark:text-sky-400 mb-2" />
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{card.label}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{card.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
