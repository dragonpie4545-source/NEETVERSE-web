import { ArrowRight, BookOpenCheck, BrainCircuit, CheckCircle2, Moon, ShieldCheck, Stethoscope, Sun, Target, Timer } from 'lucide-react';
import heroImg from '../assets/images/neetverse_hero_study_1797750767909.jpg';
import type { ThemeMode } from '../types';

interface WelcomeScreenProps {
  onGoogleSignIn: () => void;
  onContinueGuest: () => void;
  signingIn: boolean;
  authError: string | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function WelcomeScreen({
  onGoogleSignIn,
  onContinueGuest,
  signingIn,
  authError,
  theme,
  onToggleTheme,
}: WelcomeScreenProps) {
  return (
    <div className="min-h-screen medical-canvas text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="w-full max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between border-b border-slate-200/70 dark:border-sky-500/15">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-bold tracking-tight text-lg text-slate-900 dark:text-white">
              NEETVERSE
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300/80 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-blue-600" />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 py-10 lg:py-16 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="text-xs font-mono uppercase tracking-[0.22em] text-blue-600 dark:text-sky-400 font-semibold">
            Your Dream · Your Discipline · Your White Coat
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-display font-bold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
            Your personal NEET-UG coaching institute, open 24/7.
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Master Physics, Chemistry, Botany, and Zoology with structured Class 11 &amp; 12 tracking, verified PYQs, a Gemini AI tutor in Hinglish &amp; English, full 180-minute mock tests, Smart Book Pass, and real-time analytics.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={signingIn}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{signingIn ? 'Connecting Google Account...' : 'Sign in with Google'}</span>
            </button>

            <button
              type="button"
              onClick={onContinueGuest}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 dark:border-sky-400/30 bg-white/90 dark:bg-slate-900/70 hover:border-blue-500 text-slate-900 dark:text-white font-medium text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Continue to Student Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {authError && (
            <div className="p-3 rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-700 dark:text-rose-200">
              {authError}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
            <div className="space-y-1">
              <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">4 Subjects</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Phy · Chem · Bot · Zoo</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">180 Min</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">NEET Mock Centre</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">Hinglish</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">AI Doubt Tutor</div>
            </div>
            <div className="space-y-1">
              <div className="text-lg font-display font-bold tabular-nums text-slate-900 dark:text-white">₹0 Free</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Core prep unlocked</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-sky-500/20 shadow-2xl shadow-blue-950/20">
            <img
              src={heroImg}
              alt="NEETVERSE focused medical preparation study workspace"
              className="w-full h-72 sm:h-80 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050811]/90 via-[#050811]/25 to-transparent flex flex-col justify-end p-6">
              <div className="text-xs font-mono uppercase tracking-wider text-sky-300">Command Workspace</div>
              <div className="text-xl font-display font-semibold text-white mt-1">
                Track every chapter, mistake, and mock score in one unified hub.
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { icon: BrainCircuit, title: 'AI NEET Tutor', desc: 'Step-by-step numericals, Hinglish answers & question image upload.' },
              { icon: BookOpenCheck, title: 'Smart Book Pass', desc: 'Interactive NCERT companion reader with highlights, ink & AI assistant.' },
              { icon: Target, title: 'Verified Question Bank', desc: 'PYQs clearly separated from NCERT & AI-generated drills.' },
              { icon: Timer, title: 'Discipline Tools', desc: 'Pomodoro tracker, backlog distributor & auto-rescheduling timetable.' },
            ].map((feat) => (
              <div
                key={feat.title}
                className="glass-panel rounded-xl p-4 flex items-start gap-3"
              >
                <div className="p-2 rounded-lg bg-blue-600/10 dark:bg-sky-500/15 text-blue-600 dark:text-sky-400 shrink-0">
                  <feat.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {feat.title}
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
