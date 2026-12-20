import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Crown, X } from 'lucide-react';
import { auth, signInWithGoogle, signOutAccount } from './firebase';
import {
  INITIAL_EXTRAS,
  INITIAL_FLASHCARDS,
  INITIAL_MOCK_ATTEMPTS,
  INITIAL_NOTES,
  INITIAL_TASKS,
  NEET_SYLLABUS,
  QUESTION_BANK,
  SMART_BOOK_LIBRARY,
} from './data/seedData';
import {
  cancelSubscriptionToFree,
  createSupportTicketCloud,
  loadCoreCollectionCloud,
  loadLocal,
  loadOrCreateUserProfile,
  loadSupportTicketsCloud,
  loadWorkspaceExtrasCloud,
  saveCoreCollectionCloud,
  saveLocal,
  saveWorkspaceExtrasCloud,
  updateProfilePreferences,
  updateSupportTicketCloud,
} from './services/studyRepository';
import {
  autoDistributeBacklog,
  getNextSpacedState,
  rescheduleMissedSlots,
} from './utils/neetLogic';
import type {
  BacklogItem,
  BookAnnotation,
  ChapterProgressState,
  DoubtEntry,
  DrawingStroke,
  Flashcard,
  MockAttempt,
  PaymentRecord,
  Priority,
  QuizQuestion,
  ReviewRating,
  RevisionNote,
  RouteId,
  StudySessionLog,
  StudyTask,
  Subject,
  SupportTicket,
  ThemeMode,
  TimetableSlot,
  UserProfile,
  WorkspaceExtras,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WelcomeScreen } from './components/WelcomeScreen';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { SyllabusView } from './components/SyllabusView';
import { QuestionBankView } from './components/QuestionBankView';
import { MockTestView } from './components/MockTestView';
import { StudyTrackerView } from './components/StudyTrackerView';
import { AiTutorView } from './components/AiTutorView';
import { BookPassView } from './components/BookPassView';
import { RevisionView } from './components/RevisionView';
import { BacklogView } from './components/BacklogView';
import { TimetableView } from './components/TimetableView';
import { AnalyticsView } from './components/AnalyticsView';
import { SupportHubView } from './components/SupportHubView';
import { SubscriptionView } from './components/SubscriptionView';
import { ProfileView } from './components/ProfileView';

