import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';

interface StoredUser {
  id: string;
  email: string;
  serverPassHash?: string;
  legacyPassHash?: string;
  userId: string;
  country: string;
  countryCode: string;
  status: 'active' | 'banned' | 'removed';
  active: boolean;
  banned: boolean;
  blocked: boolean;
  removed: boolean;
  bannedAt?: number;
  removedAt?: number;
  removedBy?: string;
  deviceId?: string;
  lastDeviceId?: string;
  deviceIds?: Record<string, boolean>;
  verified?: boolean;
  selfieVerified?: boolean;
  nickname?: string;
  profileAvatar?: string;
  profileFname?: string;
  profileLname?: string;
  profileCountry?: string;
  profileDob?: string;
  profileAddress?: string;
  profileUpdatedAt?: number;
  referralCode?: string;
  referredBy?: string;
  referredByEmail?: string;
  referredByCode?: string;
  referralCount?: number;
  qualifyingReferralCount?: number;
  referralBonusPending?: number;
  referralBonusEarned?: number;
  referralSignupBonusGranted?: boolean;
  hadDeposit?: boolean;
  bonusTurnoverRequired?: number;
  bonusTurnoverDone?: number;
  bonusTurnoverStartedAt?: number;
  countedTurnoverTradeIds?: Record<string, number>;
  created_at: string;
  createdAt: number;
}

interface StoredBalance {
  liveBal: number;
  demoBal: number;
  liveBalUpdatedAt: number;
  demoBalUpdatedAt: number;
  balanceUpdatedAt: number;
  adminCreditedAt?: number;
  source: string;
  updatedAt: number;
  ops?: Record<string, Record<string, unknown>>;
  tradeOps?: Record<string, Record<string, unknown>>;
}

interface StoredTransaction {
  id: string;
  historyId?: string;
  user_email: string;
  userEmail?: string;
  user_id?: string;
  userId?: string;
  type: string;
  method: string;
  methodId?: string;
  amount: number;
  txid?: string;
  account?: string;
  accountLabel?: string;
  firstName?: string;
  lastName?: string;
  currency?: string;
  status: string;
  bonus_amount?: number;
  bonusAmount?: number;
  credited_total?: number;
  creditedTotal?: number;
  bonus_code?: string;
  bonus_name?: string;
  bonus_mode?: string;
  bonus_value?: number;
  proofImage?: string;
  remark?: string;
  time?: string;
  created_at?: string;
  createdAt: number;
  reviewedAt?: number;
  reviewedBy?: string;
  reason?: string;
  referred_user_email?: string;
}

interface QuotexDb {
  users: Record<string, StoredUser>;
  usersData: Record<string, { email: string; updated_at: string; payload: Record<string, unknown> }>;
  balances: Record<string, StoredBalance>;
  transactions: Record<string, StoredTransaction>;
  deposits: Record<string, StoredTransaction>;
  withdrawals: Record<string, StoredTransaction>;
  ledgerTransactions: Record<string, Record<string, unknown>>;
  userTransactions: Record<string, Record<string, StoredTransaction>>;
  adminSettings: Record<string, unknown>;
  removedDevices: Record<string, Record<string, unknown>>;
  deletedEmails: Record<string, Record<string, unknown>>;
  referralCodes: Record<string, { email: string; userKey: string; createdAt: number }>;
  referrals: Record<string, Record<string, unknown>>;
  referralClaims: Record<string, Record<string, unknown>>;
  updatedAt: number;
}

interface SessionClaims {
  role: 'user' | 'admin';
  email?: string;
  key?: string;
  exp: number;
}

interface AuthedRequest extends Request {
  session?: SessionClaims;
}

const PORT = Number(process.env.PORT || 3000);
const PRIMARY_DATA_DIR = path.resolve(process.cwd(), '.data');
const TMP_DATA_DIR = path.resolve('/tmp', 'quotex-data');
let activeDataDir = PRIMARY_DATA_DIR;
const DB_FILE_NAME = 'quotex-db.json';
const FIREBASE_ADMIN_EMAIL = 'emarny62@gmail.com';

function loadFirebaseWebApiKey(): string {
  try {
    const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
      return String(parsed?.apiKey || '').trim();
    }
  } catch {}
  return '';
}

const FIREBASE_WEB_API_KEY = loadFirebaseWebApiKey();

function resolveSessionSecret(): string {
  const envSecret = String(process.env.SESSION_SECRET || '').trim();
  if (envSecret) return envSecret;
  const dirs = [PRIMARY_DATA_DIR, TMP_DATA_DIR];
  for (const dir of dirs) {
    try {
      const f = path.resolve(dir, 'session-secret.key');
      if (fs.existsSync(f)) {
        const saved = fs.readFileSync(f, 'utf8').trim();
        if (saved.length >= 32) return saved;
      }
    } catch {}
  }
  const fresh = crypto.randomBytes(32).toString('hex');
  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.resolve(dir, 'session-secret.key'), fresh, { encoding: 'utf8', mode: 0o600 });
      return fresh;
    } catch {}
  }
  return fresh;
}

const SESSION_SECRET = resolveSessionSecret();

const DEFAULT_ADMIN_USER_DIGESTS = [
  sha256Hex('limonabc123'),
  sha256Hex('admin'),
  sha256Hex('limonabc123@gmail.com'),
];
const DEFAULT_ADMIN_PASS_DIGESTS = [
  sha256Hex('12345678'),
  sha256Hex('hasan007*'),
];

const SAFE_KEY_RE = /^u_[a-z0-9_]{1,64}$/i;
const SAFE_TX_ID_RE = /^[a-zA-Z0-9_:\-]{2,120}$/;

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function safeEqualHex(aHex: string, bHex: string): boolean {
  if (!aHex || !bHex || aHex.length !== bHex.length) return false;
  return crypto.timingSafeEqual(Buffer.from(aHex, 'hex'), Buffer.from(bHex, 'hex'));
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

function makeUserKey(email: string): string {
  return `u_${normalizeEmail(email).replace(/[^a-z0-9]/gi, '_').slice(0, 50)}`;
}

function isValidEmail(email: string): boolean {
  return (
    /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(
      email,
    ) && !email.includes('..')
  );
}

function cleanReferralCode(v: unknown): string {
  return String(v || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 16);
}

function randomReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 7; i++) {
    out += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return out;
}

function generateUserId(): string {
  let digits = '';
  for (let i = 0; i < 8; i++) digits += String(crypto.randomInt(0, 10));
  return `QX${digits}`;
}

