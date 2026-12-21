import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FeedbackButton, Reveal, useFeedback } from './Feedback';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Icon } from './Icon';
import { calendarMonth, levelFor, localDay, streak, xpPerLevel } from './progress';
import { maxHearts, type Session } from './quiz';
import { colors } from './theme';

export type StatusKind = 'flame' | 'level' | 'hearts';

function SymbolIcon({ kind, size = 30, empty = false }: { kind: StatusKind; size?: number; empty?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      {kind === 'flame' ? (
        <>
          <Path fill={colors.flame} d="M15 1C23 5 28 13 28 19a12 12 0 0 1-24 0q0-5 5-11l2 6Q17 8 15 1Z" />
          <Path fill="#FFCF45" d="M17 13q6 6 5 11a6 6 0 0 1-12-1q0-3 3-5l1 3q3-4 3-8Z" />
        </>
      ) : kind === 'level' ? (
        <>
          <Path fill={colors.levelText} d="M14 2q2-1 4 0l10 6q1 1 1 3v11q0 2-2 3l-9 5q-2 1-4 0l-9-5q-2-1-2-3V11q0-2 1-3Z" />
          <Path fill={colors.level} d="M16 2 28 9V21L16 28 4 21V9Z" />
          <Path fill="#69CEFF" d="M16 2 28 9 16 13 4 9Z" />
          <Path fill="white" d="M8 11 13 15 16 10 19 15 24 11 22 21H10Z" />
        </>
      ) : (
        <>
          <Path fill={empty ? colors.divider : colors.heartText} d="M16 7C6-4-5 10 5 21L14 29Q16 31 18 29L27 21C37 10 26-4 16 7Z" />
          <Path fill={empty ? colors.divider : colors.heart} d="M16 7C6-4-5 10 6 19L16 27 26 19C37 10 26-4 16 7Z" />
          <Path d="M6 12Q6 8 10 8" stroke="white" opacity={0.75} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}
    </Svg>
  );
}

export function HeartButton({ hearts, onPress }: { hearts: number; onPress: () => void }) {
  return (
    <FeedbackButton accessibilityRole="button" accessibilityLabel={`Herzen, ${hearts} von ${maxHearts}`}
      onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <SymbolIcon kind="hearts" />
      <Text style={[styles.value, { color: colors.heartText }]}>{hearts}</Text>
    </FeedbackButton>
  );
}

type StatusProps = { session: Session; onOpen: (kind: StatusKind) => void };

function streakLabel(count: number) {
  return `${count} ${count === 1 ? 'Tag' : 'Tage'} in Folge`;
}

export function PlayerStatus({ session: { days, xp, hearts }, onOpen }: StatusProps) {
  const count = streak(days, localDay(new Date()));
  return (
    <View style={styles.bar}>
      <View style={styles.row}>
        <View style={styles.side}>
          <FeedbackButton accessibilityRole="button" accessibilityLabel={`Flammenkalender, ${streakLabel(count)}`}
            onPress={() => onOpen('flame')} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
            <SymbolIcon kind="flame" />
            <Text style={[styles.value, { color: colors.flameText }]}>{count}</Text>
          </FeedbackButton>
        </View>
        <FeedbackButton accessibilityRole="button" accessibilityLabel={`Level ${levelFor(xp)}, ${xp} XP`}
          onPress={() => onOpen('level')} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
          <SymbolIcon kind="level" />
          <Text style={[styles.value, { color: colors.levelText }]}>Level {levelFor(xp)}</Text>
        </FeedbackButton>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>
          <HeartButton hearts={hearts} onPress={() => onOpen('hearts')} />
        </View>
      </View>
    </View>
  );
}

const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const week = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

function Calendar({ days }: { days: number[] }) {
  const [offset, setOffset] = useState(0);
  const today = localDay(new Date());
  const count = streak(days, today);
  const { start, length, padding, year, month } = calendarMonth(today, offset);
  return (
    <>
      <SymbolIcon kind="flame" size={56} />
      <Text accessibilityRole="header" style={styles.title}>{streakLabel(count)}</Text>
      <Text style={styles.note}>Öffne GeoKing jeden Tag, um deine Serie fortzusetzen.</Text>
      <View style={styles.month}>
        <FeedbackButton accessibilityRole="button" accessibilityLabel="Vorheriger Monat" onPress={() => setOffset(offset - 1)}
          style={[styles.item, { transform: [{ rotate: '180deg' }] }]}>
          <Icon name="arrow" />
        </FeedbackButton>
        <Text style={styles.monthName} accessibilityLiveRegion="polite">{months[month]} {year}</Text>
        <FeedbackButton accessibilityRole="button" accessibilityLabel="Nächster Monat" disabled={!offset}
          style={[styles.item, !offset && { opacity: 0.3 }]} onPress={() => setOffset(offset + 1)}>
          <Icon name="arrow" />
        </FeedbackButton>
      </View>
      <View style={styles.grid}>
        {week.map(label => <Text key={label} style={styles.weekday}>{label}</Text>)}
        {Array.from({ length: padding + length }, (_, i) => {
          const day = i - padding + 1;
          if (day < 1) return <View key={i} style={styles.cell} />;
          const date = start + day - 1;
          const visited = days.includes(date);
          return (
            <View key={i} style={styles.cell} accessible
              accessibilityLabel={`${day}. ${months[month]}${date === today ? ', heute' : ''}${visited ? ', Flamme gesammelt' : ''}`}>
              <Text style={[styles.day, visited && styles.visited, date === today && styles.today]}>{day}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.note}>Orange markiert deine Tage mit Flamme.</Text>
    </>
  );
}

function HeartDetails({ hearts, nextHeartAt }: Pick<Session, 'hearts' | 'nextHeartAt'>) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (nextHeartAt === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [nextHeartAt]);
  const seconds = Math.max(0, Math.ceil(((nextHeartAt ?? now) - now) / 1000));
  return (
    <>
      <View style={styles.hearts}>
        {Array.from({ length: maxHearts }, (_, i) => <SymbolIcon kind="hearts" key={i} size={36} empty={i >= hearts} />)}
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {hearts === maxHearts ? 'Alle Herzen voll!' : hearts === 0 ? 'Keine Herzen mehr' : `${hearts} von ${maxHearts} Herzen`}
      </Text>
      {nextHeartAt !== null && (
        <>
          <Text style={styles.note}>Nächstes Herz in</Text>
          <Text style={styles.timer}>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</Text>
        </>
      )}
      <Text style={styles.note}>Jede falsche Antwort kostet ein Herz. Alle 30 Minuten bekommst du ein Herz zurück, bis du wieder fünf hast.</Text>
      {hearts === 0 && <Text style={styles.note}>Mit dem nächsten Herz kannst du weiterspielen.</Text>}
    </>
  );
}

function LevelDetails({ xp }: { xp: number }) {
  const progress = xp % xpPerLevel;
  return (
    <>
      <SymbolIcon kind="level" size={64} />
      <Text accessibilityRole="header" style={styles.title}>Level {levelFor(xp)}</Text>
      <Text style={styles.note}>{xp} XP insgesamt</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${100 * progress / xpPerLevel}%` }]} />
      </View>
      <Text style={styles.monthName}>{progress} von {xpPerLevel} XP</Text>
      <Text style={styles.note}>Noch {xpPerLevel - progress} XP bis Level {levelFor(xp) + 1}.</Text>
    </>
  );
}

export function StatusPopup({ kind, session, onClose }: { kind: StatusKind; session: Session; onClose: () => void }) {
  const { reducedMotion } = useFeedback();
  return (
    <Modal transparent animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={onClose}>
      <SafeAreaView style={styles.overlay}>
        <FeedbackButton accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <Reveal style={styles.card} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.body}>
            {kind === 'flame' && <Calendar days={session.days} />}
            {kind === 'hearts' && <HeartDetails hearts={session.hearts} nextHeartAt={session.nextHeartAt} />}
            {kind === 'level' && <LevelDetails xp={session.xp} />}
            <FeedbackButton accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <Text style={styles.closeText}>Schließen</Text>
            </FeedbackButton>
          </ScrollView>
        </Reveal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.divider },
  row: {
    alignSelf: 'center', width: '100%', maxWidth: 560, paddingHorizontal: 16, paddingVertical: 4,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  side: { flex: 1, alignItems: 'flex-start' },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minWidth: 48, minHeight: 48, paddingHorizontal: 4, gap: 5 },
  value: { fontWeight: '800', fontSize: 18, flexShrink: 1 },
  pressed: { opacity: 0.7 },
  overlay: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#15213B80' },
  card: { width: '100%', maxWidth: 400, maxHeight: '100%', backgroundColor: colors.surface, borderRadius: 20 },
  body: { padding: 20, paddingTop: 24, gap: 12, alignItems: 'center' },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  note: { color: colors.muted, fontSize: 15, lineHeight: 21, textAlign: 'center' },
  month: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' },
  monthName: { flexShrink: 1, textAlign: 'center', color: colors.text, fontSize: 17, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: '100%' },
  weekday: { width: '14.2857%', textAlign: 'center', color: colors.muted, fontWeight: '700', marginBottom: 8 },
  cell: { width: '14.2857%', alignItems: 'center', justifyContent: 'center', minHeight: 36 },
  day: { color: colors.text, width: '94%', maxWidth: 36, textAlign: 'center', lineHeight: 30, borderRadius: 16, overflow: 'hidden' },
  visited: { backgroundColor: '#FFE6C9', color: colors.flameText, fontWeight: '800' },
  today: { backgroundColor: colors.flameText, color: colors.surface },
  hearts: { flexDirection: 'row', gap: 6 },
  timer: { fontSize: 32, color: colors.heartText, fontWeight: '800', fontVariant: ['tabular-nums'] },
  track: { height: 12, borderRadius: 6, backgroundColor: colors.primarySoft, width: '100%' },
  fill: { height: 12, borderRadius: 6, backgroundColor: colors.level },
  close: { marginTop: 8, minHeight: 48, width: '100%', justifyContent: 'center', backgroundColor: colors.primary, borderRadius: 12 },
  closeText: { color: colors.surface, fontWeight: '700', fontSize: 17, textAlign: 'center' },
});
