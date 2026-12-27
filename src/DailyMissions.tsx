import { Image } from 'expo-image';
import { useEffect, useState, type Ref } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from 'react-native';
import { FeedbackButton } from './Feedback';
import { PassBackground, PassTrophy, Perforation, Stamp } from './MissionPassArtwork';
import { fonts, palettes, type JourneyTheme } from './journey/theme';
import {
  dailyBonus, dailyBonusXp, dailyDestination, dailyGoals, secondsUntilReset, stampXp, type DailyGoal,
} from './daily';
import { paths, type PathId } from './flags';
import type { Progress } from './progress';

type Props = {
  theme: JourneyTheme;
  session: Progress;
  continent: PathId;
  bonusIcon: Ref<ViewInstance>;
  onClaimBonus?: () => void;
  onStart?: (index: number, pathId: PathId) => void;
  onChangePath: () => void;
};

const navyPass = {
  text: palettes.dark.text, muted: palettes.dark.muted, brand: '#FFCC86', divider: '#B1BED424',
  complete: '#76DFBE', colors: ['#93C6FF', '#FFBB90', '#B8AAFF'],
};
const goldPass = {
  text: '#382108', muted: '#65410F', brand: '#532F04', divider: '#77460445',
  complete: '#694007', colors: navyPass.colors,
};

function ResetTimer() {
  const [seconds, setSeconds] = useState(() => secondsUntilReset(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setSeconds(secondsUntilReset(new Date())), 1000);
    return () => clearInterval(timer);
  }, []);
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(value => String(value).padStart(2, '0')).join(':');
  return <Text style={styles.timer}>Neu in {clock}</Text>;
}

function describeGoal(goal: DailyGoal) {
  const { target } = goal;
  switch (goal.kind) {
    case 'rounds':
      return { title: 'Aufwärmen', description: `Spiele ${target} Quizrunden.` };
    case 'xp':
      return { title: 'Erfahrung', description: `Sammle ${target} XP.` };
    case 'seconds':
      return { title: 'Lernzeit', description: `Übe ${target / 60} Minuten im Quiz.` };
    case 'perfect':
      return { title: 'Fehlerfrei', description: `Spiele ${target === 1 ? 'eine Runde' : target + ' Runden'} ohne Fehler.` };
    case 'bestCombo':
      return { title: 'Flaggenprofi', description: `Erkenne ${target} Flaggen in Folge richtig.` };
    case 'travel':
      return { title: 'Weltreise', description: goal.path ? `Spiele eine Runde in ${paths[goal.path].title}.`
        : 'Spiele je eine Runde auf zwei Kontinenten.' };
  }
}

