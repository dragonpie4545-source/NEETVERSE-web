import type {
  BacklogItem,
  BillingCycle,
  ChapterProgressState,
  LegacySubject,
  MasteryState,
  MockAttempt,
  PlanId,
  PremiumFeature,
  QuestionDifficulty,
  QuestionSource,
  QuestionType,
  QuizQuestion,
  ReviewRating,
  StudyTask,
  Subject,
  SubscriptionPlan,
  SyllabusChapter,
  TimetableSlot,
} from '../types';

export const ADMIN_EMAIL = 'dragonpie4545@gmail.com';
export const SUBJECTS: Subject[] = ['Physics', 'Chemistry', 'Botany', 'Zoology'];

export function normalizeSubject(subject: LegacySubject | string): Subject {
  if (subject === 'Physics') return 'Physics';
  if (subject === 'Chemistry') return 'Chemistry';
  if (subject === 'Zoology') return 'Zoology';
  return 'Botany';
}

export function isValidFirestoreId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}

export interface QuizScoreSummary {
  totalQuestions: number;
  correct: number;
  incorrect: number;
  skipped: number;
  score: number;
  maxScore: number;
  accuracyPct: number;
  bySubject: Record<Subject, { correct: number; incorrect: number; skipped: number; total: number }>;
}

export function scoreMockTest(
  questions: QuizQuestion[],
  answers: Record<string, number | undefined>,
  markingCorrect = 4,
  markingIncorrect = 1,
): QuizScoreSummary {
  const bySubject: QuizScoreSummary['bySubject'] = {
    Physics: { correct: 0, incorrect: 0, skipped: 0, total: 0 },
    Chemistry: { correct: 0, incorrect: 0, skipped: 0, total: 0 },
    Botany: { correct: 0, incorrect: 0, skipped: 0, total: 0 },
    Zoology: { correct: 0, incorrect: 0, skipped: 0, total: 0 },
  };

  let correct = 0;
  let incorrect = 0;
  let skipped = 0;

  for (const q of questions) {
    bySubject[q.subject].total += 1;
    const selected = answers[q.id];
    if (selected === undefined || selected === null) {
      skipped += 1;
      bySubject[q.subject].skipped += 1;
    } else if (selected === q.correctIndex) {
      correct += 1;
      bySubject[q.subject].correct += 1;
    } else {
      incorrect += 1;
      bySubject[q.subject].incorrect += 1;
    }
  }

  const totalQuestions = questions.length;
  const maxScore = totalQuestions * markingCorrect;
  const score = correct * markingCorrect - incorrect * markingIncorrect;
  const attempted = correct + incorrect;
  const accuracyPct = attempted === 0 ? 0 : Math.round((correct / attempted) * 100);

  return {
    totalQuestions,
    correct,
    incorrect,
    skipped,
    score,
    maxScore,
    accuracyPct,
    bySubject,
  };
}

export function calculatePredictedScore(attempts: MockAttempt[], fallback = 0): number {
  if (attempts.length === 0) return fallback;
  const fullMocks = attempts.filter(
    (a) => a.subject === 'Full Syllabus' || a.totalQuestions >= 45,
  );
  const source = fullMocks.length > 0 ? fullMocks : attempts;
  const recent = source.slice(0, 5);
  let weightedSum = 0;
  let weightTotal = 0;

  recent.forEach((attempt, idx) => {
    const ratio = attempt.maxScore > 0 ? attempt.score / attempt.maxScore : 0;
    const projected = Math.max(0, Math.min(720, Math.round(ratio * 720)));
    const weight = recent.length - idx;
    weightedSum += projected * weight;
    weightTotal += weight;
  });

  return Math.round(weightedSum / weightTotal);
}

export function calculateOverallAccuracy(attempts: MockAttempt[]): number {
  let correct = 0;
  let attempted = 0;
  for (const item of attempts) {
    correct += item.correct;
    attempted += item.correct + item.incorrect;
  }
  if (attempted === 0) return 0;
  return Math.round((correct / attempted) * 100);
}

