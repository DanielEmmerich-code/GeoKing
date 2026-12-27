import { useEffect, useState, type PropsWithChildren } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { FeedbackButton, Reveal, useFeedback } from './Feedback';
import { dailyBonus, dailyBonusXp } from './daily';
import { Icon } from './Icon';
import { JourneyIcon } from './journey/artwork';
import { fonts, palettes, statusColors, type JourneyTheme } from './journey/theme';
import { CardGradient } from './ProfileArtwork';
import { calendarMonth, levelFor, localDay, streak, xpPerLevel } from './progress';
import { coinsPerMission, maxHearts, refillTime, type Session } from './quiz';

export type StatusKind = keyof typeof statusColors;

const dark = palettes.dark;
const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const week = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const gradients = { flame: '#3D2B31', level: '#322E54', coins: '#403322', hearts: '#402636' };

function Calendar({ days, theme }: { days: number[]; theme: JourneyTheme }) {
  const [offset, setOffset] = useState(0);
  const { height } = useWindowDimensions();
  const short = height < 720;
  const today = localDay(new Date());
  const count = streak(days, today);
  const { start, length, padding, year, month } = calendarMonth(today, offset);
  const visited = new Set(days);
  return (
    <>
      <View style={[styles.emblem, styles.flame, short && styles.smallFlame]}>
        <JourneyIcon art={theme.art} name="flame" size={short ? 28 : 40} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, short && styles.smallTitle]}>{count} {count === 1 ? 'Tag' : 'Tage'} in Folge</Text>
      {!short && <Text style={styles.note}>Öffne GeoKing morgen wieder, um deine Serie fortzusetzen.</Text>}
      <View style={[styles.panel, styles.calendar, short && styles.smallCalendar]}>
        <View style={styles.row}>
          <FeedbackButton accessibilityRole="button" accessibilityLabel="Vorheriger Monat"
            onPress={() => setOffset(value => value - 1)} style={[styles.arrow, styles.previous]}>
            <Icon name="down" color={dark.text} size={19} />
          </FeedbackButton>
          <Text style={styles.month} accessibilityLiveRegion="polite">{months[month]} {year}</Text>
          <FeedbackButton accessibilityRole="button" accessibilityLabel="Nächster Monat"
            disabled={offset === 0} accessibilityState={{ disabled: offset === 0 }}
            style={[styles.arrow, styles.next, offset === 0 && styles.disabled]}
            onPress={() => setOffset(value => Math.min(0, value + 1))}>
            <Icon name="down" color={dark.text} size={19} />
          </FeedbackButton>
        </View>
        <View style={styles.grid}>
          {week.map(label => <Text key={label} style={styles.weekday}>{label}</Text>)}
          {Array.from({ length: padding + length }, (_, i) => {
            const day = i - padding + 1;
            if (day < 1) return <View key={i} style={[styles.cell, short && styles.smallCell]} />;
            const date = start + day - 1;
            const active = visited.has(date);
            return (
              <View key={i} style={[styles.cell, short && styles.smallCell]} accessible
                accessibilityLabel={`${day}. ${months[month]} ${year}${date === today ? ', heute' : ''}${active ? ', Flamme gesammelt' : ''}`}>
                <View style={[styles.date, short && styles.smallDate, active && styles.visited, date === today && styles.today]}>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.day, date > today && styles.future,
                    active && styles.activeText, date === today && styles.todayText]}>{day}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
      <View style={styles.legend}>
        <View style={[styles.dot, styles.visited]} />
        <Text style={styles.key}>Aktiver Tag</Text>
        <View style={[styles.dot, styles.today]} />
        <Text style={styles.key}>Heute</Text>
      </View>
    </>
  );
}

function HeartDetails({ hearts, nextHeartAt, theme }: Pick<Session, 'hearts' | 'nextHeartAt'> & { theme: JourneyTheme }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (nextHeartAt === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [nextHeartAt]);
  const seconds = Math.max(0, Math.ceil(((nextHeartAt ?? now) - now) / 1000));
  const full = hearts === maxHearts;
  return (
    <>
      <View style={styles.hearts} aria-hidden>
        {Array.from({ length: maxHearts }, (_, i) => (
          <View key={i} style={[styles.heart, i < hearts && styles.available]}>
            <JourneyIcon name="hearts" art={theme.art} size={27} tintColor={i < hearts ? statusColors.hearts : '#65708B'} />
          </View>
        ))}
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {full ? 'Alle Herzen voll!' : hearts === 0 ? 'Keine Herzen mehr' : `${hearts} von ${maxHearts} Herzen`}
      </Text>
      <Text style={styles.note}>{hearts === 0 ? 'Mit dem nächsten Herz kannst du weiterspielen.' :
        'Jede falsche Antwort im Lernpfad kostet ein Herz.'}</Text>
      <View style={styles.panel}>
        {nextHeartAt !== null && (
          <>
            <View style={styles.row}>
              <Text style={styles.label}>Nächstes Herz in</Text>
              <Text style={styles.timer}>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { backgroundColor: statusColors.hearts, width: `${Math.max(0, 100 - 100 * seconds * 1000 / refillTime)}%` }]} />
            </View>
          </>
        )}
        <View style={styles.hint}>
          <Icon name="clock" size={20} color={statusColors.hearts} />
          <Text style={styles.hintText}>Alle {refillTime / 60_000} Minuten bekommst du ein Herz zurück, bis alle {maxHearts} voll sind.</Text>
        </View>
      </View>
    </>
  );
}