function makeHistoryId(): string {
  return String(100000000 + crypto.randomInt(0, 900000000));
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifySecret(secret: string, stored: string): boolean {
  if (!secret || !stored || !stored.startsWith('scrypt:')) return false;
  const parts = stored.split(':');
  if (parts.length !== 3) return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return safeEqualHex(derived, hashHex);
}

function isBlockedKey(key: string): boolean {
  return key === '__proto__' || key === 'constructor' || key === 'prototype';
}

function extractNoticeBonusPctFromText(raw: unknown): number {
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const txt = String(raw || '')
    .replace(/[০-৯]/g, (d) => String(bnDigits.indexOf(d)))
    .replace(/<[^>]*>/g, ' ');
  const m = txt.match(/(\d+(?:\.\d+)?)\s*%/);
  if (!m) return 0;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 && n <= 1000 ? n : 0;
}

function getActiveServerNoticeBonusPct(settings: Record<string, unknown> | undefined): number {
  if (!settings || settings.depositBonusOn === false) return 0;
  let pct = Number(settings.depositBonusPct) || 0;
  if (!(pct > 0) && Array.isArray(settings.banners)) {
    const activeBanners = (settings.banners as Array<Record<string, unknown>>).filter(
      (b) => b && b.active !== false,
    );
    const latest = activeBanners[activeBanners.length - 1];
    if (latest) {
      pct = extractNoticeBonusPctFromText(latest.pct) || extractNoticeBonusPctFromText(latest.text);
    }
  }
  if (!(pct > 0) && settings.bonusOn !== false && String(settings.bonusMode || 'percent') !== 'fixed') {
    pct = Number(settings.bonusValue) || 0;
  }
  if (!(pct > 0) && Array.isArray(settings.notifications)) {
    for (const n of settings.notifications as Array<Record<string, unknown>>) {
      if (!n) continue;
      const combined = `${String(n.title || '')} ${String(n.body || '')}`;
      if (/(bonus|deposit|বোনাস|ডিপোজিট)/i.test(combined)) {
        const np = extractNoticeBonusPctFromText(combined);
        if (np > 0) {
          pct = np;
          break;
        }
      }
    }
  }
  return Number.isFinite(pct) && pct > 0 && pct <= 1000 ? pct : 0;
}

function createEmptyDb(): QuotexDb {
  return {
    users: Object.create(null),
    usersData: Object.create(null),
    balances: Object.create(null),
    transactions: Object.create(null),
    deposits: Object.create(null),
    withdrawals: Object.create(null),
    ledgerTransactions: Object.create(null),
    userTransactions: Object.create(null),
    adminSettings: {
      winRate: 50,
      minPay: 85,
      maxPay: 93,
      minDeposit: 10,
      maxDeposit: 50000,
      minWithdraw: 10,
      maxWithdraw: 50000,
      requestCooldownSec: 30,
      bonusOn: true,
      bonusMode: 'percent',
      bonusValue: 0,
      depositBonusPct: 95,
      depositBonusOn: true,
      payments: {
        paymentOrder: ['binance', 'usdt_trc', 'usdt_bep', 'bkash', 'nagad', 'rocket'],
      },
      updatedAt: Date.now(),
    },
    removedDevices: Object.create(null),
    deletedEmails: Object.create(null),
    referralCodes: Object.create(null),
    referrals: Object.create(null),
    referralClaims: Object.create(null),
    updatedAt: Date.now(),
  };
}

function resolveExistingDbFile(): string | null {
  const primary = path.resolve(PRIMARY_DATA_DIR, DB_FILE_NAME);
  if (fs.existsSync(primary)) {
    activeDataDir = PRIMARY_DATA_DIR;
    return primary;
  }
  const fallback = path.resolve(TMP_DATA_DIR, DB_FILE_NAME);
  if (fs.existsSync(fallback)) {
    activeDataDir = TMP_DATA_DIR;
    return fallback;
  }
  return null;
}

function loadDb(): QuotexDb {
  try {
    const dbFile = resolveExistingDbFile();
    if (!dbFile) return createEmptyDb();
    const raw = fs.readFileSync(dbFile, 'utf8');
    if (!raw.trim()) return createEmptyDb();
    const parsed = JSON.parse(raw) as Partial<QuotexDb>;
    const base = createEmptyDb();
    if (parsed.users && typeof parsed.users === 'object') Object.assign(base.users, parsed.users);
    if (parsed.usersData && typeof parsed.usersData === 'object') Object.assign(base.usersData, parsed.usersData);
    if (parsed.balances && typeof parsed.balances === 'object') Object.assign(base.balances, parsed.balances);
    if (parsed.transactions && typeof parsed.transactions === 'object') Object.assign(base.transactions, parsed.transactions);
    if (parsed.deposits && typeof parsed.deposits === 'object') Object.assign(base.deposits, parsed.deposits);
    if (parsed.withdrawals && typeof parsed.withdrawals === 'object') Object.assign(base.withdrawals, parsed.withdrawals);
    if (parsed.ledgerTransactions && typeof parsed.ledgerTransactions === 'object') {
      Object.assign(base.ledgerTransactions, parsed.ledgerTransactions);
    }
    if (parsed.userTransactions && typeof parsed.userTransactions === 'object') {
      Object.assign(base.userTransactions, parsed.userTransactions);
    }
    if (parsed.adminSettings && typeof parsed.adminSettings === 'object') {
      base.adminSettings = { ...base.adminSettings, ...parsed.adminSettings };
    }
    if (parsed.removedDevices && typeof parsed.removedDevices === 'object') {
      Object.assign(base.removedDevices, parsed.removedDevices);
    }
    if (parsed.deletedEmails && typeof parsed.deletedEmails === 'object') {
      Object.assign(base.deletedEmails, parsed.deletedEmails);
    }
    if (parsed.referralCodes && typeof parsed.referralCodes === 'object') {
      Object.assign(base.referralCodes, parsed.referralCodes);
    }
    if (parsed.referrals && typeof parsed.referrals === 'object') {
      Object.assign(base.referrals, parsed.referrals);
    }
    if (parsed.referralClaims && typeof parsed.referralClaims === 'object') {
      Object.assign(base.referralClaims, parsed.referralClaims);
    }
    base.updatedAt = Number(parsed.updatedAt) || Date.now();
    return base;
  } catch (err) {
    console.warn('[DB] Failed to load JSON store, starting fresh:', err);
    return createEmptyDb();
  }
}

let db: QuotexDb = loadDb();

function saveDb(): void {
  db.updatedAt = Date.now();
  const serialized = JSON.stringify(db, null, 2);
  const dirs = activeDataDir === TMP_DATA_DIR ? [TMP_DATA_DIR] : [PRIMARY_DATA_DIR, TMP_DATA_DIR];
  for (const dir of dirs) {
    try {
      fs.mkdirSync(dir, { recursive: true });
      const target = path.resolve(dir, DB_FILE_NAME);
      const tmp = path.resolve(dir, `quotex-db.${process.pid}.${Date.now()}.tmp`);
      fs.writeFileSync(tmp, serialized, 'utf8');
      fs.renameSync(tmp, target);
      activeDataDir = dir;
      return;
    } catch (err) {
      console.warn(`[DB] Could not persist to ${dir}:`, err);
    }
  }
}

function hasUserApprovedDeposit(userKey: string): boolean {
  const u = db.users[userKey];
  if (u && u.hadDeposit === true) return true;
  const p = db.usersData[userKey]?.payload;
  if (p && p.hadDeposit === true) return true;
  const uTxs = Object.values(db.userTransactions[userKey] || {});
  if (
    uTxs.some(
      (t) =>
        t &&
        String(t.type || '').toLowerCase() === 'deposit' &&
        ['approved', 'confirmed', 'success'].includes(String(t.status || '').toLowerCase()),
    )
  ) {
    return true;
  }
  const email = normalizeEmail(u?.email || db.usersData[userKey]?.email || '');
  return Object.values(db.transactions || {}).some((t) => {
    if (!t || String(t.type || '').toLowerCase() !== 'deposit') return false;
    if (!['approved', 'confirmed', 'success'].includes(String(t.status || '').toLowerCase())) return false;
    const te = normalizeEmail(t.user_email || t.userEmail || '');
    return (email && te === email) || (te && makeUserKey(te) === userKey);
  });
}

function hasUserPendingBonusDeposit(userKey: string, excludeTxId = ''): boolean {
  const u = db.users[userKey];
  const email = normalizeEmail(u?.email || db.usersData[userKey]?.email || '');
  const uTxs = Object.values(db.userTransactions[userKey] || {});
  if (
    uTxs.some(
      (t) =>
        t &&
        String(t.id || '') !== excludeTxId &&
        String(t.type || '').toLowerCase() === 'deposit' &&
        String(t.status || 'pending').toLowerCase() === 'pending' &&
        (Number(t.bonus_amount ?? t.bonusAmount) || 0) > 0,
    )
  ) {
    return true;
  }
  return Object.values(db.transactions || {}).some((t) => {
    if (!t || String(t.id || '') === excludeTxId) return false;
    if (String(t.type || '').toLowerCase() !== 'deposit') return false;
    if (String(t.status || 'pending').toLowerCase() !== 'pending') return false;
    if ((Number(t.bonus_amount ?? t.bonusAmount) || 0) <= 0) return false;
    const te = normalizeEmail(t.user_email || t.userEmail || '');
    return (email && te === email) || (te && makeUserKey(te) === userKey);
  });
}

function getUserTurnoverState(userKey: string): {
  required: number;
  done: number;
  startedAt: number;
  remaining: number;
  locked: boolean;
} {
  const u = db.users[userKey];
  const p = db.usersData[userKey]?.payload;
  let required = Math.max(
    0,
    Number(u?.bonusTurnoverRequired ?? p?.bonusTurnoverRequired ?? 0) || 0,
  );
  let startedAt = Math.max(
    0,
    Number(u?.bonusTurnoverStartedAt ?? p?.bonusTurnoverStartedAt ?? 0) || 0,
  );
  if (required === 0) {
    const email = normalizeEmail(u?.email || db.usersData[userKey]?.email || '');
    const allUserTxs = Object.values(db.userTransactions[userKey] || {}).concat(
      Object.values(db.transactions || {}).filter((t) => {
        if (!t) return false;
        const te = normalizeEmail(t.user_email || t.userEmail || '');
        return (email && te === email) || (te && makeUserKey(te) === userKey);
      }),
    );
    const approvedBonusDep = allUserTxs.find(
      (t) =>
        t &&
        String(t.type || '').toLowerCase() === 'deposit' &&
        ['approved', 'confirmed', 'success'].includes(String(t.status || '').toLowerCase()) &&
        (Number(t.bonus_amount ?? t.bonusAmount) || 0) > 0,
    );
    if (approvedBonusDep) {
      required = 500;
      startedAt = Number(approvedBonusDep.reviewedAt || approvedBonusDep.createdAt || 0);
      if (u) {
        u.bonusTurnoverRequired = required;
        if (!u.bonusTurnoverStartedAt) u.bonusTurnoverStartedAt = startedAt;
      }
    }
  }
  const done =
    Math.round(Math.max(0, Number(u?.bonusTurnoverDone ?? p?.bonusTurnoverDone ?? 0) || 0) * 100) /
    100;
  const remaining = Math.max(0, Math.round((required - done) * 100) / 100);
  return {
    required,
    done,
    startedAt,
    remaining,
    locked: required > 0 && remaining > 0,
  };
}

function sanitizeUserForClient(
  u: StoredUser,
): Omit<StoredUser, 'serverPassHash' | 'legacyPassHash' | 'countedTurnoverTradeIds'> {
  const copy = { ...u };
  delete copy.serverPassHash;
  delete copy.legacyPassHash;
  delete copy.countedTurnoverTradeIds;
  return copy;
}

function signSession(claims: Omit<SessionClaims, 'exp'>, ttlMs = 7 * 24 * 60 * 60 * 1000): string {
  const full: SessionClaims = { ...claims, exp: Date.now() + ttlMs };
  const body = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): SessionClaims | null {
  if (!token || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig, 'utf8'), Buffer.from(expected, 'utf8'))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionClaims;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (parsed.role !== 'admin' && parsed.role !== 'user') return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const raw = String(req.headers.cookie || '');
  const out: Record<string, string> = Object.create(null);
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (!isBlockedKey(k)) {
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

function setSessionCookie(res: Response, req: Request, cookieName: string, token: string): void {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const isHttps = req.secure || proto.includes('https');
  const attrs = isHttps
    ? `${cookieName}=${encodeURIComponent(token)}; Path=/; Max-Age=604800; HttpOnly; Secure; SameSite=None; Partitioned`
    : `${cookieName}=${encodeURIComponent(token)}; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax`;
  res.append('Set-Cookie', attrs);
}

function hasValidCsrfOrigin(req: Request): boolean {
  if (req.headers.authorization?.startsWith('Bearer ')) return true;
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = String(req.headers.origin || '');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function extractSession(req: AuthedRequest, preferAdmin = false): SessionClaims | null {
  const auth = String(req.headers.authorization || '');
  if (auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    const claims = verifySessionToken(token);
    if (claims) return claims;
  }
  const cookies = parseCookies(req);
  if (preferAdmin && cookies.qx_adm_sess) {
    const admClaims = verifySessionToken(cookies.qx_adm_sess);
    if (admClaims && admClaims.role === 'admin') return admClaims;
  }
  if (cookies.qx_sess) {
    const userClaims = verifySessionToken(cookies.qx_sess);
    if (userClaims) return userClaims;
  }
  if (cookies.qx_adm_sess) {
    const admClaims = verifySessionToken(cookies.qx_adm_sess);
    if (admClaims) return admClaims;
  }
  return null;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (req.method !== 'GET' && !hasValidCsrfOrigin(req)) {
    res.status(403).json({ ok: false, error: 'Invalid request origin' });
    return;
  }
  const claims = extractSession(req, true);
  if (!claims || claims.role !== 'admin') {
    res.status(401).json({ ok: false, error: 'Admin authentication required' });
    return;
  }
  req.session = claims;
  next();
}

function requireUserOrAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (req.method !== 'GET' && !hasValidCsrfOrigin(req)) {
    res.status(403).json({ ok: false, error: 'Invalid request origin' });
    return;
  }
  const claims = extractSession(req, false);
  if (!claims) {
    res.status(401).json({ ok: false, error: 'Authentication required' });
    return;
  }
  req.session = claims;
  next();
}

function verifyAdminCredentials(usernameRaw: string, passwordRaw: string): boolean {
  const uLower = String(usernameRaw || '').trim().toLowerCase();
  const pass = String(passwordRaw || '');
  if (!pass) return false;

  const envUser = String(process.env.ADMIN_USER || '').trim().toLowerCase();
  const envPass = String(process.env.ADMIN_PASS || '');

  const userDigest = sha256Hex(uLower);
  const passDigest = sha256Hex(pass);

  const userOk = envUser
    ? safeEqualHex(userDigest, sha256Hex(envUser))
    : uLower === '' || DEFAULT_ADMIN_USER_DIGESTS.some((d) => safeEqualHex(userDigest, d));

  const passOk = envPass
    ? safeEqualHex(passDigest, sha256Hex(envPass))
    : DEFAULT_ADMIN_PASS_DIGESTS.some((d) => safeEqualHex(passDigest, d));

  return userOk && passOk;
}

function getServerPaymentLimits(): {
  minDeposit: number;
  maxDeposit: number;
  minWithdraw: number;
  maxWithdraw: number;
  requestCooldownSec: number;
} {
  const s = (db.adminSettings || {}) as Record<string, unknown>;
  const payExtra = ((s.payments as Record<string, unknown>)?._qxExtra || {}) as Record<string, unknown>;
  const clamp = (v: unknown, min: number, max: number, def: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= min && n <= max ? n : def;
  };
  const minDeposit = clamp(s.minDeposit ?? payExtra.minDeposit, 1, 1_000_000, 10);
  const maxDeposit = clamp(s.maxDeposit ?? payExtra.maxDeposit, minDeposit, 10_000_000, 50000);
  const minWithdraw = clamp(s.minWithdraw ?? payExtra.minWithdraw, 1, 1_000_000, 10);
  const maxWithdraw = clamp(s.maxWithdraw ?? payExtra.maxWithdraw, minWithdraw, 10_000_000, 50000);
  const requestCooldownSec = clamp(s.requestCooldownSec ?? payExtra.requestCooldownSec, 0, 86400, 30);
  return { minDeposit, maxDeposit, minWithdraw, maxWithdraw, requestCooldownSec };
}

function writeLedgerEntry(params: {
  uid: string;
  email: string;
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  referenceId: string;
  remark?: string;
}): void {
  const now = Date.now();
  const id = `LDG_${params.type}_${params.referenceId}_${now}`;
  db.ledgerTransactions[id] = {
    id,
    uid: params.uid,
    userEmail: params.email,
    type: params.type,
    amount: Math.round(params.amount * 100) / 100,
    balanceBefore: Math.round(params.balanceBefore * 100) / 100,
    balanceAfter: Math.round(params.balanceAfter * 100) / 100,
    referenceId: params.referenceId,
    remark: params.remark || '',
    createdAt: now,
    created_at: new Date(now).toISOString(),
  };
}

function creditReferralRewardForFirstDeposit(
  childEmail: string,
  qualifyingDepositId = '',
  depositAmount = 0,
): void {
  const childKey = makeUserKey(childEmail);
  const childUser = db.users[childKey];
  if (!childUser || !childUser.referredByEmail) return;
  const referrerEmail = normalizeEmail(childUser.referredByEmail);
  if (!referrerEmail || referrerEmail === normalizeEmail(childEmail)) return;
  if (depositAmount < 10) return;

  const existingClaim = db.referralClaims[childKey];
  const existingRef = db.referrals[childKey];
  if ((existingClaim && existingClaim.status === 'credited') || (existingRef && existingRef.bonusPaid === true)) {
    return;
  }

  const rewardAmount = Math.max(
    0,
    Math.min(100000, Number(db.adminSettings.referralDepositBonus ?? 2) || 2),
  );
  if (rewardAmount <= 0) return;

  const refKey = makeUserKey(referrerEmail);
  const refUser = db.users[refKey];
  const now = Date.now();

  if (refUser) {
    refUser.referralBonusPending = Math.round(((Number(refUser.referralBonusPending) || 0) + rewardAmount) * 100) / 100;
    refUser.qualifyingReferralCount = (Number(refUser.qualifyingReferralCount) || 0) + 1;
  }

  if (db.usersData[refKey]?.payload) {
    db.usersData[refKey].payload.referralBonusPending = refUser?.referralBonusPending ?? rewardAmount;
    db.usersData[refKey].payload.qualifyingReferralCount = refUser?.qualifyingReferralCount ?? 1;
    db.usersData[refKey].payload.updatedAt = now;
  }

  db.referrals[childKey] = {
    ...(db.referrals[childKey] || {}),
    referrerUid: refKey,
    referrerEmail,
    referredUid: childKey,
    referredEmail: normalizeEmail(childEmail),
    referralCode: childUser.referredByCode || refUser?.referralCode || '',
    bonusPaid: true,
    bonusAmount: rewardAmount,
    qualifyingDepositId,
    updatedAt: now,
    createdAt: Number(db.referrals[childKey]?.createdAt || now),
  };

  db.referralClaims[childKey] = {
    referrerEmail,
    amount: rewardAmount,
    status: 'credited',
    qualifyingDepositId,
    creditedAt: now,
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '20mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, ts: Date.now() });
  });

  // ── ADMIN AUTH & SNAPSHOT ──
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const username = String(req.body?.username || '');
    const password = String(req.body?.password || '');
    if (!verifyAdminCredentials(username, password)) {
      res.status(401).json({ ok: false, error: 'Incorrect username or password!' });
      return;
    }
    const token = signSession({ role: 'admin', email: 'admin@quotex.local' });
    setSessionCookie(res, req, 'qx_adm_sess', token);
    res.json({ ok: true, token });
  });

  app.get('/api/admin/settings', (_req: Request, res: Response) => {
    res.json({ ok: true, settings: db.adminSettings });
  });

  app.post('/api/admin/settings', requireAdmin, (req: AuthedRequest, res: Response) => {
    const incoming = req.body && typeof req.body === 'object' ? req.body : {};
    const sanitized: Record<string, unknown> = Object.create(null);
    for (const [k, v] of Object.entries(incoming)) {
      if (!isBlockedKey(k)) sanitized[k] = v;
    }
    const merged: Record<string, unknown> = {
      ...db.adminSettings,
      ...sanitized,
      updatedAt: Date.now(),
    };
    if (sanitized.depositBonusPct === undefined && sanitized.depositBonusOn !== false) {
      const derivedPct = getActiveServerNoticeBonusPct(merged);
      if (derivedPct > 0) {
        merged.depositBonusPct = derivedPct;
        if (sanitized.depositBonusOn === undefined && merged.depositBonusOn === undefined) {
          merged.depositBonusOn = true;
        }
      }
    }
    db.adminSettings = merged;
    saveDb();
    res.json({ ok: true, settings: db.adminSettings });
  });

  app.get('/api/admin/snapshot', requireAdmin, (_req: AuthedRequest, res: Response) => {
    const usersOut: Record<string, ReturnType<typeof sanitizeUserForClient>> = Object.create(null);
    for (const [k, u] of Object.entries(db.users)) {
      if (!isBlockedKey(k) && u) usersOut[k] = sanitizeUserForClient(u);
    }
    const txList = Object.values(db.transactions).sort(
      (a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0),
    );
    res.json({
      ok: true,
      users: usersOut,
      usersData: db.usersData,
      balances: db.balances,
      transactions: txList,
      adminSettings: db.adminSettings,
      removedDevices: db.removedDevices,
      deletedEmails: db.deletedEmails,
      updatedAt: db.updatedAt,
    });
  });

  // ── USER REGISTRATION & LOGIN ──
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const legacyHash = String(req.body?.passHash || '');
    const secretToHash = password || legacyHash;
    const country = String(req.body?.country || 'BD').toUpperCase().slice(0, 8);
    const referralCode = cleanReferralCode(req.body?.referralCode);
    const deviceId = String(req.body?.deviceId || '').slice(0, 80);

    if (!email || !isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Invalid email address.' });
      return;
    }
    if (!password || password.length < 6) {
      if (!legacyHash) {
        res.status(400).json({ ok: false, error: 'Password must be at least 6 characters.' });
        return;
      }
    }

    if (deviceId && db.removedDevices[deviceId]?.locked === true) {
      res.status(403).json({ ok: false, removed: true, error: 'This device is permanently locked.' });
      return;
    }

    const key = makeUserKey(email);
    if (!SAFE_KEY_RE.test(key) || isBlockedKey(key)) {
      res.status(400).json({ ok: false, error: 'Invalid account identifier.' });
      return;
    }
    if (db.deletedEmails[key]) {
      res.status(409).json({ ok: false, error: 'Email already registered. Please log in.' });
      return;
    }
    const existing = db.users[key];
    if (existing) {
      if (existing.removed || existing.status === 'removed') {
        res.status(403).json({
          ok: false,
          removed: true,
          error: 'This account was removed by Admin. Access permanently blocked.',
        });
        return;
      }
      res.status(409).json({ ok: false, error: 'Email already registered. Please log in.' });
      return;
    }

    let referrerEmail = '';
    let referrerKey = '';
    if (referralCode) {
      const refEntry = db.referralCodes[referralCode];
      let foundRefEmail = refEntry?.email || '';
      if (!foundRefEmail) {
        const match = Object.values(db.users).find((u) => cleanReferralCode(u.referralCode) === referralCode);
        if (match) foundRefEmail = match.email;
      }
      if (!foundRefEmail) {
        res.status(400).json({ ok: false, error: 'Referral code not found. Please check the code.' });
        return;
      }
      referrerEmail = normalizeEmail(foundRefEmail);
      referrerKey = makeUserKey(referrerEmail);
      if (!referrerEmail || referrerEmail === email || referrerKey === key) {
        res.status(400).json({ ok: false, error: 'You cannot use your own referral code.' });
        return;
      }
    }

    let ownRef = randomReferralCode();
    while (db.referralCodes[ownRef]) ownRef = randomReferralCode();

    const localSeed = req.body?.localSeed && typeof req.body.localSeed === 'object' ? req.body.localSeed : null;
    // Security rule: new registrations always start with $0 liveBal (referral bonus is earned to pending balance on qualifying deposit >= $10).
    const startLiveBal = 0;
    const startDemoBal =
      localSeed && Number.isFinite(Number(localSeed.demoBal))
        ? Math.max(0, Math.min(100000, Number(localSeed.demoBal)))
        : 10000;
    const userId =
      localSeed && typeof localSeed.userId === 'string' && localSeed.userId.startsWith('QX')
        ? localSeed.userId.slice(0, 16)
        : generateUserId();

    const countryNames: Record<string, string> = {
      BD: 'Bangladesh',
      US: 'United States',
      IN: 'India',
      PK: 'Pakistan',
      GB: 'United Kingdom',
      NG: 'Nigeria',
      BR: 'Brazil',
      DE: 'Germany',
    };
    const countryName = countryNames[country] || 'Bangladesh';
    const now = Date.now();
    const createdAtIso = new Date(now).toISOString();
    const devMap: Record<string, boolean> = Object.create(null);
    if (deviceId) devMap[deviceId] = true;

    const serverPassHash = hashSecret(password || secretToHash);
    const userRecord: StoredUser = {
      id: key,
      email,
      serverPassHash,
      legacyPassHash: legacyHash || undefined,
      userId,
      country,
      countryCode: country,
      profileCountry: countryName,
      status: 'active',
      active: true,
      banned: false,
      blocked: false,
      removed: false,
      deviceId,
      lastDeviceId: deviceId,
      deviceIds: devMap,
      verified: false,
      selfieVerified: false,
      nickname: '',
      profileFname: '',
      profileLname: '',
      profileDob: '',
      profileAddress: '',
      profileUpdatedAt: 0,
      referralCode: ownRef,
      referredBy: referrerKey,
      referredByEmail: referrerEmail,
      referredByCode: referralCode,
      referralCount: 0,
      qualifyingReferralCount: 0,
      referralBonusPending: 0,
      referralBonusEarned: 0,
      referralSignupBonusGranted: false,
      hadDeposit: false,
      bonusTurnoverRequired: 0,
      bonusTurnoverDone: 0,
      bonusTurnoverStartedAt: 0,
      countedTurnoverTradeIds: Object.create(null),
      created_at: createdAtIso,
      createdAt: now,
    };

    db.users[key] = userRecord;
    db.referralCodes[ownRef] = { email, userKey: key, createdAt: now };

    if (referrerKey && db.users[referrerKey]) {
      db.users[referrerKey].referralCount = (Number(db.users[referrerKey].referralCount) || 0) + 1;
      db.referrals[key] = {
        referrerUid: referrerKey,
        referrerEmail,
        referredUid: key,
        referredEmail: email,
        referralCode,
        bonusPaid: false,
        bonusAmount: 0,
        qualifyingDepositId: '',
        createdAt: now,
        updatedAt: now,
      };
    }

    const prevBal = db.balances[key];
    const effectiveLiveBal = prevBal ? Math.max(Number(prevBal.liveBal) || 0, startLiveBal) : startLiveBal;
    const effectiveDemoBal = prevBal && Number.isFinite(Number(prevBal.demoBal))
      ? Number(prevBal.demoBal)
      : startDemoBal;
    db.balances[key] = {
      ...(prevBal || {}),
      liveBal: effectiveLiveBal,
      demoBal: effectiveDemoBal,
      liveBalUpdatedAt: prevBal ? Math.max(Number(prevBal.liveBalUpdatedAt) || 0, now) : now,
      demoBalUpdatedAt: prevBal ? Math.max(Number(prevBal.demoBalUpdatedAt) || 0, now) : now,
      balanceUpdatedAt: prevBal ? Math.max(Number(prevBal.balanceUpdatedAt) || 0, now) : now,
      adminCreditedAt: prevBal?.adminCreditedAt || 0,
      source: prevBal?.source || 'registration',
      updatedAt: now,
    };
    db.usersData[key] = {
      email,
      updated_at: createdAtIso,
      payload: {
        liveBal: effectiveLiveBal,
        demoBal: effectiveDemoBal,
        hadDeposit: false,
        bonusTurnoverRequired: 0,
        bonusTurnoverDone: 0,
        bonusTurnoverStartedAt: 0,
        wins: 0,
        losses: 0,
        userId,
        country,
        countryCode: country,
        profileCountry: countryName,
        transactions: [],
        closedTrades: [],
        verified: false,
        status: 'active',
        active: true,
        banned: false,
        blocked: false,
        removed: false,
        referralCode: ownRef,
        referredBy: referrerKey,
        referredByEmail: referrerEmail,
        referredByCode: referralCode,
        referralCount: 0,
        qualifyingReferralCount: 0,
        referralBonusPending: 0,
        referralBonusEarned: 0,
        updatedAt: now,
      },
    };

    saveDb();
    const token = signSession({ role: 'user', email, key });
    setSessionCookie(res, req, 'qx_sess', token);
    res.json({
      ok: true,
      userId,
      referralCode: ownRef,
      referredBy: referrerKey,
      referredByEmail: referrerEmail,
      liveBal: effectiveLiveBal,
      demoBal: effectiveDemoBal,
      liveBalUpdatedAt: db.balances[key].liveBalUpdatedAt,
      demoBalUpdatedAt: db.balances[key].demoBalUpdatedAt,
      balanceUpdatedAt: db.balances[key].balanceUpdatedAt,
      adminCreditedAt: db.balances[key].adminCreditedAt || 0,
      token,
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    const legacyHash = String(req.body?.passHash || '');
    const deviceId = String(req.body?.deviceId || '').slice(0, 80);

    if (!email || !isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Invalid email address.' });
      return;
    }
    if (deviceId && db.removedDevices[deviceId]?.locked === true) {
      res.status(403).json({ ok: false, removed: true, error: 'This device is permanently locked.' });
      return;
    }

    const key = makeUserKey(email);
    if (db.deletedEmails[key]) {
      res.status(403).json({
        ok: false,
        error: 'This Accounts is currently in Deleted - before it can be registered again.',
      });
      return;
    }

    const user = db.users[key];
    if (!user) {
      res.status(404).json({ ok: false, notFound: true, error: 'Account not registered.' });
      return;
    }
    if (user.removed || user.status === 'removed') {
      if (deviceId) {
        db.removedDevices[deviceId] = {
          locked: true,
          reason: 'account_removed',
          email,
          userKey: key,
          removedAt: user.removedAt || Date.now(),
        };
        saveDb();
      }
      res.status(403).json({
        ok: false,
        removed: true,
        error: 'Your account has been removed by Admin. This device is permanently locked.',
      });
      return;
    }

    const passwordMatched =
      (password && user.serverPassHash && verifySecret(password, user.serverPassHash)) ||
      (legacyHash && user.legacyPassHash && legacyHash === user.legacyPassHash) ||
      (legacyHash && user.serverPassHash && verifySecret(legacyHash, user.serverPassHash));

    if (!passwordMatched) {
      res.status(401).json({ ok: false, error: 'Incorrect password.' });
      return;
    }

    if (deviceId) {
      user.lastDeviceId = deviceId;
      const devIds = user.deviceIds || Object.create(null);
      devIds[deviceId] = true;
      user.deviceIds = devIds;
      saveDb();
    }

    const bal = db.balances[key] || {
      liveBal: 0,
      demoBal: 10000,
      liveBalUpdatedAt: 0,
      demoBalUpdatedAt: 0,
      balanceUpdatedAt: 0,
      adminCreditedAt: 0,
      source: 'login',
    };
    const token = signSession({ role: 'user', email, key });
    setSessionCookie(res, req, 'qx_sess', token);
    const tState = getUserTurnoverState(key);
    res.json({
      ok: true,
      blocked: Boolean(user.blocked || user.banned || String(user.status || '') === 'banned' || String(user.status || '') === 'blocked'),
      userId: user.userId,
      liveBal: Number(bal.liveBal) || 0,
      demoBal: Number.isFinite(Number(bal.demoBal)) ? Number(bal.demoBal) : 10000,
      liveBalUpdatedAt: Number(bal.liveBalUpdatedAt) || 0,
      demoBalUpdatedAt: Number(bal.demoBalUpdatedAt) || 0,
      balanceUpdatedAt: Number(bal.balanceUpdatedAt) || 0,
      adminCreditedAt: Number(bal.adminCreditedAt) || 0,
      balanceSource: bal.source || 'login',
      hadDeposit: hasUserApprovedDeposit(key),
      bonusTurnoverRequired: tState.required,
      bonusTurnoverDone: tState.done,
      bonusTurnoverStartedAt: tState.startedAt,
      referralCode: user.referralCode || '',
      token,
    });
  });

  app.post('/api/auth/firebase', async (req: Request, res: Response) => {
    const idToken = String(req.body?.idToken || '').trim();
    const country = String(req.body?.country || 'BD').toUpperCase().slice(0, 8);
    const deviceId = String(req.body?.deviceId || '').slice(0, 80);

    if (!idToken || !FIREBASE_WEB_API_KEY) {
      res.status(400).json({ ok: false, error: 'Firebase authentication token unavailable.' });
      return;
    }

    if (deviceId && db.removedDevices[deviceId]?.locked === true) {
      res.status(403).json({ ok: false, removed: true, error: 'This device is permanently locked.' });
      return;
    }

    try {
      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        },
      );
      if (!lookupRes.ok) {
        res.status(401).json({ ok: false, error: 'Invalid or expired Firebase session.' });
        return;
      }
      const lookupData = (await lookupRes.json()) as {
        users?: Array<{
          localId?: string;
          email?: string;
          emailVerified?: boolean;
          displayName?: string;
        }>;
      };
      const fbUser = lookupData?.users?.[0];
      const email = normalizeEmail(fbUser?.email || '');
      if (!fbUser || !email || !isValidEmail(email)) {
        res.status(401).json({ ok: false, error: 'Valid Firebase account required.' });
        return;
      }

      const key = makeUserKey(email);
      if (!SAFE_KEY_RE.test(key) || isBlockedKey(key)) {
        res.status(400).json({ ok: false, error: 'Invalid account identifier.' });
        return;
      }
      if (db.deletedEmails[key]) {
        res.status(403).json({
          ok: false,
          error: 'This account has been deleted.',
        });
        return;
      }

      let user = db.users[key];
      const now = Date.now();
      if (user && (user.removed || user.status === 'removed')) {
        res.status(403).json({
          ok: false,
          removed: true,
          error: 'Your account has been removed by Admin. This device is permanently locked.',
        });
        return;
      }

      if (!user) {
        let ownRef = randomReferralCode();
        while (db.referralCodes[ownRef]) ownRef = randomReferralCode();

        const incomingRefCode = cleanReferralCode(req.body?.referralCode || req.body?.refCode);
        let referrerEmail = '';
        let referrerKey = '';
        if (incomingRefCode) {
          const refEntry = db.referralCodes[incomingRefCode];
          let foundRefEmail = refEntry?.email || '';
          if (!foundRefEmail) {
            const match = Object.values(db.users).find((u) => cleanReferralCode(u.referralCode) === incomingRefCode);
            if (match) foundRefEmail = match.email;
          }
          if (foundRefEmail) {
            const normRef = normalizeEmail(foundRefEmail);
            const rKey = makeUserKey(normRef);
            if (normRef && normRef !== email && rKey !== key) {
              referrerEmail = normRef;
              referrerKey = rKey;
            }
          }
        }

        const userId = generateUserId();
        const createdAtIso = new Date(now).toISOString();
        const devMap: Record<string, boolean> = Object.create(null);
        if (deviceId) devMap[deviceId] = true;
        user = {
          id: key,
          email,
          userId,
          country,
          countryCode: country,
          profileCountry: 'Bangladesh',
          status: 'active',
          active: true,
          banned: false,
          blocked: false,
          removed: false,
          deviceId,
          lastDeviceId: deviceId,
          deviceIds: devMap,
          verified: false,
          selfieVerified: false,
          nickname: String(fbUser.displayName || '').trim().slice(0, 24),
          referralCode: ownRef,
          referredBy: referrerKey,
          referredByEmail: referrerEmail,
          referredByCode: referrerKey ? incomingRefCode : '',
          referralCount: 0,
          qualifyingReferralCount: 0,
          referralBonusPending: 0,
          referralBonusEarned: 0,
          hadDeposit: false,
          bonusTurnoverRequired: 0,
          bonusTurnoverDone: 0,
          bonusTurnoverStartedAt: 0,
          countedTurnoverTradeIds: Object.create(null),
          created_at: createdAtIso,
          createdAt: now,
        };
        db.users[key] = user;
        db.referralCodes[ownRef] = { email, userKey: key, createdAt: now };

        if (referrerKey && db.users[referrerKey]) {
          db.users[referrerKey].referralCount = (Number(db.users[referrerKey].referralCount) || 0) + 1;
          db.referrals[key] = {
            referrerUid: referrerKey,
            referrerEmail,
            referredUid: key,
            referredEmail: email,
            referralCode: incomingRefCode,
            bonusPaid: false,
            bonusAmount: 0,
            qualifyingDepositId: '',
            createdAt: now,
            updatedAt: now,
          };
        }

        if (!db.balances[key]) {
          db.balances[key] = {
            liveBal: 0,
            demoBal: 10000,
            liveBalUpdatedAt: now,
            demoBalUpdatedAt: now,
            balanceUpdatedAt: now,
            adminCreditedAt: 0,
            source: 'google',
            updatedAt: now,
          };
        }
        if (!db.usersData[key]) {
          db.usersData[key] = {
            email,
            updated_at: createdAtIso,
            payload: {
              liveBal: db.balances[key].liveBal,
              demoBal: db.balances[key].demoBal,
              hadDeposit: false,
              bonusTurnoverRequired: 0,
              bonusTurnoverDone: 0,
              bonusTurnoverStartedAt: 0,
              wins: 0,
              losses: 0,
              userId,
              country,
              countryCode: country,
              transactions: [],
              closedTrades: [],
              verified: false,
              status: 'active',
              active: true,
              banned: false,
              blocked: false,
              removed: false,
              referralCode: ownRef,
              referredBy: referrerKey,
              referredByEmail: referrerEmail,
              referralCount: 0,
              qualifyingReferralCount: 0,
              referralBonusPending: 0,
              referralBonusEarned: 0,
              updatedAt: now,
            },
          };
        }
      } else if (deviceId) {
        user.lastDeviceId = deviceId;
        const devIds = user.deviceIds || Object.create(null);
        devIds[deviceId] = true;
        user.deviceIds = devIds;
      }

      saveDb();
      const bal = db.balances[key] || {
        liveBal: 0,
        demoBal: 10000,
        liveBalUpdatedAt: 0,
        demoBalUpdatedAt: 0,
        balanceUpdatedAt: 0,
        adminCreditedAt: 0,
        source: 'google',
      };
      const userToken = signSession({ role: 'user', email, key });
      setSessionCookie(res, req, 'qx_sess', userToken);

      const isAdmin = Boolean(fbUser.emailVerified === true && email === FIREBASE_ADMIN_EMAIL);
      let adminToken = '';
      if (isAdmin) {
        adminToken = signSession({ role: 'admin', email });
        setSessionCookie(res, req, 'qx_adm_sess', adminToken);
      }
      const fbTurnover = getUserTurnoverState(key);

      res.json({
        ok: true,
        email,
        userId: user.userId,
        blocked: Boolean(user.blocked || user.banned || user.status === 'banned'),
        liveBal: Number(bal.liveBal) || 0,
        demoBal: Number.isFinite(Number(bal.demoBal)) ? Number(bal.demoBal) : 10000,
        liveBalUpdatedAt: Number(bal.liveBalUpdatedAt) || 0,
        demoBalUpdatedAt: Number(bal.demoBalUpdatedAt) || 0,
        balanceUpdatedAt: Number(bal.balanceUpdatedAt) || 0,
        adminCreditedAt: Number(bal.adminCreditedAt) || 0,
        hadDeposit: hasUserApprovedDeposit(key),
        bonusTurnoverRequired: fbTurnover.required,
        bonusTurnoverDone: fbTurnover.done,
        bonusTurnoverStartedAt: fbTurnover.startedAt,
        referralCode: user.referralCode || '',
        referredBy: user.referredBy || '',
        referralCount: Number(user.referralCount) || 0,
        qualifyingReferralCount: Number(user.qualifyingReferralCount) || 0,
        referralBonusPending: Number(user.referralBonusPending) || 0,
        referralBonusEarned: Number(user.referralBonusEarned) || 0,
        token: userToken,
        isAdmin,
        adminToken,
      });
    } catch (err) {
      console.warn('[AUTH] Firebase token lookup error:', err);
      res.status(500).json({ ok: false, error: 'Could not verify Firebase session.' });
    }
  });

  app.post('/api/referral/apply', (req: Request, res: Response) => {
    const code = cleanReferralCode(req.body?.code);
    const email = normalizeEmail(req.body?.email);
    if (!code) {
      res.status(400).json({ ok: false, error: 'Enter a referral code first.' });
      return;
    }
    const entry = db.referralCodes[code];
    let ownerEmail = entry?.email || '';
    if (!ownerEmail) {
      const u = Object.values(db.users).find((x) => cleanReferralCode(x.referralCode) === code);
      if (u) ownerEmail = u.email;
    }
    if (!ownerEmail) {
      res.status(404).json({ ok: false, error: 'Referral code not found.' });
      return;
    }
    if (email && normalizeEmail(ownerEmail) === email) {
      res.status(400).json({ ok: false, error: 'You cannot use your own referral code.' });
      return;
    }
    res.json({ ok: true, code, valid: true, bonus: 2 });
  });

  app.get('/api/referral/stats', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const userKey = req.session?.key || (req.session?.email ? makeUserKey(req.session.email) : '');
    const user = userKey ? db.users[userKey] : undefined;
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }
    const refRecords = Object.values(db.referrals || {}).filter(
      (r) => String(r.referrerUid || '') === userKey || normalizeEmail(r.referrerEmail) === normalizeEmail(user.email),
    );
    const regCount = Math.max(Number(user.referralCount) || 0, refRecords.length);
    const qualCount = Math.max(
      Number(user.qualifyingReferralCount) || 0,
      refRecords.filter((r) => Boolean(r.bonusPaid)).length,
    );
    res.json({
      ok: true,
      referralCode: user.referralCode || '',
      referralCount: regCount,
      qualifyingReferralCount: qualCount,
      referralBonusPending: Math.round((Number(user.referralBonusPending) || 0) * 100) / 100,
      referralBonusEarned: Math.round((Number(user.referralBonusEarned) || 0) * 100) / 100,
      referrals: refRecords,
    });
  });

  app.post('/api/referral/claim', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const userKey = req.session?.key || (req.session?.email ? makeUserKey(req.session.email) : '');
    const user = userKey ? db.users[userKey] : undefined;
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }
    const pending = Math.round((Number(user.referralBonusPending) || 0) * 100) / 100;
    if (pending < 10) {
      res.status(400).json({
        ok: false,
        error: `Minimum $10.00 pending referral bonus required to claim (current $${pending.toFixed(2)}).`,
      });
      return;
    }
    const now = Date.now();
    const bal = db.balances[userKey] || {
      liveBal: 0,
      demoBal: 10000,
      liveBalUpdatedAt: now,
      demoBalUpdatedAt: now,
      balanceUpdatedAt: now,
      adminCreditedAt: 0,
      source: 'referral_claim',
      updatedAt: now,
    };
    const balBefore = Number(bal.liveBal) || 0;
    const balAfter = Math.round((balBefore + pending) * 100) / 100;
    bal.liveBal = balAfter;
    bal.liveBalUpdatedAt = now;
    bal.balanceUpdatedAt = now;
    bal.adminCreditedAt = now;
    bal.source = 'referral_claim';
    bal.updatedAt = now;
    db.balances[userKey] = bal;

    user.referralBonusPending = 0;
    user.referralBonusEarned = Math.round(((Number(user.referralBonusEarned) || 0) + pending) * 100) / 100;

    if (db.usersData[userKey]?.payload) {
      db.usersData[userKey].payload.liveBal = balAfter;
      db.usersData[userKey].payload.liveBalUpdatedAt = now;
      db.usersData[userKey].payload.balanceUpdatedAt = now;
      db.usersData[userKey].payload.referralBonusPending = 0;
      db.usersData[userKey].payload.referralBonusEarned = user.referralBonusEarned;
      db.usersData[userKey].payload.updatedAt = now;
    }

    const claimTxId = `REFCLAIM_${userKey}_${now}`;
    const claimTx: StoredTransaction = {
      id: claimTxId,
      historyId: makeHistoryId(),
      user_email: user.email,
      userEmail: user.email,
      user_id: user.userId || '',
      userId: user.userId || '',
      type: 'bonus',
      method: 'Referral Bonus Claim',
      amount: pending,
      status: 'approved',
      remark: `Claimed $${pending.toFixed(2)} referral bonus to Live Balance`,
      reason: 'referral_claim',
      account: 'live',
      accountLabel: 'Live Account',
      time: new Date(now).toLocaleString(),
      created_at: new Date(now).toISOString(),
      createdAt: now,
    };
    db.transactions[claimTxId] = claimTx;
    if (!db.userTransactions[userKey]) db.userTransactions[userKey] = Object.create(null);
    db.userTransactions[userKey][claimTxId] = claimTx;

    writeLedgerEntry({
      uid: userKey,
      email: user.email,
      type: 'referral_bonus',
      amount: pending,
      balanceBefore: balBefore,
      balanceAfter: balAfter,
      referenceId: claimTxId,
      remark: 'Claimed referral bonus into live balance',
    });

    saveDb();
    res.json({
      ok: true,
      claimedAmount: pending,
      liveBal: balAfter,
      referralBonusPending: 0,
      referralBonusEarned: user.referralBonusEarned,
      tx: claimTx,
      balance: bal,
    });
  });

  // ── TRANSACTIONS (DEPOSIT / WITHDRAWAL) ──
  app.post('/api/tx', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const txId = String(body.id || '').trim();
    if (!txId || !SAFE_TX_ID_RE.test(txId)) {
      res.status(400).json({ ok: false, error: 'Invalid transaction ID.' });
      return;
    }
    const rawEmail = normalizeEmail(body.user_email || body.userEmail || body.email || req.session?.email || '');
    if (!rawEmail) {
      res.status(400).json({ ok: false, error: 'User email is required.' });
      return;
    }
    const userKey = makeUserKey(rawEmail);
    if (req.session?.role !== 'admin' && req.session?.key !== userKey) {
      res.status(403).json({ ok: false, error: 'Cannot submit transactions for another user.' });
      return;
    }

    const tp = String(body.type || 'deposit').toLowerCase();
    const amount = Math.round(Math.max(0, Number(body.amount) || 0) * 100) / 100;
    const existingTx = db.transactions[txId] || db.deposits[txId] || db.withdrawals[txId];
    const limits = getServerPaymentLimits();

    if (!existingTx) {
      if (tp === 'deposit') {
        if (amount < limits.minDeposit || amount > limits.maxDeposit) {
          res.status(400).json({
            ok: false,
            error: `Deposit amount must be between $${limits.minDeposit.toFixed(2)} and $${limits.maxDeposit.toFixed(2)}.`,
          });
          return;
        }
        if (!String(body.txid || '').trim()) {
          res.status(400).json({ ok: false, error: 'Transaction ID is required.' });
          return;
        }
      } else if (tp === 'withdrawal') {
        if (amount < limits.minWithdraw || amount > limits.maxWithdraw) {
          res.status(400).json({
            ok: false,
            error: `Withdrawal amount must be between $${limits.minWithdraw.toFixed(2)} and $${limits.maxWithdraw.toFixed(2)}.`,
          });
          return;
        }
        if (!String(body.account || '').trim()) {
          res.status(400).json({ ok: false, error: 'Withdrawal account details are required.' });
          return;
        }
      }

      if (limits.requestCooldownSec > 0 && req.session?.role !== 'admin') {
        const userTxs = Object.values(db.userTransactions[userKey] || {});
        let latestMs = 0;
        for (const ut of userTxs) {
          if (ut && String(ut.type || '').toLowerCase() === tp) {
            const tMs = Number(ut.createdAt) || 0;
            if (tMs > latestMs) latestMs = tMs;
          }
        }
        const elapsedSec = Math.floor((Date.now() - latestMs) / 1000);
        if (latestMs > 0 && elapsedSec < limits.requestCooldownSec) {
          const waitLeft = Math.max(1, limits.requestCooldownSec - elapsedSec);
          res.status(429).json({
            ok: false,
            cooldownRemaining: waitLeft,
            error: `Please wait ${waitLeft}s before submitting another ${tp} request.`,
          });
          return;
        }
      }
    }

    if (tp === 'withdrawal' && !existingTx) {
      const tState = getUserTurnoverState(userKey);
      if (tState.locked) {
        res.status(400).json({
          ok: false,
          turnoverLocked: true,
          bonusTurnoverRequired: tState.required,
          bonusTurnoverDone: tState.done,
          remainingTurnover: tState.remaining,
          error: `Complete $${tState.required.toFixed(0)} trading turnover first ($${tState.remaining.toFixed(2)} remaining before withdrawal).`,
        });
        return;
      }
      const pendingWits = Object.values(db.userTransactions[userKey] || {}).reduce((acc, t) => {
        if (t && String(t.type || '').toLowerCase() === 'withdrawal' && String(t.status || '').toLowerCase() === 'pending') {
          return acc + (Number(t.amount) || 0);
        }
        return acc;
      }, 0);
      const curLive = Number(db.balances[userKey]?.liveBal ?? db.usersData[userKey]?.payload?.liveBal ?? 0) || 0;
      const availableLive = Math.max(0, Math.round((curLive - pendingWits) * 100) / 100);
      if (amount <= 0 || amount > availableLive + 0.001) {
        res.status(400).json({
          ok: false,
          error: `Insufficient available Live balance ($${availableLive.toFixed(2)} available after pending withdrawals).`,
        });
        return;
      }
    }

    const activeNoticePct = getActiveServerNoticeBonusPct(db.adminSettings);
    const rawBonusCode = String(body.bonus_code || body.bonusCode || '').trim();
    const optedOut = rawBonusCode === '__none__';
    let bonusAmount = Math.round(Math.max(0, Number(body.bonus_amount ?? body.bonusAmount) || 0) * 100) / 100;
    let bonusCode = rawBonusCode.slice(0, 40);
    let bonusName = String(body.bonus_name || body.bonusName || '').slice(0, 80);
    let bonusMode = String(body.bonus_mode || body.bonusMode || '').slice(0, 16);
    let bonusValue = Number(body.bonus_value ?? body.bonusValue) || 0;

    const firstDepositBonusAllowed =
      tp === 'deposit' &&
      !hasUserApprovedDeposit(userKey) &&
      !hasUserPendingBonusDeposit(userKey, txId);

    if (tp === 'deposit' && amount > 0 && !optedOut && firstDepositBonusAllowed && activeNoticePct > 0) {
      const expectedNoticeBonus = Math.round(((amount * activeNoticePct) / 100) * 100) / 100;
      if (bonusAmount <= 0) {
        bonusAmount = expectedNoticeBonus;
        bonusCode = bonusCode || `BONUS_${activeNoticePct}`;
        bonusName = bonusName || `${activeNoticePct}% Deposit Bonus`;
        bonusMode = 'percent';
        bonusValue = activeNoticePct;
      } else if (req.session?.role !== 'admin' && bonusAmount > expectedNoticeBonus) {
        bonusAmount = expectedNoticeBonus;
        bonusCode = `BONUS_${activeNoticePct}`;
        bonusName = `${activeNoticePct}% Deposit Bonus`;
        bonusMode = 'percent';
        bonusValue = activeNoticePct;
      }
    } else if (tp === 'deposit' && (optedOut || !firstDepositBonusAllowed)) {
      bonusAmount = 0;
      bonusCode = '__none__';
      bonusName = '';
      bonusMode = '';
      bonusValue = 0;
    }

    const creditedTotal =
      tp === 'deposit'
        ? Math.round((amount + bonusAmount) * 100) / 100
        : Math.round((Number(body.credited_total ?? body.creditedTotal) || amount + bonusAmount) * 100) / 100;
    // Use server timestamp rather than device clock
    const now = Date.now();

    const record: StoredTransaction = {
      id: txId,
      historyId: String(body.historyId || body.history_id || existingTx?.historyId || makeHistoryId()),
      user_email: rawEmail,
      userEmail: rawEmail,
      user_id: String(body.user_id || body.userId || db.users[userKey]?.userId || ''),
      userId: String(body.userId || body.user_id || db.users[userKey]?.userId || ''),
      type: tp,
      method: String(body.method || '').slice(0, 64),
      methodId: String(body.methodId || '').slice(0, 64),
      amount,
      txid: String(body.txid || '').slice(0, 100),
      account: tp === 'deposit' ? 'live' : String(body.account || '').slice(0, 120),
      accountLabel: tp === 'deposit' ? 'Live Account' : String(body.accountLabel || '').slice(0, 80),
      firstName: body.firstName ? String(body.firstName).slice(0, 60) : undefined,
      lastName: body.lastName ? String(body.lastName).slice(0, 60) : undefined,
      currency: String(body.currency || 'USD').slice(0, 12),
      // Pending requests must NEVER auto-approve from non-admin client payload
      status: existingTx ? existingTx.status : 'pending',
      bonus_amount: bonusAmount,
      bonusAmount,
      credited_total: creditedTotal,
      creditedTotal,
      bonus_code: bonusCode,
      bonus_name: bonusName,
      bonus_mode: bonusMode,
      bonus_value: bonusValue,
      proofImage: typeof body.proofImage === 'string' ? body.proofImage.slice(0, 3_000_000) : '',
      remark: String(body.remark || '').slice(0, 200),
      time: new Date(now).toLocaleString(),
      created_at: new Date(now).toISOString(),
      createdAt: now,
    };

    // Pending withdrawals do NOT change liveBal — balance changes only on admin approval
    if (tp === 'withdrawal') {
      db.withdrawals[txId] = record;
    } else if (tp === 'deposit') {
      db.deposits[txId] = record;
    }
    db.transactions[txId] = record;
    if (!db.userTransactions[userKey]) db.userTransactions[userKey] = Object.create(null);
    db.userTransactions[userKey][txId] = record;
    saveDb();
    res.json({ ok: true, tx: record, balance: db.balances[userKey] || null });
  });

  function handleAdminTxAction(
    req: AuthedRequest,
    res: Response,
    forcedStatus?: 'approved' | 'rejected',
    expectedType?: 'deposit' | 'withdrawal',
  ): void {
    const txId = String(req.body?.txId || req.body?.id || req.body?.depositId || req.body?.withdrawalId || '').trim();
    const status = forcedStatus || String(req.body?.status || '').toLowerCase();
    if (!txId || !SAFE_TX_ID_RE.test(txId) || (status !== 'approved' && status !== 'rejected')) {
      res.status(400).json({ ok: false, error: 'Invalid transaction action.' });
      return;
    }

    const tx =
      (expectedType === 'deposit' ? db.deposits[txId] : expectedType === 'withdrawal' ? db.withdrawals[txId] : undefined) ||
      db.transactions[txId] ||
      db.deposits[txId] ||
      db.withdrawals[txId];
    if (!tx) {
      res.status(404).json({ ok: false, error: 'Transaction not found.' });
      return;
    }
    const txType = String(tx.type || 'deposit').toLowerCase();
    if (expectedType && txType !== expectedType) {
      res.status(400).json({ ok: false, error: `Expected ${expectedType} request, received ${txType}.` });
      return;
    }

    const curStatus = String(tx.status || 'pending').toLowerCase();
    if (['approved', 'confirmed', 'success', 'rejected', 'failed'].includes(curStatus)) {
      res.status(409).json({ ok: false, error: `Request already processed (${curStatus})` });
      return;
    }

    const now = Date.now();
    const email = normalizeEmail(tx.user_email || tx.userEmail || '');
    const key = email ? makeUserKey(email) : '';
    const tp = txType;
    const amt = Math.round(Math.max(0, Number(tx.amount) || 0) * 100) / 100;
    const rawBonusAmt = Math.round(Math.max(0, Number(tx.bonus_amount ?? tx.bonusAmount) || 0) * 100) / 100;
    const alreadyHadDeposit = key ? hasUserApprovedDeposit(key) : false;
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
            : Number(tx.credited_total ?? tx.creditedTotal) || amt + effectiveBonusAmt
          : amt) * 100,
      ) / 100;

    if (key) {
      const bal = db.balances[key] || {
        liveBal: Number(db.usersData[key]?.payload?.liveBal) || 0,
        demoBal: Number.isFinite(Number(db.usersData[key]?.payload?.demoBal))
          ? Number(db.usersData[key]?.payload?.demoBal)
          : 10000,
        liveBalUpdatedAt: now,
        demoBalUpdatedAt: now,
        balanceUpdatedAt: now,
        adminCreditedAt: 0,
        source: 'admin',
        updatedAt: now,
        tradeOps: Object.create(null),
      };
      const tradeOps = bal.tradeOps || Object.create(null);
      bal.tradeOps = tradeOps;
      const deductedOnSubmit = Boolean(tradeOps[`withdraw_${txId}`]);
      const curLive = Math.round((Number(bal.liveBal) || 0) * 100) / 100;

      if (status === 'approved' && tp === 'withdrawal' && amt > 0 && !deductedOnSubmit) {
        if (curLive < amt) {
          res.status(400).json({
            ok: false,
            error: `Cannot approve withdrawal: requested $${amt.toFixed(2)} exceeds user's live balance ($${curLive.toFixed(2)}).`,
          });
          return;
        }
        const opKey = 'adm_wit_approve_' + txId.replace(/[^a-zA-Z0-9_\-]/g, '_');
        if (!tradeOps[opKey]) {
          const nextLive = Math.round((curLive - amt) * 100) / 100;
          bal.liveBal = nextLive;
          bal.liveBalUpdatedAt = now;
          bal.balanceUpdatedAt = now;
          bal.adminCreditedAt = now;
          bal.updatedAt = now;
          bal.source = 'admin';
          tradeOps[opKey] = { delta: -amt, acc: 'live', at: now, by: 'admin' };
          db.balances[key] = bal;
          writeLedgerEntry({
            uid: key,
            email,
            type: 'withdrawal',
            amount: amt,
            balanceBefore: curLive,
            balanceAfter: nextLive,
            referenceId: txId,
            remark: 'Withdrawal approved by admin',
          });
        }
      } else if (status === 'rejected' && tp === 'withdrawal' && amt > 0 && deductedOnSubmit) {
        // Legacy refund only if deducted on old client submit
        const opKey = 'adm_wit_refund_' + txId.replace(/[^a-zA-Z0-9_\-]/g, '_');
        if (!tradeOps[opKey]) {
          const nextLive = Math.round((curLive + amt) * 100) / 100;
          bal.liveBal = nextLive;
          bal.liveBalUpdatedAt = now;
          bal.balanceUpdatedAt = now;
          bal.adminCreditedAt = now;
          bal.updatedAt = now;
          bal.source = 'admin';
          tradeOps[opKey] = { delta: amt, acc: 'live', at: now, by: 'admin' };
          db.balances[key] = bal;
        }
      } else if (status === 'approved' && tp === 'deposit' && creditAmt > 0) {
        const opKey = 'adm_dep_' + txId.replace(/[^a-zA-Z0-9_\-]/g, '_');
        if (!tradeOps[opKey]) {
          const nextLive = Math.round((curLive + creditAmt) * 100) / 100;
          bal.liveBal = nextLive;
          bal.liveBalUpdatedAt = now;
          bal.balanceUpdatedAt = now;
          bal.adminCreditedAt = now;
          bal.updatedAt = now;
          bal.source = 'admin';
          tradeOps[opKey] = { delta: creditAmt, acc: 'live', at: now, by: 'admin' };
          db.balances[key] = bal;
          writeLedgerEntry({
            uid: key,
            email,
            type: 'deposit',
            amount: creditAmt,
            balanceBefore: curLive,
            balanceAfter: nextLive,
            referenceId: txId,
            remark: 'Deposit approved by admin',
          });
        }
      }

      const uRec = db.users[key];
      const prevUserData = db.usersData[key];
      const prevPayload = (prevUserData && prevUserData.payload) || Object.create(null);
      let nextTurnoverReq = Number(uRec?.bonusTurnoverRequired ?? prevPayload.bonusTurnoverRequired ?? 0) || 0;
      let nextTurnoverDone = Number(uRec?.bonusTurnoverDone ?? prevPayload.bonusTurnoverDone ?? 0) || 0;
      let nextTurnoverStartedAt = Number(uRec?.bonusTurnoverStartedAt ?? prevPayload.bonusTurnoverStartedAt ?? 0) || 0;

      if (status === 'approved' && tp === 'deposit') {
        if (uRec) uRec.hadDeposit = true;
        if (!alreadyHadDeposit && effectiveBonusAmt > 0) {
          nextTurnoverReq = 500;
          nextTurnoverDone = 0;
          nextTurnoverStartedAt = now;
          if (uRec) {
            uRec.bonusTurnoverRequired = nextTurnoverReq;
            uRec.bonusTurnoverDone = nextTurnoverDone;
            uRec.bonusTurnoverStartedAt = nextTurnoverStartedAt;
            uRec.countedTurnoverTradeIds = Object.create(null);
          }
        }
      }

      db.usersData[key] = {
        email: prevUserData?.email || email,
        updated_at: new Date(now).toISOString(),
        payload: {
          ...prevPayload,
          liveBal: bal.liveBal,
          demoBal: bal.demoBal,
          liveBalUpdatedAt: now,
          balanceUpdatedAt: now,
          adminCreditedAt: bal.adminCreditedAt || now,
          balanceSource: 'admin',
          hadDeposit: status === 'approved' && tp === 'deposit' ? true : Boolean(prevPayload.hadDeposit),
          bonusTurnoverRequired: nextTurnoverReq,
          bonusTurnoverDone: nextTurnoverDone,
          bonusTurnoverStartedAt: nextTurnoverStartedAt,
          updatedAt: now,
        },
      };
    }

    tx.status = status;
    tx.reviewedAt = now;
    tx.reviewedBy = req.session?.email || 'admin';
    if (status === 'approved' && tp === 'deposit') {
      (tx as unknown as Record<string, unknown>).approvedAmount = amt;
      if (alreadyHadDeposit && rawBonusAmt > 0) {
        tx.bonus_amount = 0;
        tx.bonusAmount = 0;
        tx.credited_total = amt;
        tx.creditedTotal = amt;
        tx.bonus_code = '__none__';
        tx.bonus_name = '';
        tx.bonus_mode = '';
        tx.bonus_value = 0;
      }
    }
    db.transactions[txId] = tx;
    if (tp === 'deposit') db.deposits[txId] = tx;
    if (tp === 'withdrawal') db.withdrawals[txId] = tx;
    if (key) {
      if (!db.userTransactions[key]) db.userTransactions[key] = Object.create(null);
      db.userTransactions[key][txId] = { ...tx };
      if (status === 'approved' && tp === 'deposit' && email) {
        creditReferralRewardForFirstDeposit(email, txId, amt);
      }
    }

    saveDb();
    res.json({
      ok: true,
      tx,
      balance: key ? db.balances[key] || null : null,
      turnover: key ? getUserTurnoverState(key) : null,
    });
  }

  app.post('/api/admin/tx-action', requireAdmin, (req: AuthedRequest, res: Response) => {
    handleAdminTxAction(req, res);
  });
  app.post('/api/deposits/approve', requireAdmin, (req: AuthedRequest, res: Response) => {
    handleAdminTxAction(req, res, 'approved', 'deposit');
  });
  app.post('/api/deposits/reject', requireAdmin, (req: AuthedRequest, res: Response) => {
    handleAdminTxAction(req, res, 'rejected', 'deposit');
  });
  app.post('/api/withdrawals/approve', requireAdmin, (req: AuthedRequest, res: Response) => {
    handleAdminTxAction(req, res, 'approved', 'withdrawal');
  });
  app.post('/api/withdrawals/reject', requireAdmin, (req: AuthedRequest, res: Response) => {
    handleAdminTxAction(req, res, 'rejected', 'withdrawal');
  });

  app.post('/api/admin/user-action', requireAdmin, (req: AuthedRequest, res: Response) => {
    const key = String(req.body?.key || '').trim();
    const action = String(req.body?.action || '').trim().toLowerCase();
    if (!key || !SAFE_KEY_RE.test(key) || isBlockedKey(key)) {
      res.status(400).json({ ok: false, error: 'Invalid user key.' });
      return;
    }
    const user = db.users[key];
    const now = Date.now();
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }

    if (action === 'ban' || action === 'unban') {
      const ban = action === 'ban';
      user.banned = ban;
      user.blocked = ban;
      user.active = !ban;
      user.status = ban ? 'banned' : 'active';
      user.bannedAt = ban ? now : 0;
      if (db.usersData[key]?.payload) {
        db.usersData[key].payload.blocked = ban;
        db.usersData[key].payload.status = user.status;
      }
    } else if (action === 'remove') {
      user.removed = true;
      user.banned = true;
      user.blocked = true;
      user.active = false;
      user.status = 'removed';
      user.removedAt = now;
      user.removedBy = 'limonabc123';
      if (db.usersData[key]?.payload) {
        db.usersData[key].payload.removed = true;
        db.usersData[key].payload.blocked = true;
        db.usersData[key].payload.status = 'removed';
        db.usersData[key].payload.removedAt = now;
      }
      const devIds = new Set<string>();
      if (user.deviceId) devIds.add(String(user.deviceId));
      if (user.lastDeviceId) devIds.add(String(user.lastDeviceId));
      if (user.deviceIds) Object.keys(user.deviceIds).forEach((d) => d && devIds.add(d));
      devIds.forEach((did) => {
        if (!isBlockedKey(did)) {
          db.removedDevices[did] = {
            locked: true,
            reason: 'account_removed',
            email: user.email,
            userKey: key,
            removedAt: now,
          };
        }
      });
    } else if (action === 'restore') {
      user.removed = false;
      user.banned = false;
      user.blocked = false;
      user.active = true;
      user.status = 'active';
      user.removedAt = 0;
      if (db.usersData[key]?.payload) {
        db.usersData[key].payload.removed = false;
        db.usersData[key].payload.blocked = false;
        db.usersData[key].payload.status = 'active';
      }
      const devIds = new Set<string>();
      if (user.deviceId) devIds.add(String(user.deviceId));
      if (user.lastDeviceId) devIds.add(String(user.lastDeviceId));
      if (user.deviceIds) Object.keys(user.deviceIds).forEach((d) => d && devIds.add(d));
      devIds.forEach((did) => {
        delete db.removedDevices[did];
      });
    } else if (action === 'balance') {
      const nextLive = Number(req.body?.liveBal);
      const nextDemo = Number(req.body?.demoBal);
      const bal = db.balances[key] || {
        liveBal: 0,
        demoBal: 10000,
        liveBalUpdatedAt: now,
        demoBalUpdatedAt: now,
        balanceUpdatedAt: now,
        source: 'admin',
        updatedAt: now,
      };
      if (Number.isFinite(nextLive) && nextLive >= 0) {
        bal.liveBal = Math.round(nextLive * 100) / 100;
        bal.liveBalUpdatedAt = now;
        bal.adminCreditedAt = now;
      }
      if (Number.isFinite(nextDemo) && nextDemo >= 0) {
        bal.demoBal = Math.round(nextDemo * 100) / 100;
        bal.demoBalUpdatedAt = now;
      }
      bal.balanceUpdatedAt = now;
      bal.updatedAt = now;
      bal.source = 'admin';
      db.balances[key] = bal;
      const prevUserData = db.usersData[key];
      const prevPayload = (prevUserData && prevUserData.payload) || Object.create(null);
      db.usersData[key] = {
        email: prevUserData?.email || user.email,
        updated_at: new Date(now).toISOString(),
        payload: {
          ...prevPayload,
          liveBal: bal.liveBal,
          demoBal: bal.demoBal,
          liveBalUpdatedAt: bal.liveBalUpdatedAt,
          demoBalUpdatedAt: bal.demoBalUpdatedAt,
          balanceUpdatedAt: now,
          adminCreditedAt: Number(bal.adminCreditedAt || 0),
          balanceSource: 'admin',
          updatedAt: now,
        },
      };
    } else {
      res.status(400).json({ ok: false, error: 'Unsupported action.' });
      return;
    }

    saveDb();
    res.json({ ok: true, user: sanitizeUserForClient(user), balance: db.balances[key] || null });
  });

  // ── USER SYNC ──
  app.get('/api/user/:key', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const key = String(req.params.key || '').trim();
    if (!key || !SAFE_KEY_RE.test(key) || isBlockedKey(key)) {
      res.status(400).json({ ok: false, error: 'Invalid user key.' });
      return;
    }
    if (req.session?.role !== 'admin' && req.session?.key !== key) {
      res.status(403).json({ ok: false, error: 'Access denied.' });
      return;
    }
    const user = db.users[key];
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }
    const txs = Object.values(db.userTransactions[key] || {}).sort(
      (a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0),
    );
    const tState = getUserTurnoverState(key);
    const hadDep = hasUserApprovedDeposit(key);
    const safeUser = sanitizeUserForClient(user);
    safeUser.hadDeposit = hadDep;
    safeUser.bonusTurnoverRequired = tState.required;
    safeUser.bonusTurnoverDone = tState.done;
    safeUser.bonusTurnoverStartedAt = tState.startedAt;
    res.json({
      ok: true,
      user: safeUser,
      userData: db.usersData[key] || null,
      balance: db.balances[key] || null,
      transactions: txs,
      turnover: tState,
      adminSettings: db.adminSettings,
    });
  });

  app.post('/api/user/:key/sync', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const key = String(req.params.key || '').trim();
    if (!key || !SAFE_KEY_RE.test(key) || isBlockedKey(key)) {
      res.status(400).json({ ok: false, error: 'Invalid user key.' });
      return;
    }
    if (req.session?.role !== 'admin' && req.session?.key !== key) {
      res.status(403).json({ ok: false, error: 'Access denied.' });
      return;
    }
    const user = db.users[key];
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const now = Date.now();
    const curBal = db.balances[key] || {
      liveBal: 0,
      demoBal: 10000,
      liveBalUpdatedAt: 0,
      demoBalUpdatedAt: 0,
      balanceUpdatedAt: 0,
      adminCreditedAt: 0,
      source: 'user',
      updatedAt: now,
    };

    // Security guarantee: liveBal is NEVER directly writable by non-admin clients via /sync.
    // Demo balance remains freely editable for demo trading.
    if (req.session?.role === 'admin' && Number.isFinite(Number(body.liveBal)) && Number(body.liveBal) >= 0) {
      curBal.liveBal = Math.round(Number(body.liveBal) * 100) / 100;
      curBal.liveBalUpdatedAt = Number(body.liveBalUpdatedAt) || now;
      curBal.balanceUpdatedAt = Math.max(curBal.balanceUpdatedAt, curBal.liveBalUpdatedAt);
      curBal.adminCreditedAt = now;
      curBal.source = 'admin';
    }
    if (Number.isFinite(Number(body.demoBal)) && Number(body.demoBal) >= 0) {
      const demoTs = Number(body.demoBalUpdatedAt) || 0;
      const srvDemoTs = Number(curBal.demoBalUpdatedAt || 0);
      if (demoTs > srvDemoTs || (demoTs === 0 && srvDemoTs === 0 && Number(body.demoBal) !== Number(curBal.demoBal))) {
        curBal.demoBal = Math.round(Number(body.demoBal) * 100) / 100;
        curBal.demoBalUpdatedAt = demoTs || now;
      }
    }
    curBal.updatedAt = now;
    db.balances[key] = curBal;

    if (body.nickname !== undefined) user.nickname = String(body.nickname || '').trim().slice(0, 24);
    if (body.profileFname !== undefined) user.profileFname = String(body.profileFname || '').slice(0, 80);
    if (body.profileLname !== undefined) user.profileLname = String(body.profileLname || '').slice(0, 80);
    if (body.profileCountry !== undefined) user.profileCountry = String(body.profileCountry || '').slice(0, 80);
    if (body.profileDob !== undefined) user.profileDob = String(body.profileDob || '').slice(0, 32);
    if (body.profileAddress !== undefined) user.profileAddress = String(body.profileAddress || '').slice(0, 200);
    if (body.profileAvatar !== undefined) user.profileAvatar = String(body.profileAvatar || '').slice(0, 500_000);
    if (body.verified === true) user.verified = true;
    if (body.selfieVerified === true) user.selfieVerified = true;
    if (Number.isFinite(Number(body.profileUpdatedAt))) {
      user.profileUpdatedAt = Math.max(Number(user.profileUpdatedAt) || 0, Number(body.profileUpdatedAt));
    }

    const prevPayload = db.usersData[key]?.payload || Object.create(null);
    const incomingAcc = body.selectedAcc === 'demo' ? 'demo' : body.selectedAcc === 'live' ? 'live' : '';
    const incomingAccTs = Number(body.selectedAccUpdatedAt) || 0;
    const prevAccTs = Number(prevPayload.selectedAccUpdatedAt || 0);
    const nextAcc =
      incomingAcc && incomingAccTs >= prevAccTs
        ? incomingAcc
        : prevPayload.selectedAcc === 'demo' || prevPayload.selectedAcc === 'live'
          ? String(prevPayload.selectedAcc)
          : incomingAcc || 'live';
    const nextAccTs = incomingAcc && incomingAccTs >= prevAccTs ? incomingAccTs : prevAccTs;

    const sanitizeTradeRec = (t: unknown, isOpen: boolean): Record<string, unknown> | null => {
      if (!t || typeof t !== 'object') return null;
      const r = t as Record<string, unknown>;
      if (r.id === undefined || r.id === null || String(r.id).trim() === '') return null;
      const acc = r.acc === 'demo' || r.isDemo === true ? 'demo' : 'live';
      const rawStatus = String(r.status || (isOpen ? 'open' : 'loss')).toLowerCase();
      const status = isOpen
        ? 'open'
        : rawStatus === 'win' || rawStatus === 'loss' || rawStatus === 'cancelled'
          ? rawStatus
          : 'loss';
      const endTime = Number(r.endTime) || 0;
      const endTimeMs = Number(r.endTimeMs) || (endTime > 0 ? endTime * 1000 : 0);
      const openedAtMs = Number(r.openedAtMs ?? r.opened_at_ms) || 0;
      const closedAtMs = Number(r.closedAtMs ?? r.closed_at_ms) || 0;
      return {
        id: String(r.id).slice(0, 64),
        dir: r.dir === 'up' || r.dir === 'down' ? r.dir : r.direction === 'up' || r.direction === 'down' ? r.direction : '',
        acc,
        isDemo: acc === 'demo',
        amount: Number(r.amount) || 0,
        price: Number(r.price ?? r.entryPrice ?? r.entry_price) || 0,
        entryPrice: Number(r.entryPrice ?? r.price ?? r.entry_price) || 0,
        closePrice: Number(r.closePrice ?? r.close_price) || 0,
        asset: String(r.asset || '').slice(0, 80),
        pay: Number(r.pay ?? r.payout) || 0,
        status,
        profit: Number(r.profit ?? r.profit_loss) || 0,
        payoutReturn: Number(r.payoutReturn) || 0,
        refundAmount: Number(r.refundAmount ?? r.refund_amount) || 0,
        cancelRefundRate: Number(r.cancelRefundRate ?? r.cancel_refund_rate) || 0,
        cancelled: Boolean(r.cancelled || status === 'cancelled'),
        userEmail: String(r.userEmail || r.user_email || user.email || '').slice(0, 120),
        openedAt: String(r.openedAt || '').slice(0, 48),
        openedAtMs,
        closedAt: String(r.closedAt || '').slice(0, 48),
        closedAtMs,
        closedDate: String(r.closedDate || r.closed_date || '').slice(0, 48),
        timeframe: String(r.timeframe || '1m').slice(0, 16),
        entryCandleTime: Number(r.entryCandleTime) || 0,
        endTime,
        endTimeMs,
        durationSec: Number(r.durationSec) || 0,
        openTime: Number(r.openTime) || 0,
      };
    };

    const cancelledSet = new Set<string>();
    if (Array.isArray(prevPayload.cancelledTradeIds)) {
      for (const cid of prevPayload.cancelledTradeIds) {
        if (cid !== undefined && cid !== null && String(cid).trim()) cancelledSet.add(String(cid).slice(0, 64));
      }
    }
    if (Array.isArray(body.cancelledTradeIds)) {
      for (const cid of body.cancelledTradeIds) {
        if (cid !== undefined && cid !== null && String(cid).trim()) cancelledSet.add(String(cid).slice(0, 64));
      }
    }

    const fiveDaysAgoMs = now - 5 * 24 * 60 * 60 * 1000;
    const closedMap = new Map<string, Record<string, unknown>>();
    const ingestClosed = (arr: unknown) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        const clean = sanitizeTradeRec(item, false);
        if (!clean) continue;
        const tMs = Number(clean.closedAtMs || 0) || Number(clean.openedAtMs || 0);
        if (tMs > 0 && tMs < fiveDaysAgoMs) continue;
        const cid = String(clean.id);
        if (clean.status === 'cancelled') cancelledSet.add(cid);
        const existing = closedMap.get(cid);
        if (!existing || Number(clean.closedAtMs || 0) >= Number(existing.closedAtMs || 0)) {
          closedMap.set(cid, existing ? { ...existing, ...clean } : clean);
        }
      }
    };
    ingestClosed(prevPayload.closedTrades);
    ingestClosed(body.closedTrades);
    const mergedClosedTrades = Array.from(closedMap.values())
      .sort((a, b) => (Number(b.closedAtMs || 0) || Number(b.openedAtMs || 0)) - (Number(a.closedAtMs || 0) || Number(a.openedAtMs || 0)))
      .slice(0, 200);
    const closedIdSet = new Set<string>(mergedClosedTrades.map((t) => String(t.id)));

    const incomingTradesTs = Number(body.tradesUpdatedAt) || 0;
    const prevTradesTs = Number(prevPayload.tradesUpdatedAt) || 0;
    const rawOpenSource =
      Array.isArray(body.openTrades) && incomingTradesTs >= prevTradesTs
        ? body.openTrades
        : Array.isArray(prevPayload.openTrades)
          ? prevPayload.openTrades
          : Array.isArray(body.openTrades)
            ? body.openTrades
            : [];
    const openMap = new Map<string, Record<string, unknown>>();
    for (const item of rawOpenSource) {
      const clean = sanitizeTradeRec(item, true);
      if (!clean) continue;
      const oid = String(clean.id);
      if (closedIdSet.has(oid) || cancelledSet.has(oid)) continue;
      const deadline = Number(clean.endTimeMs || 0) || (Number(clean.endTime || 0) * 1000);
      if (deadline > 0 && deadline < now - 24 * 60 * 60 * 1000) continue;
      openMap.set(oid, clean);
    }
    const mergedOpenTrades = Array.from(openMap.values()).slice(0, 100);
    const mergedCancelledIds = Array.from(cancelledSet).slice(0, 100);
    const nextTradesTs = Math.max(prevTradesTs, incomingTradesTs);

    let nextDailyAnalytics = prevPayload.dailyAnalytics || null;
    if (body.dailyAnalytics && typeof body.dailyAnalytics === 'object' && body.dailyAnalytics.date) {
      const incDa = body.dailyAnalytics as Record<string, unknown>;
      const prevDa =
        prevPayload.dailyAnalytics && typeof prevPayload.dailyAnalytics === 'object'
          ? (prevPayload.dailyAnalytics as Record<string, unknown>)
          : null;
      if (!prevDa || String(incDa.date) > String(prevDa.date || '')) {
        nextDailyAnalytics = incDa;
      } else if (String(incDa.date) === String(prevDa.date)) {
        if (Number(incDa.entries || 0) >= Number(prevDa.entries || 0)) {
          nextDailyAnalytics = incDa;
        }
      }
    }

    const nextWins = Math.max(
      Number(prevPayload.wins) || 0,
      Number.isFinite(Number(body.wins)) ? Number(body.wins) : 0,
    );
    const nextLosses = Math.max(
      Number(prevPayload.losses) || 0,
      Number.isFinite(Number(body.losses)) ? Number(body.losses) : 0,
    );

    const curTurnoverState = getUserTurnoverState(key);
    if (curTurnoverState.required > 0) {
      const countedMap = user.countedTurnoverTradeIds || Object.create(null);
      user.countedTurnoverTradeIds = countedMap;
      let addedTurnover = 0;
      for (const ct of mergedClosedTrades) {
        const tid = String(ct.id || '');
        if (!tid || countedMap[tid]) continue;
        if (ct.acc === 'demo' || ct.isDemo === true) continue;
        const st = String(ct.status || '').toLowerCase();
        if (st !== 'win' && st !== 'loss' && st !== 'won' && st !== 'lost') continue;
        const amt = Math.max(0, Number(ct.amount) || 0);
        if (!(amt > 0)) continue;
        const tMs = Number(ct.openedAtMs || ct.closedAtMs || 0);
        if (curTurnoverState.startedAt > 0 && tMs > 0 && tMs < curTurnoverState.startedAt - 5000) continue;
        countedMap[tid] = Math.round(amt * 100) / 100;
        addedTurnover += amt;
      }
      if (addedTurnover > 0) {
        user.bonusTurnoverDone =
          Math.round((Math.max(Number(user.bonusTurnoverDone) || 0, curTurnoverState.done) + addedTurnover) * 100) /
          100;
      }
      user.bonusTurnoverRequired = curTurnoverState.required;
      if (curTurnoverState.startedAt > 0 && !user.bonusTurnoverStartedAt) {
        user.bonusTurnoverStartedAt = curTurnoverState.startedAt;
      }
    }
    const finalTurnover = getUserTurnoverState(key);
    const hadDep = hasUserApprovedDeposit(key);
    user.hadDeposit = hadDep;

    db.usersData[key] = {
      email: user.email,
      updated_at: new Date(now).toISOString(),
      payload: {
        ...prevPayload,
        liveBal: curBal.liveBal,
        demoBal: curBal.demoBal,
        liveBalUpdatedAt: curBal.liveBalUpdatedAt,
        demoBalUpdatedAt: curBal.demoBalUpdatedAt,
        balanceUpdatedAt: curBal.balanceUpdatedAt,
        adminCreditedAt: Number(curBal.adminCreditedAt || 0),
        balanceSource: curBal.source || 'user',
        selectedAcc: nextAcc,
        selectedAccUpdatedAt: nextAccTs,
        wins: nextWins,
        losses: nextLosses,
        openTrades: mergedOpenTrades,
        closedTrades: mergedClosedTrades,
        cancelledTradeIds: mergedCancelledIds,
        dailyAnalytics: nextDailyAnalytics,
        tradesUpdatedAt: nextTradesTs,
        hadDeposit: hadDep,
        bonusTurnoverRequired: finalTurnover.required,
        bonusTurnoverDone: finalTurnover.done,
        bonusTurnoverStartedAt: finalTurnover.startedAt,
        nickname: user.nickname || '',
        verified: Boolean(user.verified),
        selfieVerified: Boolean(user.selfieVerified),
        updatedAt: now,
      },
    };

    saveDb();
    res.json({
      ok: true,
      balance: curBal,
      turnover: finalTurnover,
      user: sanitizeUserForClient(user),
      userData: db.usersData[key],
    });
  });

  // Server-authoritative live trade balance mutations (stake / settle / cancel)
  app.post('/api/trade/live', requireUserOrAdmin, (req: AuthedRequest, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const action = String(body.action || '').toLowerCase();
    const tradeId = String(body.tradeId || '').trim();
    const rawEmail = normalizeEmail(body.email || req.session?.email || '');
    const key = req.session?.key || (rawEmail ? makeUserKey(rawEmail) : '');
    if (!key || !SAFE_KEY_RE.test(key) || !tradeId || !SAFE_TX_ID_RE.test(tradeId)) {
      res.status(400).json({ ok: false, error: 'Invalid trade request.' });
      return;
    }
    if (req.session?.role !== 'admin' && req.session?.key !== key) {
      res.status(403).json({ ok: false, error: 'Access denied.' });
      return;
    }
    const user = db.users[key];
    if (!user) {
      res.status(404).json({ ok: false, error: 'User not found.' });
      return;
    }
    const now = Date.now();
    const curBal = db.balances[key] || {
      liveBal: 0,
      demoBal: 10000,
      liveBalUpdatedAt: now,
      demoBalUpdatedAt: now,
      balanceUpdatedAt: now,
      source: 'trade',
      updatedAt: now,
      tradeOps: Object.create(null),
    };
    const tradeOps = curBal.tradeOps || Object.create(null);
    curBal.tradeOps = tradeOps;
    const curLive = Math.round((Number(curBal.liveBal) || 0) * 100) / 100;

    if (action === 'enter') {
      const amount = Math.round((Number(body.amount) || 0) * 100) / 100;
      const enterKey = `trade_enter_${tradeId}`;
      if (tradeOps[enterKey]) {
        res.json({ ok: true, liveBal: curLive, balance: curBal, idempotent: true });
        return;
      }
      if (amount <= 0 || amount > 1_000_000 || amount > curLive + 0.001) {
        res.status(400).json({ ok: false, error: 'Insufficient live balance for this trade.' });
        return;
      }
      const nextLive = Math.round((curLive - amount) * 100) / 100;
      curBal.liveBal = nextLive;
      curBal.liveBalUpdatedAt = now;
      curBal.balanceUpdatedAt = now;
      curBal.updatedAt = now;
      tradeOps[enterKey] = { delta: -amount, amount, acc: 'live', at: now };
      db.balances[key] = curBal;
      if (db.usersData[key]?.payload) {
        db.usersData[key].payload.liveBal = nextLive;
        db.usersData[key].payload.liveBalUpdatedAt = now;
        db.usersData[key].payload.balanceUpdatedAt = now;
      }
      saveDb();
      res.json({ ok: true, liveBal: nextLive, balance: curBal });
      return;
    }

    if (action === 'settle' || action === 'cancel') {
      const enterOp = tradeOps[`trade_enter_${tradeId}`] as { amount?: number } | undefined;
      const settleKey = `trade_settle_${tradeId}`;
      if (tradeOps[settleKey]) {
        res.json({ ok: true, liveBal: curLive, balance: curBal, idempotent: true });
        return;
      }
      const origStake = enterOp ? Math.max(0, Number(enterOp.amount) || 0) : Math.max(0, Number(body.amount) || 0);
      const payPct = Math.max(0, Math.min(100, Number(body.pay) || 88));
      const status = String(body.status || 'loss').toLowerCase();
      let credit = 0;
      if (action === 'cancel' || status === 'cancelled') {
        const reqRefund = Number(body.refundAmount);
        credit = Number.isFinite(reqRefund)
          ? Math.max(0, Math.min(origStake, Math.round(reqRefund * 100) / 100))
          : Math.round(origStake * 0.9 * 100) / 100;
      } else if (status === 'win' || status === 'won') {
        credit = Math.round((origStake + (origStake * payPct) / 100) * 100) / 100;
      } else if (status === 'draw') {
        credit = origStake;
      }

      const nextLive = Math.round((curLive + credit) * 100) / 100;
      curBal.liveBal = nextLive;
      curBal.liveBalUpdatedAt = now;
      curBal.balanceUpdatedAt = now;
      curBal.updatedAt = now;
      tradeOps[settleKey] = { delta: credit, status, acc: 'live', at: now };
      db.balances[key] = curBal;
      if (db.usersData[key]?.payload) {
        db.usersData[key].payload.liveBal = nextLive;
        db.usersData[key].payload.liveBalUpdatedAt = now;
        db.usersData[key].payload.balanceUpdatedAt = now;
      }
      if (credit > 0 || status === 'loss' || status === 'lost') {
        writeLedgerEntry({
          uid: key,
          email: user.email,
          type: status === 'win' || status === 'won' ? 'trade_win' : 'trade_loss',
          amount: credit > 0 ? credit : origStake,
          balanceBefore: curLive,
          balanceAfter: nextLive,
          referenceId: tradeId,
          remark: `Live trade ${action === 'cancel' ? 'cancelled' : status}`,
        });
      }
      saveDb();
      res.json({ ok: true, liveBal: nextLive, credit, balance: curBal });
      return;
    }

    res.status(400).json({ ok: false, error: 'Unsupported trade action.' });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found.' });
  });

  app.use('/api', (_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (!res.headersSent) {
      res.status(500).json({ ok: false, error: 'Server error. Please try again.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    app.use((req: Request, res: Response, next: NextFunction) => {
      const urlPath = req.path || '/';
      if (
        urlPath === '/' ||
        urlPath.endsWith('index.html') ||
        urlPath.startsWith('/scripts/') ||
        (req.headers.accept && req.headers.accept.includes('text/html'))
      ) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
      next();
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.includes(`${path.sep}scripts${path.sep}`)) {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      }),
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Quotex server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('[SERVER] Fatal startup error:', err);
  process.exit(1);
});
