import type { Ref } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from 'react-native';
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
  balanceIcon: Ref<ViewInstance>;
  onChangePath: () => void;
  onStatus: (kind: StatusKind) => void;
};

export function JourneyHeader({ theme, session, pathTitle, balanceIcon, onChangePath, onStatus }: Props) {
  const count = streak(session.days, localDay(new Date()));
  const level = levelFor(session.xp);
  const { width: screenWidth, fontScale } = useWindowDimensions();
  const available = Math.min(screenWidth, 480) / fontScale;
  const compact = available < 390;
  const logoOnly = available < 350;
  const coins = session.coins;
  const balance = coins >= 10000 ? `${Math.floor(coins / 1000)}k` : coins;
  const entries = [
    { name: 'flame', value: count, label: `Flammenkalender, ${count} ${count === 1 ? 'Tag' : 'Tage'} in Folge` },
    { name: 'level', value: compact ? level : `Lvl ${level}`, label: `Level ${level}, ${session.xp} XP` },
    { name: 'coins', value: balance, label: `Guthaben, ${coins} Münzen` },
    { name: 'hearts', value: session.hearts, label: `Herzen, ${session.hearts} von ${maxHearts}` },
  ] as const;
  return (
    <View style={[styles.header, compact && styles.compact]}>
      <FeedbackButton accessibilityRole="button" accessibilityLabel={`Lernpfad wechseln, aktuell ${pathTitle}`}
        onPress={onChangePath} style={({ pressed }) => [styles.brand, logoOnly && styles.logoOnly, pressed && styles.pressed]}>
        <JourneyIcon art={theme.art} name="crown" />
        {!logoOnly && <Text style={[styles.name, compact && styles.smallName, { color: theme.text }]}>GeoKing</Text>}
      </FeedbackButton>
      <View style={styles.status}>
        {entries.map(({ name, value, label }) => (
          <FeedbackButton key={name} accessibilityRole="button" accessibilityLabel={label} onPress={() => onStatus(name)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            {name === 'coins' ? (
              <View ref={balanceIcon} collapsable={false}><JourneyIcon art={theme.art} name={name} /></View>
            ) : <JourneyIcon art={theme.art} name={name} />}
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
    paddingLeft: 20, paddingRight: 12, paddingTop: 7, paddingBottom: 5, columnGap: 10,
  },
  brand: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  logoOnly: { width: 48, justifyContent: 'center' },
  compact: { paddingLeft: 12, paddingRight: 8 },
  name: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, marginBottom: 2 },
  smallName: { fontSize: 17 },
  status: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', flexGrow: 1, maxWidth: 250 },
  item: { minWidth: 48, minHeight: 48, paddingHorizontal: 4, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 5 },
  value: { fontFamily: fonts.status, fontSize: 14, lineHeight: 17 },
  pressed: { opacity: 0.7 },
});
