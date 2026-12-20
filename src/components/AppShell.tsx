import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  BookOpen,
  BookMarked,
  BrainCircuit,
  CalendarClock,
  CheckSquare,
  Crown,
  FileText,
  HelpCircle,
  Home,
  Layers,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Stethoscope,
  Sun,
  Timer,
  UserCircle,
  WifiOff,
  X,
} from 'lucide-react';
import type { PlanId, RouteId, ThemeMode } from '../types';

interface NavItem {
  id: RouteId;
  label: string;
  icon: typeof Home;
  section: 'core' | 'tools' | 'account';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, section: 'core' },
  { id: 'syllabus', label: 'Syllabus', icon: ListChecks, section: 'core' },
  { id: 'practice', label: 'Practice', icon: CheckSquare, section: 'core' },
  { id: 'tutor', label: 'AI Tutor', icon: BrainCircuit, section: 'core' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, section: 'core' },
  { id: 'mock', label: 'Mock Tests', icon: FileText, section: 'tools' },
  { id: 'books', label: 'Smart Book Pass', icon: BookOpen, section: 'tools' },
  { id: 'tracker', label: 'Study Tracker', icon: Timer, section: 'tools' },
  { id: 'revision', label: 'Smart Revision', icon: Layers, section: 'tools' },
  { id: 'backlog', label: 'Backlog Manager', icon: BookMarked, section: 'tools' },
  { id: 'timetable', label: 'Timetable', icon: CalendarClock, section: 'tools' },
  { id: 'subscription', label: 'Plans & Pay', icon: Crown, section: 'account' },
  { id: 'support', label: 'Support Hub', icon: HelpCircle, section: 'account' },
  { id: 'profile', label: 'Profile', icon: UserCircle, section: 'account' },
];

const MOBILE_BOTTOM_ROUTES: RouteId[] = ['home', 'syllabus', 'practice', 'tutor', 'analytics'];

interface AppShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  displayName: string;
  planId: PlanId;
  isAuthenticated: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isOffline: boolean;
  children: ReactNode;
}

export function AppShell({
  activeRoute,
  onNavigate,
  displayName,
  planId,
  isAuthenticated,
  onSignIn,
  onSignOut,
  theme,
  onToggleTheme,
  isOffline,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (route: RouteId) => {
    onNavigate(route);
    setDrawerOpen(false);
  };

  const planLabel = planId === 'pro' ? 'PRO' : planId === 'plus' ? 'PLUS' : 'FREE';
  const currentMeta = NAV_ITEMS.find((i) => i.id === activeRoute) || NAV_ITEMS[0];

  const renderSidebarLinks = (section: NavItem['section'], heading: string) => (
    <div className="space-y-1">
      <div className="px-3 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500 mb-1.5">
        {heading}
      </div>
      {NAV_ITEMS.filter((i) => i.section === section).map((item) => {
        const active = activeRoute === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item.id)}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-gradient-to-r from-blue-600/15 to-violet-600/15 text-blue-700 dark:text-sky-300 border border-blue-500/25 dark:border-sky-400/25'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 border border-transparent'
            }`}
          >
            <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-blue-600 dark:text-sky-400' : 'text-slate-400'}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen medical-canvas text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200/80 dark:border-sky-500/15 bg-white/85 dark:bg-[#070c18]/92 backdrop-blur-xl">
        <div className="h-16 px-4 flex items-center gap-2.5 border-b border-slate-200/70 dark:border-slate-800/80">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 shrink-0">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              NEETVERSE
            </div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1 truncate">
              Medical Prep OS
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {renderSidebarLinks('core', 'Core')}
          {renderSidebarLinks('tools', 'Study Modules')}
          {renderSidebarLinks('account', 'Membership & Help')}
        </nav>

        <div className="p-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('subscription')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 transition-colors cursor-pointer"
          >
            <div className="text-left min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{displayName}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Plan: {planLabel}</div>
            </div>
            <Crown className={`w-4 h-4 shrink-0 ${planId === 'free' ? 'text-slate-400' : 'text-amber-400'}`} />
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#070c18] border-r border-slate-200 dark:border-sky-500/20 flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                <span className="font-display font-bold text-slate-900 dark:text-white">NEETVERSE</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {renderSidebarLinks('core', 'Core')}
              {renderSidebarLinks('tools', 'Study Modules')}
              {renderSidebarLinks('account', 'Membership & Help')}
            </nav>
            <div className="p-3 border-t border-slate-200 dark:border-slate-800">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium text-rose-500 border border-rose-500/30"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between border-b border-slate-200/80 dark:border-sky-500/15 bg-white/85 dark:bg-[#050811]/85 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display font-semibold text-base sm:text-lg text-slate-900 dark:text-white truncate">
                {currentMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOffline && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-medium whitespace-nowrap">
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Offline Cache</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleNav('subscription')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Crown className={`w-3.5 h-3.5 ${planId === 'free' ? 'text-slate-400' : 'text-amber-400'}`} />
              <span>{planLabel}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors shrink-0 cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
            </button>

            <button
              type="button"
              onClick={() => handleNav('profile')}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-500 transition-colors shrink-0 cursor-pointer"
              aria-label="Open Profile"
            >
              <UserCircle className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Primary mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 px-2 flex items-center justify-around border-t border-slate-200 dark:border-sky-500/20 bg-white/95 dark:bg-[#060a14]/95 backdrop-blur-xl"
        >
          {MOBILE_BOTTOM_ROUTES.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const active = activeRoute === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`flex flex-col items-center justify-center gap-1 min-w-[60px] py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-blue-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
