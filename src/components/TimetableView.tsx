import { useState } from 'react';
import { CalendarClock, CheckCircle2, Plus, RefreshCw, Trash2, XCircle } from 'lucide-react';
import type { Subject, TimetableSlot } from '../types';
import { SUBJECTS } from '../utils/neetLogic';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface TimetableViewProps {
  slots: TimetableSlot[];
  onAddSlot: (slot: TimetableSlot) => void;
  onSetStatus: (id: string, status: TimetableSlot['status']) => void;
  onDeleteSlot: (id: string) => void;
  onRescheduleMissed: () => number;
}

export function TimetableView({
  slots,
  onAddSlot,
  onSetStatus,
  onDeleteSlot,
  onRescheduleMissed,
}: TimetableViewProps) {
  const [dayFilter, setDayFilter] = useState('All');
  const [day, setDay] = useState('Mon');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('19:30');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TimetableSlot['category']>('Self-Study');
  const [subject, setSubject] = useState<Subject>('Physics');
  const [notice, setNotice] = useState<string | null>(null);

  const missedCount = slots.filter((s) => s.status === 'Missed').length;
  const visible = dayFilter === 'All' ? slots : slots.filter((s) => s.day === dayFilter);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddSlot({
      id: `tt-${Date.now()}`,
      day,
      startTime,
      endTime,
      title: title.trim(),
      category,
      subject,
      status: 'Pending',
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-sky-500" />
            Daily Timetable &amp; Rescheduler
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Organize school, coaching, self-study, homework, and revision slots with one-click rescheduling for missed tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const moved = onRescheduleMissed();
            setNotice(moved > 0 ? `Rescheduled ${moved} missed slot(s) to the next day as Pending.` : 'No missed slots to reschedule.');
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Reschedule Missed ({missedCount})
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form onSubmit={handleAdd} className="glass-panel rounded-2xl p-5 grid sm:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Day</label>
          <select value={day} onChange={(e) => setDay(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">Start</label>
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
        </div>
        <div>
          <label className="block text-[11px] text-slate-500 mb-1">End</label>
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[11px] text-slate-500 mb-1">Slot Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Organic Name Reactions" className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs" />
        </div>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add Slot
        </button>

        <div className="sm:col-span-3 flex gap-3">
          <select value={category} onChange={(e) => setCategory(e.target.value as TimetableSlot['category'])} className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
            <option value="Self-Study">Self-Study</option>
            <option value="School">School</option>
            <option value="Coaching">Coaching</option>
            <option value="Homework">Homework</option>
            <option value="Revision">Revision</option>
          </select>
          <select value={subject} onChange={(e) => setSubject(e.target.value as Subject)} className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs">
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {['All', ...DAYS].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDayFilter(d)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              dayFilter === d ? 'bg-blue-600 text-white' : 'glass-panel text-slate-600 dark:text-slate-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl divide-y divide-slate-200/70 dark:divide-slate-800">
        {visible.map((s) => (
          <div key={s.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono text-sky-500">
                {s.day} · {s.startTime}–{s.endTime} · {s.category}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{s.title}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSetStatus(s.id, 'Completed')}
                className={`p-1.5 rounded-lg border cursor-pointer ${s.status === 'Completed' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'border-slate-300 dark:border-slate-700 text-slate-400'}`}
                title="Mark Completed"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onSetStatus(s.id, 'Missed')}
                className={`p-1.5 rounded-lg border cursor-pointer ${s.status === 'Missed' ? 'bg-rose-500/20 border-rose-500 text-rose-500' : 'border-slate-300 dark:border-slate-700 text-slate-400'}`}
                title="Mark Missed"
              >
                <XCircle className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => onDeleteSlot(s.id)} className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
