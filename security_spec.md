# NEETVERSE Security Specification

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`tasks`, `mockAttempts`, `flashcards`, `notes`, `focusSessions`) belongs strictly to `userId` (`request.auth.uid`).
2. Writes require an authenticated, email-verified user (`request.auth.token.email_verified == true`).
3. Every document ID path variable must satisfy `^[a-zA-Z0-9_\\-]+$` and length `<= 128`.
4. All `ownerId` and `createdAt`/`completedAt` fields are immutable once created.
5. All creation and update timestamps must equal server `request.time`.
6. `MockAttempt` and `FocusSession` are append-only historical records (no client update tampering allowed).
7. No PII (email, phone, physical address) is stored in any world-readable or shared collection; profile reads are restricted solely to `isOwner(userId)`.
8. Every `list` rule explicitly validates `resource.data.ownerId == request.auth.uid` as well as parent ownership.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Cross-user read**: Authenticated user B reads `/users/userA/tasks/task1` -> DENIED.
2. **Cross-user list without owner filter**: Authenticated user B lists `/users/userA/notes` -> DENIED.
3. **Spoofed ownerId on create**: User A creates task with `ownerId: "userB"` -> DENIED.
4. **Shadow field injection**: User A creates `UserProfile` with extra field `isAdmin: true` -> DENIED (`hasOnly`).
5. **Unverified email write**: User A with `email_verified: false` attempts to create a flashcard -> DENIED.
6. **ID poisoning**: User A writes to `/users/userA/notes/../../../admin` or 200-char ID -> DENIED (`isValidId`).
7. **Oversized content (Denial of Wallet)**: User A creates a note with 10,000-character `content` -> DENIED (`size() <= 1200`).
8. **Invalid enum planId**: User A updates `UserProfile.planId` to `"enterprise_free"` -> DENIED.
9. **Immutable ownerId mutation**: User A updates `StudyTask` changing `ownerId` -> DENIED.
10. **Client-forged timestamp**: User A creates `FocusSession` with backdated `completedAt` != `request.time` -> DENIED.
11. **Mock score tampering**: User A attempts `update` on an existing `MockAttempt` to change `score` to `720` -> DENIED (`allow update: if false`).
12. **Out-of-bounds quiz math**: User A creates `MockAttempt` with `correct + incorrect + skipped != totalQuestions` or `score > maxScore` -> DENIED.
