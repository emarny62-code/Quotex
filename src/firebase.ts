import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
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
  onSnapshot,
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
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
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
  console.error('Firestore Error: ', jsonMsg);
  throw new Error(jsonMsg);
}

let connectionVerified = false;

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    connectionVerified = true;
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

void testConnection();

function isOfflineFirestoreError(error: unknown): boolean {
  const code = typeof error === 'object' && error !== null && 'code' in error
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

function toEpochMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'toMillis' in val && typeof (val as { toMillis: unknown }).toMillis === 'function') {
    return Number((val as { toMillis: () => number }).toMillis()) || 0;
  }
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds || 0) * 1000;
  }
  const parsed = new Date(String(val)).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function randomUserId(): string {
  let digits = '';
  for (let i = 0; i < 8; i++) digits += String(Math.floor(Math.random() * 10));
  return `QX${digits}`;
}

function randomReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'QX-';
  for (let i = 0; i < 8; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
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
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    cachedIsAdmin = adminSnap.exists() && adminSnap.data()?.role === 'admin';
    return cachedIsAdmin;
  } catch {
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
  referredByEmail: string;
  bonusTurnoverRequired: number;
  bonusTurnoverDone: number;
  bonusTurnoverStartedAt: number;
  createdAt: unknown;
  updatedAt: unknown;
  createdAtMs?: number;
  updatedAtMs?: number;
}

