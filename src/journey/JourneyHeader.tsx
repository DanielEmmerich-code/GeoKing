import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { FeedbackButton } from '../Feedback';
import type { StatusKind } from '../PlayerStatus';
import { levelFor, localDay, streak } from '../progress';
import { maxHearts, type Session } from '../quiz';
import { JourneyIcon } from './artwork';
import { fonts, type JourneyTheme } from './theme';

type Props = {
  theme: JourneyTheme;
  session: Session;
  pathTitle: string;
  onChangePath: () => void;
  onStatus: (kind: StatusKind) => void;
};

export function JourneyHeader({ theme, session, pathTitle, onChangePath, onStatus }: Props) {
  const count = streak(session.days, localDay(new Date()));
  const level = levelFor(session.xp);
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const compact = screenWidth / fontScale < 360;
  const entries = [
    { name: 'flame', value: count, label: `Flammenkalender, ${count} ${count === 1 ? 'Tag' : 'Tage'} in Folge`, width: 57 },
    { name: 'level', value: `Lvl ${level}`, label: `Level ${level}, ${session.xp} XP`, width: 88 },
    { name: 'hearts', value: session.hearts, label: `Herzen, ${session.hearts} von ${maxHearts}`, width: 48 },
  ] as const;
  return (
    <View style={[styles.header, compact && styles.compact]}>
      <FeedbackButton accessibilityRole="button" accessibilityLabel={`Lernpfad wechseln, aktuell ${pathTitle}`}
        onPress={onChangePath} style={({ pressed }) => [styles.brand, pressed && styles.pressed]}>
        <JourneyIcon art={theme.art} name="crown" />
        <Text style={[styles.name, { color: theme.text }]}>GeoKing</Text>
      </FeedbackButton>
      <View style={styles.status}>
        {entries.map(({ name, value, label, width }) => (
          <FeedbackButton key={name} accessibilityRole="button" accessibilityLabel={label} onPress={() => onStatus(name)}
            style={({ pressed }) => [styles.item, { minWidth: compact ? 48 : width }, pressed && styles.pressed]}>
            <JourneyIcon art={theme.art} name={name} />
            <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
          </FeedbackButton>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center',
    paddingLeft: '5.64%', paddingRight: '6.67%', paddingTop: 7, paddingBottom: 5,
  },
  brand: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  compact: { paddingLeft: 12, paddingRight: 8 },
  name: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, marginBottom: 2 },
  status: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', flexShrink: 1 },
  item: { minHeight: 48, paddingLeft: 7, paddingRight: 5, flexDirection: 'row', alignItems: 'center', gap: 7 },
  value: { fontFamily: fonts.status, fontSize: 14, lineHeight: 17 },
  pressed: { opacity: 0.7 },
});