function MissionRow({ goal, index, gold, compact }: {
  goal: DailyGoal; index: number; gold: boolean; compact: boolean;
}) {
  const { value, target } = goal;
  const { title, description } = describeGoal(goal);
  const pass = gold ? goldPass : navyPass;
  const complete = value >= target;
  const color = complete ? pass.complete : pass.colors[index];
  const counter = goal.kind === 'seconds'
    ? `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')} min`
    : `${value} / ${target}`;
  return (
    <View accessible accessibilityLabel={`${title}. ${description} ${complete ? 'Abgeschlossen' : counter}. ${stampXp[index]} XP`}
      style={[styles.mission, compact && styles.compact]}>
      <Stamp index={index} color={color} complete={complete} gold={gold} compact={compact} />
      <View style={[styles.info, styles.goal, { borderBottomColor: index < 2 ? pass.divider : 'transparent' }]}>
        <View style={styles.row}>
          <Text style={[styles.name, { color: pass.text }]}>{title}</Text>
          <Text style={[styles.points, { color }]}>+{stampXp[index]} XP</Text>
        </View>
        <Text style={[styles.description, { color: pass.muted }]}>{description}</Text>
        <View style={styles.progress}>
          {complete ? <Text style={[styles.done, { color }]}>Abgeschlossen</Text> : (
            <>
              <View style={styles.track}>
                <View style={[styles.fill, { backgroundColor: color, width: `${100 * value / target}%` }]} />
              </View>
              <Text style={[styles.counter, { color }]}>{counter}</Text>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

export function DailyMissions({ theme, session, continent, bonusIcon, onClaimBonus, onStart, onChangePath }: Props) {
  const { width, fontScale } = useWindowDimensions();
  const compact = Math.min(480, width) / fontScale < 370;
  const goals = dailyGoals(session);
  const destination = dailyDestination(goals[2], session.daily?.continents ?? [], continent);
  const nextMission = Math.min(session.completed[destination], paths[destination].missions.length - 1);
  const done = goals.filter(goal => goal.value >= goal.target).length;
  const gold = done === goals.length;
  const pass = gold ? goldPass : navyPass;
  const claimed = session.daily?.rewarded;
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>Tagesmissionen</Text>
      <ResetTimer />
      <View style={styles.pass}>
        <PassBackground gold={gold} />
        <View style={[styles.row, styles.header]}>
          <View style={styles.brand}>
            <Image source={require('../assets/design/pass/crown.svg')} style={styles.crown}
              tintColor={gold ? pass.brand : undefined} accessible={false} />
            <Text style={[styles.brandName, { color: pass.brand }]}>GEOKING</Text>
          </View>
          <Text style={[styles.count, { color: pass.text }]} accessibilityLiveRegion="polite">
            {done} von {goals.length} Stempeln
          </Text>
        </View>
        <Perforation gold={gold} />
        <View style={styles.missions}>
          {goals.map((goal, index) => (
            <MissionRow key={goal.kind} goal={goal} index={index} gold={gold} compact={compact} />
          ))}
        </View>
        <Perforation gold={gold} />
        <FeedbackButton disabled={!onClaimBonus} onPress={onClaimBonus} accessible
          accessibilityRole={onClaimBonus ? 'button' : 'text'} accessibilityLiveRegion="polite"
          accessibilityLabel={onClaimBonus ? `Tagesbonus abholen, ${dailyBonus} Münzen und ${dailyBonusXp} XP` : undefined}
          style={[styles.bonus, compact && styles.compact]}>
          <View ref={bonusIcon} collapsable={false}><PassTrophy /></View>
          <View style={styles.info}>
            <View style={styles.row}>
              <Text style={[styles.name, { color: pass.brand }]}>Tagesbonus</Text>
              {!gold && <Text style={[styles.bonusXp, { color: pass.brand }]}>+{dailyBonusXp} XP</Text>}
            </View>
            <Text style={[styles.bonusHint, { color: pass.muted }]}>
              {gold ? `${dailyBonusXp} XP + ${dailyBonus} Münzen` : `+${dailyBonus} Münzen für 3 Stempel`}
            </Text>
          </View>
          {gold && (claimed ? (
            <Text style={[styles.done, { color: pass.text }]}>Abgeholt</Text>
          ) : (
            <Text style={styles.claim}>Abholen</Text>
          ))}
        </FeedbackButton>
      </View>
      <FeedbackButton accessibilityRole="button" onPress={onStart ? () => onStart(nextMission, destination) : onChangePath}
        accessibilityHint={onStart ? `Startet die nächste Mission in ${paths[destination].title}` : undefined}
        style={[styles.button, { backgroundColor: theme.accent }]}>
        <Text style={[styles.buttonLabel, { color: theme.background }]}>{onStart ? 'Flaggenquiz starten' : 'Lernpfad wählen'}</Text>
      </FeedbackButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 23 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 40, letterSpacing: -0.48 },
  timer: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 23, color: palettes.dark.muted, marginTop: 4, fontVariant: ['tabular-nums'] },
  pass: { marginTop: 21, borderRadius: 22, overflow: 'hidden', backgroundColor: palettes.dark.surface },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', alignContent: 'center', columnGap: 6 },
  header: { minHeight: 61, paddingHorizontal: 18, paddingVertical: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  crown: { width: 21, height: 21 },
  brandName: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 24, letterSpacing: 1.68 },
  count: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 24 },
  missions: { paddingTop: 18, paddingBottom: 3 },
  mission: { flexDirection: 'row', paddingLeft: 17, paddingRight: 18, paddingTop: 8, paddingBottom: 13, gap: 15 },
  info: { flex: 1 },
  goal: { borderBottomWidth: 1, paddingBottom: 13 },
  name: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24, letterSpacing: -0.29 },
  points: { fontFamily: fonts.mono, fontSize: 14, lineHeight: 22 },
  description: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, marginTop: 7 },
  progress: { flexDirection: 'row', alignItems: 'center', marginTop: 6, minHeight: 22 },
  done: { fontFamily: fonts.semiBold, fontSize: 13, lineHeight: 21 },
  counter: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 22, textAlign: 'right', minWidth: 75, paddingLeft: 6 },
  track: { height: 6, borderRadius: 3, backgroundColor: '#3A465F', flex: 1 },
  fill: { height: '100%', borderRadius: 3 },
  bonus: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 92, paddingVertical: 14 },
  bonusXp: { fontFamily: fonts.mono, fontSize: 17, lineHeight: 26 },
  bonusHint: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 23, marginTop: 3 },
  claim: { fontFamily: fonts.display, color: '#FFE7A4', fontSize: 15, backgroundColor: '#432806', borderRadius: 12, padding: 12 },
  compact: { paddingHorizontal: 12, gap: 9 },
  button: { minHeight: 52, marginTop: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14, padding: 12 },
  buttonLabel: { fontFamily: fonts.display, fontSize: 17, lineHeight: 25, letterSpacing: -0.27, textAlign: 'center' },
});
