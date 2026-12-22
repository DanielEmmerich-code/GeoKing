import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { avatarKey, defaultAvatar, options, readAvatar, type AvatarConfig, type Field } from './avatar';
import { PixelAvatar } from './PixelAvatar';

const fields: { key: Field; label: string }[] = [
  { key: 'headwear', label: 'Kopfbedeckung' },
  { key: 'hair', label: 'Frisur' },
  { key: 'skin', label: 'Hautton' },
  { key: 'outfit', label: 'Oberteil' },
];

export function ProfileAvatar() {
  const [saved, setSaved] = useState(defaultAvatar);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<AvatarConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { height, width, fontScale } = useWindowDimensions();
  const compact = height < 610 || fontScale > 1.4;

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
      <PixelAvatar config={saved} size={128} />
      <Pressable accessibilityRole="button" disabled={!ready} style={styles.button}
        onPress={() => { setError(''); setDraft(saved); }}>
        <Text style={styles.link}>{ready ? 'Avatar bearbeiten' : 'Avatar wird geladen …'}</Text>
      </Pressable>
      {!draft && !!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {draft && (
        <Modal visible animationType="slide" onRequestClose={close}>
          <SafeAreaView style={styles.page}>
            <View style={styles.editor}>
              <Text accessibilityRole="header" style={styles.title}>Dein Avatar</Text>
              <PixelAvatar config={draft} size={Math.min(width - 48, compact ? 96 : 192)} />
              <ScrollView style={styles.list} contentContainerStyle={styles.content}>
                {fields.map(({ key, label }) => (
                  <View key={key} style={styles.group}>
                    <Text style={styles.label}>{label}</Text>
                    <View style={styles.row}>
                      {Object.entries(options[key]).map(([id, name]) => {
                        const selected = id === draft[key];
                        return (
                          <Pressable key={id} accessibilityRole="radio" accessibilityLabel={label + ' ' + name}
                            accessibilityState={{ checked: selected }} disabled={saving}
                            style={({ pressed }) => [styles.choice, selected && styles.active, pressed && styles.pressed]}
                            onPress={() => setDraft({ ...draft, [key]: id })}>
                            <Text style={[styles.text, selected && styles.selected]}>{name}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ))}
                <Text style={styles.note}>Dein Avatar wird auf diesem Gerät gespeichert.</Text>
              </ScrollView>
              {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
              <View style={styles.row}>
                <Pressable accessibilityRole="button" disabled={saving} onPress={close} style={styles.button}>
                  <Text style={styles.link}>Abbrechen</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={saving} onPress={save}
                  style={[styles.button, styles.active]}>
                  <Text style={[styles.text, styles.selected]}>{saving ? 'Speichert …' : 'Speichern'}</Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { alignItems: 'center', gap: 8 },
  page: { flex: 1, backgroundColor: colors.background },
  editor: { flex: 1, maxWidth: 480, width: '100%', alignSelf: 'center', padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700', textAlign: 'center', color: colors.text },
  list: { flex: 1 },
  content: { gap: 18, paddingVertical: 8 },
  group: { gap: 8 },
  label: { fontSize: 17, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 50, flexGrow: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 16,
    backgroundColor: colors.primarySoft, padding: 12 },
  link: { fontSize: 16, fontWeight: '700', color: colors.primaryShadow },
  choice: { flexBasis: 82, flexGrow: 1, minHeight: 50, padding: 8, justifyContent: 'center',
    backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.outline },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  pressed: { opacity: 0.75 },
  text: { fontSize: 16, fontWeight: '600', textAlign: 'center', color: colors.text },
  selected: { color: colors.surface },
  note: { color: colors.muted, fontSize: 15 },
  error: { color: colors.error, fontSize: 15 },
});
