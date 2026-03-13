import { useState, useEffect, useCallback } from 'react';
import {
  LS_QUEUE_STATE,
  LS_BOOKED_TOKEN,
  buildInitialQueueState,
  getWaitTime,
  getPosition,
  formatToken,
} from '../data';

// ─── Read from localStorage with fallback ─────────────────────────────────────
function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage write failed', e);
  }
}

// ─── Main hook ───────────────────────────────────────────────────────────────
export function useQueueStore() {
  const [queueState, setQueueState] = useState(() => {
    const stored = readLS(LS_QUEUE_STATE, null);
    if (stored) return stored;
    const initial = buildInitialQueueState();
    writeLS(LS_QUEUE_STATE, initial);
    return initial;
  });

  const [bookedToken, setBookedTokenState] = useState(() =>
    readLS(LS_BOOKED_TOKEN, null)
  );

  // ── Sync FROM localStorage (fired by OTHER tabs) ──────────────────────────
  useEffect(() => {
    function onStorageChange(e) {
      if (e.key === LS_QUEUE_STATE && e.newValue) {
        try {
          setQueueState(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === LS_BOOKED_TOKEN) {
        try {
          setBookedTokenState(e.newValue ? JSON.parse(e.newValue) : null);
        } catch {}
      }
    }
    window.addEventListener('storage', onStorageChange);
    return () => window.removeEventListener('storage', onStorageChange);
  }, []);

  // ── Admin: serve next customer for a dept ─────────────────────────────────
  const serveNext = useCallback((deptId) => {
    setQueueState(prev => {
      const updated = {
        ...prev,
        [deptId]: {
          ...prev[deptId],
          currentServing: prev[deptId].currentServing + 1,
          lastUpdated: Date.now(),
        },
      };
      writeLS(LS_QUEUE_STATE, updated);
      return updated;
    });
  }, []);

  // ── Admin: reset a dept queue ─────────────────────────────────────────────
  const resetDept = useCallback((deptId, startVal) => {
    setQueueState(prev => {
      const updated = {
        ...prev,
        [deptId]: {
          ...prev[deptId],
          currentServing: startVal,
          lastUpdated: Date.now(),
        },
      };
      writeLS(LS_QUEUE_STATE, updated);
      return updated;
    });
  }, []);

  // ── User: book a token ────────────────────────────────────────────────────
  const bookToken = useCallback((inst, dept) => {
    const deptState = readLS(LS_QUEUE_STATE, {})[dept.id] || {};
    const tokenNumber = deptState.nextToken || 1;
    const token = {
      instId: inst.id,
      instName: inst.name,
      instIcon: inst.icon,
      deptId: dept.id,
      deptName: dept.name,
      prefix: dept.prefix,
      tokenNumber,
      tokenStr: formatToken(dept.prefix, tokenNumber),
      bookedAt: Date.now(),
    };

    // Increment nextToken in queue state
    setQueueState(prev => {
      const updated = {
        ...prev,
        [dept.id]: {
          ...prev[dept.id],
          nextToken: tokenNumber + 1,
          lastUpdated: Date.now(),
        },
      };
      writeLS(LS_QUEUE_STATE, updated);
      return updated;
    });

    writeLS(LS_BOOKED_TOKEN, token);
    setBookedTokenState(token);
    return token;
  }, []);

  // ── User: cancel token ────────────────────────────────────────────────────
  const cancelToken = useCallback(() => {
    localStorage.removeItem(LS_BOOKED_TOKEN);
    setBookedTokenState(null);
  }, []);

  // ── Derived: live tracking info for booked token ──────────────────────────
  const getLiveTrackingInfo = useCallback(() => {
    if (!bookedToken) return null;
    const deptState = queueState[bookedToken.deptId];
    if (!deptState) return null;
    const position = getPosition(deptState, bookedToken.tokenNumber);
    const waitMins = getWaitTime(deptState, bookedToken.tokenNumber);
    const isServed = position <= 0;
    const isNearby = position > 0 && position <= 4;
    const totalAhead = bookedToken.tokenNumber - (deptState.currentServing + 1);
    const pct = totalAhead <= 0
      ? 100
      : Math.min(100, Math.round(
          (1 - (position / Math.max(1, bookedToken.tokenNumber - (queueState[bookedToken.deptId]?.currentServing - 5 || 1)))) * 100
        ));

    return {
      ...bookedToken,
      deptState,
      position,
      waitMins,
      isServed,
      isNearby,
      pct: Math.min(100, Math.max(5, pct)),
      currentServingStr: formatToken(bookedToken.prefix, deptState.currentServing),
      prevServingStr: formatToken(bookedToken.prefix, deptState.currentServing - 1),
    };
  }, [bookedToken, queueState]);

  return {
    queueState,
    bookedToken,
    bookToken,
    cancelToken,
    serveNext,
    resetDept,
    getLiveTrackingInfo,
    INSTITUTIONS_DATA: null, // accessed via data.js directly
  };
}
