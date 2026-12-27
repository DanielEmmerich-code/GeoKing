import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, type Dispatch } from 'react';
import {
  AccessibilityInfo, BackHandler, Platform, ScrollView, type ScrollViewInstance,
  StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { FeedbackButton, Reveal } from './Feedback';
import { AnswerGrid } from './AnswerGrid';
import { FlagDeck, useCardTurn } from './FlagDeck';
import { flags, paths } from './flags';
import { Icon } from './Icon';
import { fonts, palettes, statusColors } from './journey/theme';
import { coinsPerMission, maxHearts, xpPerFlag, type Action, type Session } from './quiz';
import { colors } from './theme';

const theme = palettes.dark;
const gold = '#FFCC86';

type Props = {
  round: NonNullable<Session['round']>;
  dispatch: Dispatch<Action>;
  hearts: number;
  onHearts: () => void;
  onStart: (index: number) => void;
};

export function QuizScreen({ round, dispatch, hearts, onHearts, onStart }: Props) {
  const { turn, animate } = useCardTurn();
  const scroll = useRef<ScrollViewInstance>(null);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = Math.max(46, insets.top);
  const available = height - top - insets.bottom;
  const column = Math.min(480, width - insets.left - insets.right);
  // Reserve space for the header and the action, then compress the gaps on shorter screens.
  const scale = Math.min(1.15, column / 393, Math.max(0.69, (available - 166) / 511));
  const spacing = Math.max(0.18, Math.min(scale, (available - 132 - 511 * scale) / 129));
  const { questions, index, selected, initialCount, firstTryCorrect, reviewCorrect } = round;
  const answered = selected !== null;
  const question = questions[index];
  const retries = questions.length - initialCount;
  const review = index >= initialCount;
  const position = review ? index - initialCount : index;
  const count = review ? retries : initialCount;
  const step = `${review ? 'Wiederholung' : 'Frage'} ${position + 1} von ${count}`;
  const xp = firstTryCorrect * xpPerFlag;
  const result = `${firstTryCorrect} von ${initialCount} auf Anhieb richtig`;
  const feedback = !question ? `${result}. +${xp} XP, +${coinsPerMission} Münzen.` : selected === question.id
    ? 'Richtig.'
    : `Falsch. Die richtige Antwort ist ${flags[question.id].name}.`;
  const missionNumber = round.missionIndex + 1;
  const path = paths[round.pathId];
  const section = path.sectionFor(round.missionIndex);
  const nextSection = missionNumber < path.missions.length ? path.sectionFor(missionNumber) : null;
  const paused = hearts === 0 && index + 1 < questions.length;
  const nextLabel = paused ? 'Keine Herzen mehr' : index + 1 === questions.length ? 'Ergebnis' : 'Weiter';

  function advance() {
    if (paused) return onHearts();
    if (questions[index + 1]) animate();
    dispatch({ type: 'next' });
  }

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [index, missionNumber]);

  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      dispatch({ type: 'exit' });
      return true;
    });
    return () => handler.remove();
  }, [dispatch]);

  useEffect(() => {
    if (Platform.OS !== 'web' && (answered || !question)) {
      AccessibilityInfo.announceForAccessibility(feedback);
    }
  }, [answered, question, feedback]);

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.page}>
      <StatusBar style="light" />
      <ScrollView ref={scroll} showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, {
          width: column, paddingTop: top + 8, paddingBottom: insets.bottom,
          paddingHorizontal: Math.min(24, column * 0.065),
        }, !question && styles.center]}>
        {question ? (
          <>
            <View style={styles.header}>
              <FeedbackButton accessibilityRole="button" accessibilityLabel="Zurück zum Lernpfad"
                onPress={() => dispatch({ type: 'exit' })} style={styles.back}>
                <Image source={require('../assets/design/topics/back.svg')} accessible={false} style={styles.arrow} />
              </FeedbackButton>
              <Text style={[styles.step, column < 365 && styles.smallStep]}
                accessibilityLiveRegion="polite" accessibilityLabel={step}>
                {review && column < 365 ? `Wdh. ${position + 1} von ${count}` : step}
              </Text>
              <Text style={styles.xp}>{xp} XP</Text>
              <FeedbackButton accessibilityRole="button" accessibilityLabel={`Herzen, ${hearts} von ${maxHearts}`}
                onPress={onHearts} style={styles.hearts}>
                <Image source={require('../assets/design/quiz/heart.svg')} accessible={false} style={styles.heart} />
                <Text style={styles.value}>{hearts}</Text>
              </FeedbackButton>
            </View>
            <View style={[styles.steps, { marginBottom: 45 * spacing }]} accessible={false}>
              {Array.from({ length: count }, (_, i) => (
                <View key={i} style={[styles.segment, i <= position && styles.filled]} />
              ))}
            </View>
            <FlagDeck index={index} questions={questions} turn={turn} scale={scale} />
            <Text accessibilityRole="header" style={[styles.prompt, {
              marginTop: 33 * spacing, marginBottom: 51 * spacing,
              fontSize: 31 * scale, lineHeight: 35 * scale, letterSpacing: -0.95 * scale,
            }]}>{'Zu welchem Land\ngehört diese Flagge?'}</Text>
            <AnswerGrid question={question} selected={selected} scale={scale} turn={turn}
              onSelect={id => dispatch({ type: 'select', id, now: Date.now() })} />
            {answered && (
              <FeedbackButton accessibilityRole="button" accessibilityLabel={`${nextLabel}. ${feedback}`}
                style={({ pressed }) => [styles.button, styles.next, pressed && styles.pressed]}
                onPress={advance}>
                <Text style={styles.buttonText}>{nextLabel}</Text>
              </FeedbackButton>
            )}
          </>
        ) : (
          <>
            <Reveal pop style={styles.badge}><Icon name="trophy" size={40} color={colors.text} /></Reveal>
            <Text accessibilityRole="header" style={styles.result}>Mission {missionNumber} abgeschlossen</Text>
            <Text accessibilityLiveRegion="polite" style={styles.title}>{result}</Text>
            <View style={styles.rewards}>
              <Text style={styles.xp}>+{xp} XP</Text>
              <View style={styles.coins}>
                <Image source={require('../assets/design/coin.svg')} accessible={false} style={styles.coin} />
                <Text style={styles.rewardText}>+{coinsPerMission} Münzen</Text>
              </View>
            </View>
            <Text style={styles.detail}>
              {retries === 0
                ? 'Alle Flaggen auf Anhieb erkannt!'
                : `Wiederholung: ${reviewCorrect} von ${retries} richtig · 0 XP`}
            </Text>
            {!nextSection && <Text style={styles.title}>{path.title} abgeschlossen!</Text>}
            {nextSection && section !== nextSection && (
              <Text style={styles.title}>Weiter geht’s mit {path.title} · {nextSection.difficulty}</Text>
            )}
            {nextSection && (
              <FeedbackButton
                accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                onPress={() => onStart(missionNumber)}
              >
                <Text style={styles.buttonText}>Weiter zu Mission {missionNumber + 1}</Text>
              </FeedbackButton>
            )}
            <FeedbackButton
              accessibilityRole="button" style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              onPress={() => dispatch({ type: 'exit' })}
            >
              <Text style={styles.buttonText}>Zurück zum Lernpfad</Text>
            </FeedbackButton>
            <FeedbackButton
              accessibilityRole="button" style={styles.again}
              onPress={() => onStart(round.missionIndex)}
            >
              <Text style={styles.xp}>Mission wiederholen</Text>
            </FeedbackButton>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.background },
  content: { alignSelf: 'center' },
  center: { flexGrow: 1, justifyContent: 'center', gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginLeft: -14, marginRight: 7 },
  arrow: { width: 19.3, height: 15.4667, transform: [{ rotate: '180deg' }] },
  step: { flex: 1, fontFamily: fonts.display, fontSize: 17, lineHeight: 24, letterSpacing: -0.25, color: theme.text },
  smallStep: { fontSize: 15 },
  xp: { fontFamily: fonts.display, fontSize: 16, lineHeight: 24, color: gold },
  hearts: { flexDirection: 'row', alignItems: 'center', gap: 6, marginLeft: 20, minWidth: 53, minHeight: 48 },
  heart: { width: 22, height: 22 },
  value: { fontFamily: fonts.display, fontSize: 17, lineHeight: 24, color: theme.text },
  steps: { flexDirection: 'row', gap: 6, marginTop: 11 },
  segment: { flex: 1, height: 5, borderRadius: 2.5, backgroundColor: theme.divider },
  filled: { backgroundColor: gold },
  prompt: { fontFamily: fonts.display, marginHorizontal: -10, textAlign: 'center', color: theme.text },
  next: { marginTop: 12 },
  button: {
    minHeight: 48, borderRadius: 16, padding: 12, backgroundColor: gold,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonText: { color: theme.background, fontSize: 17, fontFamily: fonts.display, textAlign: 'center' },
  pressed: { opacity: 0.8 },
  badge: { alignSelf: 'center', padding: 20, borderRadius: 40, backgroundColor: gold, marginBottom: 8 },
  rewards: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 14 },
  coins: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFD27514',
    borderWidth: 1, borderColor: '#FFD27540', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 22,
  },
  coin: { width: 23, height: 23 },
  rewardText: { fontFamily: fonts.display, fontSize: 16, color: statusColors.coins },
  result: { color: theme.text, fontSize: 28, fontFamily: fonts.display, textAlign: 'center' },
  title: { color: theme.text, fontSize: 22, fontFamily: fonts.display, textAlign: 'center' },
  detail: { color: theme.muted, fontSize: 15, textAlign: 'center', marginBottom: 16 },
  again: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});
