export type RouteId =
  | 'home'
  | 'syllabus'
  | 'practice'
  | 'tutor'
  | 'mock'
  | 'tracker'
  | 'books'
  | 'backlog'
  | 'revision'
  | 'timetable'
  | 'analytics'
  | 'support'
  | 'subscription'
  | 'profile';

export type Subject = 'Physics' | 'Chemistry' | 'Botany' | 'Zoology';
export type LegacySubject = Subject | 'Biology';
export type MockSubject = 'Full Syllabus' | Subject | 'Biology';

export type PlanId = 'free' | 'plus' | 'pro';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired';
export type PreferredLanguage = 'english' | 'hinglish';
export type ThemeMode = 'dark' | 'light';

export type Priority = 'High' | 'Medium' | 'Low';
export type MasteryState = 'new' | 'learning' | 'mastered';
export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export type QuestionSource = 'Verified PYQ' | 'NCERT Practice' | 'AI-Generated';
export type QuestionType =
  | 'Single Correct'
  | 'Assertion-Reason'
  | 'Statement-Based'
  | 'Match the Following';
export type QuestionDifficulty = 'Easy' | 'Moderate' | 'Hard';

export type PremiumFeature =
  | 'unlimited_ai'
  | 'advanced_flashcards'
  | 'full_mocks'
  | 'detailed_analytics'
  | 'backlog_scheduler'
  | 'book_pass_premium'
  | 'ai_question_gen'
  | 'priority_tutor';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email?: string;
  targetScore: number;
  examYear: number;
  dailyGoalMinutes: number;
  streakDays: number;
  preferredLanguage: PreferredLanguage;
  planId: PlanId;
  billingCycle: BillingCycle;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate?: string;
  subscriptionExpiryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTask {
  id: string;
  ownerId: string;
  title: string;
  subject: LegacySubject;
  chapter: string;
  durationMinutes: number;
  priority: Priority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MockAttempt {
  id: string;
  ownerId: string;
  title: string;
  subject: MockSubject;
  totalQuestions: number;
  correct: number;
  incorrect: number;
  skipped: number;
  score: number;
  maxScore: number;
  durationSeconds: number;
  completedAt: string;
  markingCorrect?: number;
  markingIncorrect?: number;
}

export interface QuizQuestion {
  id: string;
  subject: Subject;
  chapter: string;
  difficulty: QuestionDifficulty;
  source: QuestionSource;
  examYear?: number;
  questionType: QuestionType;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuestionAttemptLog {
  questionId: string;
  subject: Subject;
  chapter: string;
  selectedIndex: number;
  isCorrect: boolean;
  source: QuestionSource;
  answeredAt: string;
}

export interface SyllabusChapter {
  id: string;
  classLevel: 11 | 12;
  subject: Subject;
  unit: string;
  chapter: string;
  totalLectures: number;
  weightage: 'High' | 'Medium' | 'Low';
  importantTopics: string[];
  formulas: string[];
  ncertChecklistLabels: string[];
}

export interface ChapterProgressState {
  lecturesCompleted: number;
  ncertChecked: boolean[];
  notes: string;
  pyqsDone: boolean;
  mcqsDone: boolean;
}

export interface Flashcard {
  id: string;
  ownerId: string;
  subject: Subject;
  topic: string;
  front: string;
  back: string;
  mastery: MasteryState;
  reviewCount: number;
  nextReviewAt?: string;
  intervalDays?: number;
  createdAt: string;
  updatedAt: string;
}

export interface RevisionNote {
  id: string;
  ownerId: string;
  subject: Subject;
  title: string;
  formula?: string;
  content: string;
  chapter?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionLog {
  id: string;
  ownerId: string;
  subject: Subject;
  mode: 'Self-Study' | 'Lecture';
  durationMinutes: number;
  completedAt: string;
  dateKey: string;
}

export interface BacklogItem {
  id: string;
  title: string;
  subject: Subject;
  chapter: string;
  type: 'Lecture' | 'Chapter' | 'Practice';
  estimatedMinutes: number;
  priority: Priority;
  completed: boolean;
  scheduledDate?: string;
  createdAt: string;
}

export interface TimetableSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  title: string;
  category: 'School' | 'Coaching' | 'Self-Study' | 'Homework' | 'Revision';
  subject?: Subject;
  status: 'Pending' | 'Completed' | 'Missed';
}

export interface BookPage {
  pageNumber: number;
  chapter: string;
  heading: string;
  paragraphs: string[];
  keyLines: string[];
  formulaBox?: string;
}

export interface BookResource {
  id: string;
  title: string;
  subject: Subject;
  category: string;
  classLevel: 11 | 12;
  tier: 'free' | 'plus' | 'pro';
  licenseNote: string;
  description: string;
  pages: BookPage[];
}

export type HighlightColor = 'yellow' | 'green' | 'pink' | 'blue' | 'orange';
export type AnnotationStyle = 'highlight' | 'underline' | 'strikethrough' | 'sticky';

export interface BookAnnotation {
  id: string;
  bookId: string;
  bookTitle: string;
  subject: Subject;
  pageNumber: number;
  selectedText: string;
  color: HighlightColor;
  style: AnnotationStyle;
  note: string;
  createdAt: string;
}

export interface DrawingStroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
  eraser?: boolean;
}

export interface DoubtEntry {
  id: string;
  prompt: string;
  answer: string;
  language: PreferredLanguage;
  mode: string;
  context?: string;
  hasImage?: boolean;
  createdAt: string;
}

export interface SupportReply {
  author: string;
  isAdmin: boolean;
  message: string;
  createdAt: string;
}

export type TicketCategory =
  | 'General'
  | 'Bug Report'
  | 'Payment Issue'
  | 'Content Error'
  | 'Book Pass'
  | 'Feature Suggestion'
  | 'Feedback';

export interface SupportTicket {
  id: string;
  ticketCode: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  category: TicketCategory;
  subject: string;
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  rating?: number;
  replies: SupportReply[];
  attachmentName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  paymentId: string;
  planId: 'plus' | 'pro';
  billingCycle: BillingCycle;
  amount: number;
  status: 'verified' | 'failed' | 'pending';
  method: 'Razorpay' | 'UPI QR';
  createdAt: string;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  badge?: string;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  tagline: string;
  description: string;
  ctaLabel: string;
  highlighted?: boolean;
  highlights: string[];
  limits: {
    syllabusTracker: string;
    aiTutor: string;
    questionBank: string;
    mockTests: string;
    bookPass: string;
    analytics: string;
    backlogScheduler: string;
  };
}

export interface WorkspaceExtras {
  chapterProgress: Record<string, ChapterProgressState>;
  bookmarks: string[];
  mistakeIds: string[];
  questionHistory: QuestionAttemptLog[];
  aiGeneratedQuestions: QuizQuestion[];
  backlog: BacklogItem[];
  timetable: TimetableSlot[];
  studyLogs: StudySessionLog[];
  doubtHistory: DoubtEntry[];
  bookBookmarks: Record<string, number[]>;
  bookLastPage: Record<string, number>;
  bookAnnotations: BookAnnotation[];
  bookDrawings: Record<string, DrawingStroke[]>;
  readingMinutes: number;
  ncertLinesChecked: string[];
}
