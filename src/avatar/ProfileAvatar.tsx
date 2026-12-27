import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FeedbackButton } from '../Feedback';
import { fonts, type JourneyTheme } from '../journey/theme';
import { CardGradient } from '../ProfileArtwork';
import { levelFor, xpPerLevel } from '../progress';
import { avatarKey, type AvatarConfig } from './avatar';
import { AvatarEditor } from './AvatarEditor';
import { useAvatar } from './useAvatar';
import { PixelAvatar } from './PixelAvatar';
import type { CompanionId } from '../shop/catalog';

export function ProfileAvatar({ theme, xp, companion }: { theme: JourneyTheme; xp: number; companion: CompanionId | null }) {
  const { saved, setSaved, ready, error, setError } = useAvatar();
  const [draft, setDraft] = useState<AvatarConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const size = Math.min(169, Math.round(width * 0.43));
  const compact = width / fontScale < 380;
  const progress = xp % xpPerLevel;

  function close() {
    if (saving) return;
    setError('');
    setDraft(null);
  }

  async function save() {
    if (!draft || saving) return;
    setSaving(true);
    setError('');
    try {
      await AsyncStorage.setItem(avatarKey, JSON.stringify(draft));
      setSaved(draft);
      setDraft(null);
    } catch {
      setError('Speichern fehlgeschlagen. Versuche es erneut.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.profile}>
      <CardGradient from="#2E3453" to={theme.surface} radius={22} />
      <View style={[styles.portrait, { width: size, height: size - 5 }]}>
        <PixelAvatar config={saved} size={size} paused={!!draft} cutout companion={companion} />
      </View>
      <View style={styles.info}>
        <View style={styles.level}>
          <Text style={[styles.title, compact && styles.small, { color: theme.text }]}>Level {levelFor(xp)}</Text>
          <Text style={[styles.xp, { color: theme.accent }]}>{xp} XP</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { backgroundColor: theme.accent, width: `${100 * progress / xpPerLevel}%` }]} />
        </View>
        <Text style={[styles.note, { color: theme.muted }]}>Noch {xpPerLevel - progress} XP bis Level {levelFor(xp) + 1}</Text>
      </View>
      <FeedbackButton accessibilityRole="button" disabled={!ready} style={[styles.button, { backgroundColor: theme.accent }]}
        onPress={() => { setError(''); setDraft(saved); }}>
        <Text style={[styles.text, { color: theme.background }]}>{ready ? 'Avatar bearbeiten' : 'Wird geladen …'}</Text>
      </FeedbackButton>
      {!draft && !!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {draft && (
        <AvatarEditor theme={theme} draft={draft} onChange={setDraft} saving={saving} companion={companion}
          error={error} onClose={close} onSave={save} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { borderRadius: 22, borderWidth: 1, borderColor: '#FFFFFF1A', paddingHorizontal: 15, paddingBottom: 15 },
  portrait: { position: 'absolute', right: 17, bottom: 59, overflow: 'hidden' },
  info: { width: '50.5%', minHeight: 117, paddingTop: 17, paddingBottom: 14, marginLeft: 1, gap: 10 },
  level: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 4 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.38 },
  small: { fontSize: 20 },
  xp: { fontFamily: fonts.mono, fontSize: 16, lineHeight: 24 },
  track: { height: 7, borderRadius: 4, backgroundColor: '#47516B' },
  fill: { height: '100%', borderRadius: 4 },
  button: { minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12, padding: 8 },
  text: { fontFamily: fonts.display, fontSize: 15, lineHeight: 22, letterSpacing: -0.24, textAlign: 'center' },
  note: { fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 21, marginTop: -1 },
  error: { color: '#FF9CA8', fontFamily: fonts.status, fontSize: 14 },
});
