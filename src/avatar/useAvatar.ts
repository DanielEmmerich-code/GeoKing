import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { avatarKey, defaultAvatar, readAvatar } from './avatar';

export function useAvatar() {
  const [saved, setSaved] = useState(defaultAvatar);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(avatarKey).then(raw => {
      if (active) setSaved(readAvatar(raw));
    }).catch(() => {
      if (active) setError('Avatar konnte nicht geladen werden.');
    }).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  return { saved, setSaved, ready, error, setError };
}
