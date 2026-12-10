import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  initializeFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Query,
  type QuerySnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(
  app,
  { experimentalAutoDetectLongPolling: true },
  firebaseConfig.firestoreDatabaseId,
);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      displayName?: string | null;
      email?: string | null;
      photoUrl?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const errMsg = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errCode ? `${errCode}: ${errMsg}` : errMsg,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  const jsonMsg = JSON.stringify(errInfo);
  console.error(errCode || 'firestore/error', errMsg, errInfo, error);
  const wrapped = new Error(jsonMsg) as Error & { code?: string; rawMessage?: string };
  if (errCode) wrapped.code = errCode;
  wrapped.rawMessage = errMsg;
  throw wrapped;
}

let connectionVerified = false;

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    connectionVerified = true;
    return true;
  } catch (error) {
    console.error('[Firebase] Startup connection check failed:', error);
    return false;
  }
}

void testConnection();

function isOfflineFirestoreError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error || '')).toLowerCase();
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    msg.includes('client is offline') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('offline') ||
    msg.includes('timeout') ||
    msg.includes('network')
  );
}

async function getDocPreferServer(ref: DocumentReference<DocumentData>): Promise<DocumentSnapshot<DocumentData>> {
  try {
    return await getDocFromServer(ref);
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      return await getDoc(ref);
    }
    throw error;
  }
}

async function getDocsPreferServer(q: Query<DocumentData>): Promise<QuerySnapshot<DocumentData>> {
  try {
    return await getDocsFromServer(q);
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      return await getDocs(q);
    }
    throw error;
  }
}

const ADMIN_EMAIL = 'emarny62@gmail.com';
const SAFE_ID_RE = /^[a-zA-Z0-9_\-]+$/;
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
const REFERRAL_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function cleanId(raw: unknown, prefix = 'ID'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 120);
  if (cleaned && SAFE_ID_RE.test(cleaned)) return cleaned;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function cleanStr(raw: unknown, maxLen: number, fallback = ''): string {
  return String(raw ?? fallback).slice(0, maxLen);
}

function cleanNum(raw: unknown, min = 0, max = 100_000_000, fallback = 0): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeEmail(raw: unknown): string {
  let v = String(raw || '')
    .normalize('NFKC')
    .replace(/[\u0000-\u001F\u007F\u00A0\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/\s+/g, '')
    .trim()
    .toLowerCase();
  const at = v.lastIndexOf('@');
  if (at > 0) {
    let local = v.slice(0, at);
    let domain = v.slice(at + 1);
    if (domain === 'gmail.com' || domain === 'googlemail.com') {
      local = local.split('+')[0].replace(/\./g, '');
      domain = 'gmail.com';
      v = `${local}@${domain}`;
    }
  }
  return v;
}

function normalizeRefCode(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\-]/g, '')
    .slice(0, 16);
}

function toEpochMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val instanceof Timestamp) return val.toMillis();
  if (
    typeof val === 'object' &&
    val !== null &&
    'toMillis' in val &&
    typeof (val as { toMillis: unknown }).toMillis === 'function'
  ) {
    return Number((val as { toMillis: () => number }).toMillis()) || 0;
  }
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds || 0) * 1000;
  }
  const parsed = new Date(String(val)).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function deterministicUserId(seed: string): string {
  const src = String(seed || 'user');
  let h1 = 2166136261;
  let h2 = 3735928559;
  for (let i = 0; i < src.length; i++) {
    const ch = src.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ (ch + i), 2654435761);
  }
  const num = (((h1 >>> 0) ^ (h2 >>> 0)) % 90000000) + 10000000;
  const str = String(num).padStart(8, '0').slice(0, 8);
  return `QX${str === '12345678' ? '87654321' : str}`;
}

function randomUserId(): string {
  let digits = '';
  do {
    digits = '';
    for (let i = 0; i < 8; i++) digits += String(Math.floor(Math.random() * 10));
  } while (digits === '12345678');
  return `QX${digits}`;
}

function randomReferralCode(): string {
  let out = '';
  for (let i = 0; i < 7; i++) {
    out += REFERRAL_CHARS.charAt(Math.floor(Math.random() * REFERRAL_CHARS.length));
  }
  return out;
}

