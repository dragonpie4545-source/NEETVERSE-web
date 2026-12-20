import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { ADMIN_EMAIL } from '../utils/neetLogic';
import type {
  Flashcard,
  MockAttempt,
  RevisionNote,
  StudyTask,
  SupportReply,
  SupportTicket,
  UserProfile,
  WorkspaceExtras,
} from '../types';

const LOCAL_PREFIX = 'neetverse_v2_';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function saveLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`${LOCAL_PREFIX}${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocal<T>(key: string, fallback: T): T {
  try {
    return safeParse<T>(localStorage.getItem(`${LOCAL_PREFIX}${key}`), fallback);
  } catch {
    return fallback;
  }
}

export async function loadOrCreateUserProfile(
  uid: string,
  displayName: string,
  email?: string,
): Promise<UserProfile> {
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      return {
        ownerId: String(d.ownerId || uid),
        displayName: String(d.displayName || displayName || 'NEET Aspirant'),
        email,
        targetScore: Number(d.targetScore ?? 650),
        examYear: Number(d.examYear ?? 2027),
        dailyGoalMinutes: Number(d.dailyGoalMinutes ?? 390),
        streakDays: Number(d.streakDays ?? 1),
        preferredLanguage: d.preferredLanguage === 'hinglish' ? 'hinglish' : 'english',
        planId: ['free', 'plus', 'pro'].includes(d.planId) ? d.planId : 'free',
        billingCycle: d.billingCycle === 'yearly' ? 'yearly' : 'monthly',
        subscriptionStatus: d.subscriptionStatus === 'cancelled' ? 'cancelled' : 'active',
        createdAt: tsToIso(d.createdAt),
        updatedAt: tsToIso(d.updatedAt),
      };
    }

    const cleanName = (displayName || 'NEET Aspirant').trim().slice(0, 80);
    await setDoc(ref, {
      ownerId: uid,
      displayName: cleanName,
      targetScore: 650,
      examYear: 2027,
      dailyGoalMinutes: 390,
      streakDays: 1,
      preferredLanguage: 'english',
      planId: 'free',
      billingCycle: 'monthly',
      subscriptionStatus: 'active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const now = new Date().toISOString();
    return {
      ownerId: uid,
      displayName: cleanName,
      email,
      targetScore: 650,
      examYear: 2027,
      dailyGoalMinutes: 390,
      streakDays: 1,
      preferredLanguage: 'english',
      planId: 'free',
      billingCycle: 'monthly',
      subscriptionStatus: 'active',
      createdAt: now,
      updatedAt: now,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }
}

export async function updateProfilePreferences(
  uid: string,
  updates: Pick<UserProfile, 'displayName' | 'targetScore' | 'examYear' | 'dailyGoalMinutes' | 'preferredLanguage'>,
): Promise<void> {
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      displayName: updates.displayName.trim().slice(0, 80) || 'NEET Aspirant',
      targetScore: Math.max(0, Math.min(720, Math.round(updates.targetScore))),
      examYear: Math.max(2025, Math.min(2035, Math.round(updates.examYear))),
      dailyGoalMinutes: Math.max(30, Math.min(960, Math.round(updates.dailyGoalMinutes))),
      preferredLanguage: updates.preferredLanguage,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function cancelSubscriptionToFree(uid: string): Promise<void> {
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      planId: 'free',
      subscriptionStatus: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function saveWorkspaceExtrasCloud(uid: string, extras: WorkspaceExtras): Promise<void> {
  const ref = doc(db, 'users', uid, 'workspace', 'main');
  try {
    // Strip heavy drawing point arrays if needed to remain well under Firestore document size limits
    const compact: WorkspaceExtras = {
      ...extras,
      bookDrawings: Object.fromEntries(
        Object.entries(extras.bookDrawings || {}).slice(0, 10),
      ),
      questionHistory: (extras.questionHistory || []).slice(0, 120),
      doubtHistory: (extras.doubtHistory || []).slice(0, 40),
    };
    const payload = JSON.stringify(compact);
    if (payload.length > 440000) return;
    await setDoc(ref, {
      ownerId: uid,
      payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Workspace cloud sync skipped:', err);
  }
}

export async function loadWorkspaceExtrasCloud(uid: string): Promise<Partial<WorkspaceExtras> | null> {
  const ref = doc(db, 'users', uid, 'workspace', 'main');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data()?.payload;
    if (typeof raw !== 'string') return null;
    return JSON.parse(raw) as Partial<WorkspaceExtras>;
  } catch {
    return null;
  }
}

export async function saveCoreCollectionCloud(
  uid: string,
  docId: 'tasks' | 'flashcards' | 'notes' | 'mocks',
  data: StudyTask[] | Flashcard[] | RevisionNote[] | MockAttempt[],
): Promise<void> {
  const ref = doc(db, 'users', uid, 'workspace', docId);
  try {
    const payload = JSON.stringify(data.slice(0, 150));
    if (payload.length > 440000) return;
    await setDoc(ref, {
      ownerId: uid,
      payload,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn(`Cloud sync skipped for ${docId}:`, err);
  }
}

export async function loadCoreCollectionCloud<T>(
  uid: string,
  docId: 'tasks' | 'flashcards' | 'notes' | 'mocks',
): Promise<T[] | null> {
  const ref = doc(db, 'users', uid, 'workspace', docId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const raw = snap.data()?.payload;
    return typeof raw === 'string' ? (JSON.parse(raw) as T[]) : null;
  } catch {
    return null;
  }
}

// ---- Support Hub Tickets ----
export async function createSupportTicketCloud(ticket: SupportTicket): Promise<void> {
  const ref = doc(db, 'supportTickets', ticket.id);
  try {
    await setDoc(ref, {
      ticketCode: ticket.ticketCode,
      ownerId: ticket.ownerId,
      ownerEmail: ticket.ownerEmail,
      ownerName: ticket.ownerName,
      category: ticket.category,
      subject: ticket.subject.slice(0, 140),
      message: ticket.message.slice(0, 3000),
      status: 'Open',
      ...(ticket.rating ? { rating: ticket.rating } : {}),
      repliesJson: JSON.stringify(ticket.replies || []),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `supportTickets/${ticket.id}`);
  }
}

export async function loadSupportTicketsCloud(uid: string, email?: string): Promise<SupportTicket[]> {
  try {
    const isAdmin = email === ADMIN_EMAIL;
    const q = isAdmin
      ? query(collection(db, 'supportTickets'), orderBy('updatedAt', 'desc'), limit(50))
      : query(
          collection(db, 'supportTickets'),
          where('ownerId', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(30),
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      let replies: SupportReply[] = [];
      try {
        replies = JSON.parse(String(data.repliesJson || '[]')) as SupportReply[];
      } catch {
        replies = [];
      }
      return {
        id: d.id,
        ticketCode: String(data.ticketCode || d.id),
        ownerId: String(data.ownerId || ''),
        ownerEmail: String(data.ownerEmail || ''),
        ownerName: String(data.ownerName || 'Student'),
        category: data.category,
        subject: String(data.subject || ''),
        message: String(data.message || ''),
        status: data.status || 'Open',
        rating: typeof data.rating === 'number' ? data.rating : undefined,
        replies,
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      } as SupportTicket;
    });
  } catch (err) {
    console.warn('Unable to load support tickets from cloud:', err);
    return [];
  }
}

export async function updateSupportTicketCloud(
  ticketId: string,
  replies: SupportReply[],
  status?: SupportTicket['status'],
): Promise<void> {
  const ref = doc(db, 'supportTickets', ticketId);
  try {
    const payload: Record<string, unknown> = {
      repliesJson: JSON.stringify(replies).slice(0, 19500),
      updatedAt: serverTimestamp(),
    };
    if (status) payload.status = status;
    await updateDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `supportTickets/${ticketId}`);
  }
}
