import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { paths } from './flags';
import { localDay, readProgress } from './progress';
import { initialSession, maxHearts, quizReducer } from './quiz';
import type { PackId } from './shop/catalog';

const storageKey = 'geoking.progress.v1';

export function useSession(signedIn: boolean, paused: boolean) {
  const [session, dispatch] = useReducer(quizReducer, initialSession);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const saved = useRef(new Set<string>());
  const writes = useRef(Promise.resolve());
  const pending = useRef(new Map<string, { resolve: () => void; reject: () => void }>());
  const { inventory } = session;
  const { xp, coins, hearts, nextHeartAt, days, completed, roundsPlayed, perfectRounds, recentBadges, daily, round } = session;
  const studying = !paused && !!round && round.selected === null && round.index < round.questions.length && hearts > 0;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then(raw => {
      if (active && raw !== null) {
        const progress = readProgress(raw, paths, maxHearts);
        saved.current = new Set(progress.inventory.transactions);
        dispatch({ type: 'restore', progress });
      }
    }).catch(() => {
      if (active) setStorageError(true);
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !signedIn || storageError) return;
    const raw = JSON.stringify({ xp, coins, inventory, hearts, nextHeartAt, days, completed, roundsPlayed, perfectRounds, recentBadges, daily });
    writes.current = writes.current.then(async () => {
      await AsyncStorage.setItem(storageKey, raw);
      for (const id of inventory.transactions) {
        saved.current.add(id);
        pending.current.get(id)?.resolve();
        pending.current.delete(id);
      }
    }).catch(() => {
      setStorageError(true);
      for (const grant of pending.current.values()) grant.reject();
      pending.current.clear();
    });
  }, [ready, signedIn, storageError, xp, coins, inventory, hearts, nextHeartAt, days, completed, roundsPlayed, perfectRounds, recentBadges, daily]);

  // The store may consume a verified purchase only after the credit and its ID are saved together.
  const grantPurchase = useCallback(async (id: PackId, transaction: string) => {
    if (saved.current.has(transaction)) return;
    if (pending.current.has(transaction)) throw new Error('Already saving purchase');
    await new Promise<void>((resolve, reject) => {
      pending.current.set(transaction, { resolve, reject });
      dispatch({ type: 'creditPurchase', id, transaction, now: Date.now() });
    });
  }, []);

  // Only count time spent answering an open question in the foreground.
  const day = daily?.day;
  useEffect(() => {
    if (!studying || day === undefined) return;
    let since: number | null = null;
    const record = () => {
      const now = Date.now();
      if (since !== null) dispatch({ type: 'study', day, elapsed: now - since });
      since = AppState.currentState === 'active' ? now : null;
    };
    record();
    const listener = AppState.addEventListener('change', record);
    const timer = setInterval(record, 30_000);
    return () => {
      clearInterval(timer);
      listener.remove();
      record();
    };
  }, [studying, day]);

  useEffect(() => {
    if (!ready || !signedIn) return;
    let timer: ReturnType<typeof setTimeout>;
    function sync() {
      clearTimeout(timer);
      if (AppState.currentState === 'background' || AppState.currentState === 'inactive') return;
      const date = new Date();
      const now = date.getTime();
      dispatch({ type: 'visit', now, day: localDay(date) });
      const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
      const deadline = nextHeartAt !== null && nextHeartAt > now ? Math.min(midnight, nextHeartAt) : midnight;
      timer = setTimeout(sync, Math.min(60_000, deadline - now));
    }
    sync();
    const listener = AppState.addEventListener('change', sync);
    return () => {
      clearTimeout(timer);
      listener.remove();
    };
  }, [ready, signedIn, nextHeartAt]);

  return { session, dispatch, ready, storageError, grantPurchase };
}
