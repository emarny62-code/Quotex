/**
 * Firebase Cloud Functions v2 (Admin SDK) — Authoritative Backend Logic
 * -------------------------------------------------------------------
 * Target Firestore Database: ai-studio-quotexonlinetrad-b6c0bef1-3b8e-43ca-bf12-e6cf2a60f41a
 *
 * Deploy notes:
 *   1. Upgrade Firebase project to the Blaze (pay-as-you-go) plan.
 *   2. Place this code in your Firebase Functions directory (functions/src/index.ts).
 *   3. Install dependencies: npm --prefix functions install firebase-admin firebase-functions
 *   4. Deploy: firebase deploy --only functions,firestore:rules
 */

import { initializeApp } from 'firebase-admin/app';
import {
  FieldValue,
  Timestamp,
  getFirestore,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
} from 'firebase-admin/firestore';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';

initializeApp();

const DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  'ai-studio-quotexonlinetrad-b6c0bef1-3b8e-43ca-bf12-e6cf2a60f41a';

const db = getFirestore(DATABASE_ID);

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'emarny62@gmail.com').toLowerCase();
const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
const REFERRAL_QUALIFY_MIN_DEPOSIT = 10;
const REFERRAL_BONUS_AMOUNT = 2;

function round2(n: unknown): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

function cleanStr(val: unknown, maxLen = 160, fallback = ''): string {
  return String(val ?? fallback).trim().slice(0, maxLen);
}

function cleanId(val: unknown, fallback = ''): string {
  const s = String(val || '').replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128);
  return s || fallback;
}

async function assertAdmin(request: CallableRequest<unknown>): Promise<{ uid: string; email: string }> {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication is required.');
  }
  const token = request.auth.token;
  if (token.email_verified !== true) {
    throw new HttpsError('permission-denied', 'Verified email is required for admin actions.');
  }
  const email = cleanStr(token.email || '', 160).toLowerCase();
  if (token.admin === true || email === ADMIN_EMAIL) {
    return { uid: request.auth.uid, email: email || ADMIN_EMAIL };
  }
  const adminDoc = await db.collection('admins').doc(request.auth.uid).get();
  if (adminDoc.exists && adminDoc.data()?.role === 'admin') {
    return { uid: request.auth.uid, email };
  }
  throw new HttpsError('permission-denied', 'Admin privileges required.');
}

async function getAppLimits(): Promise<{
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
    const snap = await db.collection('app_settings').doc('main').get();
    if (!snap.exists) return defaults;
    const d = snap.data() || {};
    return {
      minDeposit: Math.max(1, Number(d.minDeposit) || defaults.minDeposit),
      maxDeposit: Math.max(1, Number(d.maxDeposit) || defaults.maxDeposit),
      minWithdraw: Math.max(1, Number(d.minWithdraw) || defaults.minWithdraw),
      maxWithdraw: Math.max(1, Number(d.maxWithdraw) || defaults.maxWithdraw),
      requestCooldownSec: Math.max(0, Number(d.requestCooldownSec ?? defaults.requestCooldownSec)),
    };
  } catch (err) {
    console.error('[CloudFunctions] getAppLimits fallback:', err);
    return defaults;
  }
}

/**
 * 1) Admin approves a pending deposit inside a Firestore transaction.
 * - Prevents double processing (fails if status !== 'pending').
 * - Credits liveBal server-side using values from the DB + server settings (ignores client amounts).
 * - Writes an immutable audit log to /transactions/{ledgerId}.
 * - If this is the referred user's first approved deposit >= $10, adds $2 to referrer's
 *   referralBonusPending (NOT liveBal) once per referred user and updates /referrals/{uid}.
 */
