import { useEffect } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FeedbackButton } from '../Feedback';
import { pathIds, paths, type PathId } from '../flags';
import type { Session } from '../quiz';
import { JourneyIcon } from './artwork';
import { Panorama } from './Panorama';
import { darkDesigns, fonts, type JourneyTheme } from './theme';

type Props = {
  theme: JourneyTheme;
  continent: PathId;
  completed: Session['completed'];
  onSelect: (id: PathId) => void;
  onClose: () => void;
};

export function ContinentPicker({ theme, continent, completed, onSelect, onClose }: Props) {
  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    if (typeof document !== 'undefined') document.addEventListener('keydown', onKey);
    return () => {
      back.remove();
      if (typeof document !== 'undefined') document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const cardColors = { backgroundColor: theme.card, borderColor: theme.cardBorder };
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Kontinent wählen</Text>
        <FeedbackButton accessibilityRole="button" accessibilityLabel="Kontinentauswahl schließen"
          onPress={onClose} style={({ pressed }) => [styles.close, cardColors, pressed && styles.pressed]}>
          <View style={styles.up}>
            <JourneyIcon art={theme.art} name="close" />
          </View>
        </FeedbackButton>
      </View>
      {pathIds.map(id => (
        <FeedbackButton key={id} accessibilityRole="button" accessibilityState={{ selected: id === continent }}
          accessibilityLabel={`${paths[id].title}, ${completed[id]} von ${paths[id].missions.length} Missionen`}
          onPress={() => {
            onSelect(id);
            onClose();
          }}
          style={({ pressed }) => [styles.card, { backgroundColor: theme.card }, pressed && styles.pressed]}>
          <Panorama art={darkDesigns[id].art} variant="picker" color={theme.card} />
          <Text style={[styles.name, { color: theme.text }]}>{paths[id].title}</Text>
          <View style={styles.right}>
            <JourneyIcon art={theme.art} name="select" />
          </View>
          <View pointerEvents="none" style={[styles.outline, { borderColor: theme.cardBorder }]} />
        </FeedbackButton>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 19, paddingTop: 22, paddingBottom: 47, gap: 14 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingLeft: 2, paddingRight: 4, marginBottom: 13, gap: 8,
  },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 36, flexShrink: 1 },
  close: {
    width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  up: { transform: [{ rotate: '180deg' }] },
  right: { marginRight: 18, transform: [{ rotate: '-90deg' }] },
  card: { flexDirection: 'row', alignItems: 'center', minHeight: 95, borderRadius: 17, overflow: 'hidden' },
  outline: { ...StyleSheet.absoluteFill, borderRadius: 17, borderWidth: 1 },
  name: { flex: 1, paddingLeft: 2, paddingVertical: 10, fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  pressed: { opacity: 0.8 },
});
