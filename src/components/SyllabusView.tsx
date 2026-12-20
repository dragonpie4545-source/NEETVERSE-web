import { useMemo, useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  FlaskConical,
  Minus,
  Plus,
  Search,
} from 'lucide-react';
import type { ChapterProgressState, RouteId, Subject, SyllabusChapter } from '../types';
import { calculateChapterCompletion, calculateSubjectProgress, SUBJECTS } from '../utils/neetLogic';

interface SyllabusViewProps {
  chapters: SyllabusChapter[];
  progressMap: Record<string, ChapterProgressState>;
  onUpdateProgress: (chapterId: string, next: ChapterProgressState) => void;
  onNavigate: (route: RouteId, prefill?: { subject?: Subject; topic?: string }) => void;
}

export function SyllabusView({
  chapters,
  progressMap,
  onUpdateProgress,
  onNavigate,
}: SyllabusViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<'All' | Subject>('All');
  const [classFilter, setClassFilter] = useState<'All' | 11 | 12>('All');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(chapters[0]?.id ?? null);

  const subjectStats = useMemo(
    () => calculateSubjectProgress(chapters, progressMap),
    [chapters, progressMap],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chapters.filter((ch) => {
      if (selectedSubject !== 'All' && ch.subject !== selectedSubject) return false;
      if (classFilter !== 'All' && ch.classLevel !== classFilter) return false;
      if (q && !`${ch.chapter} ${ch.unit} ${ch.subject}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [chapters, selectedSubject, classFilter, search]);

  const getProgress = (ch: SyllabusChapter): ChapterProgressState =>
    progressMap[ch.id] || {
      lecturesCompleted: 0,
      ncertChecked: ch.ncertChecklistLabels.map(() => false),
      notes: '',
      pyqsDone: false,
      mcqsDone: false,
    };

  const overallPct = Math.round(
    SUBJECTS.reduce((sum, s) => sum + subjectStats[s].pct, 0) / SUBJECTS.length,
  );

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Complete NEET-UG Syllabus (Class 11 &amp; 12)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track lectures, NCERT checklists, formulas, personal notes, PYQs, and chapter MCQs across Physics, Chemistry, Botany, and Zoology.
          </p>
        </div>
        <div className="px-5 py-3 rounded-xl bg-blue-600/10 dark:bg-sky-500/10 border border-blue-500/20 text-center shrink-0">
          <div className="text-2xl font-display font-bold tabular-nums text-blue-600 dark:text-sky-400">
            {overallPct}%
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Overall Progress
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['All', ...SUBJECTS] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSelectedSubject(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedSubject === sub
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {sub}
              {sub !== 'All' && (
                <span className="ml-1.5 opacity-80 tabular-nums">{subjectStats[sub].pct}%</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 11, 12] as const).map((cls) => (
            <button
              key={String(cls)}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                classFilter === cls
                  ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cls === 'All' ? 'All Classes' : `Class ${cls}`}
            </button>
          ))}

          <div className="relative flex-1 min-w-[190px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chapter or unit..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Chapter List */}
      <div className="space-y-3">
        {filtered.map((ch) => {
          const p = getProgress(ch);
          const pct = calculateChapterCompletion(ch, p);
          const expanded = expandedId === ch.id;

          return (
            <div key={ch.id} className="glass-panel rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : ch.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span className="text-blue-600 dark:text-sky-400 font-semibold">{ch.subject}</span>
                    <span>· Class {ch.classLevel}</span>
                    <span>· {ch.unit}</span>
                    <span>· {ch.weightage} Weightage</span>
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {ch.chapter}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="hidden sm:flex items-center gap-2 w-28">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200 w-9 text-right">
                      {pct}%
                    </span>
                  </div>
                  <span className="sm:hidden text-xs font-mono font-semibold tabular-nums text-blue-600 dark:text-sky-400">
                    {pct}%
                  </span>
                  {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </button>

              {expanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-200/70 dark:border-slate-800/80 grid lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-6 space-y-4">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                      <div>
                        <div className="text-xs font-semibold text-slate-900 dark:text-white">Lecture Tracker</div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {p.lecturesCompleted} / {ch.totalLectures} completed
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProgress(ch.id, {
                              ...p,
                              lecturesCompleted: Math.max(0, p.lecturesCompleted - 1),
                            })
                          }
                          className="p-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                          aria-label="Decrease lectures"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProgress(ch.id, {
                              ...p,
                              lecturesCompleted: Math.min(ch.totalLectures, p.lecturesCompleted + 1),
                            })
                          }
                          className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-500 cursor-pointer"
                          aria-label="Increase lectures"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        NCERT Revision Checklist
                      </div>
                      {ch.ncertChecklistLabels.map((label, idx) => {
                        const checked = Boolean(p.ncertChecked[idx]);
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => {
                              const nextChecks = ch.ncertChecklistLabels.map((_, i) =>
                                i === idx ? !Boolean(p.ncertChecked[i]) : Boolean(p.ncertChecked[i]),
                              );
                              onUpdateProgress(ch.id, { ...p, ncertChecked: nextChecks });
                            }}
                            className="w-full flex items-center gap-2.5 text-left text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            {checked ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className={checked ? 'line-through text-slate-400' : ''}>{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateProgress(ch.id, { ...p, pyqsDone: !p.pyqsDone })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                          p.pyqsDone
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {p.pyqsDone ? 'PYQs Completed' : 'Mark PYQs Done'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateProgress(ch.id, { ...p, mcqsDone: !p.mcqsDone })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                          p.mcqsDone
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {p.mcqsDone ? 'MCQs Completed' : 'Mark MCQs Done'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 space-y-4">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                        Important Topics &amp; Formula Sheet
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                        <p><strong className="text-slate-900 dark:text-white">Topics:</strong> {ch.importantTopics.join(' · ')}</p>
                        {ch.formulas.length > 0 && (
                          <div className="mt-2 p-2.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-blue-700 dark:text-sky-300 space-y-1">
                            {ch.formulas.map((f) => (
                              <div key={f} className="flex items-center gap-1.5">
                                <FlaskConical className="w-3 h-3 shrink-0 opacity-70" />
                                <span>{f}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                        Chapter Notes (Saved Offline &amp; Cloud)
                      </label>
                      <textarea
                        rows={2}
                        value={p.notes}
                        onChange={(e) => onUpdateProgress(ch.id, { ...p, notes: e.target.value })}
                        placeholder="Write key traps, NCERT line numbers, or mistakes..."
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate('practice', { subject: ch.subject, topic: ch.chapter })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-700 dark:text-sky-300 text-xs font-semibold hover:bg-blue-600/25 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" /> Practice Chapter MCQs
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('tutor', { subject: ch.subject, topic: ch.chapter })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/15 text-violet-700 dark:text-violet-300 text-xs font-semibold hover:bg-violet-600/25 cursor-pointer"
                      >
                        <BrainCircuit className="w-3.5 h-3.5" /> Ask AI Tutor
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="glass-panel rounded-xl p-8 text-center text-sm text-slate-500">
            No chapters match your current filters.
          </div>
        )}
      </div>
    </div>
  );
}