function LevelDetails({ xp, theme }: { xp: number; theme: JourneyTheme }) {
  const progress = xp % xpPerLevel;
  const level = levelFor(xp);
  const circumference = 2 * Math.PI * 45;
  return (
    <>
      <View style={[styles.emblem, styles.level]}>
        <Svg width={100} height={100} viewBox="0 0 100 100" style={StyleSheet.absoluteFill} aria-hidden>
          <Circle cx={50} cy={50} r={45} fill="none" stroke="#514A77" strokeWidth={6} />
          {progress > 0 && <Circle cx={50} cy={50} r={45} fill="none" stroke={statusColors.level} strokeWidth={6}
            strokeLinecap="round" strokeDasharray={[circumference * progress / xpPerLevel, circumference]}
            transform="rotate(-90 50 50)" />}
        </Svg>
        <JourneyIcon name="level" art={theme.art} size={44} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>Level {level}</Text>
      <Text style={styles.note}>Noch {xpPerLevel - progress} XP bis Level {level + 1}.</Text>
      <View style={styles.panel}>
        <View style={styles.row}>
          <Text style={styles.label}>Im aktuellen Level</Text>
          <Text style={styles.xp}>{progress} / {xpPerLevel} XP</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Insgesamt</Text>
          <Text style={styles.xp}>{xp} XP</Text>
        </View>
      </View>
    </>
  );
}

function CoinDetails({ coins, theme }: { coins: number; theme: JourneyTheme }) {
  return (
    <>
      <View style={styles.emblem}>
        <JourneyIcon name="coins" art={theme.art} size={80} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>{coins.toLocaleString('de-DE')} Münzen</Text>
      <Text style={styles.note}>Dein Guthaben aus allen Kontinenten</Text>
      <View style={styles.panel}>
        <View style={styles.row}>
          <Text style={styles.label}>Pro Mission</Text>
          <Text style={[styles.xp, { color: statusColors.coins }]}>+{coinsPerMission} Münzen</Text>
        </View>
        <View style={styles.divider} />
        <Text style={styles.coinHint}>Schließe eine Mission im Lernpfad ab. Auch wenn du sie erneut spielst, bekommst du die volle Belohnung.</Text>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.label}>Tagesbonus</Text>
          <Text style={[styles.xp, { color: statusColors.coins }]}>+{dailyBonus} Münzen</Text>
        </View>
        <Text style={styles.coinHint}>Sammle alle drei Stempel und hole die Münzen zusammen mit {dailyBonusXp} XP bis Mitternacht unter „Missionen“ ab.</Text>
      </View>
    </>
  );
}

type Props = { kind: StatusKind; session: Session; theme: JourneyTheme; onClose: () => void; onUseHeart?: () => void };

export function StatusPopup({ kind, session, theme, onClose, onUseHeart }: Props) {
  return (
    <DetailPopup from={gradients[kind]} accent={statusColors[kind]} onClose={onClose}>
      {kind === 'flame' && <Calendar days={session.days} theme={theme} />}
      {kind === 'level' && <LevelDetails xp={session.xp} theme={theme} />}
      {kind === 'coins' && <CoinDetails coins={session.coins} theme={theme} />}
      {kind === 'hearts' && <HeartDetails hearts={session.hearts} nextHeartAt={session.nextHeartAt} theme={theme} />}
      {kind === 'hearts' && session.inventory.reserve > 0 && (
        <FeedbackButton accessibilityRole="button" disabled={!onUseHeart || session.hearts >= maxHearts}
          style={{ minHeight: 48, justifyContent: 'center' }} onPress={onUseHeart}>
          <Text style={styles.label}>{session.hearts < maxHearts ? 'Herz einsetzen' : 'Herzen'} · {session.inventory.reserve} im Vorrat</Text>
        </FeedbackButton>
      )}
    </DetailPopup>
  );
}

type DetailProps = PropsWithChildren<{ from: string; accent: string; onClose: () => void }>;

