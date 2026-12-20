import { useState } from 'react';
import { Crown, Moon, Save, Sun, UserCircle, Wifi } from 'lucide-react';
import avatarImg from '../assets/images/neetverse_student_avatar_1797750763393.jpg';
import type { PreferredLanguage, RouteId, ThemeMode, UserProfile } from '../types';

interface ProfileViewProps {
  profile: UserProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSaveProfile: (updates: Pick<UserProfile, 'displayName' | 'targetScore' | 'examYear' | 'dailyGoalMinutes' | 'preferredLanguage'>) => Promise<void>;
  onNavigate: (route: RouteId) => void;
  offlineCounts: { notes: number; flashcards: number; highlights: number };
}

export function ProfileView({
  profile,
  theme,
  onToggleTheme,
  onSaveProfile,
  onNavigate,
  offlineCounts,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.displayName);
  const [examYear, setExamYear] = useState(String(profile.examYear));
  const [targetScore, setTargetScore] = useState(String(profile.targetScore));
  const [dailyGoalHrs, setDailyGoalHrs] = useState(String((profile.dailyGoalMinutes / 60).toFixed(1)));
  const [lang, setLang] = useState<PreferredLanguage>(profile.preferredLanguage);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      displayName: name.trim() || profile.displayName,
      examYear: Number(examYear) || 2027,
      targetScore: Number(targetScore) || 650,
      dailyGoalMinutes: Math.max(30, Math.round((Number(dailyGoalHrs) || 6) * 60)),
      preferredLanguage: lang,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <img src={avatarImg} alt="Student avatar" className="w-16 h-16 rounded-2xl object-cover border border-sky-500/30" />
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white truncate">{profile.displayName}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {profile.email || 'Guest Preview Session'} · NEET UG {profile.examYear} Aspirant
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('subscription')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold cursor-pointer"
        >
          <Crown className="w-4 h-4" /> Plan: {profile.planId.toUpperCase()}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="text-sm font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
          <UserCircle className="w-4 h-4 text-sky-500" /> Personal Goals &amp; Preferences
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Student Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Target NEET Year</label>
            <input type="number" min={2025} max={2035} value={examYear} onChange={(e) => setExamYear(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Target Score (/720)</label>
            <input type="number" min={300} max={720} value={targetScore} onChange={(e) => setTargetScore(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Daily Study Goal (Hours)</label>
            <input type="number" step="0.5" min={1} max={16} value={dailyGoalHrs} onChange={(e) => setDailyGoalHrs(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">AI Tutor Language</label>
            <select value={lang} onChange={(e) => setLang(e.target.value as PreferredLanguage)} className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm">
              <option value="english">English</option>
              <option value="hinglish">Simple Hinglish</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Interface Theme</label>
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
              <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs text-emerald-500">{saved ? 'Preferences saved.' : ''}</div>
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer">
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </form>

      <div className="glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Wifi className="w-5 h-5 text-emerald-500" />
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">Offline Study Cache Ready</div>
            <div className="text-xs text-slate-500">
              {offlineCounts.notes} notes · {offlineCounts.flashcards} flashcards · {offlineCounts.highlights} book highlights cached locally
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
