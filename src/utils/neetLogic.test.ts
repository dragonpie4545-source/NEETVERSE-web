import assert from 'node:assert/strict';
import test from 'node:test';
import {
  autoDistributeBacklog,
  calculateChapterCompletion,
  calculatePlanPricing,
  calculatePredictedScore,
  canAccessBookTier,
  canAccessFeature,
  filterQuestionBank,
  getNextSpacedState,
  rescheduleMissedSlots,
  scoreMockTest,
} from './neetLogic.ts';
import type { BacklogItem, QuizQuestion, SyllabusChapter, TimetableSlot } from '../types.ts';

const SAMPLE_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    subject: 'Botany',
    chapter: 'Cell Cycle and Cell Division',
    difficulty: 'Moderate',
    source: 'Verified PYQ',
    examYear: 2023,
    questionType: 'Single Correct',
    prompt: 'Sample prompt 1',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 1,
    explanation: 'Exp 1',
  },
  {
    id: 'q2',
    subject: 'Physics',
    chapter: 'Electrostatics',
    difficulty: 'Hard',
    source: 'NCERT Practice',
    questionType: 'Assertion-Reason',
    prompt: 'Sample prompt 2',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    explanation: 'Exp 2',
  },
  {
    id: 'q3',
    subject: 'Zoology',
    chapter: 'Human Reproduction',
    difficulty: 'Easy',
    source: 'AI-Generated',
    questionType: 'Statement-Based',
    prompt: 'Sample prompt 3',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 2,
    explanation: 'Exp 3',
  },
];

test('scoreMockTest supports official +4/-1 and custom marking schemes', () => {
  const official = scoreMockTest(SAMPLE_QUESTIONS, { q1: 1, q2: 3 }, 4, 1);
  assert.equal(official.correct, 1);
  assert.equal(official.incorrect, 1);
  assert.equal(official.skipped, 1);
  assert.equal(official.score, 3);
  assert.equal(official.maxScore, 12);
  assert.equal(official.accuracyPct, 50);

  const custom = scoreMockTest(SAMPLE_QUESTIONS, { q1: 1, q2: 3 }, 5, 2);
  assert.equal(custom.score, 3);
  assert.equal(custom.maxScore, 15);
});

test('calculatePredictedScore ignores short quick drills when full mocks exist', () => {
  const attempts = [
    {
      id: 'd1', ownerId: 'u', title: 'Quick Drill', subject: 'Botany' as const,
      totalQuestions: 5, correct: 1, incorrect: 4, skipped: 0, score: 0, maxScore: 20, durationSeconds: 120, completedAt: '2026-12-19',
    },
    {
      id: 'm1', ownerId: 'u', title: 'Full Mock 1', subject: 'Full Syllabus' as const,
      totalQuestions: 180, correct: 160, incorrect: 10, skipped: 10, score: 630, maxScore: 720, durationSeconds: 10000, completedAt: '2026-12-18',
    },
  ];
  assert.equal(calculatePredictedScore(attempts), 630);
});

test('calculateChapterCompletion reflects lectures, NCERT checklist, PYQs, MCQs, and notes', () => {
  const ch: SyllabusChapter = {
    id: 'ch1', classLevel: 11, subject: 'Botany', unit: 'Cell', chapter: 'Cell Division',
    totalLectures: 4, weightage: 'High', importantTopics: [], formulas: [],
    ncertChecklistLabels: ['Read NCERT', 'Highlight terms'],
  };
  assert.equal(calculateChapterCompletion(ch, undefined), 0);
  const full = calculateChapterCompletion(ch, {
    lecturesCompleted: 4,
    ncertChecked: [true, true],
    notes: 'Detailed meiosis crossover notes saved.',
    pyqsDone: true,
    mcqsDone: true,
  });
  assert.equal(full, 100);
});

