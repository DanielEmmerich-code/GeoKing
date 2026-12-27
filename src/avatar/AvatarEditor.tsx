import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedbackButton, useFeedback } from '../Feedback';
import { Icon } from '../Icon';
import { fonts, type JourneyTheme } from '../journey/theme';
import { options, type AvatarConfig, type Field } from './avatar';
import { portraitBackground, swatches } from './palette';
import { PixelAvatar } from './PixelAvatar';
import type { CompanionId } from '../shop/catalog';

const categories = [
  { icon: 'shirt', title: 'Aussehen', fields: ['skin', 'cheeks', 'outfit'] },
  { icon: 'face', title: 'Gesicht', fields: ['eyes', 'expression'] },
  { icon: 'comb', title: 'Frisur', fields: ['hair'] },
  { icon: 'cap', title: 'Kopfbedeckung', fields: ['headwear'] },
  { icon: 'glasses', title: 'Brillen', fields: ['frameColor', 'glasses'] },
  { icon: 'beard', title: 'Bärte', fields: ['beardColor', 'beard'] },
] as const;

const labels: Record<Field, string> = {
  skin: 'Hautfarbe', cheeks: 'Wangen', outfit: 'Oberteil', eyes: 'Augenfarbe', expression: 'Gesichtsausdruck',
  hair: 'Frisur', headwear: 'Kopfbedeckung', frameColor: 'Rahmenfarbe', glasses: 'Brille',
  beardColor: 'Bartfarbe', beard: 'Bart',
};

type Props = {
  theme: JourneyTheme;
  draft: AvatarConfig;
  companion: CompanionId | null;
  onChange: (next: AvatarConfig) => void;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSave: () => void;
};

// Show the relevant part of the live portrait inside each square.
function Thumbnail({ field, config }: { field: Field; config: AvatarConfig }) {
  const hair = field === 'hair' || field === 'headwear';
  const scale = hair ? 1.32 : field === 'outfit' ? 1.18 : 1.85;
  const offset = hair ? '15%' : field === 'outfit' ? '-8%' : field === 'glasses' ? '12%' : field === 'beard' ? '-21%' : '-9%';
  return (
    <View pointerEvents="none" aria-hidden style={styles.crop}>
      <View style={{ width: '100%', transform: [{ translateY: offset }, { scale }] }}>
        <PixelAvatar config={field === 'hair' ? { ...config, headwear: 'none' } : config} size={160} paused />
      </View>
    </View>
  );
}

function Options({ field, theme, draft, onChange, saving }: Pick<Props, 'theme' | 'draft' | 'onChange' | 'saving'> & { field: Field }) {
  const palette: Record<string, string> | undefined = field in swatches
    ? swatches[field as keyof typeof swatches] : undefined;
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={[styles.label, { color: theme.text }]}>{labels[field]}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={labels[field]} style={palette ? styles.colors : styles.grid}>
        {Object.entries(options[field]).map(([id, name]) => {
          const selected = id === draft[field];
          const next = { ...draft, [field]: id };
          return (
            <FeedbackButton key={id} accessibilityRole="radio" accessibilityLabel={labels[field] + ' ' + name}
              accessibilityState={{ checked: selected }} disabled={saving} onPress={() => onChange(next)}
              style={[styles.choice, palette ? styles.color : styles.tile, {
                backgroundColor: selected ? theme.banner : theme.surface,
                borderColor: selected ? theme.accent : theme.divider,
              }]}>
              {palette ? (
                <View style={[styles.sample, { backgroundColor: palette[id], borderColor: theme.cardBorder }]} />
              ) : (
                <Thumbnail field={field} config={next} />
              )}
              {selected && !palette && (
                <View style={[styles.badge, { backgroundColor: theme.accent }]}>
                  <Icon name="check" color={theme.background} size={15} />
                </View>
              )}
            </FeedbackButton>
          );
        })}
      </View>
    </View>
  );
}

export function AvatarEditor({ theme, draft, companion, onChange, saving, error, onClose, onSave }: Props) {
  const [category, setCategory] = useState<typeof categories[number]>(categories[1]);
  // Temporarily uncover the hair without changing the pending headwear.
  const preview: AvatarConfig = category.icon === 'comb' ? { ...draft, headwear: 'none' } : draft;
  const { reducedMotion } = useFeedback();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const available = height - insets.top - insets.bottom;
  const size = Math.round(Math.min(280, width * 0.78, available * (available < 650 ? 0.28 : 0.33)));
  return (
    <Modal visible animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <SafeAreaView style={[styles.page, { backgroundColor: theme.background }]}>
        <View style={styles.editor}>
          <View style={styles.header}>
            <FeedbackButton accessibilityRole="button" accessibilityLabel="Abbrechen" disabled={saving}
              onPress={onClose} style={styles.control}>
              <Icon name="close" size={26} color={theme.muted} />
            </FeedbackButton>
            <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Avatar bearbeiten</Text>
            <FeedbackButton accessibilityRole="button" accessibilityLabel="Speichern" disabled={saving}
              accessibilityState={{ busy: saving }} onPress={onSave} style={styles.control}>
              <View style={[styles.save, { backgroundColor: saving ? theme.muted : theme.accent }]}>
                <Icon name="check" size={23} color={theme.background} />
              </View>
            </FeedbackButton>
          </View>
          <View style={[styles.preview, { height: size * 0.92 }]}>
            <PixelAvatar config={preview} size={size} companion={companion} />
          </View>
          <View accessibilityRole="tablist" style={[styles.tabs, { backgroundColor: theme.surface, borderColor: theme.divider }]}>
            {categories.map(item => {
              const active = item === category;
              return (
                <FeedbackButton key={item.icon} accessibilityRole="tab" accessibilityLabel={item.title}
                  accessibilityState={{ selected: active }} onPress={() => setCategory(item)} style={styles.tab}>
                  <Icon name={item.icon} size={27} color={active ? theme.accent : theme.muted} />
                  {active && <View style={[styles.indicator, { backgroundColor: theme.accent }]} />}
                </FeedbackButton>
              );
            })}
          </View>
          {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <ScrollView key={category.icon} contentContainerStyle={[styles.list, width < 350 && styles.narrow]}>
            {category.fields.map(field => (
              <Options key={field} field={field} theme={theme} draft={draft} onChange={onChange} saving={saving} />
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  editor: { flex: 1, maxWidth: 480, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.display, fontSize: 20 },
  control: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  save: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  preview: { backgroundColor: portraitBackground, overflow: 'hidden' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  indicator: { position: 'absolute', bottom: 0, width: '72%', height: 3, borderRadius: 2 },
  list: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 24, gap: 20 },
  narrow: { paddingHorizontal: 8 },
  group: { gap: 10 },
  label: { fontFamily: fonts.display, fontSize: 18 },
  colors: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '1%', rowGap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '2.75%', rowGap: 10 },
  choice: { padding: 4, borderWidth: 2, borderRadius: 16 },
  tile: { width: '31.5%', aspectRatio: 1 },
  color: { width: '15.83%', minWidth: 48, height: 50, borderRadius: 14 },
  sample: { flex: 1, borderRadius: 8, borderWidth: 1 },
  crop: { flex: 1, borderRadius: 10, overflow: 'hidden', justifyContent: 'center', backgroundColor: portraitBackground },
  badge: { position: 'absolute', right: 3, bottom: 3, width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center' },
  error: { color: '#FF9CA8', fontFamily: fonts.status, fontSize: 14, padding: 8 },
});