export function calculateChapterCompletion(
  chapter: SyllabusChapter,
  progress?: ChapterProgressState,
): number {
  if (!progress) return 0;
  const lectureRatio =
    chapter.totalLectures > 0
      ? Math.min(1, progress.lecturesCompleted / chapter.totalLectures)
      : 0;
  const totalChecks = chapter.ncertChecklistLabels.length;
  const checkedCount = progress.ncertChecked.filter(Boolean).length;
  const ncertRatio = totalChecks > 0 ? Math.min(1, checkedCount / totalChecks) : 0;
  const pyqPts = progress.pyqsDone ? 0.15 : 0;
  const mcqPts = progress.mcqsDone ? 0.15 : 0;
  const notesPts = progress.notes.trim().length > 10 ? 0.1 : 0;
  return Math.round((lectureRatio * 0.35 + ncertRatio * 0.25 + pyqPts + mcqPts + notesPts) * 100);
}

export function calculateSubjectProgress(
  chapters: SyllabusChapter[],
  progressMap: Record<string, ChapterProgressState>,
): Record<Subject, { pct: number; completedChapters: number; totalChapters: number }> {
  const result: Record<Subject, { pct: number; completedChapters: number; totalChapters: number }> = {
    Physics: { pct: 0, completedChapters: 0, totalChapters: 0 },
    Chemistry: { pct: 0, completedChapters: 0, totalChapters: 0 },
    Botany: { pct: 0, completedChapters: 0, totalChapters: 0 },
    Zoology: { pct: 0, completedChapters: 0, totalChapters: 0 },
  };

  const sums: Record<Subject, number> = { Physics: 0, Chemistry: 0, Botany: 0, Zoology: 0 };
  for (const ch of chapters) {
    result[ch.subject].totalChapters += 1;
    const pct = calculateChapterCompletion(ch, progressMap[ch.id]);
    sums[ch.subject] += pct;
    if (pct >= 80) result[ch.subject].completedChapters += 1;
  }

  for (const s of SUBJECTS) {
    const total = result[s].totalChapters;
    result[s].pct = total === 0 ? 0 : Math.round(sums[s] / total);
  }
  return result;
}

