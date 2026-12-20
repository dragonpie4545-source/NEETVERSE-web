import { useState } from 'react';
import { CalendarPlus, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import type { BacklogItem, Priority, Subject } from '../types';
import { SUBJECTS } from '../utils/neetLogic';

interface BacklogViewProps {
  items: BacklogItem[];
  onAdd: (item: BacklogItem) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onAutoDistribute: (dailyTargetMinutes: number) => void;
}

export function BacklogView({
  items,
  onAdd,
  onToggle,
  onDelete,
  onAutoDistribute,
}: BacklogViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<Subject>('Physics');
  const [chapter, setChapter] = useState('');
  const [type, setType] = useState<BacklogItem['type']>('Lecture');
  const [minutes, setMinutes] = useState('60');
  const [priority, setPriority] = useState<Priority>('High');
  const [dailyCap, setDailyCap] = useState('120');

  const pending = items.filter((i) => !i.completed);
  const completed = items.filter((i) => i.completed);
  const remainingMins = pending.reduce((sum, i) => sum + i.estimatedMinutes, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !chapter.trim()) return;
    onAdd({
      id: `bl-${Date.now()}`,
      title: title.trim(),
      subject,
      chapter: chapter.trim(),
      type,
      estimatedMinutes: Math.max(15, Number(minutes) || 60),
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setChapter('');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Backlog Manager</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track pending lectures and chapters, then automatically distribute them across upcoming days by your daily capacity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-center">
            <div className="text-lg font-bold tabular-nums text-amber-500">{pending.length}</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Pending</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-center">
            <div className="text-lg font-bold tabular-nums text-sky-500">{(remainingMins / 60).toFixed(1)}h</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Remaining</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 text-center">
            <div className="text-lg font-bold tabular-nums text-emerald-500">{completed.length}</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Done</div>
          </div>
        </div>
      </div>

      {/* Add Backlog Item + Auto Distributor */}
      <div className="grid lg:grid-cols-12 gap-5">
        <form onSubmit={handleSubmit} className="lg:col-span-8 glass-panel rounded-2xl p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-sky-500" /> Add Pending Lecture or Chapter
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Ray Optics Lecture 4–5" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
            <input value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="Chapter name" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={type} onChange={(e) => setType(e.target.value as BacklogItem['type'])} className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
              <option value="Lecture">Lecture</option>
              <option value="Chapter">Chapter</option>
              <option value="Practice">Practice</option>
            </select>
            <input type="number" min={15} max={480} value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="Mins" className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs tabular-nums" />
            <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
            Add to Backlog
          </button>
        </form>

        <div className="lg:col-span-4 glass-panel rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <CalendarPlus className="w-4 h-4 text-violet-500" /> Auto-Distribute Schedule
            </div>
            <p className="text-xs text-slate-500">
              Set how many minutes per day you can dedicate strictly to clearing backlog items.
            </p>
            <input
              type="number"
              min={30}
              max={480}
              value={dailyCap}
              onChange={(e) => setDailyCap(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs tabular-nums"
            />
          </div>
          <button
            type="button"
            onClick={() => onAutoDistribute(Math.max(30, Number(dailyCap) || 120))}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer"
          >
            Auto-Distribute Tasks
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="glass-panel rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        {items.map((item) => (
          <div key={item.id} className="p-4 flex items-center justify-between gap-3">
            <button type="button" onClick={() => onToggle(item.id)} className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer">
              {item.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" /> : <Circle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />}
              <div className="min-w-0">
                <div className={`text-sm font-semibold ${item.completed ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                  {item.title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {item.subject} · {item.chapter} · {item.type} · <span className="tabular-nums">{item.estimatedMinutes} min</span> · {item.priority}
                  {item.scheduledDate && <span className="text-sky-500 font-mono"> · Scheduled: {item.scheduledDate}</span>}
                </div>
              </div>
            </button>
            <button type="button" onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer" aria-label="Delete backlog item">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
