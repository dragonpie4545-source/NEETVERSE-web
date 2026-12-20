import { useEffect, useMemo, useState } from 'react';
import { Bell, Pause, Play, RotateCcw, Save } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { StudySessionLog, Subject } from '../types';
import { formatCountdown, SUBJECTS } from '../utils/neetLogic';

interface StudyTrackerViewProps {
  logs: StudySessionLog[];
  onLogSession: (subject: Subject, mode: 'Self-Study' | 'Lecture', durationMinutes: number) => void;
}

export function StudyTrackerView({ logs, onLogSession }: StudyTrackerViewProps) {
  const [tab, setTab] = useState<'pomodoro' | 'stopwatch'>('pomodoro');
  const [subject, setSubject] = useState<Subject>('Physics');
  const [mode, setMode] = useState<'Self-Study' | 'Lecture'>('Self-Study');

  // Pomodoro state
  const [pomoMinutes, setPomoMinutes] = useState(25);
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [breakReminder, setBreakReminder] = useState(false);

  // Stopwatch state
  const [swSeconds, setSwSeconds] = useState(0);
  const [swRunning, setSwRunning] = useState(false);

  useEffect(() => {
    if (!pomoRunning) return;
    const id = window.setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          setBreakReminder(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pomoRunning]);

  useEffect(() => {
    if (!swRunning) return;
    const id = window.setInterval(() => setSwSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [swRunning]);

  const dailyTotals = useMemo(() => {
    const map = new Map<string, number>();
    logs.forEach((l) => map.set(l.dateKey, (map.get(l.dateKey) || 0) + l.durationMinutes));
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([dateKey, mins]) => ({
        day: dateKey.slice(5),
        hours: Number((mins / 60).toFixed(1)),
      }));
  }, [logs]);

  const byMode = useMemo(() => {
    let selfMin = 0;
    let lecMin = 0;
    logs.forEach((l) => {
      if (l.mode === 'Lecture') lecMin += l.durationMinutes;
      else selfMin += l.durationMinutes;
    });
    return { selfHours: (selfMin / 60).toFixed(1), lecHours: (lecMin / 60).toFixed(1) };
  }, [logs]);

  const handleSaveCurrent = () => {
    const mins = tab === 'pomodoro'
      ? Math.max(1, Math.round((pomoMinutes * 60 - pomoSeconds) / 60) || pomoMinutes)
      : Math.max(1, Math.round(swSeconds / 60));
    onLogSession(subject, mode, mins);
    if (tab === 'stopwatch') {
      setSwRunning(false);
      setSwSeconds(0);
    } else {
      setPomoRunning(false);
      setPomoSeconds(pomoMinutes * 60);
      setBreakReminder(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">Study Tracker</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track Lecture vs Self-Study hours with Pomodoro focus blocks, break reminders, and a live stopwatch.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 rounded-xl bg-sky-500/10 text-center">
            <div className="text-lg font-bold tabular-nums text-sky-600 dark:text-sky-400">{byMode.selfHours}h</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Self-Study</div>
          </div>
          <div className="px-4 py-2 rounded-xl bg-violet-500/10 text-center">
            <div className="text-lg font-bold tabular-nums text-violet-600 dark:text-violet-400">{byMode.lecHours}h</div>
            <div className="text-[10px] font-mono uppercase text-slate-500">Lectures</div>
          </div>
        </div>
      </div>

      {breakReminder && (
        <div className="p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 flex items-center justify-between gap-3 text-sm text-emerald-700 dark:text-emerald-300">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 shrink-0" />
            <span>Focus block finished! Take a 5-minute eye break, hydrate, then save your logged session.</span>
          </div>
          <button
            type="button"
            onClick={() => setBreakReminder(false)}
            className="text-xs underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setTab('pomodoro')}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${tab === 'pomodoro' ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-sm' : 'text-slate-500'}`}
            >
              Pomodoro Timer
            </button>
            <button
              type="button"
              onClick={() => setTab('stopwatch')}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${tab === 'stopwatch' ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-sky-400 shadow-sm' : 'text-slate-500'}`}
            >
              Stopwatch
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as 'Self-Study' | 'Lecture')}
              className="px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
            >
              <option value="Self-Study">Self-Study</option>
              <option value="Lecture">Lecture</option>
            </select>
          </div>

          {tab === 'pomodoro' && (
            <div className="flex justify-center gap-2">
              {[25, 50, 90].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoMinutes(m);
                    setPomoSeconds(m * 60);
                  }}
                  className={`px-3 py-1 rounded-md text-xs font-mono border cursor-pointer ${
                    pomoMinutes === m
                      ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-sky-400'
                      : 'border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          )}

          <div className="py-6 text-center">
            <div className="text-5xl sm:text-6xl font-mono font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
              {tab === 'pomodoro' ? formatCountdown(pomoSeconds) : formatCountdown(swSeconds)}
            </div>
            <div className="text-xs text-slate-500 mt-2">{subject} · {mode}</div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                tab === 'pomodoro' ? setPomoRunning((v) => !v) : setSwRunning((v) => !v)
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              {(tab === 'pomodoro' ? pomoRunning : swRunning) ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{(tab === 'pomodoro' ? pomoRunning : swRunning) ? 'Pause' : 'Start'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (tab === 'pomodoro') {
                  setPomoRunning(false);
                  setPomoSeconds(pomoMinutes * 60);
                } else {
                  setSwRunning(false);
                  setSwSeconds(0);
                }
              }}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
              aria-label="Reset timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleSaveCurrent}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" /> Log Block
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Daily Study Hours (Last 7 Days)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyTotals}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 10,
                    color: '#f8fafc',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="hours" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 max-h-44 overflow-y-auto divide-y divide-slate-200/60 dark:divide-slate-800">
            {logs.slice(0, 8).map((l) => (
              <div key={l.id} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-white">{l.subject}</span>
                  <span className="text-slate-500"> · {l.mode} · {l.dateKey}</span>
                </div>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{l.durationMinutes} min</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
