# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity & Email Verification**: All reads/writes on user, transaction, trade, settings, and admin collections require `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: User documents containing `email` and financial balances are readable (`get`) only by the owner (`userId == request.auth.uid`) or an `isAdmin()` user (`emarny62@gmail.com` or `/admins/$(request.auth.uid)`). `allow list` on `/users` is restricted to `isAdmin()` or `resource.data.uid == request.auth.uid`.
3. **Transaction Integrity & Terminal State Locking**:
   - A user can create a `Transaction` only for their own verified `uid`, with `status == 'pending'`, `amount > 0`, `createdAt == request.time`, `updatedAt == request.time`, and an existing `/users/$(request.auth.uid)` parent document.
   - Only `isAdmin()` can update a `Transaction`, and only from `status == 'pending'` to `'approved'` or `'rejected'`, touching only `['status', 'remark', 'reviewedBy', 'updatedAt']`. Once decided (`approved` / `rejected`), the transaction is terminally locked.
4. **Anti-Privilege Escalation & Anti-Free-Money**:
   - On `/users/{userId}` creation, `liveBal == 0`, `status == 'active'`, `blocked == false`, `banned == false`, `removed == false`, `hadDeposit == false`.
   - Non-admin updates on `/users/{userId}` cannot alter `uid`, `email`, `userId`, `status`, `blocked`, `banned`, `removed`, `hadDeposit`, `verified`, `selfieVerified`, `referralCode`, `referredByEmail`, or `createdAt`.
5. **No Blanket Queries**: Every `allow list` rule explicitly enforces `isAdmin() || resource.data.uid == request.auth.uid`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Deposit Create**: `auth = null` creating `/transactions/tx_1` -> DENIED.
2. **Unverified Email Spoof**: `auth = { uid: 'evil', token: { email: 'emarny62@gmail.com', email_verified: false } }` reading `/transactions` -> DENIED.
3. **Cross-User Transaction Creation (Identity Spoofing)**: `uid_A` creates `/transactions/tx_2` with `uid: 'uid_B'` -> DENIED.
4. **Self-Approved Deposit Creation (State Shortcutting)**: `uid_A` creates `/transactions/tx_3` with `status: 'approved'` -> DENIED.
5. **Client Transaction Approval Tamper**: `uid_A` updates `/transactions/tx_1` `status: 'approved'` -> DENIED.
6. **Terminal State Re-Open**: Even after `'approved'`, updating `/transactions/tx_1` `status: 'pending'` (unless non-pending guard blocks) -> DENIED.
7. **Shadow Field Injection on User Create**: `uid_A` creates `/users/uid_A` with extra key `{ isAdmin: true }` -> DENIED (`hasOnly` check).
8. **Self-Credited Live Balance on Registration**: `uid_A` creates `/users/uid_A` with `liveBal: 10000` -> DENIED.
9. **ID Poisoning**: Creating `/transactions/../../etc/passwd` or 200-char ID -> DENIED (`isValidId`).
10. **PII Leak via Blanket Get**: `uid_A` reads `/users/uid_B` -> DENIED.
11. **Non-Admin App Settings Tamper**: `uid_A` writes `/app_settings/main` with `depositBonusPct: 999` -> DENIED.
12. **Client Timestamp Forgery**: `uid_A` creates `/transactions/tx_4` with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time` -> DENIED.