export function DetailPopup({ from, accent, onClose, children }: DetailProps) {
  const { reducedMotion } = useFeedback();
  const { width, height } = useWindowDimensions();
  return (
    <Modal transparent animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={onClose}>
      <SafeAreaView style={styles.overlay}>
        <FeedbackButton accessible={false} style={StyleSheet.absoluteFill} onPress={onClose} />
        <Reveal style={[styles.card, width < 360 && styles.compact]} accessibilityViewIsModal>
          <CardGradient from={from} to={dark.surface} radius={26} />
          <ScrollView contentContainerStyle={[styles.body, height < 720 && styles.shortBody]}>
            {children}
          </ScrollView>
          <FeedbackButton accessibilityRole="button" onPress={onClose}
            style={[styles.close, { backgroundColor: accent }]}>
            <Text style={styles.closeText}>Schließen</Text>
          </FeedbackButton>
        </Reveal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, padding: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#050811C9' },
  card: {
    width: '100%', maxWidth: 384, maxHeight: '100%', backgroundColor: dark.surface, borderRadius: 26,
    borderWidth: 1, borderColor: '#FFFFFF21', padding: 20, paddingTop: 0, boxShadow: '0 16px 42px #03051061',
  },
  compact: { paddingHorizontal: 12, paddingBottom: 12 },
  body: { paddingTop: 28, paddingBottom: 2, alignItems: 'center' },
  shortBody: { paddingTop: 16 },
  emblem: { alignItems: 'center', justifyContent: 'center', borderRadius: 50, marginBottom: 14 },
  flame: { backgroundColor: '#FF9E731A', borderColor: '#FF9E734D', borderWidth: 1, width: 76, height: 76 },
  smallFlame: { width: 48, height: 48, marginBottom: 6 },
  smallTitle: { fontSize: 24, lineHeight: 30 },
  level: { backgroundColor: '#B8AAFF0D', width: 100, height: 100 },
  title: { color: dark.text, fontSize: 28, lineHeight: 35, letterSpacing: -0.5, fontFamily: fonts.display, textAlign: 'center' },
  note: { color: dark.muted, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 6, maxWidth: 300 },
  panel: {
    width: '100%', backgroundColor: '#101522A6', borderRadius: 18, borderColor: dark.cardBorder,
    borderWidth: 1, padding: 16, marginTop: 22, gap: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  divider: { height: 1, backgroundColor: dark.divider },
  label: { fontFamily: fonts.semiBold, fontSize: 14, color: dark.text },
  xp: { fontFamily: fonts.mono, fontSize: 14, color: statusColors.level },
  coinHint: { color: dark.muted, fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  calendar: { padding: 7, paddingBottom: 12, gap: 7 },
  smallCalendar: { paddingVertical: 5, gap: 2, marginTop: 10 },
  smallCell: { minHeight: 31 },
  smallDate: { maxWidth: 29 },
  arrow: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  previous: { transform: [{ rotate: '90deg' }] },
  next: { transform: [{ rotate: '-90deg' }] },
  disabled: { opacity: 0.3 },
  month: { flexShrink: 1, flexBasis: 0, flexGrow: 1, textAlign: 'center', color: dark.text, fontSize: 17, fontFamily: fonts.display },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.2857%', textAlign: 'center', color: dark.muted, fontFamily: fonts.semiBold, fontSize: 12, marginBottom: 7 },
  cell: { width: '14.2857%', alignItems: 'center', justifyContent: 'center', minHeight: 37 },
  date: { width: '94%', maxWidth: 32, aspectRatio: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  day: { fontFamily: fonts.semiBold, fontSize: 13, color: dark.text },
  future: { color: '#8390AA' },
  visited: { backgroundColor: '#FF9E732B', borderColor: '#FF9E7373', borderWidth: 1 },
  activeText: { color: statusColors.flame },
  today: { backgroundColor: statusColors.flame },
  todayText: { fontFamily: fonts.status, color: dark.background },
  legend: { marginTop: 15, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  key: { color: dark.muted, fontSize: 13, fontFamily: fonts.medium, marginRight: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  hearts: { flexDirection: 'row', width: '100%', justifyContent: 'center', maxWidth: 280, marginTop: 10, marginBottom: 22, gap: 8 },
  heart: { flex: 1, maxWidth: 48, aspectRatio: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#10152266', borderRadius: 15, borderWidth: 1, borderColor: dark.cardBorder },
  available: { backgroundColor: '#FF809118', borderColor: '#FF809152' },
  timer: { fontSize: 22, fontFamily: fonts.mono, color: statusColors.hearts },
  track: { height: 7, borderRadius: 4, backgroundColor: dark.track },
  fill: { height: '100%', borderRadius: 4 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hintText: { flex: 1, color: dark.muted, fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  close: { marginTop: 20, minHeight: 50, justifyContent: 'center', borderRadius: 15 },
  closeText: { color: dark.background, fontFamily: fonts.display, fontSize: 17, textAlign: 'center' },
});
