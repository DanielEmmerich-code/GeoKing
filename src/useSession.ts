import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useReducer, useState } from 'react';
import { AppState } from 'react-native';
import { paths } from './flags';
import { localDay, readProgress } from './progress';
import { initialSession, maxHearts, quizReducer } from './quiz';

const storageKey = 'geoking.progress.v1';

export function useSession(signedIn: boolean) {
  const [session, dispatch] = useReducer(quizReducer, initialSession);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const { xp, hearts, nextHeartAt, days, completed } = session;

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then(raw => {
      if (active && raw !== null) dispatch({ type: 'restore', progress: readProgress(raw, paths, maxHearts) });
    }).catch(() => {
      if (active) setStorageError(true);
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready || !signedIn || storageError) return;
    const raw = JSON.stringify({ xp, hearts, nextHeartAt, days, completed });
    AsyncStorage.setItem(storageKey, raw).catch(() => setStorageError(true));
  }, [ready, signedIn, storageError, xp, hearts, nextHeartAt, days, completed]);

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

  return { session, dispatch, ready, storageError };
}