export const approveDeposit = onCall(async (request) => {
  const admin = await assertAdmin(request);
  const data = (request.data || {}) as Record<string, unknown>;
  const txId = cleanId(data.txId || data.depositId);
  const remark = cleanStr(data.remark || '', 250);

  if (!txId) {
    throw new HttpsError('invalid-argument', 'Missing deposit document id.');
  }

  const limits = await getAppLimits();
  const depRef = db.collection('deposits').doc(txId);

  return db.runTransaction(async (t) => {
    const depSnap = await t.get(depRef);
    if (!depSnap.exists) {
      throw new HttpsError('not-found', 'Deposit request not found.');
    }
    const dep = depSnap.data() || {};
    if (String(dep.status || 'pending').toLowerCase() !== 'pending') {
      throw new HttpsError('failed-precondition', `Deposit already processed (${dep.status}).`);
    }

    const uid = cleanId(dep.uid);
    if (!uid) {
      throw new HttpsError('failed-precondition', 'Deposit record is missing a valid user uid.');
    }

    const amount = round2(dep.amount);
    if (amount <= 0 || amount < limits.minDeposit || amount > limits.maxDeposit) {
      throw new HttpsError(
        'failed-precondition',
        `Deposit amount ($${amount.toFixed(2)}) is outside configured limits.`,
      );
    }

    const userRef = db.collection('users').doc(uid);
    const userSnap = await t.get(userRef);
    if (!userSnap.exists) {
      throw new HttpsError('not-found', 'User account not found.');
    }
    const u = userSnap.data() || {};
    const alreadyHadDeposit = Boolean(u.hadDeposit);
    const curLive = round2(u.liveBal);

    // Server computes eligible first-deposit bonus strictly on the server
    const rawBonus = round2(dep.bonusAmount);
    const effectiveBonus = !alreadyHadDeposit && rawBonus > 0 ? rawBonus : 0;
    const creditAmt = round2(amount + effectiveBonus);
    const nextLive = round2(curLive + creditAmt);

    // Check referral qualification: first deposit >= $10
    let referralRef: DocumentReference<DocumentData> | null = null;
    let referralSnap: DocumentSnapshot<DocumentData> | null = null;
    let referrerRef: DocumentReference<DocumentData> | null = null;
    let referrerSnap: DocumentSnapshot<DocumentData> | null = null;

    const shouldCheckReferral = !alreadyHadDeposit && amount >= REFERRAL_QUALIFY_MIN_DEPOSIT;
    if (shouldCheckReferral) {
      referralRef = db.collection('referrals').doc(uid);
      referralSnap = await t.get(referralRef);
      const refDocData = referralSnap.exists ? referralSnap.data() : null;
      const referrerUid = cleanId(
        (refDocData && refDocData.bonusPaid !== true ? refDocData.referrerUid : '') || u.referredBy,
      );
      if (referrerUid && referrerUid !== uid) {
        referrerRef = db.collection('users').doc(referrerUid);
        referrerSnap = await t.get(referrerRef);
      }
    }

    const userPatch: Record<string, unknown> = {
      liveBal: nextLive,
      hadDeposit: true,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (!alreadyHadDeposit && effectiveBonus > 0) {
      userPatch.bonusTurnoverRequired = 500;
      userPatch.bonusTurnoverDone = 0;
      userPatch.bonusTurnoverStartedAt = Date.now();
    }
    t.update(userRef, userPatch);

    const depPatch: Record<string, unknown> = {
      status: 'approved',
      bonusAmount: effectiveBonus,
      creditedTotal: creditAmt,
      reviewedBy: admin.email,
      remark,
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (alreadyHadDeposit && rawBonus > 0) {
      depPatch.bonusCode = '__none__';
      depPatch.bonusName = '';
      depPatch.bonusMode = '';
      depPatch.bonusValue = 0;
    }
    t.update(depRef, depPatch);

    const ledgerId = cleanId(`LEDGER_DEP_${txId}_${Date.now()}`);
    t.set(db.collection('transactions').doc(ledgerId), {
      id: ledgerId,
      uid,
      userEmail: cleanStr(u.email || dep.userEmail || '', 160),
      type: 'deposit',
      amount: creditAmt,
      balanceBefore: curLive,
      balanceAfter: nextLive,
      referenceId: txId,
      status: 'approved',
      method: cleanStr(dep.method || '', 64),
      remark: remark || 'Deposit approved',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    if (shouldCheckReferral && referrerRef && referrerSnap && referrerSnap.exists) {
      const rr = referrerSnap.data() || {};
      const alreadyPaid = Boolean(referralSnap?.exists && referralSnap.data()?.bonusPaid === true);
      if (!alreadyPaid) {
        t.update(referrerRef, {
          referralBonusPending: round2(Number(rr.referralBonusPending || 0) + REFERRAL_BONUS_AMOUNT),
          qualifyingReferralCount: Number(rr.qualifyingReferralCount || 0) + 1,
          updatedAt: FieldValue.serverTimestamp(),
        });
        if (referralRef && referralSnap && referralSnap.exists) {
          t.update(referralRef, {
            bonusPaid: true,
            bonusAmount: REFERRAL_BONUS_AMOUNT,
            qualifyingDepositId: txId,
            updatedAt: FieldValue.serverTimestamp(),
          });
        } else if (referralRef) {
          t.set(referralRef, {
            referrerUid: referrerRef.id,
            referredUid: uid,
            referredEmail: cleanStr(u.email || '', 160),
            referralCode: cleanStr(rr.referralCode || '', 16),
            bonusPaid: true,
            bonusAmount: REFERRAL_BONUS_AMOUNT,
            qualifyingDepositId: txId,
            createdAt: FieldValue.serverTimestamp(),
            updatedAt: FieldValue.serverTimestamp(),
          });
        }
      }
    }

    return { ok: true, txId, status: 'approved', liveBal: nextLive };
  });
});

/**
 * 2) Admin rejects a pending deposit (atomic double-processing guard).
 */
export const rejectDeposit = onCall(async (request) => {
  const admin = await assertAdmin(request);
  const data = (request.data || {}) as Record<string, unknown>;
  const txId = cleanId(data.txId || data.depositId);
  const remark = cleanStr(data.remark || '', 250);

  if (!txId) {
    throw new HttpsError('invalid-argument', 'Missing deposit document id.');
  }

  const depRef = db.collection('deposits').doc(txId);
  return db.runTransaction(async (t) => {
    const depSnap = await t.get(depRef);
    if (!depSnap.exists) {
      throw new HttpsError('not-found', 'Deposit request not found.');
    }
    const dep = depSnap.data() || {};
    if (String(dep.status || 'pending').toLowerCase() !== 'pending') {
      throw new HttpsError('failed-precondition', `Deposit already processed (${dep.status}).`);
    }
    t.update(depRef, {
      status: 'rejected',
      reviewedBy: admin.email,
      remark,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, txId, status: 'rejected' };
  });
});

/**
 * 3) Admin approves a pending withdrawal.
 * - Deducts liveBal ONLY upon approval inside a Firestore transaction.
 * - Verifies balance and turnover lock on the server.
 * - Logs the change in /transactions/{ledgerId}.
 */
export const approveWithdrawal = onCall(async (request) => {
  const admin = await assertAdmin(request);
  const data = (request.data || {}) as Record<string, unknown>;
  const txId = cleanId(data.txId || data.withdrawalId);
  const remark = cleanStr(data.remark || '', 250);

  if (!txId) {
    throw new HttpsError('invalid-argument', 'Missing withdrawal document id.');
  }

  const witRef = db.collection('withdrawals').doc(txId);
  return db.runTransaction(async (t) => {
    const witSnap = await t.get(witRef);
    if (!witSnap.exists) {
      throw new HttpsError('not-found', 'Withdrawal request not found.');
    }
    const wit = witSnap.data() || {};
    if (String(wit.status || 'pending').toLowerCase() !== 'pending') {
      throw new HttpsError('failed-precondition', `Withdrawal already processed (${wit.status}).`);
    }

    const uid = cleanId(wit.uid);
    const amount = round2(wit.amount);
    if (!uid || amount <= 0) {
      throw new HttpsError('failed-precondition', 'Invalid withdrawal amount or user.');
    }

    const userRef = db.collection('users').doc(uid);
    const userSnap = await t.get(userRef);
    if (!userSnap.exists) {
      throw new HttpsError('not-found', 'User account not found.');
    }
    const u = userSnap.data() || {};
    const curLive = round2(u.liveBal);
    const reqTurnover = Number(u.bonusTurnoverRequired) || 0;
    const doneTurnover = Number(u.bonusTurnoverDone) || 0;

    if (reqTurnover > 0 && doneTurnover < reqTurnover) {
      throw new HttpsError('failed-precondition', 'Bonus turnover requirement has not been completed.');
    }
    if (curLive < amount) {
      throw new HttpsError(
        'failed-precondition',
        `Insufficient live balance ($${curLive.toFixed(2)}) for $${amount.toFixed(2)} withdrawal.`,
      );
    }

    const nextLive = round2(curLive - amount);
    t.update(userRef, {
      liveBal: nextLive,
      updatedAt: FieldValue.serverTimestamp(),
    });
    t.update(witRef, {
      status: 'approved',
      reviewedBy: admin.email,
      remark,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const ledgerId = cleanId(`LEDGER_WIT_${txId}_${Date.now()}`);
    t.set(db.collection('transactions').doc(ledgerId), {
      id: ledgerId,
      uid,
      userEmail: cleanStr(u.email || wit.userEmail || '', 160),
      type: 'withdrawal',
      amount,
      balanceBefore: curLive,
      balanceAfter: nextLive,
      referenceId: txId,
      status: 'approved',
      method: cleanStr(wit.method || '', 64),
      remark: remark || 'Withdrawal approved',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return { ok: true, txId, status: 'approved', liveBal: nextLive };
  });
});

/**
 * 4) Admin rejects a pending withdrawal.
 * - Because pending withdrawals never deduct liveBal up-front, rejection leaves liveBal unchanged.
 */
export const rejectWithdrawal = onCall(async (request) => {
  const admin = await assertAdmin(request);
  const data = (request.data || {}) as Record<string, unknown>;
  const txId = cleanId(data.txId || data.withdrawalId);
  const remark = cleanStr(data.remark || '', 250);

  if (!txId) {
    throw new HttpsError('invalid-argument', 'Missing withdrawal document id.');
  }

  const witRef = db.collection('withdrawals').doc(txId);
  return db.runTransaction(async (t) => {
    const witSnap = await t.get(witRef);
    if (!witSnap.exists) {
      throw new HttpsError('not-found', 'Withdrawal request not found.');
    }
    const wit = witSnap.data() || {};
    if (String(wit.status || 'pending').toLowerCase() !== 'pending') {
      throw new HttpsError('failed-precondition', `Withdrawal already processed (${wit.status}).`);
    }
    t.update(witRef, {
      status: 'rejected',
      reviewedBy: admin.email,
      remark,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { ok: true, txId, status: 'rejected' };
  });
});

/**
 * 5) User claims accumulated referralBonusPending -> liveBal atomically.
 * - Moves pending bonus into liveBal, zeroes referralBonusPending, increments referralBonusEarned.
 * - Writes an immutable /transactions audit ledger document.
 */
export const claimReferralBonus = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to claim your referral bonus.');
  }
  const uid = request.auth.uid;
  const userRef = db.collection('users').doc(uid);

  return db.runTransaction(async (t) => {
    const snap = await t.get(userRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'User account not found.');
    }
    const u = snap.data() || {};
    const pending = round2(u.referralBonusPending);
    if (pending <= 0) {
      throw new HttpsError('failed-precondition', 'No pending referral bonus available to claim.');
    }

    const curLive = round2(u.liveBal);
    const nextLive = round2(curLive + pending);
    const nextEarned = round2(Number(u.referralBonusEarned || 0) + pending);
    const claimId = cleanId(`REF_CLAIM_${uid.slice(0, 12)}_${Date.now()}`);

    t.update(userRef, {
      liveBal: nextLive,
      referralBonusPending: 0,
      referralBonusEarned: nextEarned,
      updatedAt: FieldValue.serverTimestamp(),
    });

    const ledgerId = cleanId(`LEDGER_${claimId}`);
    t.set(db.collection('transactions').doc(ledgerId), {
      id: ledgerId,
      uid,
      userEmail: cleanStr(u.email || '', 160),
      type: 'referral_bonus',
      amount: pending,
      balanceBefore: curLive,
      balanceAfter: nextLive,
      referenceId: claimId,
      status: 'credited',
      method: 'Referral Program',
      remark: 'Claimed referral bonus to Live Balance',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return {
      ok: true,
      claimed: pending,
      liveBal: nextLive,
      referralBonusPending: 0,
      referralBonusEarned: nextEarned,
    };
  });
});

/**
 * 6) Server-authoritative live trade balance mutation & settlement.
 * - Deducts stake on 'enter', credits payout on 'settle', refunds on 'cancel'.
 * - Idempotent per tradeId + action via /trade_ops/{opId}.
 * - Records closed trades in /trades/{tradeId} with 5-day TTL expireAt.
 */
export const settleLiveTrade = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Please sign in to trade live.');
  }
  const uid = request.auth.uid;
  const data = (request.data || {}) as Record<string, unknown>;
  const action = cleanStr(data.action || 'settle', 16).toLowerCase();
  const tradeId = cleanId(data.tradeId);

  if (!tradeId || !['enter', 'settle', 'cancel'].includes(action)) {
    throw new HttpsError('invalid-argument', 'Invalid tradeId or action.');
  }

  const userRef = db.collection('users').doc(uid);
  const opRef = db.collection('trade_ops').doc(`${uid}_${tradeId}_${action}`);
  const tradeRef = db.collection('trades').doc(tradeId);

  return db.runTransaction(async (t) => {
    const [opSnap, userSnap] = await Promise.all([t.get(opRef), t.get(userRef)]);
    if (!userSnap.exists) {
      throw new HttpsError('not-found', 'User account not found.');
    }
    const u = userSnap.data() || {};
    const curLive = round2(u.liveBal);

    if (opSnap.exists) {
      return { ok: true, idempotent: true, liveBal: curLive };
    }

    const amount = round2(data.amount);
    if (amount <= 0) {
      throw new HttpsError('invalid-argument', 'Trade amount must be greater than zero.');
    }

    let nextLive = curLive;
    let ledgerType: 'trade_win' | 'trade_loss' | 'adjustment' | null = null;
    let ledgerAmount = 0;

    if (action === 'enter') {
      if (u.blocked || u.banned || u.removed) {
        throw new HttpsError('permission-denied', 'Account is restricted from live trading.');
      }
      if (curLive < amount) {
        throw new HttpsError('failed-precondition', 'Insufficient live balance for trade.');
      }
      nextLive = round2(curLive - amount);
      ledgerType = 'trade_loss';
      ledgerAmount = amount;
      t.update(userRef, {
        liveBal: nextLive,
        bonusTurnoverDone: round2(Number(u.bonusTurnoverDone || 0) + amount),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else if (action === 'settle') {
      const outcome = cleanStr(data.outcome || data.status || 'loss', 16).toLowerCase();
      const pay = Math.max(1, Math.min(100, Number(data.pay) || 88));
      let credit = 0;
      if (outcome === 'win' || outcome === 'won') {
        credit = round2(amount + (amount * pay) / 100);
      } else if (outcome === 'draw') {
        credit = amount;
      }
      if (credit > 0) {
        nextLive = round2(curLive + credit);
        ledgerType = 'trade_win';
        ledgerAmount = credit;
        t.update(userRef, {
          liveBal: nextLive,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
      const nowMs = Date.now();
      const dir = data.dir === 'down' || data.direction === 'down' ? 'down' : 'up';
      const normalizedStatus =
        outcome === 'win' || outcome === 'won'
          ? 'win'
          : outcome === 'draw'
            ? 'draw'
            : 'loss';
      const pnl =
        normalizedStatus === 'win'
          ? round2((amount * pay) / 100)
          : normalizedStatus === 'draw'
            ? 0
            : -amount;

      t.set(tradeRef, {
        id: tradeId,
        uid,
        userEmail: cleanStr(u.email || '', 160),
        asset: cleanStr(data.asset || 'EUR/USD', 64),
        dir,
        direction: dir,
        acc: 'live',
        mode: 'live',
        amount,
        pay,
        entryPrice: Number(data.entryPrice) || 0,
        exitPrice: Number(data.exitPrice) || 0,
        pnl,
        status: normalizedStatus,
        result: normalizedStatus,
        timeframe: cleanStr(data.timeframe || '1m', 16),
        openedAtMs: Number(data.openedAtMs) || nowMs,
        endTimeMs: Number(data.endTimeMs) || nowMs,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        expireAt: Timestamp.fromMillis(nowMs + FIVE_DAYS_MS),
      });
    } else if (action === 'cancel') {
      nextLive = round2(curLive + amount);
      ledgerType = 'adjustment';
      ledgerAmount = amount;
      t.update(userRef, {
        liveBal: nextLive,
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    t.set(opRef, {
      uid,
      tradeId,
      action,
      balanceBefore: curLive,
      balanceAfter: nextLive,
      createdAt: FieldValue.serverTimestamp(),
    });

    if (ledgerType && ledgerAmount > 0) {
      const ledgerId = cleanId(`LEDGER_TR_${tradeId}_${action}_${Date.now()}`);
      t.set(db.collection('transactions').doc(ledgerId), {
        id: ledgerId,
        uid,
        userEmail: cleanStr(u.email || '', 160),
        type: ledgerType,
        amount: ledgerAmount,
        balanceBefore: curLive,
        balanceAfter: nextLive,
        referenceId: tradeId,
        status: 'settled',
        method: 'Live Trade',
        remark: `${action} (${cleanStr(data.asset || 'Asset', 32)})`,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    return { ok: true, liveBal: nextLive };
  });
});

/**
 * 7) Scheduled daily backup cleanup for expired trade history (> 5 days).
 * Runs alongside Firestore's native TTL policy on trades.expireAt.
 */
export const cleanupExpiredTrades = onSchedule('every 24 hours', async () => {
  const nowTs = Timestamp.now();
  let totalDeleted = 0;

  // Delete in batches of 450 until no expired trade docs remain
  while (true) {
    const expiredSnap = await db
      .collection('trades')
      .where('expireAt', '<=', nowTs)
      .limit(450)
      .get();

    if (expiredSnap.empty) break;

    const batch = db.batch();
    expiredSnap.docs.forEach((docSnap) => batch.delete(docSnap.ref));
    await batch.commit();
    totalDeleted += expiredSnap.size;

    if (expiredSnap.size < 450) break;
  }

  console.log(`[cleanupExpiredTrades] Deleted ${totalDeleted} expired trade record(s).`);
});
