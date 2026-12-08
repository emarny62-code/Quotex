# Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity**: All reads/writes on user, deposit, withdrawal, transaction ledger, trade, referral, settings, and admin collections require `request.auth != null` (Firebase Email/Password or Google Sign-In). Admin operations require `request.auth.token.email_verified == true` (verified `emarny62@gmail.com` or custom claim `admin == true`) or membership in `/admins/$(request.auth.uid)`.
2. **PII & Balance Isolation**:
   - User documents (`/users/{userId}`) are readable (`get`) only by the owner (`userId == request.auth.uid`) or `isAdmin()`. `allow list` on `/users` is restricted to `isAdmin() || resource.data.uid == request.auth.uid`.
   - `liveBal` is NEVER arbitrarily writable by non-admin clients (`demoBal` is separate and user-editable). Owners may only update `liveBal` via the atomic `claimReferralBonus` transaction when `referralBonusPending >= 10` (moving pending bonus to `liveBal` + setting pending to `0` + writing `/transactions` ledger entry), or stamp `lastDepositRequestAt`/`lastWithdrawalRequestAt` equal to `request.time` in the same `writeBatch` as creating a deposit/withdrawal request.
3. **Separate Deposit / Withdrawal Requests, Cooldown Check & Immutable Audit Ledger**:
   - `/deposits/{depositId}` and `/withdrawals/{withdrawalId}`: Created ONLY by the authenticated owner (`uid == request.auth.uid`), with `status == 'pending'`, `amount > 0`, `createdAt == request.time`, `updatedAt == request.time`, and an existing `/users/$(request.auth.uid)` doc (with bonus eligibility and available `liveBal` verified against `/users/$(request.auth.uid)`). Owners can NEVER update or delete requests after creation. Client submission enforces configurable cooldown against Firestore request timestamps.
   - Only `isAdmin()` (or Firebase Cloud Functions Admin SDK) can update `/deposits/{depositId}` and `/withdrawals/{withdrawalId}`, and ONLY once from `status == 'pending'` to `'approved'` or `'rejected'`, preventing double processing.
   - `/transactions/{txId}`: Immutable financial audit ledger readable by owner (`resource.data.uid == request.auth.uid`) or `isAdmin()`, writable by `isAdmin()` (or by the owner exclusively inside an atomic `referral_bonus` claim transaction when `referralBonusPending >= 10`).
4. **Immutable Trade Records with 5-Day TTL**:
   - `/trades/{tradeId}`: Created ONLY on close/settle by the owner (`uid == request.auth.uid`) with valid `expireAt > createdAt` (`expireAt` = `createdAt + 5 days`), `createdAt == request.time`, and CANNOT be edited afterwards (`allow update: if false`). Readable by owner or `isAdmin()`, deletable only by `isAdmin()` / Firestore TTL / scheduled cleanup.
5. **Referral System & Uniqueness**:
   - `/referral_codes/{code}`: Maps each unique 6–8 char uppercase alphanumeric `referralCode` (`^[A-Z0-9]{6,8}$`) to `{ uid, code, createdAt }`, writable once (`allow create` only when code document does not already exist) by the owning user or Admin.
   - `/referrals/{referredUid}`: Tracks `{ referrerUid, referredUid, referralCode, bonusPaid, qualifyingDepositId, bonusAmount, createdAt, updatedAt }`. Users can NEVER directly pay bonuses or forge `bonusPaid: true`; bonus crediting ($2 pending) happens atomically upon admin approval of the first qualifying deposit >= $10.
   - Users cannot refer themselves (`referredBy != uid`).
6. **No Blanket Queries**: Every `allow list` rule enforces ownership (`resource.data.uid == request.auth.uid`) or `isAdmin()`, without calling `get()`/`exists()` inside `allow list`.

## 2. Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Deposit Create**: `auth = null` creating `/deposits/dep_1` -> DENIED.
2. **Unverified Email Spoof**: `auth = { uid: 'evil', token: { email: 'emarny62@gmail.com', email_verified: false } }` listing `/deposits` or `/withdrawals` -> DENIED.
3. **Cross-User Request Creation (Identity Spoofing)**: `uid_A` creates `/deposits/dep_2` or `/withdrawals/wit_2` with `uid: 'uid_B'` -> DENIED.
4. **Self-Approved Deposit Creation (State Shortcutting)**: `uid_A` creates `/deposits/dep_3` with `status: 'approved'` -> DENIED.
5. **Client Transaction Approval Tamper**: `uid_A` updates `/deposits/dep_1` or `/withdrawals/wit_1` `status: 'approved'` -> DENIED.
6. **Terminal State Re-Open**: Even an admin updating `/deposits/dep_already_approved` to `status: 'pending'` -> DENIED.
7. **Shadow Field Injection / Client liveBal Edit**: `uid_A` updates `/users/uid_A` changing `liveBal`, `referralBonusPending`, `role`, or `isAdmin: true` -> DENIED.
8. **Self-Credited Live Balance on Registration**: `uid_A` creates `/users/uid_A` with `liveBal: 50000` -> DENIED.
9. **Path/ID Poisoning**: Creating `/deposits/../../etc/passwd` or 200-char ID -> DENIED (`isValidId`).
10. **PII Leak via Blanket Get**: `uid_A` reads `/users/uid_B` -> DENIED.
11. **Non-Admin App Settings / Audit Ledger Tamper**: `uid_A` writes `/app_settings/main` or creates/updates `/transactions/ledger_1` -> DENIED.
12. **Trade Update / Tamper After Creation**: `uid_A` updates `/trades/tr_1` `result`/`status` or omits `expireAt` -> DENIED.