async function allocateUniqueReferralCode(uid: string, preferredRaw?: unknown): Promise<string> {
  const preferred = normalizeRefCode(preferredRaw);
  const candidates: string[] = [];
  if (preferred && preferred.length >= 6 && preferred.length <= 16) {
    candidates.push(preferred);
  }
  for (let i = 0; i < 8; i++) {
    candidates.push(randomReferralCode());
  }

  for (const code of candidates) {
    const codeRef = doc(db, 'referral_codes', code);
    try {
      const snap = await getDocPreferServer(codeRef);
      if (!snap.exists()) {
        await setDoc(codeRef, {
          code,
          uid: cleanId(uid, 'U'),
          createdAt: serverTimestamp(),
        });
        return code;
      }
      if (String(snap.data()?.uid || '') === uid) {
        return code;
      }
    } catch (error) {
      console.error('[Firebase] Failed checking/reserving referral code:', code, error);
    }
  }
  const fallback = `${randomReferralCode().slice(0, 4)}${String(Date.now()).slice(-3)}`.toUpperCase();
  try {
    await setDoc(doc(db, 'referral_codes', fallback), {
      code: fallback,
      uid: cleanId(uid, 'U'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('[Firebase] Fallback referral code reservation failed:', error);
  }
  return fallback;
}

export async function ensureReferralCodeIndexed(uid: string, codeRaw: string): Promise<void> {
  const code = normalizeRefCode(codeRaw);
  if (!uid || !code || code.length < 6) return;
  try {
    const codeRef = doc(db, 'referral_codes', code);
    const snap = await getDoc(codeRef);
    if (!snap.exists()) {
      await setDoc(codeRef, {
        code,
        uid: cleanId(uid, 'U'),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('[Firebase] ensureReferralCodeIndexed error:', error);
  }
}

export async function validateReferralCode(
  codeRaw: unknown,
  currentUid?: string,
): Promise<{ valid: boolean; code: string; referrerUid: string; error?: string }> {
  const code = normalizeRefCode(codeRaw);
  if (!code) return { valid: false, code: '', referrerUid: '', error: 'Referral code is empty' };
  if (code.length < 6 || code.length > 16) {
    return { valid: false, code, referrerUid: '', error: 'Referral code must be 6 to 8 characters' };
  }
  try {
    const snap = await getDocPreferServer(doc(db, 'referral_codes', code));
    if (!snap.exists()) {
      return { valid: false, code, referrerUid: '', error: 'Referral code not found' };
    }
    const referrerUid = String(snap.data()?.uid || '');
    if (!referrerUid) {
      return { valid: false, code, referrerUid: '', error: 'Invalid referral code owner' };
    }
    if (currentUid && referrerUid === currentUid) {
      return { valid: false, code, referrerUid: '', error: 'You cannot use your own referral code' };
    }
    return { valid: true, code, referrerUid };
  } catch (error) {
    console.error('[Firebase] validateReferralCode error:', error);
    return { valid: false, code, referrerUid: '', error: 'Could not validate referral code' };
  }
}

export function isAdminAuthUser(user: User | null = auth.currentUser): boolean {
  if (!user || !user.email) return false;
  return Boolean(user.emailVerified && normalizeEmail(user.email) === ADMIN_EMAIL);
}

let cachedIsAdmin = false;
async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) {
    cachedIsAdmin = false;
    return false;
  }
  if (isAdminAuthUser(user)) {
    cachedIsAdmin = true;
    return true;
  }
  try {
    const tokenRes = await user.getIdTokenResult();
    if (tokenRes?.claims?.admin === true) {
      cachedIsAdmin = true;
      return true;
    }
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/claims-error', e?.message || err);
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    cachedIsAdmin = Boolean(adminSnap.exists() && adminSnap.data()?.role === 'admin');
    return cachedIsAdmin;
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'firestore/admin-lookup', e?.message || err);
    cachedIsAdmin = false;
    return false;
  }
}

export interface FsUserRecord {
  uid: string;
  email: string;
  userId: string;
  nickname: string;
  country: string;
  countryCode: string;
  role: 'user' | 'admin';
  liveBal: number;
  demoBal: number;
  hadDeposit: boolean;
  verified: boolean;
  selfieVerified: boolean;
  status: 'active' | 'banned' | 'removed';
  blocked: boolean;
  banned: boolean;
  removed: boolean;
  referralCode: string;
  referredBy: string;
  referredByEmail: string;
  referralCount: number;
  qualifyingReferralCount: number;
  referralBonusPending: number;
  referralBonusEarned: number;
  bonusTurnoverRequired: number;
  bonusTurnoverDone: number;
  bonusTurnoverStartedAt: number;
  lastDepositRequestAt?: unknown;
  lastWithdrawalRequestAt?: unknown;
  lastDepositRequestAtMs?: number;
  lastWithdrawalRequestAtMs?: number;
  createdAt: unknown;
  updatedAt: unknown;
  createdAtMs?: number;
  updatedAtMs?: number;
}

function mapUserDoc(uid: string, raw: Record<string, unknown>): FsUserRecord {
  const rawUidCode = String(raw.userId || '').trim();
  const resolvedUserId =
    rawUidCode && rawUidCode !== 'QX12345678'
      ? rawUidCode
      : deterministicUserId(String(raw.uid || uid || raw.email || 'user'));
  return {
    uid: String(raw.uid || uid),
    email: normalizeEmail(raw.email || ''),
    userId: resolvedUserId,
    nickname: String(raw.nickname || ''),
    country: String(raw.country || 'BD'),
    countryCode: String(raw.countryCode || raw.country || 'BD'),
    role: raw.role === 'admin' ? 'admin' : 'user',
    liveBal: cleanNum(raw.liveBal, 0, 100_000_000, 0),
    demoBal: cleanNum(raw.demoBal, 0, 100_000_000, 10000),
    hadDeposit: Boolean(raw.hadDeposit),
    verified: Boolean(raw.verified),
    selfieVerified: Boolean(raw.selfieVerified),
    status: raw.status === 'banned' || raw.status === 'removed' ? raw.status : 'active',
    blocked: Boolean(raw.blocked),
    banned: Boolean(raw.banned),
    removed: Boolean(raw.removed),
    referralCode: String(raw.referralCode || ''),
    referredBy: String(raw.referredBy || ''),
    referredByEmail: String(raw.referredByEmail || ''),
    referralCount: cleanNum(raw.referralCount, 0, 1_000_000, 0),
    qualifyingReferralCount: cleanNum(raw.qualifyingReferralCount, 0, 1_000_000, 0),
    referralBonusPending: cleanNum(raw.referralBonusPending, 0, 1_000_000, 0),
    referralBonusEarned: cleanNum(raw.referralBonusEarned, 0, 1_000_000, 0),
    bonusTurnoverRequired: cleanNum(raw.bonusTurnoverRequired, 0, 1_000_000, 0),
    bonusTurnoverDone: cleanNum(raw.bonusTurnoverDone, 0, 100_000_000, 0),
    bonusTurnoverStartedAt: cleanNum(raw.bonusTurnoverStartedAt, 0, 9_999_999_999_999, 0),
    lastDepositRequestAt: raw.lastDepositRequestAt,
    lastWithdrawalRequestAt: raw.lastWithdrawalRequestAt,
    lastDepositRequestAtMs: toEpochMs(raw.lastDepositRequestAt),
    lastWithdrawalRequestAtMs: toEpochMs(raw.lastWithdrawalRequestAt),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    createdAtMs: toEpochMs(raw.createdAt),
    updatedAtMs: toEpochMs(raw.updatedAt),
  };
}

export async function ensureUserDoc(
  user: User | null = auth.currentUser,
  profileExtras: Record<string, unknown> = {},
): Promise<FsUserRecord | null> {
  if (!user) return null;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDocPreferServer(ref);
    if (snap.exists()) {
      const mapped = mapUserDoc(user.uid, snap.data() as Record<string, unknown>);
      if (mapped.referralCode) {
        void ensureReferralCodeIndexed(user.uid, mapped.referralCode);
      }
      return mapped;
    }

    const rawEmail = normalizeEmail(user.email || profileExtras.email || 'user@quotex.app');
    const email = rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`;
    const country = (cleanStr(profileExtras.country || profileExtras.countryCode || 'BD', 12, 'BD') || 'BD').toUpperCase();
    const nickname = cleanStr(profileExtras.nickname || user.displayName || '', 40);
    const extraUserId = cleanStr(profileExtras.userId || '', 32).trim();
    const userId = extraUserId && extraUserId !== 'QX12345678' ? extraUserId : randomUserId();
    const demoBal = 10000;
    const referralCode = await allocateUniqueReferralCode(user.uid, profileExtras.referralCode);

    let referredBy = cleanStr(profileExtras.referredBy || '', 128);
    let referredByEmail = cleanStr(profileExtras.referredByEmail || '', 160);
    const incomingRefCode = normalizeRefCode(
      profileExtras.refCode || profileExtras.promoCode || profileExtras.referredByCode || '',
    );
    let validatedRefCode = '';

    if (incomingRefCode && !referredBy) {
      const check = await validateReferralCode(incomingRefCode, user.uid);
      if (check.valid && check.referrerUid && check.referrerUid !== user.uid) {
        referredBy = check.referrerUid;
        validatedRefCode = check.code;
      }
    }
    if (referredBy === user.uid) {
      referredBy = '';
      referredByEmail = '';
    }

    const payload = {
      uid: cleanId(user.uid, 'U'),
      email: cleanStr(email, 160),
      userId,
      nickname,
      country,
      countryCode: (cleanStr(profileExtras.countryCode || country, 12, country) || country).toUpperCase(),
      role: 'user',
      liveBal: 0,
      demoBal,
      hadDeposit: false,
      verified: false,
      selfieVerified: false,
      status: 'active',
      blocked: false,
      banned: false,
      removed: false,
      referralCode,
      referredBy,
      referredByEmail,
      referralCount: 0,
      qualifyingReferralCount: 0,
      referralBonusPending: 0,
      referralBonusEarned: 0,
      bonusTurnoverRequired: 0,
      bonusTurnoverDone: 0,
      bonusTurnoverStartedAt: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);

    if (referredBy && validatedRefCode) {
      try {
        await setDoc(doc(db, 'referrals', cleanId(user.uid, 'U')), {
          referrerUid: cleanId(referredBy, 'U'),
          referredUid: cleanId(user.uid, 'U'),
          referredEmail: cleanStr(email, 160),
          referralCode: validatedRefCode,
          bonusPaid: false,
          bonusAmount: 0,
          qualifyingDepositId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (refErr) {
        console.error('[Firebase] Failed creating referral link document:', refErr);
      }
    }

    const createdSnap = await getDoc(ref);
    if (createdSnap.exists()) {
      return mapUserDoc(user.uid, createdSnap.data() as Record<string, unknown>);
    }
    return mapUserDoc(user.uid, { ...payload, createdAt: Date.now(), updatedAt: Date.now() });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserFields(uid: string, patch: Record<string, unknown>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const targetUid = cleanId(uid || user.uid, 'U');
  const path = `users/${targetUid}`;
  const ref = doc(db, 'users', targetUid);
  try {
    const isAdm = isAdminAuthUser(user) || cachedIsAdmin;
    if (isAdm) {
      const adminPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.nickname !== undefined) adminPatch.nickname = cleanStr(patch.nickname, 40);
      if (patch.country !== undefined) adminPatch.country = cleanStr(patch.country, 12).toUpperCase();
      if (patch.countryCode !== undefined) adminPatch.countryCode = cleanStr(patch.countryCode, 12).toUpperCase();
      if (patch.liveBal !== undefined) adminPatch.liveBal = Math.round(cleanNum(patch.liveBal, 0, 100_000_000, 0) * 100) / 100;
      if (patch.demoBal !== undefined) adminPatch.demoBal = Math.round(cleanNum(patch.demoBal, 0, 100_000_000, 10000) * 100) / 100;
      if (patch.hadDeposit !== undefined) adminPatch.hadDeposit = Boolean(patch.hadDeposit);
      if (patch.verified !== undefined) adminPatch.verified = Boolean(patch.verified);
      if (patch.selfieVerified !== undefined) adminPatch.selfieVerified = Boolean(patch.selfieVerified);
      if (patch.status === 'active' || patch.status === 'banned' || patch.status === 'removed') adminPatch.status = patch.status;
      if (patch.blocked !== undefined) adminPatch.blocked = Boolean(patch.blocked);
      if (patch.banned !== undefined) adminPatch.banned = Boolean(patch.banned);
      if (patch.removed !== undefined) adminPatch.removed = Boolean(patch.removed);
      if (patch.referralBonusPending !== undefined) adminPatch.referralBonusPending = Math.round(cleanNum(patch.referralBonusPending, 0, 1_000_000, 0) * 100) / 100;
      if (patch.referralBonusEarned !== undefined) adminPatch.referralBonusEarned = Math.round(cleanNum(patch.referralBonusEarned, 0, 1_000_000, 0) * 100) / 100;
      if (patch.referralCount !== undefined) adminPatch.referralCount = cleanNum(patch.referralCount, 0, 1_000_000, 0);
      if (patch.qualifyingReferralCount !== undefined) adminPatch.qualifyingReferralCount = cleanNum(patch.qualifyingReferralCount, 0, 1_000_000, 0);
      if (patch.bonusTurnoverRequired !== undefined) adminPatch.bonusTurnoverRequired = cleanNum(patch.bonusTurnoverRequired, 0, 1_000_000, 0);
      if (patch.bonusTurnoverDone !== undefined) adminPatch.bonusTurnoverDone = Math.round(cleanNum(patch.bonusTurnoverDone, 0, 100_000_000, 0) * 100) / 100;
      if (patch.bonusTurnoverStartedAt !== undefined) adminPatch.bonusTurnoverStartedAt = cleanNum(patch.bonusTurnoverStartedAt, 0, 9_999_999_999_999, 0);
      await updateDoc(ref, adminPatch);
      return;
    }

    // Security guarantee: Non-admin clients can ONLY update safe fields (demoBal, nickname, country, countryCode).
    // liveBal and all referral/role fields are strictly immutable from the frontend.
    if (user.uid !== targetUid) return;
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await ensureUserDoc(user, patch);
      return;
    }
    const existing = snap.data() as Record<string, unknown>;
    if (existing.removed === true) return;
    const ownerPatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.nickname !== undefined) ownerPatch.nickname = cleanStr(patch.nickname, 40);
    if (patch.country !== undefined) ownerPatch.country = cleanStr(patch.country, 12).toUpperCase();
    if (patch.countryCode !== undefined) ownerPatch.countryCode = cleanStr(patch.countryCode, 12).toUpperCase();
    if (patch.demoBal !== undefined) {
      ownerPatch.demoBal = Math.round(cleanNum(patch.demoBal, 0, 1_000_000, 10000) * 100) / 100;
    }
    if (Object.keys(ownerPatch).length > 1) {
      await updateDoc(ref, ownerPatch);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface FsTransactionRecord {
  id: string;
  historyId: string;
  uid: string;
  userEmail: string;
  user_email: string;
  userId: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'bonus' | 'referral_bonus' | 'trade_win' | 'trade_loss' | 'adjustment';
  sourceCollection?: 'deposits' | 'withdrawals' | 'transactions';
  method: string;
  methodId: string;
  amount: number;
  bonusAmount: number;
  bonus_amount: number;
  creditedTotal: number;
  credited_total: number;
  bonusCode: string;
  bonus_code: string;
  bonusName: string;
  bonus_name: string;
  bonusMode: string;
  bonus_mode: string;
  bonusValue: number;
  bonus_value: number;
  txid: string;
  account: string;
  accountLabel: string;
  status: 'pending' | 'approved' | 'rejected' | 'credited' | 'settled';
  remark: string;
  proofImage: string;
  reviewedBy: string;
  referenceId?: string;
  balanceBefore?: number;
  balanceAfter?: number;
  createdAt: number;
  updatedAt: number;
  created_at: string;
  time: string;
}

function mapTransactionDoc(
  docId: string,
  raw: Record<string, unknown>,
  sourceCollection: 'deposits' | 'withdrawals' | 'transactions' = 'transactions',
): FsTransactionRecord {
  const createdMs = toEpochMs(raw.createdAt) || Date.now();
  const updatedMs = toEpochMs(raw.updatedAt) || createdMs;
  const email = normalizeEmail(raw.userEmail || raw.email || raw.user_email || '');
  const uid = String(raw.uid || '');
  const amount = cleanNum(raw.amount, 0, 100_000_000, 0);
  const bonusAmount = cleanNum(raw.bonusAmount ?? raw.bonus_amount, 0, 10_000_000, 0);
  const creditedTotal = cleanNum(
    raw.creditedTotal ?? raw.credited_total,
    0,
    20_000_000,
    amount + bonusAmount,
  );
  const rawTp = String(raw.type || (sourceCollection === 'withdrawals' ? 'withdrawal' : 'deposit')).toLowerCase();
  const tp: FsTransactionRecord['type'] =
    rawTp === 'withdrawal' ||
    rawTp === 'bonus' ||
    rawTp === 'referral_bonus' ||
    rawTp === 'trade_win' ||
    rawTp === 'trade_loss' ||
    rawTp === 'adjustment'
      ? rawTp
      : 'deposit';
  const rawSt = String(raw.status || 'pending').toLowerCase();
  const st: FsTransactionRecord['status'] =
    rawSt === 'approved' || rawSt === 'rejected' || rawSt === 'credited' || rawSt === 'settled'
      ? rawSt
      : 'pending';

  return {
    id: String(raw.id || docId),
    historyId: String(raw.historyId || ''),
    uid,
    userEmail: email,
    user_email: email,
    userId: String(raw.userId || ''),
    user_id: String(raw.userId || ''),
    type: tp,
    sourceCollection,
    method: String(raw.method || ''),
    methodId: String(raw.methodId || ''),
    amount,
    bonusAmount,
    bonus_amount: bonusAmount,
    creditedTotal,
    credited_total: creditedTotal,
    bonusCode: String(raw.bonusCode || ''),
    bonus_code: String(raw.bonusCode || ''),
    bonusName: String(raw.bonusName || ''),
    bonus_name: String(raw.bonusName || ''),
    bonusMode: String(raw.bonusMode || ''),
    bonus_mode: String(raw.bonusMode || ''),
    bonusValue: cleanNum(raw.bonusValue, 0, 1000, 0),
    bonus_value: cleanNum(raw.bonusValue, 0, 1000, 0),
    txid: String(raw.txid || ''),
    account: String(raw.account || ''),
    accountLabel: String(raw.accountLabel || ''),
    status: st,
    remark: String(raw.remark || ''),
    proofImage: String(raw.proofImage || ''),
    reviewedBy: String(raw.reviewedBy || ''),
    referenceId: raw.referenceId ? String(raw.referenceId) : undefined,
    balanceBefore: typeof raw.balanceBefore === 'number' ? raw.balanceBefore : undefined,
    balanceAfter: typeof raw.balanceAfter === 'number' ? raw.balanceAfter : undefined,
    createdAt: createdMs,
    updatedAt: updatedMs,
    created_at: new Date(createdMs).toISOString(),
    time: new Date(createdMs).toLocaleString(),
  };
}

async function getLimitsConfig(): Promise<{
  minDeposit: number;
  maxDeposit: number;
  minWithdraw: number;
  maxWithdraw: number;
  requestCooldownSec: number;
}> {
  const defaults = {
    minDeposit: 10,
    maxDeposit: 50_000,
    minWithdraw: 10,
    maxWithdraw: 50_000,
    requestCooldownSec: 30,
  };
  try {
    const s = await getAppSettings();
    if (!s) return defaults;
    return {
      minDeposit: cleanNum(s.minDeposit, 1, 1_000_000, 10),
      maxDeposit: cleanNum(s.maxDeposit, 1, 10_000_000, 50_000),
      minWithdraw: cleanNum(s.minWithdraw, 1, 1_000_000, 10),
      maxWithdraw: cleanNum(s.maxWithdraw, 1, 10_000_000, 50_000),
      requestCooldownSec: cleanNum(s.requestCooldownSec, 0, 86400, 30),
    };
  } catch (err) {
    console.error('[Firebase] Failed reading payment limits, using defaults:', err);
    return defaults;
  }
}

async function assertUserRequestCooldown(
  uid: string,
  coll: 'deposits' | 'withdrawals',
  cooldownSec: number,
): Promise<QuerySnapshot<DocumentData> | null> {
  try {
    const snap = await getDocsPreferServer(query(collection(db, coll), where('uid', '==', uid)));
    if (cooldownSec > 0) {
      let latestMs = 0;
      snap.docs.forEach((d) => {
        const ms = toEpochMs(d.data()?.createdAt);
        if (ms > latestMs) latestMs = ms;
      });
      const elapsedSec = Math.floor((Date.now() - latestMs) / 1000);
      if (latestMs > 0 && elapsedSec < cooldownSec) {
        const waitLeft = Math.max(1, cooldownSec - elapsedSec);
        throw new Error(`COOLDOWN:Please wait ${waitLeft}s before submitting another ${coll === 'deposits' ? 'deposit' : 'withdrawal'} request.`);
      }
    }
    return snap;
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('COOLDOWN:')) {
      throw error;
    }
    console.error(`[Firebase] Could not check ${coll} cooldown:`, error);
    return null;
  }
}

export async function submitDeposit(tx: Record<string, unknown>): Promise<FsTransactionRecord | null> {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED:Please sign in to submit a deposit.');
  const userDoc = await ensureUserDoc(user, { email: user.email || tx.userEmail || tx.user_email });
  const limits = await getLimitsConfig();

  const amount = Math.round(cleanNum(tx.amount, 0.01, 10_000_000, 0) * 100) / 100;
  if (amount < limits.minDeposit || amount > limits.maxDeposit) {
    throw new Error(`LIMIT:Deposit amount must be between $${limits.minDeposit.toFixed(2)} and $${limits.maxDeposit.toFixed(2)}.`);
  }
  const txid = cleanStr(tx.transactionId || tx.txid || '', 100).trim();
  if (!txid) {
    throw new Error('VALIDATION:Please enter the Transaction ID / reference number.');
  }

  if (limits.requestCooldownSec > 0 && userDoc?.lastDepositRequestAtMs) {
    const elapsedStampSec = Math.floor((Date.now() - userDoc.lastDepositRequestAtMs) / 1000);
    if (elapsedStampSec >= 0 && elapsedStampSec < limits.requestCooldownSec) {
      const waitLeft = Math.max(1, limits.requestCooldownSec - elapsedStampSec);
      throw new Error(`COOLDOWN:Please wait ${waitLeft}s before submitting another deposit request.`);
    }
  }
  const existingDepsSnap = await assertUserRequestCooldown(user.uid, 'deposits', limits.requestCooldownSec);

  const txId = cleanId(tx.id || `DEP_${Date.now()}`, 'DEP');
  const path = `deposits/${txId}`;
  const ref = doc(db, 'deposits', txId);

  let bonusAmount = Math.round(cleanNum(tx.bonusAmount ?? tx.bonus_amount, 0, 10_000_000, 0) * 100) / 100;
  let bonusCode = cleanStr(tx.bonusCode ?? tx.bonus_code ?? '', 64);
  let bonusName = cleanStr(tx.bonusName ?? tx.bonus_name ?? '', 80);
  let bonusMode = cleanStr(tx.bonusMode ?? tx.bonus_mode ?? '', 16);
  let bonusValue = cleanNum(tx.bonusValue ?? tx.bonus_value, 0, 1000, 0);

  let bonusAllowed = !userDoc?.hadDeposit;
  if (bonusAllowed && existingDepsSnap) {
    for (const d of existingDepsSnap.docs) {
      const td = d.data() as Record<string, unknown>;
      const st = String(td.status || '').toLowerCase();
      if (st === 'approved' || (st === 'pending' && String(td.id || d.id) !== txId && (Number(td.bonusAmount) || 0) > 0)) {
        bonusAllowed = false;
        break;
      }
    }
  }
  if (!bonusAllowed) {
    bonusAmount = 0;
    bonusCode = '__none__';
    bonusName = '';
    bonusMode = '';
    bonusValue = 0;
  }

  const creditedTotal = Math.round((amount + bonusAmount) * 100) / 100;
  let proof = String(tx.proofUrl || tx.proofImage || '');
  const proofByteLen = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(proof).length : proof.length;
  if (proof.length > 320_000 || proofByteLen > 320_000) {
    proof = '';
  }

  const rawEmail = normalizeEmail(user.email || tx.userEmail || tx.user_email || '');
  const email = rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`;

  const payload = {
    id: txId,
    historyId: cleanStr(tx.historyId || tx.history_id || String(Date.now()).slice(-9), 32),
    uid: cleanId(user.uid, 'U'),
    email: cleanStr(email, 160),
    userEmail: cleanStr(email, 160),
    userId: cleanStr(tx.userId || tx.user_id || userDoc?.userId || '', 32),
    type: 'deposit',
    method: cleanStr(tx.method || 'Deposit', 64) || 'Deposit',
    methodId: cleanStr(tx.methodId || '', 64),
    amount,
    bonusAmount,
    creditedTotal,
    bonusCode,
    bonusName,
    bonusMode,
    bonusValue,
    txid,
    transactionId: txid,
    account: 'live',
    accountLabel: 'Live Account',
    status: 'pending',
    remark: cleanStr(tx.remark || '', 250),
    proofImage: proof,
    proofUrl: proof,
    reviewedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    void updateDoc(doc(db, 'users', user.uid), {
      lastDepositRequestAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((stampErr) => {
      console.warn('[Firebase] Non-blocking deposit cooldown stamp skipped:', stampErr);
    });
    return mapTransactionDoc(txId, { ...payload, createdAt: Date.now(), updatedAt: Date.now() }, 'deposits');
  } catch (error) {
    const e = error as { code?: string; message?: string };
    console.error(e?.code || 'firestore/deposit-submit', e?.message || error);
    try {
      const existingSnap = await getDocPreferServer(ref);
      if (existingSnap.exists() && String(existingSnap.data()?.uid || '') === user.uid) {
        return mapTransactionDoc(txId, existingSnap.data() as Record<string, unknown>, 'deposits');
      }
    } catch (readErr) {
      const re = readErr as { code?: string; message?: string };
      console.error(re?.code || 'firestore/deposit-recovery', re?.message || readErr);
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitWithdrawal(tx: Record<string, unknown>): Promise<FsTransactionRecord | null> {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED:Please sign in to submit a withdrawal.');
  const userDoc = await ensureUserDoc(user, { email: user.email || tx.userEmail || tx.user_email });
  const limits = await getLimitsConfig();

  const amount = Math.round(cleanNum(tx.amount, 0.01, 10_000_000, 0) * 100) / 100;
  if (amount < limits.minWithdraw || amount > limits.maxWithdraw) {
    throw new Error(`LIMIT:Withdrawal amount must be between $${limits.minWithdraw.toFixed(2)} and $${limits.maxWithdraw.toFixed(2)}.`);
  }

  const account = cleanStr(tx.account || '', 120).trim();
  if (!account) {
    throw new Error('VALIDATION:Please enter your withdrawal account / wallet details.');
  }

  if (userDoc) {
    const reqTurnover = Number(userDoc.bonusTurnoverRequired) || 0;
    const doneTurnover = Number(userDoc.bonusTurnoverDone) || 0;
    if (reqTurnover > 0 && doneTurnover < reqTurnover) {
      const remaining = Math.max(0, Math.round((reqTurnover - doneTurnover) * 100) / 100);
      throw new Error(
        `TURNOVER_LOCKED:Complete $${reqTurnover.toFixed(0)} trading turnover first ($${remaining.toFixed(2)} remaining before withdrawal).`,
      );
    }
  }

  if (limits.requestCooldownSec > 0 && userDoc?.lastWithdrawalRequestAtMs) {
    const elapsedStampSec = Math.floor((Date.now() - userDoc.lastWithdrawalRequestAtMs) / 1000);
    if (elapsedStampSec >= 0 && elapsedStampSec < limits.requestCooldownSec) {
      const waitLeft = Math.max(1, limits.requestCooldownSec - elapsedStampSec);
      throw new Error(`COOLDOWN:Please wait ${waitLeft}s before submitting another withdrawal request.`);
    }
  }
  const existingWitsSnap = await assertUserRequestCooldown(user.uid, 'withdrawals', limits.requestCooldownSec);
  let pendingSum = 0;
  if (existingWitsSnap) {
    existingWitsSnap.docs.forEach((d) => {
      const wd = d.data() as Record<string, unknown>;
      if (String(wd.status || '').toLowerCase() === 'pending') {
        pendingSum += Number(wd.amount) || 0;
      }
    });
  }
  const availableLive = Math.max(0, Math.round(((Number(userDoc?.liveBal) || 0) - pendingSum) * 100) / 100);
  if (amount > availableLive) {
    throw new Error(
      `INSUFFICIENT_BALANCE:Requested $${amount.toFixed(2)} exceeds available Live balance ($${availableLive.toFixed(2)} after $${pendingSum.toFixed(2)} pending).`,
    );
  }

  const txId = cleanId(tx.id || `WIT_${Date.now()}`, 'WIT');
  const path = `withdrawals/${txId}`;
  const ref = doc(db, 'withdrawals', txId);

  const rawEmail = normalizeEmail(user.email || tx.userEmail || tx.user_email || '');
  const email = rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`;

  const payload = {
    id: txId,
    historyId: cleanStr(tx.historyId || tx.history_id || String(Date.now()).slice(-9), 32),
    uid: cleanId(user.uid, 'U'),
    email: cleanStr(email, 160),
    userEmail: cleanStr(email, 160),
    userId: cleanStr(tx.userId || tx.user_id || userDoc?.userId || '', 32),
    type: 'withdrawal',
    method: cleanStr(tx.method || 'Withdrawal', 64) || 'Withdrawal',
    methodId: cleanStr(tx.methodId || '', 64),
    amount,
    account,
    accountLabel: cleanStr(tx.accountLabel || tx.method || 'Account', 80),
    status: 'pending',
    remark: cleanStr(tx.remark || '', 250),
    reviewedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    void updateDoc(doc(db, 'users', user.uid), {
      lastWithdrawalRequestAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch((stampErr) => {
      console.warn('[Firebase] Non-blocking withdrawal cooldown stamp skipped:', stampErr);
    });
    return mapTransactionDoc(txId, { ...payload, createdAt: Date.now(), updatedAt: Date.now() }, 'withdrawals');
  } catch (error) {
    const e = error as { code?: string; message?: string };
    console.error(e?.code || 'firestore/withdrawal-submit', e?.message || error);
    try {
      const existingSnap = await getDocPreferServer(ref);
      if (existingSnap.exists() && String(existingSnap.data()?.uid || '') === user.uid) {
        return mapTransactionDoc(txId, existingSnap.data() as Record<string, unknown>, 'withdrawals');
      }
    } catch (readErr) {
      const re = readErr as { code?: string; message?: string };
      console.error(re?.code || 'firestore/withdrawal-recovery', re?.message || readErr);
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function claimReferralBonus(): Promise<{
  ok: boolean;
  claimedAmount?: number;
  liveBal?: number;
  referralBonusPending?: number;
  referralBonusEarned?: number;
  tx?: FsTransactionRecord;
  error?: string;
  code?: string;
}> {
  const user = auth.currentUser;
  if (!user) return { ok: false, error: 'Please sign in first.', code: 'auth/unauthenticated' };
  const userRef = doc(db, 'users', user.uid);
  const ledgerId = cleanId(`REFCLAIM_${user.uid}_${Date.now()}`, 'RC');
  const ledgerRef = doc(db, 'transactions', ledgerId);

  try {
    const res = await runTransaction(db, async (transaction) => {
      const uSnap = await transaction.get(userRef);
      if (!uSnap.exists()) throw new Error('USER_NOT_FOUND');
      const uData = uSnap.data() as Record<string, unknown>;
      const pending = Math.round((Number(uData.referralBonusPending) || 0) * 100) / 100;
      if (pending < 10) {
        throw new Error(`MIN_CLAIM:Minimum $10.00 pending referral bonus required to claim (current $${pending.toFixed(2)}).`);
      }
      const curLive = Math.round((Number(uData.liveBal) || 0) * 100) / 100;
      const nextLive = Math.round((curLive + pending) * 100) / 100;
      const curEarned = Math.round((Number(uData.referralBonusEarned) || 0) * 100) / 100;
      const nextEarned = Math.round((curEarned + pending) * 100) / 100;
      const email = cleanStr(normalizeEmail(user.email || uData.email || ''), 160);

      transaction.update(userRef, {
        liveBal: nextLive,
        referralBonusPending: 0,
        referralBonusEarned: nextEarned,
        updatedAt: serverTimestamp(),
      });

      const ledgerPayload = {
        id: ledgerId,
        uid: user.uid,
        userEmail: email,
        type: 'referral_bonus',
        amount: pending,
        balanceBefore: curLive,
        balanceAfter: nextLive,
        referenceId: ledgerId,
        status: 'approved',
        method: 'Referral Bonus Claim',
        remark: `Claimed $${pending.toFixed(2)} referral bonus into Live Balance`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      transaction.set(ledgerRef, ledgerPayload);

      return {
        claimedAmount: pending,
        liveBal: nextLive,
        referralBonusPending: 0,
        referralBonusEarned: nextEarned,
        tx: mapTransactionDoc(ledgerId, { ...ledgerPayload, createdAt: Date.now(), updatedAt: Date.now() }, 'transactions'),
      };
    });

    return { ok: true, ...res };
  } catch (error) {
    const e = error as { code?: string; message?: string };
    const msg = e?.message || String(error);
    console.error(e?.code || 'firestore/claim-bonus', msg, error);
    if (msg === 'USER_NOT_FOUND') {
      return { ok: false, error: 'User profile not found.', code: 'not-found' };
    }
    if (msg.startsWith('MIN_CLAIM:')) {
      return { ok: false, error: msg.slice('MIN_CLAIM:'.length), code: 'failed-precondition' };
    }
    return {
      ok: false,
      error: e?.code ? `${e.code}: ${msg}` : msg,
      code: e?.code || 'unknown',
    };
  }
}

export async function submitTransaction(
  tx: Record<string, unknown>,
): Promise<FsTransactionRecord | null> {
  const tp = String(tx.type || 'deposit').toLowerCase();
  if (tp === 'withdrawal') {
    return submitWithdrawal(tx);
  }
  return submitDeposit(tx);
}

export async function adminProcessTransaction(
  txIdRaw: string,
  status: 'approved' | 'rejected',
  remark = '',
  collHint?: 'deposits' | 'withdrawals' | 'transactions',
): Promise<{
  ok: boolean;
  tx?: FsTransactionRecord;
  liveBal?: number;
  bonusTurnoverRequired?: number;
  bonusTurnoverDone?: number;
  bonusTurnoverStartedAt?: number;
  error?: string;
}> {
  const user = auth.currentUser;
  if (!user) return { ok: false, error: 'Firebase session required' };
  const isAdm = await checkIsAdminUser();
  if (!isAdm) return { ok: false, error: 'Admin Google sign-in (emarny62@gmail.com) required' };

  const txId = cleanId(txIdRaw, 'TX');
  const candidateColls: ('deposits' | 'withdrawals' | 'transactions')[] = collHint
    ? [collHint, ...(['deposits', 'withdrawals', 'transactions'] as const).filter((c) => c !== collHint)]
    : ['deposits', 'withdrawals', 'transactions'];

  let resolvedColl: 'deposits' | 'withdrawals' | 'transactions' | null = null;
  let preTxData: Record<string, unknown> | null = null;
  for (const coll of candidateColls) {
    try {
      const s = await getDocPreferServer(doc(db, coll, txId));
      if (s.exists()) {
        resolvedColl = coll;
        preTxData = s.data() as Record<string, unknown>;
        break;
      }
    } catch (err) {
      console.error(`[Firebase] Lookup check failed for ${coll}/${txId}:`, err);
    }
  }
  if (!resolvedColl || !preTxData) {
    return { ok: false, error: 'Request not found in Firestore' };
  }

  let fallbackTargetUid = String(preTxData.uid || '');
  if (!fallbackTargetUid && preTxData.userEmail) {
    try {
      const emailNorm = normalizeEmail(preTxData.userEmail);
      const uq = await getDocsPreferServer(query(collection(db, 'users'), where('email', '==', emailNorm), limit(1)));
      if (!uq.empty) {
        fallbackTargetUid = uq.docs[0].id;
      }
    } catch (lookupErr) {
      console.error('[Firebase] Email fallback lookup failed:', lookupErr);
    }
  }

  const txPath = `${resolvedColl}/${txId}`;
  const txRef = doc(db, resolvedColl, txId);

  try {
    const result = await runTransaction(db, async (transaction) => {
      // ALL READS FIRST
      const txSnap = await transaction.get(txRef);
      if (!txSnap.exists()) {
        throw new Error('TX_NOT_FOUND');
      }
      const txData = txSnap.data() as Record<string, unknown>;
      if (String(txData.status || 'pending').toLowerCase() !== 'pending') {
        throw new Error(`TX_ALREADY_${String(txData.status).toUpperCase()}`);
      }

      const targetUid = String(txData.uid || fallbackTargetUid || '');
      const tp = String(
        txData.type || (resolvedColl === 'withdrawals' ? 'withdrawal' : 'deposit'),
      ).toLowerCase();
      const amt = Math.round(Math.max(0, Number(txData.amount) || 0) * 100) / 100;
      const rawBonusAmt = Math.round(Math.max(0, Number(txData.bonusAmount) || 0) * 100) / 100;

      const userRef = targetUid ? doc(db, 'users', targetUid) : null;
      const userSnap = userRef ? await transaction.get(userRef) : null;
      const uData = userSnap && userSnap.exists() ? (userSnap.data() as Record<string, unknown>) : null;
      if (status === 'approved' && (tp === 'deposit' || tp === 'withdrawal') && (!userRef || !uData)) {
        throw new Error('USER_NOT_FOUND');
      }

      let referralRef: DocumentReference<DocumentData> | null = null;
      let referralSnap: DocumentSnapshot<DocumentData> | null = null;
      let referrerRef: DocumentReference<DocumentData> | null = null;
      let referrerSnap: DocumentSnapshot<DocumentData> | null = null;

      const alreadyHadDeposit = Boolean(uData?.hadDeposit);
      const qualifiesReferralCheck =
        status === 'approved' && tp === 'deposit' && !alreadyHadDeposit && amt >= 10 && Boolean(targetUid);

      if (qualifiesReferralCheck) {
        referralRef = doc(db, 'referrals', targetUid);
        referralSnap = await transaction.get(referralRef);
        const refData = referralSnap.exists() ? (referralSnap.data() as Record<string, unknown>) : null;
        const referrerUid =
          (refData && refData.bonusPaid !== true ? String(refData.referrerUid || '') : '') ||
          String(uData?.referredBy || '');
        if (referrerUid && referrerUid !== targetUid) {
          referrerRef = doc(db, 'users', referrerUid);
          referrerSnap = await transaction.get(referrerRef);
        }
      }

      // CALCULATIONS & MUTATION PREP
      const effectiveBonusAmt =
        status === 'approved' && tp === 'deposit'
          ? alreadyHadDeposit
            ? 0
            : rawBonusAmt
          : rawBonusAmt;

      const creditAmt =
        Math.round(
          (tp === 'deposit'
            ? alreadyHadDeposit
              ? amt
              : Number(txData.creditedTotal) || amt + effectiveBonusAmt
            : amt) * 100,
        ) / 100;

      let nextLiveBal: number | undefined;
      let nextTurnoverReq = uData ? Number(uData.bonusTurnoverRequired) || 0 : 0;
      let nextTurnoverDone = uData ? Number(uData.bonusTurnoverDone) || 0 : 0;
      let nextTurnoverStartedAt = uData ? Number(uData.bonusTurnoverStartedAt) || 0 : 0;

      const curLive = uData ? Math.round((Number(uData.liveBal) || 0) * 100) / 100 : 0;
      let shouldWriteLedger = false;
      let ledgerType = tp;
      let ledgerAmt = creditAmt;
      let ledgerBefore = curLive;
      let ledgerAfter = curLive;

      if (userRef && uData) {
        if (status === 'approved' && tp === 'deposit' && creditAmt > 0) {
          nextLiveBal = Math.round((curLive + creditAmt) * 100) / 100;
          const userUpdate: Record<string, unknown> = {
            liveBal: nextLiveBal,
            hadDeposit: true,
            updatedAt: serverTimestamp(),
          };
          if (!alreadyHadDeposit && effectiveBonusAmt > 0) {
            nextTurnoverReq = 500;
            nextTurnoverDone = 0;
            nextTurnoverStartedAt = Date.now();
            userUpdate.bonusTurnoverRequired = nextTurnoverReq;
            userUpdate.bonusTurnoverDone = nextTurnoverDone;
            userUpdate.bonusTurnoverStartedAt = nextTurnoverStartedAt;
          }
          transaction.update(userRef, userUpdate);
          shouldWriteLedger = true;
          ledgerType = 'deposit';
          ledgerAmt = creditAmt;
          ledgerBefore = curLive;
          ledgerAfter = nextLiveBal;
        } else if (status === 'approved' && tp === 'withdrawal' && amt > 0) {
          if (resolvedColl === 'withdrawals') {
            if (curLive < amt) {
              throw new Error(`INSUFFICIENT_USER_BALANCE:$${amt.toFixed(2)} exceeds user's $${curLive.toFixed(2)}`);
            }
            nextLiveBal = Math.round((curLive - amt) * 100) / 100;
            transaction.update(userRef, {
              liveBal: nextLiveBal,
              updatedAt: serverTimestamp(),
            });
            shouldWriteLedger = true;
            ledgerType = 'withdrawal';
            ledgerAmt = amt;
            ledgerBefore = curLive;
            ledgerAfter = nextLiveBal;
          }
        } else if (status === 'rejected' && tp === 'withdrawal' && amt > 0 && resolvedColl === 'transactions') {
          // Legacy fallback: old /transactions withdrawals deducted on submit
          nextLiveBal = Math.round((curLive + amt) * 100) / 100;
          transaction.update(userRef, {
            liveBal: nextLiveBal,
            updatedAt: serverTimestamp(),
          });
          shouldWriteLedger = true;
          ledgerType = 'adjustment';
          ledgerAmt = amt;
          ledgerBefore = curLive;
          ledgerAfter = nextLiveBal;
        }
      }

      // WRITES
      const reviewer = cleanStr(user.email || ADMIN_EMAIL, 120);
      const txPatch: Record<string, unknown> = {
        status,
        remark: cleanStr(remark, 250),
        reviewedBy: reviewer,
        updatedAt: serverTimestamp(),
      };
      if (status === 'approved' && tp === 'deposit' && alreadyHadDeposit && rawBonusAmt > 0) {
        txPatch.bonusAmount = 0;
        txPatch.creditedTotal = amt;
        txPatch.bonusCode = '__none__';
        txPatch.bonusName = '';
        txPatch.bonusMode = '';
        txPatch.bonusValue = 0;
      }
      transaction.update(txRef, txPatch);

      if (shouldWriteLedger && targetUid) {
        const ledgerId = cleanId(`LEDGER_${txId}_${Date.now()}`, 'LDG');
        transaction.set(doc(db, 'transactions', ledgerId), {
          id: ledgerId,
          uid: targetUid,
          userEmail: cleanStr(String(txData.userEmail || uData?.email || ''), 160),
          type: ledgerType,
          amount: ledgerAmt,
          balanceBefore: ledgerBefore,
          balanceAfter: ledgerAfter,
          referenceId: txId,
          status: 'approved',
          method: cleanStr(String(txData.method || ''), 64),
          remark: cleanStr(remark || `${ledgerType} ${status}`, 250),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // First qualifying deposit >= $10 -> credit $2 to referrer's referralBonusPending (NOT liveBal)
      if (qualifiesReferralCheck && referrerRef && referrerSnap && referrerSnap.exists()) {
        const rrData = referrerSnap.data() as Record<string, unknown>;
        const curPending = Number(rrData.referralBonusPending) || 0;
        const curQual = Number(rrData.qualifyingReferralCount) || 0;
        const alreadyPaid = Boolean(referralSnap?.exists() && referralSnap.data()?.bonusPaid === true);
        if (!alreadyPaid) {
          transaction.update(referrerRef, {
            referralBonusPending: Math.round((curPending + 2) * 100) / 100,
            qualifyingReferralCount: curQual + 1,
            updatedAt: serverTimestamp(),
          });
          if (referralRef && referralSnap && referralSnap.exists()) {
            transaction.update(referralRef, {
              bonusPaid: true,
              bonusAmount: 2,
              qualifyingDepositId: txId,
              updatedAt: serverTimestamp(),
            });
          } else if (referralRef) {
            const rawRefCode = cleanStr(String(rrData.referralCode || ''), 16);
            transaction.set(referralRef, {
              referrerUid: referrerRef.id,
              referredUid: targetUid,
              referredEmail: cleanStr(String(uData?.email || ''), 160),
              referralCode: rawRefCode.length >= 6 ? rawRefCode : 'REF000',
              bonusPaid: true,
              bonusAmount: 2,
              qualifyingDepositId: txId,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      }

      return {
        tx: mapTransactionDoc(txId, { ...txData, ...txPatch, updatedAt: Date.now() }, resolvedColl!),
        liveBal: nextLiveBal,
        bonusTurnoverRequired: nextTurnoverReq,
        bonusTurnoverDone: nextTurnoverDone,
        bonusTurnoverStartedAt: nextTurnoverStartedAt,
      };
    });

    return {
      ok: true,
      tx: result.tx,
      liveBal: result.liveBal,
      bonusTurnoverRequired: result.bonusTurnoverRequired,
      bonusTurnoverDone: result.bonusTurnoverDone,
      bonusTurnoverStartedAt: result.bonusTurnoverStartedAt,
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg === 'TX_NOT_FOUND') {
      return { ok: false, error: 'Transaction not found in Firestore' };
    }
    if (msg === 'USER_NOT_FOUND') {
      return { ok: false, error: 'User account not found in Firestore — balance could not be credited.' };
    }
    if (msg.startsWith('TX_ALREADY_')) {
      return {
        ok: false,
        error: `Request already processed (${msg.replace('TX_ALREADY_', '').toLowerCase()})`,
      };
    }
    if (msg.startsWith('INSUFFICIENT_USER_BALANCE:')) {
      return { ok: false, error: msg.split(':').slice(1).join(':') };
    }
    handleFirestoreError(error, OperationType.WRITE, txPath);
  }
}

export async function adminUpdateUser(uid: string, patch: Record<string, unknown>): Promise<void> {
  const isAdm = await checkIsAdminUser();
  if (!isAdm) return;
  await updateUserFields(uid, patch);
}

const SETTINGS_DOC_ID = 'main';

function packAppSettings(raw: Record<string, unknown>) {
  const paymentsRaw: Record<string, unknown> =
    raw.payments && typeof raw.payments === 'object'
      ? { ...(raw.payments as Record<string, unknown>) }
      : { paymentOrder: ['binance', 'usdt_trc', 'usdt_bep', 'bkash', 'nagad', 'rocket'] };

  const minDeposit = cleanNum(raw.minDeposit ?? paymentsRaw.minDeposit, 1, 1_000_000, 10);
  const maxDeposit = cleanNum(raw.maxDeposit ?? paymentsRaw.maxDeposit, minDeposit, 10_000_000, 50_000);
  const minWithdraw = cleanNum(raw.minWithdraw ?? paymentsRaw.minWithdraw, 1, 1_000_000, 10);
  const maxWithdraw = cleanNum(raw.maxWithdraw ?? paymentsRaw.maxWithdraw, minWithdraw, 10_000_000, 50_000);
  const requestCooldownSec = cleanNum(raw.requestCooldownSec ?? paymentsRaw.requestCooldownSec, 0, 86400, 30);

  paymentsRaw._qxExtra = {
    forceWin: Number(raw.forceWin) || 0,
    forceLoss: Number(raw.forceLoss) || 0,
    signals: Array.isArray(raw.signals) ? raw.signals.slice(0, 50) : [],
    supportContacts: Array.isArray(raw.supportContacts) ? raw.supportContacts.slice(0, 20) : [],
    customMethods: Array.isArray(raw.customMethods) ? raw.customMethods.slice(0, 20) : [],
    appLogo: cleanStr(raw.appLogo || '', 150_000),
    premiumAppLink: cleanStr(raw.premiumAppLink || '', 500),
    minDeposit,
    maxDeposit,
    minWithdraw,
    maxWithdraw,
    requestCooldownSec,
  };

  const banners = Array.isArray(raw.banners)
    ? raw.banners.filter((b) => b && typeof b === 'object' && !Array.isArray(b)).slice(0, 10)
    : [];
  const notifications = Array.isArray(raw.notifications)
    ? raw.notifications.filter((n) => n && typeof n === 'object' && !Array.isArray(n)).slice(0, 50)
    : [];

  return {
    winRate: cleanNum(raw.winRate, 0, 100, 50),
    minPay: cleanNum(raw.minPay, 1, 100, 85),
    maxPay: cleanNum(raw.maxPay, 1, 100, 93),
    minDeposit,
    maxDeposit,
    minWithdraw,
    maxWithdraw,
    requestCooldownSec,
    bonusOn: raw.bonusOn !== false,
    bonusMode: raw.bonusMode === 'fixed' ? 'fixed' : 'percent',
    bonusValue: cleanNum(raw.bonusValue, 0, 1000, 0),
    depositBonusPct: cleanNum(raw.depositBonusPct, 0, 1000, 95),
    depositBonusOn: raw.depositBonusOn !== false,
    banners,
    notifications,
    payments: paymentsRaw,
    updatedAt: serverTimestamp(),
  };
}

function unpackAppSettings(raw: Record<string, unknown>): Record<string, unknown> {
  const paymentsRaw =
    raw.payments && typeof raw.payments === 'object'
      ? { ...(raw.payments as Record<string, unknown>) }
      : {};
  const extra =
    paymentsRaw._qxExtra && typeof paymentsRaw._qxExtra === 'object'
      ? (paymentsRaw._qxExtra as Record<string, unknown>)
      : {};
  delete paymentsRaw._qxExtra;
  return {
    winRate: raw.winRate ?? 50,
    minPay: raw.minPay ?? 85,
    maxPay: raw.maxPay ?? 93,
    minDeposit: cleanNum(raw.minDeposit ?? extra.minDeposit, 1, 1_000_000, 10),
    maxDeposit: cleanNum(raw.maxDeposit ?? extra.maxDeposit, 1, 10_000_000, 50_000),
    minWithdraw: cleanNum(raw.minWithdraw ?? extra.minWithdraw, 1, 1_000_000, 10),
    maxWithdraw: cleanNum(raw.maxWithdraw ?? extra.maxWithdraw, 1, 10_000_000, 50_000),
    requestCooldownSec: cleanNum(raw.requestCooldownSec ?? extra.requestCooldownSec, 0, 86400, 30),
    bonusOn: raw.bonusOn !== false,
    bonusMode: raw.bonusMode === 'fixed' ? 'fixed' : 'percent',
    bonusValue: Number(raw.bonusValue) || 0,
    depositBonusPct: Number(raw.depositBonusPct) || 0,
    depositBonusOn: raw.depositBonusOn !== false,
    banners: Array.isArray(raw.banners) ? raw.banners : [],
    notifications: Array.isArray(raw.notifications) ? raw.notifications : [],
    payments: paymentsRaw,
    forceWin: Number(extra.forceWin) || 0,
    forceLoss: Number(extra.forceLoss) || 0,
    signals: Array.isArray(extra.signals) ? extra.signals : [],
    supportContacts: Array.isArray(extra.supportContacts) ? extra.supportContacts : [],
    customMethods: Array.isArray(extra.customMethods) ? extra.customMethods : [],
    appLogo: String(extra.appLogo || ''),
    premiumAppLink: String(extra.premiumAppLink || ''),
    updatedAt: toEpochMs(raw.updatedAt) || Date.now(),
  };
}

export async function saveAppSettings(settings: Record<string, unknown>): Promise<boolean> {
  const isAdm = await checkIsAdminUser();
  if (!isAdm) return false;
  const path = `app_settings/${SETTINGS_DOC_ID}`;
  try {
    await setDoc(doc(db, 'app_settings', SETTINGS_DOC_ID), packAppSettings(settings));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getAppSettings(): Promise<Record<string, unknown> | null> {
  if (!auth.currentUser) return null;
  const path = `app_settings/${SETTINGS_DOC_ID}`;
  try {
    const snap = await getDocPreferServer(doc(db, 'app_settings', SETTINGS_DOC_ID));
    if (!snap.exists()) return null;
    return unpackAppSettings(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface LiveTradeOpResult {
  ok: boolean;
  liveBal?: number;
  bonusTurnoverDone?: number;
  status?: string;
  credit?: number;
  pnl?: number;
  idempotent?: boolean;
  error?: string;
  code?: string;
}

let liveTradeOpQueue: Promise<unknown> = Promise.resolve();

function enqueueLiveTradeOp<T>(fn: () => Promise<T>): Promise<T> {
  const next = liveTradeOpQueue.then(fn, fn);
  liveTradeOpQueue = next.catch(() => undefined);
  return next;
}

export async function enterLiveTrade(trade: Record<string, unknown>): Promise<LiveTradeOpResult> {
  return enqueueLiveTradeOp(async (): Promise<LiveTradeOpResult> => {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, code: 'auth/unauthenticated', error: 'Please sign in first.' };
    }
    await ensureUserDoc(user, { email: user.email || trade.userEmail });

    const tradeId = cleanId(trade.id || `TR_${Date.now()}`, 'TR');
    const amount = Math.round(cleanNum(trade.amount, 0.01, 1_000_000, 0) * 100) / 100;
    if (amount <= 0) {
      return { ok: false, code: 'invalid-argument', error: 'Invalid trade amount.' };
    }
    const pay = Math.round(cleanNum(trade.pay, 0, 100, 88) * 100) / 100;
    const dir = trade.dir === 'down' || trade.direction === 'down' ? 'down' : 'up';
    const entryPrice = cleanNum(trade.entryPrice ?? trade.price, 0, 100_000_000, 0);
    const rawEmail = normalizeEmail(user.email || trade.userEmail || '');
    const userEmail = cleanStr(
      rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`,
      160,
    );
    const asset = cleanStr(trade.asset || 'EUR/USD', 64) || 'EUR/USD';
    const timeframe = cleanStr(trade.timeframe || '1m', 16) || '1m';
    const nowMs = Date.now();
    const openedAtMs = cleanNum(trade.openedAtMs, 0, 9_999_999_999_999, nowMs);
    const endTimeMs = cleanNum(
      trade.endTimeMs || (Number(trade.endTime) || 0) * 1000,
      0,
      9_999_999_999_999,
      nowMs + 60_000,
    );
    const expireAtTs = Timestamp.fromMillis(nowMs + FIVE_DAYS_MS);

    const userRef = doc(db, 'users', user.uid);
    const tradeRef = doc(db, 'trades', tradeId);
    const path = `trades/${tradeId}`;

    try {
      return await runTransaction(db, async (transaction) => {
        const uSnap = await transaction.get(userRef);
        const tSnap = await transaction.get(tradeRef);
        if (!uSnap.exists()) {
          throw new Error('USER_NOT_FOUND');
        }
        const uData = uSnap.data() as Record<string, unknown>;
        const curLive = Math.round(cleanNum(uData.liveBal, 0, 100_000_000, 0) * 100) / 100;
        const curTurnDone = Math.round(cleanNum(uData.bonusTurnoverDone, 0, 100_000_000, 0) * 100) / 100;

        if (tSnap.exists()) {
          return {
            ok: true,
            idempotent: true,
            liveBal: curLive,
            bonusTurnoverDone: curTurnDone,
            status: String(tSnap.data()?.status || 'open'),
          };
        }

        if (curLive + 0.001 < amount) {
          throw new Error(
            `INSUFFICIENT_BALANCE:Insufficient live balance ($${curLive.toFixed(2)} available, $${amount.toFixed(2)} required).|${curLive}`,
          );
        }

        const nextLive = Math.max(0, Math.round((curLive - amount) * 100) / 100);

        transaction.set(tradeRef, {
          id: tradeId,
          uid: user.uid,
          userEmail,
          asset,
          dir,
          direction: dir,
          acc: 'live',
          mode: 'live',
          amount,
          pay,
          entryPrice,
          exitPrice: 0,
          pnl: 0,
          status: 'open',
          result: 'open',
          timeframe,
          openedAtMs,
          endTimeMs,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          expireAt: expireAtTs,
        });

        transaction.update(userRef, {
          liveBal: nextLive,
          lastTradeId: tradeId,
          updatedAt: serverTimestamp(),
        });

        return {
          ok: true,
          liveBal: nextLive,
          bonusTurnoverDone: curTurnDone,
          status: 'open',
        };
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg === 'USER_NOT_FOUND') {
        return { ok: false, code: 'not-found', error: 'User profile not found.' };
      }
      if (msg.startsWith('INSUFFICIENT_BALANCE:')) {
        const body = msg.slice('INSUFFICIENT_BALANCE:'.length);
        const [errText, balStr] = body.split('|');
        const parsedBal = Number(balStr);
        return {
          ok: false,
          code: 'failed-precondition',
          error: errText || 'Insufficient live balance.',
          liveBal: Number.isFinite(parsedBal) ? parsedBal : undefined,
        };
      }
      const errCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      console.error(errCode || 'firestore/enter-live-trade', msg, path, error);
      return {
        ok: false,
        code: errCode || 'firestore/error',
        error: msg || 'Live trade entry failed.',
      };
    }
  });
}

export async function settleLiveTrade(trade: Record<string, unknown>): Promise<LiveTradeOpResult> {
  return enqueueLiveTradeOp(async (): Promise<LiveTradeOpResult> => {
    const user = auth.currentUser;
    if (!user) {
      return { ok: false, code: 'auth/unauthenticated', error: 'Please sign in first.' };
    }

    const tradeId = cleanId(trade.id, 'TR');
    const rawStatus = String(trade.status || '').toLowerCase();
    const status =
      rawStatus === 'win' ||
      rawStatus === 'loss' ||
      rawStatus === 'won' ||
      rawStatus === 'lost' ||
      rawStatus === 'draw' ||
      rawStatus === 'cancelled'
        ? rawStatus
        : 'loss';
    const exitPrice = cleanNum(trade.exitPrice ?? trade.closePrice, 0, 100_000_000, 0);
    const requestedRefund = Math.round(cleanNum(trade.refundAmount, 0, 1_000_000, 0) * 100) / 100;

    const userRef = doc(db, 'users', user.uid);
    const tradeRef = doc(db, 'trades', tradeId);
    const path = `trades/${tradeId}`;

    try {
      return await runTransaction(db, async (transaction) => {
        const uSnap = await transaction.get(userRef);
        const tSnap = await transaction.get(tradeRef);
        if (!uSnap.exists()) {
          throw new Error('USER_NOT_FOUND');
        }
        const uData = uSnap.data() as Record<string, unknown>;
        const curLive = Math.round(cleanNum(uData.liveBal, 0, 100_000_000, 0) * 100) / 100;
        const curTurnReq = Math.max(0, Number(uData.bonusTurnoverRequired) || 0);
        const curTurnDone = Math.round(Math.max(0, Number(uData.bonusTurnoverDone) || 0) * 100) / 100;
        const curTurnStart = Math.max(0, Number(uData.bonusTurnoverStartedAt) || 0);

        if (!tSnap.exists()) {
          return {
            ok: false,
            code: 'not-found',
            error: 'Open live trade not found in Firestore.',
            liveBal: curLive,
            bonusTurnoverDone: curTurnDone,
          };
        }

        const tData = tSnap.data() as Record<string, unknown>;
        const existingStatus = String(tData.status || '').toLowerCase();
        if (existingStatus !== 'open') {
          return {
            ok: true,
            idempotent: true,
            liveBal: curLive,
            bonusTurnoverDone: curTurnDone,
            status: existingStatus,
          };
        }

        const stake = Math.round(cleanNum(tData.amount, 0.01, 1_000_000, 0) * 100) / 100;
        const payRate = cleanNum(tData.pay, 0, 100, 88);
        let credit = 0;
        let pnl = -stake;

        if (status === 'win' || status === 'won') {
          credit = Math.round(stake * (1 + payRate / 100) * 100) / 100;
          pnl = Math.round((credit - stake) * 100) / 100;
        } else if (status === 'draw') {
          credit = stake;
          pnl = 0;
        } else if (status === 'cancelled') {
          credit = Math.min(stake, Math.max(0, requestedRefund));
          pnl = Math.round((credit - stake) * 100) / 100;
        } else {
          credit = 0;
          pnl = -stake;
        }

        const nextLive = Math.round((curLive + credit) * 100) / 100;
        let nextTurnDone = curTurnDone;
        const openedAtMs = Number(tData.openedAtMs || trade.openedAtMs || 0);
        if (
          status !== 'cancelled' &&
          curTurnReq > 0 &&
          (!curTurnStart || !openedAtMs || openedAtMs >= curTurnStart - 5000)
        ) {
          nextTurnDone = Math.round((curTurnDone + stake) * 100) / 100;
        }

        transaction.update(tradeRef, {
          exitPrice,
          pnl,
          status,
          result: status,
          updatedAt: serverTimestamp(),
        });

        const userUpdate: Record<string, unknown> = {
          liveBal: nextLive,
          lastTradeId: tradeId,
          updatedAt: serverTimestamp(),
        };
        if (nextTurnDone > curTurnDone) {
          userUpdate.bonusTurnoverDone = nextTurnDone;
        }
        transaction.update(userRef, userUpdate);

        return {
          ok: true,
          liveBal: nextLive,
          bonusTurnoverDone: nextTurnDone,
          status,
          credit,
          pnl,
        };
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg === 'USER_NOT_FOUND') {
        return { ok: false, code: 'not-found', error: 'User profile not found.' };
      }
      const errCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '')
          : '';
      console.error(errCode || 'firestore/settle-live-trade', msg, path, error);
      return {
        ok: false,
        code: errCode || 'firestore/error',
        error: msg || 'Live trade settlement failed.',
      };
    }
  });
}

export async function saveTrade(trade: Record<string, unknown>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const acc = trade.acc === 'demo' || trade.mode === 'demo' || trade.isDemo === true ? 'demo' : 'live';
  // Live trades must go through atomic enterLiveTrade/settleLiveTrade transactions.
  if (acc === 'live') return;
  const rawStatus = String(trade.status || 'open').toLowerCase();
  // Demo trade records are immutable after creation (rules forbid update), so persist only settled/closed trades with 5-day TTL.
  if (rawStatus === 'open') return;

  await ensureUserDoc(user, { email: user.email || trade.userEmail });

  const tradeId = cleanId(trade.id || `TR_${Date.now()}`, 'TR');
  const path = `trades/${tradeId}`;
  const status =
    rawStatus === 'win' ||
    rawStatus === 'loss' ||
    rawStatus === 'won' ||
    rawStatus === 'lost' ||
    rawStatus === 'draw' ||
    rawStatus === 'cancelled'
      ? rawStatus
      : 'loss';

  const dir = trade.dir === 'down' || trade.direction === 'down' ? 'down' : 'up';
  const ref = doc(db, 'trades', tradeId);
  const nowMs = Date.now();
  const expireAtTs = Timestamp.fromMillis(nowMs + FIVE_DAYS_MS);

  try {
    await setDoc(ref, {
      id: tradeId,
      uid: cleanId(user.uid, 'U'),
      userEmail: cleanStr(normalizeEmail(user.email || trade.userEmail || ''), 160),
      asset: cleanStr(trade.asset || 'EUR/USD', 64),
      dir,
      direction: dir,
      acc,
      mode: acc,
      amount: cleanNum(trade.amount, 0.01, 1_000_000, 1),
      pay: cleanNum(trade.pay, 0, 100, 88),
      entryPrice: cleanNum(trade.entryPrice ?? trade.price, 0, 100_000_000, 0),
      exitPrice: cleanNum(trade.exitPrice ?? trade.closePrice, 0, 100_000_000, 0),
      pnl: Number(trade.pnl ?? trade.profit) || 0,
      status,
      result: status,
      timeframe: cleanStr(trade.timeframe || '1m', 16),
      openedAtMs: cleanNum(trade.openedAtMs, 0, 9_999_999_999_999, nowMs),
      endTimeMs: cleanNum(
        trade.endTimeMs || (Number(trade.endTime) || 0) * 1000,
        0,
        9_999_999_999_999,
        nowMs,
      ),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      expireAt: expireAtTs,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserTrades(uid?: string): Promise<Record<string, unknown>[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const targetUid = cleanId(uid || user.uid, 'U');
  const path = 'trades';
  const cutoffMs = Date.now() - FIVE_DAYS_MS;
  try {
    const q = query(collection(db, path), where('uid', '==', targetUid));
    const snap = await getDocs(q);
    return snap.docs
      .map((d): Record<string, unknown> => {
        const data = d.data() as Record<string, unknown>;
        return {
          ...data,
          createdAt: toEpochMs(data.createdAt),
          updatedAt: toEpochMs(data.updatedAt),
          expireAt: toEpochMs(data.expireAt),
        };
      })
      .filter((t) => {
        const st = String(t.status || '').toLowerCase();
        if (st === 'open') return false;
        const ts = Number(t.createdAt) || Number(t.endTimeMs) || Number(t.openedAtMs) || 0;
        return ts >= cutoffMs;
      })
      .sort((a, b) => (Number(b.openedAtMs) || 0) - (Number(a.openedAtMs) || 0))
      .slice(0, 200);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserReferrals(uid?: string): Promise<{
  totalRegistered: number;
  qualifyingCount: number;
  records: Record<string, unknown>[];
}> {
  const user = auth.currentUser;
  if (!user) return { totalRegistered: 0, qualifyingCount: 0, records: [] };
  const targetUid = cleanId(uid || user.uid, 'U');
  try {
    const snap = await getDocsPreferServer(
      query(collection(db, 'referrals'), where('referrerUid', '==', targetUid)),
    );
    const records: Record<string, unknown>[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Record<string, unknown>),
    }));
    const qualifyingCount = records.filter((r) => Boolean(r.bonusPaid)).length;
    return {
      totalRegistered: records.length,
      qualifyingCount,
      records,
    };
  } catch (error) {
    console.error('[Firebase] fetchUserReferrals error:', error);
    return { totalRegistered: 0, qualifyingCount: 0, records: [] };
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (userDoc: FsUserRecord | null) => void,
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onData(snap.exists() ? mapUserDoc(uid, snap.data() as Record<string, unknown>) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

function mergeTxBuckets(
  deposits: FsTransactionRecord[],
  withdrawals: FsTransactionRecord[],
  legacyOrLedger: FsTransactionRecord[],
): FsTransactionRecord[] {
  const map = new Map<string, FsTransactionRecord>();
  deposits.forEach((tx) => map.set(tx.id, tx));
  withdrawals.forEach((tx) => map.set(tx.id, tx));
  legacyOrLedger.forEach((tx) => {
    const refId = tx.referenceId || '';
    if (refId && map.has(refId) && (tx.type === 'deposit' || tx.type === 'withdrawal')) {
      return;
    }
    if (!map.has(tx.id)) {
      map.set(tx.id, tx);
    }
  });
  return Array.from(map.values()).sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
}

export function subscribeUserTransactions(
  uid: string,
  onData: (txs: FsTransactionRecord[]) => void,
): Unsubscribe {
  let depList: FsTransactionRecord[] = [];
  let witList: FsTransactionRecord[] = [];
  let legList: FsTransactionRecord[] = [];

  const emit = () => {
    onData(mergeTxBuckets(depList, witList, legList));
  };

  const unsubDeps = onSnapshot(
    query(collection(db, 'deposits'), where('uid', '==', uid)),
    (snap) => {
      depList = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'deposits'));
      emit();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'deposits');
    },
  );

  const unsubWits = onSnapshot(
    query(collection(db, 'withdrawals'), where('uid', '==', uid)),
    (snap) => {
      witList = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'withdrawals'));
      emit();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'withdrawals');
    },
  );

  const unsubLegacy = onSnapshot(
    query(collection(db, 'transactions'), where('uid', '==', uid)),
    (snap) => {
      legList = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'transactions'));
      emit();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    },
  );

  return () => {
    try { unsubDeps(); } catch {}
    try { unsubWits(); } catch {}
    try { unsubLegacy(); } catch {}
  };
}

export function subscribeAppSettings(
  onData: (settings: Record<string, unknown> | null) => void,
): Unsubscribe {
  const path = `app_settings/${SETTINGS_DOC_ID}`;
  return onSnapshot(
    doc(db, 'app_settings', SETTINGS_DOC_ID),
    (snap) => {
      onData(snap.exists() ? unpackAppSettings(snap.data() as Record<string, unknown>) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export async function fetchAdminSnapshot(): Promise<{
  ok: boolean;
  users: Record<string, FsUserRecord>;
  transactions: FsTransactionRecord[];
  settings: Record<string, unknown> | null;
}> {
  const isAdm = await checkIsAdminUser();
  if (!isAdm) {
    return { ok: false, users: {}, transactions: [], settings: null };
  }
  let usersList: FsUserRecord[] = [];
  let depList: FsTransactionRecord[] = [];
  let witList: FsTransactionRecord[] = [];
  let legList: FsTransactionRecord[] = [];
  let settings: Record<string, unknown> | null = null;

  try {
    const uSnap = await getDocsPreferServer(collection(db, 'users'));
    usersList = uSnap.docs.map((d) => mapUserDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  try {
    const dSnap = await getDocsPreferServer(collection(db, 'deposits'));
    depList = dSnap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'deposits'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'deposits');
  }

  try {
    const wSnap = await getDocsPreferServer(collection(db, 'withdrawals'));
    witList = wSnap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'withdrawals'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'withdrawals');
  }

  try {
    const tSnap = await getDocsPreferServer(collection(db, 'transactions'));
    legList = tSnap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'transactions'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'transactions');
  }

  try {
    settings = await getAppSettings();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `app_settings/${SETTINGS_DOC_ID}`);
  }

  const usersMap: Record<string, FsUserRecord> = {};
  for (const u of usersList) {
    const k = `u_${u.email.replace(/[^a-z0-9]/gi, '_').slice(0, 50)}`;
    usersMap[k] = u;
  }
  return {
    ok: true,
    users: usersMap,
    transactions: mergeTxBuckets(depList, witList, legList),
    settings,
  };
}

function subscribePendingCollWithFallback(
  collName: 'deposits' | 'withdrawals',
  onList: (items: FsTransactionRecord[]) => void,
): Unsubscribe {
  let activeUnsub: Unsubscribe | null = null;
  let stopped = false;

  const subscribeUnordered = () => {
    if (stopped) return;
    const fallbackQ = query(collection(db, collName), where('status', '==', 'pending'), limit(200));
    activeUnsub = onSnapshot(
      fallbackQ,
      (snap) => {
        const rows = snap.docs
          .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, collName))
          .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
        onList(rows);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, collName);
      },
    );
  };

  const orderedQ = query(
    collection(db, collName),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc'),
    limit(200),
  );
  activeUnsub = onSnapshot(
    orderedQ,
    (snap) => {
      onList(snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, collName)));
    },
    (error) => {
      const e = error as { code?: string; message?: string };
      console.error(e?.code || 'firestore/pending-listener', e?.message || error);
      if (e?.code === 'failed-precondition') {
        try { activeUnsub?.(); } catch {}
        subscribeUnordered();
        return;
      }
      handleFirestoreError(error, OperationType.LIST, collName);
    },
  );

  return () => {
    stopped = true;
    try { activeUnsub?.(); } catch {}
  };
}

export function subscribeAdminPendingRequests(
  onPending: (txs: FsTransactionRecord[]) => void,
): () => void {
  let stopped = false;
  let u1: Unsubscribe | null = null;
  let u2: Unsubscribe | null = null;
  const start = () => {
    if (stopped) return;
    let depPending: FsTransactionRecord[] = [];
    let witPending: FsTransactionRecord[] = [];
    const emit = () => {
      onPending(mergeTxBuckets(depPending, witPending, []));
    };
    u1 = subscribePendingCollWithFallback('deposits', (items) => {
      depPending = items;
      emit();
    });
    u2 = subscribePendingCollWithFallback('withdrawals', (items) => {
      witPending = items;
      emit();
    });
  };
  if (isAdminAuthUser(auth.currentUser) || cachedIsAdmin) {
    start();
  } else {
    void checkIsAdminUser().then((ok) => {
      if (ok) start();
    });
  }
  return () => {
    stopped = true;
    try { u1?.(); } catch {}
    try { u2?.(); } catch {}
  };
}

export function subscribeAdminDashboard(handlers: {
  onUsers?: (usersMap: Record<string, FsUserRecord>) => void;
  onTransactions?: (txs: FsTransactionRecord[]) => void;
  onSettings?: (settings: Record<string, unknown> | null) => void;
}): () => void {
  let stopped = false;
  const unsubs: Unsubscribe[] = [];

  const attachAll = () => {
    if (stopped) return;
    if (handlers.onUsers) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'users'), limit(300)),
          (snap) => {
            const usersMap: Record<string, FsUserRecord> = {};
            snap.docs.forEach((d) => {
              const u = mapUserDoc(d.id, d.data() as Record<string, unknown>);
              const k = `u_${u.email.replace(/[^a-z0-9]/gi, '_').slice(0, 50)}`;
              usersMap[k] = u;
            });
            handlers.onUsers?.(usersMap);
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, 'users');
          },
        ),
      );
    }

    if (handlers.onTransactions) {
      let pendingDeps: FsTransactionRecord[] = [];
      let pendingWits: FsTransactionRecord[] = [];
      let allDeps: FsTransactionRecord[] = [];
      let allWits: FsTransactionRecord[] = [];
      let legList: FsTransactionRecord[] = [];
      const emitTx = () => {
        const mergedDeps = new Map<string, FsTransactionRecord>();
        allDeps.forEach((t) => mergedDeps.set(t.id, t));
        pendingDeps.forEach((t) => mergedDeps.set(t.id, t));
        const mergedWits = new Map<string, FsTransactionRecord>();
        allWits.forEach((t) => mergedWits.set(t.id, t));
        pendingWits.forEach((t) => mergedWits.set(t.id, t));
        handlers.onTransactions?.(
          mergeTxBuckets(Array.from(mergedDeps.values()), Array.from(mergedWits.values()), legList),
        );
      };

      // Dedicated real-time listeners for status == "pending" ordered by createdAt desc
      unsubs.push(
        subscribePendingCollWithFallback('deposits', (items) => {
          pendingDeps = items;
          emitTx();
        }),
      );
      unsubs.push(
        subscribePendingCollWithFallback('withdrawals', (items) => {
          pendingWits = items;
          emitTx();
        }),
      );

      // Recent processed & ledger snapshots for All / Accepted / Rejected filter tabs
      unsubs.push(
        onSnapshot(
          query(collection(db, 'deposits'), orderBy('createdAt', 'desc'), limit(150)),
          (snap) => {
            allDeps = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'deposits'));
            emitTx();
          },
          (error) => {
            const e = error as { code?: string; message?: string };
            console.error(e?.code || 'firestore/deposits-list', e?.message || error);
          },
        ),
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'withdrawals'), orderBy('createdAt', 'desc'), limit(150)),
          (snap) => {
            allWits = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'withdrawals'));
            emitTx();
          },
          (error) => {
            const e = error as { code?: string; message?: string };
            console.error(e?.code || 'firestore/withdrawals-list', e?.message || error);
          },
        ),
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'transactions'), limit(200)),
          (snap) => {
            legList = snap.docs.map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>, 'transactions'));
            emitTx();
          },
          (error) => {
            const e = error as { code?: string; message?: string };
            console.error(e?.code || 'firestore/transactions-list', e?.message || error);
          },
        ),
      );
    }

    if (handlers.onSettings) {
      unsubs.push(subscribeAppSettings(handlers.onSettings));
    }
  };

  if (isAdminAuthUser(auth.currentUser) || cachedIsAdmin) {
    attachAll();
  } else {
    void checkIsAdminUser().then((ok) => {
      if (ok) attachAll();
    });
  }

  return () => {
    stopped = true;
    unsubs.forEach((u) => {
      try {
        u();
      } catch {}
    });
  };
}

export async function applyAuthPersistence(remember = true): Promise<void> {
  try {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/persistence-error', e?.message || err);
  }
}

export async function signInWithEmail(
  emailRaw: string,
  password: string,
  remember = true,
  profileExtras: Record<string, unknown> = {},
): Promise<{
  user: User;
  userDoc: FsUserRecord | null;
  isAdmin: boolean;
}> {
  const email = normalizeEmail(emailRaw);
  try {
    await applyAuthPersistence(remember);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const userDoc = await ensureUserDoc(cred.user, { ...profileExtras, email: cred.user.email || email });
    const isAdmin = await checkIsAdminUser();
    return { user: cred.user, userDoc, isAdmin };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/signin-error', e?.message || err);
    throw err;
  }
}

export async function registerWithEmail(
  emailRaw: string,
  password: string,
  remember = true,
  profileExtras: Record<string, unknown> = {},
): Promise<{
  user: User;
  userDoc: FsUserRecord | null;
  isAdmin: boolean;
}> {
  const email = normalizeEmail(emailRaw);
  let createdUser: User | null = null;
  try {
    await applyAuthPersistence(remember);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    createdUser = cred.user;
    const userDoc = await ensureUserDoc(cred.user, { ...profileExtras, email: cred.user.email || email });
    const isAdmin = await checkIsAdminUser();
    return { user: cred.user, userDoc, isAdmin };
  } catch (err) {
    if (createdUser) {
      await createdUser.delete().catch(() => {});
      await signOut(auth).catch(() => {});
    }
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/register-error', e?.message || err);
    throw err;
  }
}

export async function sendPasswordReset(emailRaw: string): Promise<void> {
  const email = normalizeEmail(emailRaw);
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/reset-password-error', e?.message || err);
    throw err;
  }
}

export async function updateAuthPassword(newPassword: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('AUTH_REQUIRED:Please sign in again to change your password.');
  try {
    await updatePassword(user, newPassword);
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/update-password-error', e?.message || err);
    throw err;
  }
}

export async function signInWithGooglePopup(
  profileExtras: Record<string, unknown> = {},
  remember = true,
): Promise<{
  user: User;
  userDoc: FsUserRecord | null;
  isAdmin: boolean;
}> {
  try {
    await applyAuthPersistence(remember);
    const cred = await signInWithPopup(auth, googleProvider);
    const userDoc = await ensureUserDoc(cred.user, profileExtras);
    const isAdmin = await checkIsAdminUser();
    return { user: cred.user, userDoc, isAdmin };
  } catch (err) {
    const e = err as { code?: string; message?: string };
    console.error(e?.code || 'auth/google-signin-error', e?.message || err);
    throw err;
  }
}

export async function signOutFirebase(): Promise<void> {
  cachedIsAdmin = false;
  await signOut(auth);
}

const authListeners = new Set<(user: User | null, isAdmin: boolean) => void>();
const authReadyWaiters = new Set<(ready: { user: User | null; isAdmin: boolean }) => void>();
let currentAuthReady = false;
let currentAuthAdmin = false;

export function waitForAuthReady(): Promise<{ user: User | null; isAdmin: boolean }> {
  if (currentAuthReady) {
    return Promise.resolve({ user: auth.currentUser, isAdmin: currentAuthAdmin });
  }
  return new Promise((resolve) => {
    authReadyWaiters.add(resolve);
  });
}

onAuthStateChanged(auth, async (user) => {
  const isAdm = user ? await checkIsAdminUser() : false;
  currentAuthReady = true;
  currentAuthAdmin = isAdm;
  authReadyWaiters.forEach((resolve) => {
    try {
      resolve({ user, isAdmin: isAdm });
    } catch {}
  });
  authReadyWaiters.clear();
  authListeners.forEach((cb) => {
    try {
      cb(user, isAdm);
    } catch (err) {
      console.error('[Firebase] auth listener error:', err);
    }
  });
  window.dispatchEvent(
    new CustomEvent('qx-firebase-auth-changed', {
      detail: {
        ready: true,
        uid: user?.uid || null,
        email: user?.email || null,
        isAdmin: isAdm,
      },
    }),
  );
});

export interface QxFirestoreBridge {
  isReady: () => boolean;
  waitForAuthReady: typeof waitForAuthReady;
  isConnectionVerified: () => boolean;
  testConnection: typeof testConnection;
  getCurrentUser: () => {
    uid: string;
    email: string;
    displayName: string;
    emailVerified: boolean;
  } | null;
  isAdminUser: () => boolean;
  refreshAdminStatus: () => Promise<boolean>;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
  applyAuthPersistence: typeof applyAuthPersistence;
  signInWithEmail: typeof signInWithEmail;
  registerWithEmail: typeof registerWithEmail;
  sendPasswordReset: typeof sendPasswordReset;
  updateAuthPassword: typeof updateAuthPassword;
  signInWithGoogle: typeof signInWithGooglePopup;
  signOut: typeof signOutFirebase;
  onAuthChange: (cb: (user: User | null, isAdmin: boolean) => void) => () => void;
  ensureUserDoc: typeof ensureUserDoc;
  updateUserFields: typeof updateUserFields;
  submitDeposit: typeof submitDeposit;
  submitWithdrawal: typeof submitWithdrawal;
  submitTransaction: typeof submitTransaction;
  claimReferralBonus: typeof claimReferralBonus;
  validateReferralCode: typeof validateReferralCode;
  fetchUserReferrals: typeof fetchUserReferrals;
  subscribeUserProfile: typeof subscribeUserProfile;
  subscribeUserTransactions: typeof subscribeUserTransactions;
  subscribeAppSettings: typeof subscribeAppSettings;
  subscribeAdminPendingRequests: typeof subscribeAdminPendingRequests;
  subscribeAdminDashboard: typeof subscribeAdminDashboard;
  fetchAdminSnapshot: typeof fetchAdminSnapshot;
  adminProcessTransaction: typeof adminProcessTransaction;
  adminUpdateUser: typeof adminUpdateUser;
  saveAppSettings: typeof saveAppSettings;
  getAppSettings: typeof getAppSettings;
  enterLiveTrade: typeof enterLiveTrade;
  settleLiveTrade: typeof settleLiveTrade;
  saveTrade: typeof saveTrade;
  fetchUserTrades: typeof fetchUserTrades;
}

const bridge: QxFirestoreBridge = {
  isReady: () => currentAuthReady,
  waitForAuthReady,
  isConnectionVerified: () => connectionVerified,
  testConnection,
  getCurrentUser: () => {
    const u = auth.currentUser;
    if (!u) return null;
    return {
      uid: u.uid,
      email: normalizeEmail(u.email || ''),
      displayName: u.displayName || '',
      emailVerified: Boolean(u.emailVerified),
    };
  },
  isAdminUser: () => isAdminAuthUser(auth.currentUser) || cachedIsAdmin,
  refreshAdminStatus: checkIsAdminUser,
  getIdToken: async (forceRefresh = false) => {
    const u = auth.currentUser;
    if (!u) return '';
    return u.getIdToken(forceRefresh);
  },
  applyAuthPersistence,
  signInWithEmail,
  registerWithEmail,
  sendPasswordReset,
  updateAuthPassword,
  signInWithGoogle: signInWithGooglePopup,
  signOut: signOutFirebase,
  onAuthChange: (cb) => {
    authListeners.add(cb);
    if (currentAuthReady) {
      cb(auth.currentUser, isAdminAuthUser(auth.currentUser) || cachedIsAdmin);
    }
    return () => {
      authListeners.delete(cb);
    };
  },
  ensureUserDoc,
  updateUserFields,
  submitDeposit,
  submitWithdrawal,
  submitTransaction,
  claimReferralBonus,
  validateReferralCode,
  fetchUserReferrals,
  subscribeUserProfile,
  subscribeUserTransactions,
  subscribeAppSettings,
  subscribeAdminPendingRequests,
  subscribeAdminDashboard,
  fetchAdminSnapshot,
  adminProcessTransaction,
  adminUpdateUser,
  saveAppSettings,
  getAppSettings,
  enterLiveTrade,
  settleLiveTrade,
  saveTrade,
  fetchUserTrades,
};

declare global {
  interface Window {
    __qxFirestore?: QxFirestoreBridge;
  }
}

window.__qxFirestore = bridge;
export default bridge;
