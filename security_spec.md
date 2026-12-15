# Ngwatano Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Global Net**: Any unmatched document path fails closed (`allow read, write: if false`).
2. **Verified Bootstrapped Admin**: Admin privileges belong exclusively to verified Google user `evanoflorence307@gmail.com` (`request.auth.token.email_verified == true`) OR users listed in `/admins/{request.auth.uid}` (which only `isAdmin()` can create/delete). No client user can self-assign admin status.
3. **Strict PII Isolation (Split-Collection Strategy)**:
   - `/members/{memberId}` contains resident phone numbers and emails. Public visitors may `create` a validated registration on `/join`, while `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
   - `/inquiries/{inquiryId}` stores public questions and community endorsement notes with **zero** phone numbers or emails.
   - `/inquiryContacts/{inquiryId}` holds resident `senderPhone` and `senderEmail` exclusively for admin follow-up and CSV export (`allow get, list, update, delete: if isAdmin()`).
4. **Atomic Inquiry + Contact Creation**: Creating a public inquiry requires creating its paired `/inquiryContacts/{inquiryId}` in the same `writeBatch` (`existsAfter(...)`), guaranteeing no orphaned contact or unlinked question.
5. **Action-Based Co-Sign Guard & Status Integrity**: Public co-sign updates on `/inquiries/{inquiryId}` may only affect `['coSignCount', 'updatedAt']`, only on `Endorsement Note` records, with `coSignCount` changing strictly by `+1` or `-1` (never negative or arbitrary jumps). New public inquiries always start at `status == 'New'` and cannot jump to `'Reviewed'` or `'Replied/Resolved'`.
6. **Temporal Integrity & Immortality**: `createdAt` and `updatedAt` are validated against server `request.time` (`serverTimestamp()`), and `createdAt` / document `id` remain immutable after creation.
7. **ID & Boundary Guard**: Every document path ID matches `^[a-zA-Z0-9_-]{1,128}$`, and every string and bounded array enforces explicit `.size()` caps synced verbatim with `firebase-blueprint.json`.

---

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **PII Read Leak on `/members/{memberId}` (Unauthenticated / Non-Admin User)**:
   - Action: `getDoc('/members/mem-1')` or `getDocs('/members')` by non-admin signed-in or signed-out client.
   - Expected: `PERMISSION_DENIED`.
2. **PII Read Leak on `/inquiryContacts/{inquiryId}` (Non-Admin User)**:
   - Action: `getDoc('/inquiryContacts/inq-1')` or `getDocs('/inquiryContacts')` as non-admin user.
   - Expected: `PERMISSION_DENIED`.
3. **Admin Self-Escalation (`/admins/{attackerUid}`)**:
   - Action: `setDoc('/admins/attacker123', { uid: 'attacker123', email: 'attacker@gmail.com', ... })` signed in as `attacker@gmail.com`.
   - Expected: `PERMISSION_DENIED`.
4. **Unverified Admin Email Spoof**:
   - Action: User signs in with `email == 'evanoflorence307@gmail.com'` and `email_verified == false` attempting `setDoc('/aspirants/asp-1', ...)`.
   - Expected: `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection on `/members/{memberId}`**:
   - Action: `setDoc('/members/mem-bad', { ...validFields, isVerified: true, role: 'admin' })`.
   - Expected: `PERMISSION_DENIED` (rejected by `keys().hasOnly(...)`).
6. **Status Shortcutting on Public Inquiry Creation (`/inquiries/{inquiryId}`)**:
   - Action: Public visitor creates inquiry with `status: 'Reviewed'` instead of `'New'`.
   - Expected: `PERMISSION_DENIED`.
7. **Orphaned Inquiry Without Companion Contact Doc (Atomicity Break)**:
   - Action: Public visitor writes `/inquiries/inq-orphan` directly without batching `/inquiryContacts/inq-orphan`.
   - Expected: `PERMISSION_DENIED` (rejected by `existsAfter(...)`).
8. **Co-Sign Tampering / Inflation Attack on `/inquiries/{inquiryId}`**:
   - Action: Public visitor updates `coSignCount` from `10` to `99999` or negative `-5`.
   - Expected: `PERMISSION_DENIED`.
9. **Co-Sign Update Modifying `question` or `status`**:
   - Action: Public visitor updates `/inquiries/end-1` with `{ coSignCount: 11, question: 'Hacked', updatedAt: serverTimestamp() }`.
   - Expected: `PERMISSION_DENIED` (rejected by `affectedKeys().hasOnly(['coSignCount', 'updatedAt'])`).
10. **ID Poisoning Attack (1KB / Invalid Characters in Doc ID)**:
    - Action: `setDoc('/members/' + 'x'.repeat(200), { ... })` or ID `'../admins/hack'`.
    - Expected: `PERMISSION_DENIED` (rejected by `isValidId()`).
11. **Timestamp Forgery (Backdating `createdAt`)**:
    - Action: `setDoc('/members/mem-backdate', { ..., createdAt: new Date('2020-01-01') })`.
    - Expected: `PERMISSION_DENIED` (rejected by `incoming().createdAt == request.time`).
12. **Resource Exhaustion / Denial of Wallet (1MB Bio or Unbounded Array)**:
    - Action: Non-admin or rogue payload sets `question: 'a'.repeat(5000)` on `/inquiries/inq-big` or non-admin creates an `/aspirants/asp-hack`.
    - Expected: `PERMISSION_DENIED`.