function mapUserDoc(uid: string, raw: Record<string, unknown>): FsUserRecord {
  return {
    uid: String(raw.uid || uid),
    email: normalizeEmail(raw.email || ''),
    userId: String(raw.userId || ''),
    nickname: String(raw.nickname || ''),
    country: String(raw.country || 'BD'),
    countryCode: String(raw.countryCode || raw.country || 'BD'),
    liveBal: cleanNum(raw.liveBal, 0, 100_000_000, 0),
    demoBal: cleanNum(raw.demoBal, 0, 100_000_000, 10000),
    hadDeposit: Boolean(raw.hadDeposit),
    verified: Boolean(raw.verified),
    selfieVerified: Boolean(raw.selfieVerified),
    status:
      raw.status === 'banned' || raw.status === 'removed' ? raw.status : 'active',
    blocked: Boolean(raw.blocked),
    banned: Boolean(raw.banned),
    removed: Boolean(raw.removed),
    referralCode: String(raw.referralCode || ''),
    referredByEmail: String(raw.referredByEmail || ''),
    bonusTurnoverRequired: cleanNum(raw.bonusTurnoverRequired, 0, 1_000_000, 0),
    bonusTurnoverDone: cleanNum(raw.bonusTurnoverDone, 0, 100_000_000, 0),
    bonusTurnoverStartedAt: cleanNum(raw.bonusTurnoverStartedAt, 0, 9_999_999_999_999, 0),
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
      return mapUserDoc(user.uid, snap.data() as Record<string, unknown>);
    }
    const rawEmail = normalizeEmail(user.email || profileExtras.email || 'user@quotex.app');
    const email = rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`;
    const country = cleanStr(profileExtras.country || profileExtras.countryCode || 'BD', 12, 'BD').toUpperCase();
    const nickname = cleanStr(profileExtras.nickname || user.displayName || '', 40);
    const userId = cleanStr(profileExtras.userId || randomUserId(), 32);
    const demoBal = cleanNum(profileExtras.demoBal, 0, 100_000, 10000);
    const referralCode = cleanStr(profileExtras.referralCode || randomReferralCode(), 32);
    const referredByEmail = cleanStr(profileExtras.referredByEmail || '', 160);

    const payload = {
      uid: cleanId(user.uid, 'U'),
      email: cleanStr(email, 160),
      userId,
      nickname,
      country,
      countryCode: cleanStr(profileExtras.countryCode || country, 12, country),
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
      referredByEmail,
      bonusTurnoverRequired: 0,
      bonusTurnoverDone: 0,
      bonusTurnoverStartedAt: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const createdSnap = await getDoc(ref);
    if (createdSnap.exists()) {
      return mapUserDoc(user.uid, createdSnap.data() as Record<string, unknown>);
    }
    return mapUserDoc(user.uid, { ...payload, createdAt: Date.now(), updatedAt: Date.now() });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserFields(
  uid: string,
  patch: Record<string, unknown>,
): Promise<void> {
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
      if (patch.bonusTurnoverRequired !== undefined) adminPatch.bonusTurnoverRequired = cleanNum(patch.bonusTurnoverRequired, 0, 1_000_000, 0);
      if (patch.bonusTurnoverDone !== undefined) adminPatch.bonusTurnoverDone = Math.round(cleanNum(patch.bonusTurnoverDone, 0, 100_000_000, 0) * 100) / 100;
      if (patch.bonusTurnoverStartedAt !== undefined) adminPatch.bonusTurnoverStartedAt = cleanNum(patch.bonusTurnoverStartedAt, 0, 9_999_999_999_999, 0);
      await updateDoc(ref, adminPatch);
      return;
    }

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
    if (patch.liveBal !== undefined) {
      const existingLive = Number(existing.liveBal) || 0;
      const hadDep = Boolean(existing.hadDeposit);
      const nextLive = Math.round(cleanNum(patch.liveBal, 0, 100_000_000, 0) * 100) / 100;
      if ((existingLive > 0 || hadDep) && nextLive <= existingLive * 2 + 1000) {
        ownerPatch.liveBal = nextLive;
      }
    }
    if (patch.bonusTurnoverDone !== undefined) {
      const existingDone = Number(existing.bonusTurnoverDone) || 0;
      const nextDone = Math.round(cleanNum(patch.bonusTurnoverDone, 0, 100_000_000, 0) * 100) / 100;
      if (nextDone > existingDone && nextDone <= existingDone + 100_000) {
        ownerPatch.bonusTurnoverDone = nextDone;
      }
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
  type: 'deposit' | 'withdrawal' | 'bonus';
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
  status: 'pending' | 'approved' | 'rejected';
  remark: string;
  proofImage: string;
  reviewedBy: string;
  createdAt: number;
  updatedAt: number;
  created_at: string;
  time: string;
}

function mapTransactionDoc(docId: string, raw: Record<string, unknown>): FsTransactionRecord {
  const createdMs = toEpochMs(raw.createdAt) || Date.now();
  const updatedMs = toEpochMs(raw.updatedAt) || createdMs;
  const email = normalizeEmail(raw.userEmail || raw.user_email || '');
  const uid = String(raw.uid || '');
  const amount = cleanNum(raw.amount, 0, 10_000_000, 0);
  const bonusAmount = cleanNum(raw.bonusAmount ?? raw.bonus_amount, 0, 10_000_000, 0);
  const creditedTotal = cleanNum(
    raw.creditedTotal ?? raw.credited_total,
    0,
    20_000_000,
    amount + bonusAmount,
  );
  const tp =
    raw.type === 'withdrawal' || raw.type === 'bonus' ? raw.type : 'deposit';
  const st =
    raw.status === 'approved' || raw.status === 'rejected' ? raw.status : 'pending';
  return {
    id: String(raw.id || docId),
    historyId: String(raw.historyId || ''),
    uid,
    userEmail: email,
    user_email: email,
    userId: String(raw.userId || ''),
    user_id: String(raw.userId || ''),
    type: tp,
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
    createdAt: createdMs,
    updatedAt: updatedMs,
    created_at: new Date(createdMs).toISOString(),
    time: new Date(createdMs).toLocaleString(),
  };
}

export async function submitTransaction(
  tx: Record<string, unknown>,
): Promise<FsTransactionRecord | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const userDoc = await ensureUserDoc(user, { email: user.email || tx.userEmail || tx.user_email });

  const txId = cleanId(tx.id || `DEP_${Date.now()}`, 'TX');
  const path = `transactions/${txId}`;
  const ref = doc(db, 'transactions', txId);

  const tp =
    String(tx.type || 'deposit').toLowerCase() === 'withdrawal'
      ? 'withdrawal'
      : String(tx.type || 'deposit').toLowerCase() === 'bonus'
        ? 'bonus'
        : 'deposit';

  const amount = Math.round(cleanNum(tx.amount, 0.01, 10_000_000, 0.01) * 100) / 100;
  let bonusAmount =
    Math.round(cleanNum(tx.bonusAmount ?? tx.bonus_amount, 0, 10_000_000, 0) * 100) / 100;
  let bonusCode = cleanStr(tx.bonusCode ?? tx.bonus_code ?? '', 64);
  let bonusName = cleanStr(tx.bonusName ?? tx.bonus_name ?? '', 80);
  let bonusMode = cleanStr(tx.bonusMode ?? tx.bonus_mode ?? '', 16);
  let bonusValue = cleanNum(tx.bonusValue ?? tx.bonus_value, 0, 1000, 0);

  if (tp === 'withdrawal' && userDoc) {
    const reqTurnover = Number(userDoc.bonusTurnoverRequired) || 0;
    const doneTurnover = Number(userDoc.bonusTurnoverDone) || 0;
    if (reqTurnover > 0 && doneTurnover < reqTurnover) {
      const remaining = Math.max(0, Math.round((reqTurnover - doneTurnover) * 100) / 100);
      throw new Error(
        `TURNOVER_LOCKED:Complete $${reqTurnover.toFixed(0)} trading turnover first ($${remaining.toFixed(2)} remaining before withdrawal).`,
      );
    }
  }

  if (tp === 'deposit') {
    let bonusAllowed = !userDoc?.hadDeposit;
    if (bonusAllowed) {
      try {
        const existingSnap = await getDocsPreferServer(
          query(collection(db, 'transactions'), where('uid', '==', user.uid)),
        );
        for (const d of existingSnap.docs) {
          const td = d.data() as Record<string, unknown>;
          if (String(td.type || '').toLowerCase() !== 'deposit') continue;
          const st = String(td.status || '').toLowerCase();
          if (st === 'approved') {
            bonusAllowed = false;
            break;
          }
          if (st === 'pending' && String(td.id || d.id) !== txId && (Number(td.bonusAmount) || 0) > 0) {
            bonusAllowed = false;
            break;
          }
        }
      } catch {
        // Keep userDoc check if list query unavailable
      }
    }
    if (!bonusAllowed) {
      bonusAmount = 0;
      bonusCode = '__none__';
      bonusName = '';
      bonusMode = '';
      bonusValue = 0;
    }
  }

  const creditedTotal =
    tp === 'deposit'
      ? Math.round((amount + bonusAmount) * 100) / 100
      : Math.round(
          cleanNum(tx.creditedTotal ?? tx.credited_total, 0, 20_000_000, amount + bonusAmount) * 100,
        ) / 100;

  let proof = String(tx.proofImage || '');
  const proofByteLen = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(proof).length : proof.length;
  if (proof.length > 580_000 || proofByteLen > 580_000) {
    proof = '';
  }

  const rawEmail = normalizeEmail(user.email || tx.userEmail || tx.user_email || '');
  const email = rawEmail.length >= 3 ? rawEmail : `${cleanId(user.uid, 'u')}@quotex.app`;
  const payload = {
    id: txId,
    historyId: cleanStr(tx.historyId || tx.history_id || String(Date.now()).slice(-9), 32),
    uid: cleanId(user.uid, 'U'),
    userEmail: cleanStr(email, 160),
    userId: cleanStr(tx.userId || tx.user_id || '', 32),
    type: tp,
    method: cleanStr(tx.method || '', 64),
    methodId: cleanStr(tx.methodId || '', 64),
    amount,
    bonusAmount,
    creditedTotal,
    bonusCode,
    bonusName,
    bonusMode,
    bonusValue,
    txid: cleanStr(tx.txid || '', 100),
    account: cleanStr(tp === 'deposit' ? 'live' : tx.account || '', 40),
    accountLabel: cleanStr(tp === 'deposit' ? 'Live Account' : tx.accountLabel || '', 60),
    status: 'pending',
    remark: cleanStr(tx.remark || '', 250),
    proofImage: proof,
    reviewedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
    return mapTransactionDoc(txId, {
      ...payload,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  } catch (error) {
    try {
      const existingSnap = await getDocPreferServer(ref);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Record<string, unknown>;
        if (String(existingData.uid || '') === user.uid) {
          return mapTransactionDoc(txId, existingData);
        }
      }
    } catch {}
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminProcessTransaction(
  txIdRaw: string,
  status: 'approved' | 'rejected',
  remark = '',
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
  const txPath = `transactions/${txId}`;
  const txRef = doc(db, 'transactions', txId);

  try {
    const result = await runTransaction(db, async (transaction) => {
      const txSnap = await transaction.get(txRef);
      if (!txSnap.exists()) {
        throw new Error('TX_NOT_FOUND');
      }
      const txData = txSnap.data() as Record<string, unknown>;
      if (String(txData.status || 'pending').toLowerCase() !== 'pending') {
        throw new Error(`TX_ALREADY_${String(txData.status).toUpperCase()}`);
      }

      const targetUid = String(txData.uid || '');
      const tp = String(txData.type || 'deposit').toLowerCase();
      const amt = Math.max(0, Number(txData.amount) || 0);
      const rawBonusAmt = Math.max(0, Number(txData.bonusAmount) || 0);

      let userSnap = null;
      const userRef = targetUid ? doc(db, 'users', targetUid) : null;
      if (userRef) {
        userSnap = await transaction.get(userRef);
      }

      const uData = userSnap && userSnap.exists() ? (userSnap.data() as Record<string, unknown>) : null;
      const alreadyHadDeposit = Boolean(uData?.hadDeposit);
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

      if (
        userRef &&
        uData &&
        ((status === 'approved' && tp === 'deposit' && creditAmt > 0) ||
          (status === 'rejected' && tp === 'withdrawal' && amt > 0))
      ) {
        const curLive = Number(uData.liveBal) || 0;
        const delta = status === 'approved' && tp === 'deposit' ? creditAmt : amt;
        nextLiveBal = Math.round((curLive + delta) * 100) / 100;
        const userUpdate: Record<string, unknown> = {
          liveBal: nextLiveBal,
          updatedAt: serverTimestamp(),
        };
        if (status === 'approved' && tp === 'deposit') {
          userUpdate.hadDeposit = true;
          if (!alreadyHadDeposit && effectiveBonusAmt > 0) {
            nextTurnoverReq = 500;
            nextTurnoverDone = 0;
            nextTurnoverStartedAt = Date.now();
            userUpdate.bonusTurnoverRequired = nextTurnoverReq;
            userUpdate.bonusTurnoverDone = nextTurnoverDone;
            userUpdate.bonusTurnoverStartedAt = nextTurnoverStartedAt;
          }
        }
        transaction.update(userRef, userUpdate);
      }

      const reviewer = cleanStr(user.email || 'emarny62@gmail.com', 120);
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

      return {
        tx: mapTransactionDoc(txId, {
          ...txData,
          ...txPatch,
          updatedAt: Date.now(),
        }),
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
    if (msg.startsWith('TX_ALREADY_')) {
      return { ok: false, error: `Request already processed (${msg.replace('TX_ALREADY_', '').toLowerCase()})` };
    }
    handleFirestoreError(error, OperationType.WRITE, txPath);
  }
}

export async function adminUpdateUser(
  uid: string,
  patch: Record<string, unknown>,
): Promise<void> {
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

  paymentsRaw._qxExtra = {
    forceWin: Number(raw.forceWin) || 0,
    forceLoss: Number(raw.forceLoss) || 0,
    signals: Array.isArray(raw.signals) ? raw.signals.slice(0, 50) : [],
    supportContacts: Array.isArray(raw.supportContacts) ? raw.supportContacts.slice(0, 20) : [],
    customMethods: Array.isArray(raw.customMethods) ? raw.customMethods.slice(0, 20) : [],
    appLogo: cleanStr(raw.appLogo || '', 150_000),
    premiumAppLink: cleanStr(raw.premiumAppLink || '', 500),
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

export async function saveTrade(trade: Record<string, unknown>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  await ensureUserDoc(user, { email: user.email || trade.userEmail });

  const tradeId = cleanId(trade.id || `TR_${Date.now()}`, 'TR');
  const path = `trades/${tradeId}`;
  const rawStatus = String(trade.status || 'open').toLowerCase();
  const status =
    rawStatus === 'win' ||
    rawStatus === 'loss' ||
    rawStatus === 'won' ||
    rawStatus === 'lost' ||
    rawStatus === 'draw' ||
    rawStatus === 'cancelled'
      ? rawStatus
      : 'open';

  const ref = doc(db, 'trades', tradeId);
  try {
    if (status === 'open') {
      await setDoc(ref, {
        id: tradeId,
        uid: cleanId(user.uid, 'U'),
        userEmail: cleanStr(normalizeEmail(user.email || trade.userEmail || ''), 160),
        asset: cleanStr(trade.asset || 'EUR/USD', 64),
        dir: trade.dir === 'down' ? 'down' : 'up',
        acc: trade.acc === 'demo' || trade.isDemo === true ? 'demo' : 'live',
        amount: cleanNum(trade.amount, 0.01, 1_000_000, 1),
        pay: cleanNum(trade.pay, 0, 100, 88),
        entryPrice: cleanNum(trade.entryPrice ?? trade.price, 0, 100_000_000, 0),
        exitPrice: cleanNum(trade.exitPrice ?? trade.closePrice, 0, 100_000_000, 0),
        pnl: Number(trade.pnl ?? trade.profit) || 0,
        status: 'open',
        timeframe: cleanStr(trade.timeframe || '1m', 16),
        openedAtMs: cleanNum(trade.openedAtMs, 0, 9_999_999_999_999, Date.now()),
        endTimeMs: cleanNum(trade.endTimeMs || (Number(trade.endTime) || 0) * 1000, 0, 9_999_999_999_999, Date.now() + 60000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const userRef = doc(db, 'users', cleanId(user.uid, 'U'));
      await runTransaction(db, async (transaction) => {
        const existing = await transaction.get(ref);
        if (!existing.exists() || String(existing.data()?.status) !== 'open') return;
        const tradeData = existing.data() as Record<string, unknown>;
        const tradeAcc = String(tradeData.acc || 'live');
        const tradeAmt = cleanNum(tradeData.amount ?? trade.amount, 0, 1_000_000, 0);
        const tradeOpenedMs = Number(tradeData.openedAtMs || trade.openedAtMs || 0);

        let userSnap = null;
        if (tradeAcc === 'live' && status !== 'cancelled' && tradeAmt > 0) {
          userSnap = await transaction.get(userRef);
        }

        transaction.update(ref, {
          status,
          exitPrice: cleanNum(trade.exitPrice ?? trade.closePrice, 0, 100_000_000, 0),
          pnl: Number(trade.pnl ?? trade.profit) || 0,
          updatedAt: serverTimestamp(),
        });

        if (userSnap && userSnap.exists()) {
          const uData = userSnap.data() as Record<string, unknown>;
          const reqTurnover = Number(uData.bonusTurnoverRequired) || 0;
          const startedAt = Number(uData.bonusTurnoverStartedAt) || 0;
          const curDone = Number(uData.bonusTurnoverDone) || 0;
          if (reqTurnover > 0 && tradeOpenedMs >= startedAt - 5000) {
            const nextDone = Math.round((curDone + tradeAmt) * 100) / 100;
            transaction.update(userRef, {
              bonusTurnoverDone: nextDone,
              updatedAt: serverTimestamp(),
            });
          }
        }
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserTrades(uid?: string): Promise<Record<string, unknown>[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const targetUid = cleanId(uid || user.uid, 'U');
  const path = 'trades';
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
        };
      })
      .sort((a, b) => (Number(b.openedAtMs) || 0) - (Number(a.openedAtMs) || 0))
      .slice(0, 100);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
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

export function subscribeUserTransactions(
  uid: string,
  onData: (txs: FsTransactionRecord[]) => void,
): Unsubscribe {
  const path = 'transactions';
  const q = query(collection(db, path), where('uid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
      onData(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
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
  let txsList: FsTransactionRecord[] = [];
  let settings: Record<string, unknown> | null = null;

  try {
    const uSnap = await getDocsPreferServer(collection(db, 'users'));
    usersList = uSnap.docs.map((d) => mapUserDoc(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  try {
    const tSnap = await getDocsPreferServer(collection(db, 'transactions'));
    txsList = tSnap.docs
      .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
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
  return { ok: true, users: usersMap, transactions: txsList, settings };
}

export function subscribeAdminDashboard(handlers: {
  onUsers?: (usersMap: Record<string, FsUserRecord>) => void;
  onTransactions?: (txs: FsTransactionRecord[]) => void;
  onSettings?: (settings: Record<string, unknown> | null) => void;
}): () => void {
  if (!isAdminAuthUser(auth.currentUser) && !cachedIsAdmin) {
    return () => {};
  }
  const unsubs: Unsubscribe[] = [];

  if (handlers.onUsers) {
    unsubs.push(
      onSnapshot(
        collection(db, 'users'),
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
    unsubs.push(
      onSnapshot(
        collection(db, 'transactions'),
        (snap) => {
          const list = snap.docs
            .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
          handlers.onTransactions?.(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'transactions');
        },
      ),
    );
  }

  if (handlers.onSettings) {
    unsubs.push(subscribeAppSettings(handlers.onSettings));
  }

  return () => {
    unsubs.forEach((u) => {
      try {
        u();
      } catch {}
    });
  };
}

export async function signInWithGooglePopup(): Promise<{
  user: User;
  userDoc: FsUserRecord | null;
  isAdmin: boolean;
}> {
  const cred = await signInWithPopup(auth, googleProvider);
  const userDoc = await ensureUserDoc(cred.user);
  const isAdmin = await checkIsAdminUser();
  return { user: cred.user, userDoc, isAdmin };
}

export async function signOutFirebase(): Promise<void> {
  cachedIsAdmin = false;
  await signOut(auth);
}

const authListeners = new Set<(user: User | null, isAdmin: boolean) => void>();
let currentAuthReady = false;

onAuthStateChanged(auth, async (user) => {
  currentAuthReady = true;
  const isAdm = user ? await checkIsAdminUser() : false;
  authListeners.forEach((cb) => {
    try {
      cb(user, isAdm);
    } catch (err) {
      console.warn('[Firebase] auth listener error:', err);
    }
  });
  window.dispatchEvent(
    new CustomEvent('qx-firebase-auth-changed', {
      detail: {
        uid: user?.uid || null,
        email: user?.email || null,
        isAdmin: isAdm,
      },
    }),
  );
});

export interface QxFirestoreBridge {
  isReady: () => boolean;
  isConnectionVerified: () => boolean;
  testConnection: typeof testConnection;
  getCurrentUser: () => {
    uid: string;
    email: string;
    displayName: string;
    emailVerified: boolean;
  } | null;
  isAdminUser: () => boolean;
  getIdToken: (forceRefresh?: boolean) => Promise<string>;
  signInWithGoogle: typeof signInWithGooglePopup;
  signOut: typeof signOutFirebase;
  onAuthChange: (cb: (user: User | null, isAdmin: boolean) => void) => () => void;
  ensureUserDoc: typeof ensureUserDoc;
  updateUserFields: typeof updateUserFields;
  submitTransaction: typeof submitTransaction;
  subscribeUserProfile: typeof subscribeUserProfile;
  subscribeUserTransactions: typeof subscribeUserTransactions;
  subscribeAppSettings: typeof subscribeAppSettings;
  subscribeAdminDashboard: typeof subscribeAdminDashboard;
  fetchAdminSnapshot: typeof fetchAdminSnapshot;
  adminProcessTransaction: typeof adminProcessTransaction;
  adminUpdateUser: typeof adminUpdateUser;
  saveAppSettings: typeof saveAppSettings;
  getAppSettings: typeof getAppSettings;
  saveTrade: typeof saveTrade;
  fetchUserTrades: typeof fetchUserTrades;
}

const bridge: QxFirestoreBridge = {
  isReady: () => currentAuthReady,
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
  getIdToken: async (forceRefresh = false) => {
    const u = auth.currentUser;
    if (!u) return '';
    return u.getIdToken(forceRefresh);
  },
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
  submitTransaction,
  subscribeUserProfile,
  subscribeUserTransactions,
  subscribeAppSettings,
  subscribeAdminDashboard,
  fetchAdminSnapshot,
  adminProcessTransaction,
  adminUpdateUser,
  saveAppSettings,
  getAppSettings,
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