test('autoDistributeBacklog spreads pending items respecting daily target cap', () => {
  const items: BacklogItem[] = [
    { id: 'b1', title: 'L1', subject: 'Physics', chapter: 'Optics', type: 'Lecture', estimatedMinutes: 60, priority: 'High', completed: false, createdAt: '' },
    { id: 'b2', title: 'L2', subject: 'Chemistry', chapter: 'GOC', type: 'Lecture', estimatedMinutes: 60, priority: 'Medium', completed: false, createdAt: '' },
    { id: 'b3', title: 'L3', subject: 'Botany', chapter: 'Plant', type: 'Chapter', estimatedMinutes: 45, priority: 'Low', completed: false, createdAt: '' },
  ];
  const scheduled = autoDistributeBacklog(items, 90, new Date('2026-12-20T00:00:00Z'));
  assert.equal(scheduled.find((x) => x.id === 'b1')?.scheduledDate, '2026-12-20');
  assert.equal(scheduled.find((x) => x.id === 'b2')?.scheduledDate, '2026-12-21');
  assert.equal(scheduled.find((x) => x.id === 'b3')?.scheduledDate, '2026-12-22');
});

test('rescheduleMissedSlots advances missed slots to next day as Pending', () => {
  const slots: TimetableSlot[] = [
    { id: 's1', day: 'Mon', startTime: '06:00', endTime: '07:30', title: 'Physics', category: 'Self-Study', status: 'Missed' },
    { id: 's2', day: 'Mon', startTime: '08:00', endTime: '09:00', title: 'Botany', category: 'Revision', status: 'Completed' },
  ];
  const { updated, movedCount } = rescheduleMissedSlots(slots);
  assert.equal(movedCount, 1);
  assert.equal(updated[0].day, 'Tue');
  assert.equal(updated[0].status, 'Pending');
  assert.equal(updated[1].day, 'Mon');
});

test('filterQuestionBank filters by source, bookmark, and mistakes', () => {
  const pyqs = filterQuestionBank(
    SAMPLE_QUESTIONS,
    { subject: 'All', chapter: 'All', difficulty: 'All', source: 'Verified PYQ', questionType: 'All' },
    new Set(['q2']),
    new Set(['q3']),
  );
  assert.equal(pyqs.length, 1);
  assert.equal(pyqs[0].id, 'q1');

  const mistakes = filterQuestionBank(
    SAMPLE_QUESTIONS,
    { subject: 'All', chapter: 'All', difficulty: 'All', source: 'All', questionType: 'All', onlyMistakes: true },
    new Set(),
    new Set(['q3']),
  );
  assert.equal(mistakes.length, 1);
  assert.equal(mistakes[0].id, 'q3');
});

test('plan pricing and feature/book pass access matrix match ₹0/₹49/₹99 tiers', () => {
  const plusPlan = {
    id: 'plus' as const, name: 'NEETVERSE Plus', monthlyPriceInr: 49, yearlyPriceInr: 499,
    tagline: '', description: '', ctaLabel: '', highlights: [],
    limits: { syllabusTracker: '', aiTutor: '', questionBank: '', mockTests: '', bookPass: '', analytics: '', backlogScheduler: '' },
  };
  const pricing = calculatePlanPricing(plusPlan, 'yearly');
  assert.equal(pricing.billedAmount, 499);
  assert.equal(pricing.annualSavings, 89);

  assert.equal(canAccessFeature('free', 'book_pass_premium'), false);
  assert.equal(canAccessFeature('plus', 'book_pass_premium'), true);
  assert.equal(canAccessFeature('plus', 'ai_question_gen'), false);
  assert.equal(canAccessFeature('pro', 'ai_question_gen'), true);

  assert.equal(canAccessBookTier('free', 'free'), true);
  assert.equal(canAccessBookTier('free', 'plus'), false);
  assert.equal(canAccessBookTier('plus', 'plus'), true);
  assert.equal(canAccessBookTier('plus', 'pro'), false);
  assert.equal(canAccessBookTier('pro', 'pro'), true);
});

test('getNextSpacedState escalates intervals cleanly', () => {
  const again = getNextSpacedState(4, 'again');
  assert.equal(again.intervalDays, 1);
  assert.equal(again.mastery, 'learning');
  const easy = getNextSpacedState(2, 'easy');
  assert.equal(easy.intervalDays, 6);
  assert.equal(easy.mastery, 'mastered');
});