export function autoDistributeBacklog(
  items: BacklogItem[],
  dailyTargetMinutes: number,
  startDate: Date = new Date(),
): BacklogItem[] {
  const cap = Math.max(30, dailyTargetMinutes);
  const weight: Record<BacklogItem['priority'], number> = { High: 0, Medium: 1, Low: 2 };
  const pending = items
    .filter((i) => !i.completed)
    .sort((a, b) => weight[a.priority] - weight[b.priority] || b.estimatedMinutes - a.estimatedMinutes);

  let dayOffset = 0;
  let usedToday = 0;
  const scheduleMap = new Map<string, string>();

  const formatIsoDay = (offset: number) => {
    const d = new Date(startDate);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  for (const item of pending) {
    if (usedToday > 0 && usedToday + item.estimatedMinutes > cap) {
      dayOffset += 1;
      usedToday = 0;
    }
    scheduleMap.set(item.id, formatIsoDay(dayOffset));
    usedToday += item.estimatedMinutes;
  }

  return items.map((item) =>
    item.completed ? item : { ...item, scheduledDate: scheduleMap.get(item.id) || item.scheduledDate },
  );
}

export function rescheduleMissedSlots(
  slots: TimetableSlot[],
  daysOrder: string[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
): { updated: TimetableSlot[]; movedCount: number } {
  let movedCount = 0;
  const updated = slots.map((slot) => {
    if (slot.status !== 'Missed') return slot;
    const idx = daysOrder.indexOf(slot.day);
    const nextDay = idx >= 0 ? daysOrder[(idx + 1) % daysOrder.length] : 'Tomorrow';
    movedCount += 1;
    return {
      ...slot,
      day: nextDay,
      status: 'Pending' as const,
    };
  });
  return { updated, movedCount };
}

export interface QuestionBankFilters {
  subject: 'All' | Subject;
  chapter: string;
  difficulty: 'All' | QuestionDifficulty;
  source: 'All' | QuestionSource;
  questionType: 'All' | QuestionType;
  onlyBookmarked?: boolean;
  onlyMistakes?: boolean;
  search?: string;
}

export function filterQuestionBank(
  questions: QuizQuestion[],
  filters: QuestionBankFilters,
  bookmarks: Set<string>,
  mistakes: Set<string>,
): QuizQuestion[] {
  const q = (filters.search || '').trim().toLowerCase();
  return questions.filter((item) => {
    if (filters.subject !== 'All' && item.subject !== filters.subject) return false;
    if (filters.chapter !== 'All' && item.chapter !== filters.chapter) return false;
    if (filters.difficulty !== 'All' && item.difficulty !== filters.difficulty) return false;
    if (filters.source !== 'All' && item.source !== filters.source) return false;
    if (filters.questionType !== 'All' && item.questionType !== filters.questionType) return false;
    if (filters.onlyBookmarked && !bookmarks.has(item.id)) return false;
    if (filters.onlyMistakes && !mistakes.has(item.id)) return false;
    if (q.length > 0) {
      const hay = `${item.prompt} ${item.chapter} ${item.subject} ${item.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getNextSpacedState(
  currentIntervalDays: number,
  rating: ReviewRating,
): { mastery: MasteryState; intervalDays: number; nextReviewAt: string } {
  let nextDays = 1;
  let mastery: MasteryState = 'learning';
  if (rating === 'again') {
    nextDays = 1;
    mastery = 'learning';
  } else if (rating === 'hard') {
    nextDays = Math.max(1, Math.round(currentIntervalDays * 1.2));
    mastery = 'learning';
  } else if (rating === 'good') {
    nextDays = Math.max(2, Math.round(currentIntervalDays * 2));
    mastery = 'learning';
  } else {
    nextDays = Math.max(4, Math.round(currentIntervalDays * 3));
    mastery = 'mastered';
  }
  const d = new Date();
  d.setDate(d.getDate() + nextDays);
  return { mastery, intervalDays: nextDays, nextReviewAt: d.toISOString() };
}

export function calculatePlanPricing(plan: SubscriptionPlan, cycle: BillingCycle) {
  const billedAmount = cycle === 'yearly' ? plan.yearlyPriceInr : plan.monthlyPriceInr;
  const effectiveMonthly = cycle === 'yearly' ? Math.round(plan.yearlyPriceInr / 12) : plan.monthlyPriceInr;
  const fullYearAtMonthly = plan.monthlyPriceInr * 12;
  const annualSavings = cycle === 'yearly' ? Math.max(0, fullYearAtMonthly - plan.yearlyPriceInr) : 0;
  const savingsPct =
    fullYearAtMonthly > 0 ? Math.round((annualSavings / fullYearAtMonthly) * 100) : 0;
  return { effectiveMonthly, billedAmount, annualSavings, savingsPct };
}

export function canAccessFeature(planId: PlanId, feature: PremiumFeature): boolean {
  const matrix: Record<PremiumFeature, PlanId[]> = {
    unlimited_ai: ['plus', 'pro'],
    advanced_flashcards: ['plus', 'pro'],
    full_mocks: ['plus', 'pro'],
    detailed_analytics: ['plus', 'pro'],
    backlog_scheduler: ['plus', 'pro'],
    book_pass_premium: ['plus', 'pro'],
    ai_question_gen: ['pro'],
    priority_tutor: ['pro'],
  };
  return matrix[feature].includes(planId);
}

export function canAccessBookTier(userPlan: PlanId, bookTier: 'free' | 'plus' | 'pro'): boolean {
  if (bookTier === 'free') return true;
  if (bookTier === 'plus') return userPlan === 'plus' || userPlan === 'pro';
  return userPlan === 'pro';
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return `${safe}s`;
}

export function formatInr(amount: number): string {
  if (amount === 0) return '₹0';
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getDaysUntilNeet(targetYear: number, now: Date = new Date()): number {
  // NEET-UG is conventionally held on the first Sunday of May
  const mayFirst = new Date(targetYear, 4, 1);
  const dayOfWeek = mayFirst.getDay();
  const firstSundayOffset = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;
  let examDate = new Date(targetYear, 4, 1 + firstSundayOffset);
  if (examDate.getTime() < now.getTime()) {
    const nextYear = targetYear + 1;
    const m = new Date(nextYear, 4, 1);
    const off = m.getDay() === 0 ? 0 : 7 - m.getDay();
    examDate = new Date(nextYear, 4, 1 + off);
  }
  return Math.max(0, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
}

export function computeTaskCompletion(tasks: StudyTask[]) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const minutesTotal = tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  const minutesDone = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, pct, minutesDone, minutesTotal };
}

export function validateTaskInput(title: string, chapter: string, durationMinutes: number) {
  const errors: Record<string, string> = {};
  if (!title.trim()) errors.title = 'Enter a target title.';
  if (!chapter.trim()) errors.chapter = 'Enter a chapter name.';
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 480) {
    errors.durationMinutes = 'Duration must be 5–480 minutes.';
  }
  return Object.keys(errors).length > 0 ? errors : null;
}