const DEFAULT_PROFILE: UserProfile = {
  ownerId: 'guest',
  displayName: 'NEET Aspirant',
  targetScore: 650,
  examYear: 2027,
  dailyGoalMinutes: 390,
  streakDays: 14,
  preferredLanguage: 'english',
  planId: 'free',
  billingCycle: 'monthly',
  subscriptionStatus: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function NeetverseApp() {
  const autostart = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('autostart') === '1';
    } catch {
      return false;
    }
  }, []);

  const [theme, setTheme] = useState<ThemeMode>(() => loadLocal<ThemeMode>('theme', 'dark'));
  const [enteredWorkspace, setEnteredWorkspace] = useState<boolean>(() => autostart || loadLocal<boolean>('entered', false));
  const [activeRoute, setActiveRoute] = useState<RouteId>('home');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() => !navigator.onLine);

  const [profile, setProfile] = useState<UserProfile>(() => loadLocal('profile', DEFAULT_PROFILE));
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadLocal('tasks', INITIAL_TASKS));
  const [mockAttempts, setMockAttempts] = useState<MockAttempt[]>(() => loadLocal('mocks', INITIAL_MOCK_ATTEMPTS));
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() => loadLocal('flashcards', INITIAL_FLASHCARDS));
  const [notes, setNotes] = useState<RevisionNote[]>(() => loadLocal('notes', INITIAL_NOTES));
  const [extras, setExtras] = useState<WorkspaceExtras>(() => loadLocal('extras', INITIAL_EXTRAS));
  const [tickets, setTickets] = useState<SupportTicket[]>(() => loadLocal('tickets', []));
  const [payments, setPayments] = useState<PaymentRecord[]>(() => loadLocal('payments', []));

  const [tutorPrefill, setTutorPrefill] = useState<{ prompt?: string; context?: string; subject?: Subject } | null>(null);
  const [upgradeModal, setUpgradeModal] = useState<{ feature: string; requiredPlan: 'plus' | 'pro' } | null>(null);

  // Apply dual theme class cleanly to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveLocal('theme', theme);
  }, [theme]);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Offline localStorage persistence
  useEffect(() => saveLocal('profile', profile), [profile]);
  useEffect(() => saveLocal('tasks', tasks), [tasks]);
  useEffect(() => saveLocal('mocks', mockAttempts), [mockAttempts]);
  useEffect(() => saveLocal('flashcards', flashcards), [flashcards]);
  useEffect(() => saveLocal('notes', notes), [notes]);
  useEffect(() => saveLocal('extras', extras), [extras]);
  useEffect(() => saveLocal('tickets', tickets), [tickets]);
  useEffect(() => saveLocal('payments', payments), [payments]);

  // Firebase Auth listener & owner-scoped hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) return;
      try {
        const loadedProfile = await loadOrCreateUserProfile(
          user.uid,
          user.displayName || 'NEET Aspirant',
          user.email || undefined,
        );
        setProfile(loadedProfile);
        setEnteredWorkspace(true);
        saveLocal('entered', true);

        const [cloudExtras, cloudTasks, cloudCards, cloudNotes, cloudMocks, cloudTickets] = await Promise.all([
          loadWorkspaceExtrasCloud(user.uid),
          loadCoreCollectionCloud<StudyTask>(user.uid, 'tasks'),
          loadCoreCollectionCloud<Flashcard>(user.uid, 'flashcards'),
          loadCoreCollectionCloud<RevisionNote>(user.uid, 'notes'),
          loadCoreCollectionCloud<MockAttempt>(user.uid, 'mocks'),
          loadSupportTicketsCloud(user.uid, user.email || undefined),
        ]);
        if (cloudExtras) setExtras((prev) => ({ ...prev, ...cloudExtras }));
        if (cloudTasks && cloudTasks.length > 0) setTasks(cloudTasks);
        if (cloudCards && cloudCards.length > 0) setFlashcards(cloudCards);
        if (cloudNotes && cloudNotes.length > 0) setNotes(cloudNotes);
        if (cloudMocks && cloudMocks.length > 0) setMockAttempts(cloudMocks);
        if (cloudTickets.length > 0) setTickets(cloudTickets);
      } catch (err) {
        console.warn('Cloud profile sync failed; keeping local cache.', err);
      }
    });
    return () => unsub();
  }, []);

  const syncExtras = useCallback(
    (updater: (prev: WorkspaceExtras) => WorkspaceExtras) => {
      setExtras((prev) => {
        const next = updater(prev);
        if (authUser) void saveWorkspaceExtrasCloud(authUser.uid, next);
        return next;
      });
    },
    [authUser],
  );

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or blocked.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setAuthUser(null);
    setEnteredWorkspace(false);
    saveLocal('entered', false);
    setProfile(DEFAULT_PROFILE);
  };

  const handleNavigate = (route: RouteId, prefill?: { subject?: Subject; topic?: string }) => {
    if (route === 'tutor' && prefill?.topic) {
      setTutorPrefill({
        subject: prefill.subject,
        prompt: `Explain key NCERT concepts and common NEET traps in ${prefill.topic}.`,
      });
    }
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tasks CRUD
  const handleToggleTask = (id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t));
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'tasks', next);
      return next;
    });
  };

  const handleAddTask = (title: string, subject: Subject, chapter: string, durationMinutes: number, priority: Priority) => {
    const now = new Date().toISOString();
    setTasks((prev) => {
      const next: StudyTask[] = [
        { id: `t-${Date.now()}`, ownerId: profile.ownerId, title, subject, chapter, durationMinutes, priority, completed: false, createdAt: now, updatedAt: now },
        ...prev,
      ];
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'tasks', next);
      return next;
    });
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'tasks', next);
      return next;
    });
  };

  // Syllabus progress
  const handleUpdateChapterProgress = (chapterId: string, state: ChapterProgressState) => {
    syncExtras((prev) => ({
      ...prev,
      chapterProgress: { ...prev.chapterProgress, [chapterId]: state },
    }));
  };

  // Question Bank
  const handleToggleBookmark = (id: string) => {
    syncExtras((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(id)
        ? prev.bookmarks.filter((b) => b !== id)
        : [id, ...prev.bookmarks],
    }));
  };

  const handleRecordQuestionAttempt = (q: QuizQuestion, selectedIndex: number, isCorrect: boolean) => {
    syncExtras((prev) => ({
      ...prev,
      mistakeIds: isCorrect
        ? prev.mistakeIds.filter((m) => m !== q.id)
        : prev.mistakeIds.includes(q.id)
          ? prev.mistakeIds
          : [q.id, ...prev.mistakeIds],
      questionHistory: [
        {
          questionId: q.id,
          subject: q.subject,
          chapter: q.chapter,
          selectedIndex,
          isCorrect,
          source: q.source,
          answeredAt: new Date().toISOString(),
        },
        ...prev.questionHistory,
      ].slice(0, 120),
    }));
  };

  // Mock Tests
  const handleSaveMockAttempt = (attempt: MockAttempt) => {
    setMockAttempts((prev) => {
      const next = [{ ...attempt, ownerId: profile.ownerId }, ...prev];
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'mocks', next);
      return next;
    });
  };

  // Study Tracker
  const handleLogStudySession = (subject: Subject, mode: 'Self-Study' | 'Lecture', durationMinutes: number) => {
    const entry: StudySessionLog = {
      id: `sl-${Date.now()}`,
      ownerId: profile.ownerId,
      subject,
      mode,
      durationMinutes,
      completedAt: new Date().toISOString(),
      dateKey: new Date().toISOString().slice(0, 10),
    };
    syncExtras((prev) => ({ ...prev, studyLogs: [entry, ...prev.studyLogs] }));
  };

  // Flashcards & Notes
  const handleRateFlashcard = (id: string, rating: ReviewRating) => {
    setFlashcards((prev) => {
      const next = prev.map((c) => {
        if (c.id !== id) return c;
        const spaced = getNextSpacedState(c.intervalDays || 1, rating);
        return {
          ...c,
          mastery: spaced.mastery,
          intervalDays: spaced.intervalDays,
          nextReviewAt: spaced.nextReviewAt,
          reviewCount: c.reviewCount + 1,
          updatedAt: new Date().toISOString(),
        };
      });
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'flashcards', next);
      return next;
    });
  };

  const handleAddFlashcard = (subject: Subject, topic: string, front: string, back: string) => {
    const now = new Date().toISOString();
    setFlashcards((prev) => {
      const next: Flashcard[] = [
        { id: `fc-${Date.now()}`, ownerId: profile.ownerId, subject, topic, front, back, mastery: 'new', reviewCount: 0, intervalDays: 1, createdAt: now, updatedAt: now },
        ...prev,
      ];
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'flashcards', next);
      return next;
    });
  };

  const handleAddFlashcardsBulk = (cards: Omit<Flashcard, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>[]) => {
    const now = new Date().toISOString();
    setFlashcards((prev) => {
      const created = cards.map((c, i) => ({
        ...c,
        id: `fc-${Date.now()}-${i}`,
        ownerId: profile.ownerId,
        createdAt: now,
        updatedAt: now,
      }));
      const next = [...created, ...prev];
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'flashcards', next);
      return next;
    });
  };

  const handleSaveNote = (subject: Subject, title: string, content: string) => {
    const now = new Date().toISOString();
    setNotes((prev) => {
      const next: RevisionNote[] = [
        { id: `n-${Date.now()}`, ownerId: profile.ownerId, subject, title, content, createdAt: now, updatedAt: now },
        ...prev,
      ];
      if (authUser) void saveCoreCollectionCloud(authUser.uid, 'notes', next);
      return next;
    });
  };

  // Support Tickets
  const handleCreateTicket = async (ticket: SupportTicket) => {
    setTickets((prev) => [ticket, ...prev]);
    if (authUser) {
      try {
        await createSupportTicketCloud(ticket);
      } catch (err) {
        console.warn('Ticket cloud save failed, kept locally:', err);
      }
    }
  };

  const handleReplyTicket = async (
    ticketId: string,
    replyText: string,
    isAdmin: boolean,
    newStatus?: SupportTicket['status'],
  ) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;
    const replies = replyText
      ? [...target.replies, { author: profile.displayName, isAdmin, message: replyText, createdAt: new Date().toISOString() }]
      : target.replies;
    const status = newStatus || target.status;
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, replies, status, updatedAt: new Date().toISOString() } : t)),
    );
    if (authUser) {
      try {
        await updateSupportTicketCloud(ticketId, replies, status);
      } catch (err) {
        console.warn('Ticket reply cloud sync failed:', err);
      }
    }
  };

  if (!enteredWorkspace) {
    return (
      <WelcomeScreen
        onGoogleSignIn={() => void handleGoogleSignIn()}
        onContinueGuest={() => {
          setEnteredWorkspace(true);
          saveLocal('entered', true);
        }}
        signingIn={signingIn}
        authError={authError}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={(r) => handleNavigate(r)}
      displayName={profile.displayName}
      planId={profile.planId}
      isAuthenticated={Boolean(authUser)}
      onSignIn={() => void handleGoogleSignIn()}
      onSignOut={() => void handleSignOut()}
      theme={theme}
      onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      isOffline={isOffline}
    >
      {activeRoute === 'home' && (
        <DashboardView
          profile={profile}
          tasks={tasks}
          chapters={NEET_SYLLABUS}
          chapterProgress={extras.chapterProgress}
          studyLogs={extras.studyLogs}
          mockAttempts={mockAttempts}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onDeleteTask={handleDeleteTask}
          onNavigate={handleNavigate}
        />
      )}

      {activeRoute === 'syllabus' && (
        <SyllabusView
          chapters={NEET_SYLLABUS}
          progressMap={extras.chapterProgress}
          onUpdateProgress={handleUpdateChapterProgress}
          onNavigate={handleNavigate}
        />
      )}

      {activeRoute === 'practice' && (
        <QuestionBankView
          baseQuestions={QUESTION_BANK}
          aiQuestions={extras.aiGeneratedQuestions}
          bookmarks={extras.bookmarks}
          mistakeIds={extras.mistakeIds}
          questionHistory={extras.questionHistory}
          planId={profile.planId}
          preferredLanguage={profile.preferredLanguage}
          onToggleBookmark={handleToggleBookmark}
          onRecordAttempt={handleRecordQuestionAttempt}
          onAddAiQuestions={(qs) =>
            syncExtras((prev) => ({
              ...prev,
              aiGeneratedQuestions: [...qs, ...prev.aiGeneratedQuestions].slice(0, 60),
            }))
          }
          onRequestUpgrade={(feature, requiredPlan) => setUpgradeModal({ feature, requiredPlan })}
          onAskAiExplain={(q, wrongChoice) => {
            setTutorPrefill({
              subject: q.subject,
              prompt: `I selected "${wrongChoice}" for this question:\n${q.prompt}\nExplain why that option is incorrect and teach the correct concept in simple ${profile.preferredLanguage === 'hinglish' ? 'Hinglish' : 'English'}.`,
            });
            setActiveRoute('tutor');
          }}
        />
      )}

      {activeRoute === 'mock' && (
        <MockTestView
          questions={[...extras.aiGeneratedQuestions, ...QUESTION_BANK]}
          planId={profile.planId}
          pastAttempts={mockAttempts}
          onSaveAttempt={handleSaveMockAttempt}
          onRequestUpgrade={(feature, requiredPlan) => setUpgradeModal({ feature, requiredPlan })}
        />
      )}

      {activeRoute === 'tracker' && (
        <StudyTrackerView logs={extras.studyLogs} onLogSession={handleLogStudySession} />
      )}

      {activeRoute === 'tutor' && (
        <AiTutorView
          preferredLanguage={profile.preferredLanguage}
          doubtHistory={extras.doubtHistory}
          prefill={tutorPrefill}
          onClearPrefill={() => setTutorPrefill(null)}
          onAddDoubt={(entry: DoubtEntry) =>
            syncExtras((prev) => ({ ...prev, doubtHistory: [entry, ...prev.doubtHistory].slice(0, 40) }))
          }
          onAddFlashcards={handleAddFlashcardsBulk}
          onSaveNote={handleSaveNote}
        />
      )}

      {activeRoute === 'books' && (
        <BookPassView
          books={SMART_BOOK_LIBRARY}
          planId={profile.planId}
          bookmarks={extras.bookBookmarks}
          lastPageMap={extras.bookLastPage}
          annotations={extras.bookAnnotations}
          drawings={extras.bookDrawings}
          readingMinutes={extras.readingMinutes}
          onTogglePageBookmark={(bookId, pageNumber) =>
            syncExtras((prev) => {
              const cur = prev.bookBookmarks[bookId] || [];
              const nextPages = cur.includes(pageNumber)
                ? cur.filter((p) => p !== pageNumber)
                : [...cur, pageNumber];
              return { ...prev, bookBookmarks: { ...prev.bookBookmarks, [bookId]: nextPages } };
            })
          }
          onSetLastPage={(bookId, pageNumber) =>
            syncExtras((prev) => ({
              ...prev,
              bookLastPage: { ...prev.bookLastPage, [bookId]: pageNumber },
              readingMinutes: prev.readingMinutes + 1,
            }))
          }
          onAddAnnotation={(ann: BookAnnotation) =>
            syncExtras((prev) => ({ ...prev, bookAnnotations: [ann, ...prev.bookAnnotations] }))
          }
          onDeleteAnnotation={(id) =>
            syncExtras((prev) => ({ ...prev, bookAnnotations: prev.bookAnnotations.filter((a) => a.id !== id) }))
          }
          onSaveDrawings={(key: string, strokes: DrawingStroke[]) =>
            syncExtras((prev) => ({ ...prev, bookDrawings: { ...prev.bookDrawings, [key]: strokes } }))
          }
          onAskAiWithContext={(prompt, context, subject) => {
            setTutorPrefill({ prompt, context, subject });
            setActiveRoute('tutor');
          }}
          onRequestUpgrade={(feature, requiredPlan) => setUpgradeModal({ feature, requiredPlan })}
        />
      )}

      {activeRoute === 'revision' && (
        <RevisionView
          flashcards={flashcards}
          chapters={NEET_SYLLABUS}
          ncertLinesChecked={extras.ncertLinesChecked}
          onRateCard={handleRateFlashcard}
          onAddCard={handleAddFlashcard}
          onToggleNcertLine={(id) =>
            syncExtras((prev) => ({
              ...prev,
              ncertLinesChecked: prev.ncertLinesChecked.includes(id)
                ? prev.ncertLinesChecked.filter((x) => x !== id)
                : [...prev.ncertLinesChecked, id],
            }))
          }
        />
      )}

      {activeRoute === 'backlog' && (
        <BacklogView
          items={extras.backlog}
          onAdd={(item: BacklogItem) =>
            syncExtras((prev) => ({ ...prev, backlog: [item, ...prev.backlog] }))
          }
          onToggle={(id) =>
            syncExtras((prev) => ({
              ...prev,
              backlog: prev.backlog.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
            }))
          }
          onDelete={(id) =>
            syncExtras((prev) => ({ ...prev, backlog: prev.backlog.filter((i) => i.id !== id) }))
          }
          onAutoDistribute={(dailyTargetMinutes) =>
            syncExtras((prev) => ({
              ...prev,
              backlog: autoDistributeBacklog(prev.backlog, dailyTargetMinutes),
            }))
          }
        />
      )}

      {activeRoute === 'timetable' && (
        <TimetableView
          slots={extras.timetable}
          onAddSlot={(slot: TimetableSlot) =>
            syncExtras((prev) => ({ ...prev, timetable: [...prev.timetable, slot] }))
          }
          onSetStatus={(id, status) =>
            syncExtras((prev) => ({
              ...prev,
              timetable: prev.timetable.map((s) => (s.id === id ? { ...s, status } : s)),
            }))
          }
          onDeleteSlot={(id) =>
            syncExtras((prev) => ({ ...prev, timetable: prev.timetable.filter((s) => s.id !== id) }))
          }
          onRescheduleMissed={() => {
            const { updated, movedCount } = rescheduleMissedSlots(extras.timetable);
            syncExtras((prev) => ({ ...prev, timetable: updated }));
            return movedCount;
          }}
        />
      )}

      {activeRoute === 'analytics' && (
        <AnalyticsView
          attempts={mockAttempts}
          chapters={NEET_SYLLABUS}
          chapterProgress={extras.chapterProgress}
          questionHistory={extras.questionHistory}
        />
      )}

      {activeRoute === 'support' && (
        <SupportHubView
          profile={profile}
          isAuthenticated={Boolean(authUser)}
          tickets={tickets}
          onCreateTicket={handleCreateTicket}
          onReplyTicket={handleReplyTicket}
        />
      )}

      {activeRoute === 'subscription' && (
        <SubscriptionView
          profile={profile}
          isAuthenticated={Boolean(authUser)}
          getIdToken={async () => (authUser ? authUser.getIdToken() : null)}
          payments={payments}
          onVerifiedPayment={(record, expiresAt) => {
            setPayments((prev) => [record, ...prev]);
            setProfile((prev) => ({
              ...prev,
              planId: record.planId,
              billingCycle: record.billingCycle,
              subscriptionStatus: 'active',
              subscriptionStartDate: new Date().toISOString(),
              subscriptionExpiryDate: expiresAt,
            }));
          }}
          onCancelToFree={async () => {
            if (authUser) await cancelSubscriptionToFree(authUser.uid);
            setProfile((prev) => ({ ...prev, planId: 'free', subscriptionStatus: 'cancelled' }));
          }}
          onRequireSignIn={() => void handleGoogleSignIn()}
        />
      )}

      {activeRoute === 'profile' && (
        <ProfileView
          profile={profile}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onSaveProfile={async (updates) => {
            setProfile((prev) => ({ ...prev, ...updates, updatedAt: new Date().toISOString() }));
            if (authUser) await updateProfilePreferences(authUser.uid, updates);
          }}
          onNavigate={handleNavigate}
          offlineCounts={{
            notes: notes.length,
            flashcards: flashcards.length,
            highlights: extras.bookAnnotations.length,
          }}
        />
      )}

      {/* Upgrade Prompt Modal */}
      {upgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 space-y-4 shadow-2xl border border-sky-500/30">
            <div className="flex items-start justify-between">
              <div className="inline-flex items-center gap-2 text-amber-400 font-semibold text-xs uppercase font-mono">
                <Crown className="w-4 h-4" /> Upgrade Required
              </div>
              <button
                type="button"
                onClick={() => setUpgradeModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
              Unlock {upgradeModal.feature}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This tool is included in{' '}
              <strong>{upgradeModal.requiredPlan === 'pro' ? 'NEETVERSE Pro (₹99/mo)' : 'NEETVERSE Plus (₹49/mo)'}</strong>.
              Essential prep stays free forever. Paid upgrades unlock only after verified payment confirmation.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUpgradeModal(null)}
                className="px-4 py-2 rounded-lg text-xs text-slate-500 cursor-pointer"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={() => {
                  setUpgradeModal(null);
                  setActiveRoute('subscription');
                }}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 text-white text-xs font-semibold cursor-pointer"
              >
                View Plans
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NeetverseApp />
    </ErrorBoundary>
  );
}
