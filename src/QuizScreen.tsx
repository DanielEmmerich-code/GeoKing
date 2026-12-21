import { useEffect, type Dispatch } from 'react';
import {
  AccessibilityInfo, BackHandler, Image, Platform, ScrollView, StyleSheet,
  Text, View,
} from 'react-native';
import { FeedbackButton, Reveal } from './Feedback';
import { SafeAreaView } from 'react-native-safe-area-context';
import { flags, paths, type CountryId } from './flags';
import { HeartButton } from './PlayerStatus';
import { flagImages } from './flagImages';
import { Icon } from './Icon';
import { xpPerFlag, type Action, type Session } from './quiz';
import { colors } from './theme';

type Props = {
  round: NonNullable<Session['round']>;
  dispatch: Dispatch<Action>;
  hearts: number;
  onHearts: () => void;
  onStart: (index: number) => void;
};

function Flag({ id }: { id: CountryId }) {
  const { source, ratio } = flagImages[id];
  return (
    <Reveal style={[styles.flag, id !== 'NP' && styles.flagShadow, { aspectRatio: ratio }]}>
      <Image
        key={id} source={source} resizeMode="contain" style={{ width: '100%', height: '100%' }}
        accessible accessibilityRole="image" accessibilityLabel={flags[id].description}
      />
    </Reveal>
  );
}

export function QuizScreen({ round, dispatch, hearts, onHearts, onStart }: Props) {
  const { questions, index, selected, initialCount, firstTryCorrect, reviewCorrect } = round;
  const answered = selected !== null;
  const question = questions[index];
  const retries = questions.length - initialCount;
  const review = index >= initialCount;
  const position = review ? index - initialCount : index;
  const count = review ? retries : initialCount;
  const step = `${review ? 'Wiederholung' : 'Frage'} ${position + 1} von ${count}`;
  const xp = firstTryCorrect * xpPerFlag;
  const result = `${firstTryCorrect} von ${initialCount} auf Anhieb richtig · +${xp} XP`;
  const feedback = !question ? result : selected === question.id
    ? 'Richtig.'
    : `Falsch. Die richtige Antwort ist ${flags[question.id].name}.`;
  const missionNumber = round.missionIndex + 1;
  const path = paths[round.pathId];
  const section = path.sectionFor(round.missionIndex);
  const nextSection = missionNumber < path.missions.length ? path.sectionFor(missionNumber) : null;
  const paused = hearts === 0 && index + 1 < questions.length;
  const nextLabel = paused ? 'Keine Herzen mehr' : index + 1 === questions.length ? 'Ergebnis' : 'Weiter';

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
    <SafeAreaView style={styles.page}>
      <ScrollView
        key={`${round.missionIndex}-${index}`}
        contentContainerStyle={[styles.content, !question && styles.center]}
      >
        {question ? (
          <>
            <View style={styles.header}>
              <FeedbackButton
                accessibilityRole="button" accessibilityLabel="Zurück zum Lernpfad"
                onPress={() => dispatch({ type: 'exit' })} style={styles.back}
              >
                <Icon name="arrow" color={colors.text} />
              </FeedbackButton>
              <View style={styles.progress}>
                <View style={styles.header}>
                  <Text style={styles.step} accessibilityLiveRegion="polite">{step}</Text>
                  <Text style={styles.xp}>{xp} XP</Text>
                </View>
                <View style={styles.steps} accessible={false}>
                  {Array.from({ length: count }, (_, i) => (
                    <View key={i} style={[styles.segment, i <= position && styles.filled]} />
                  ))}
                </View>
              </View>
              <HeartButton hearts={hearts} onPress={onHearts} />
            </View>
            <Text accessibilityRole="header" style={styles.title}>Zu welchem Land gehört diese Flagge?</Text>
            <Flag id={question.id} />
            {[0, 2].map(start => (
              <View key={start} style={styles.row}>
                {question.options.slice(start, start + 2).map(id => {
                  const solution = answered && id === question.id;
                  const wrong = id === selected && !solution;
                  const fill = solution ? colors.success : wrong ? colors.error : null;
                  return (
                    <FeedbackButton
                      key={id}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: answered, selected: id === selected }}
                      accessibilityLabel={flags[id].name + (solution ? ', richtig' : wrong ? ', falsch' : '')}
                      disabled={answered}
                      onPress={() => dispatch({ type: 'select', id, now: Date.now() })}
                      style={({ pressed }) => [
                        styles.answer, pressed && styles.highlight,
                        fill && { backgroundColor: fill, borderColor: fill },
                      ]}
                    >
                      <Text style={[styles.name, fill && styles.marked]}>{flags[id].name}</Text>
                    </FeedbackButton>
                  );
                })}
              </View>
            ))}
            {answered && (
              <FeedbackButton
                accessibilityRole="button"
                accessibilityLabel={`${nextLabel}. ${feedback}`}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
                onPress={paused ? onHearts : () => dispatch({ type: 'next' })}
              >
                <Text style={styles.buttonText}>{nextLabel}</Text>
              </FeedbackButton>
            )}
          </>
        ) : (
          <>
            <Reveal pop style={styles.badge}><Icon name="trophy" size={40} color={colors.text} /></Reveal>
            <Text accessibilityRole="header" style={styles.result}>Mission {missionNumber} abgeschlossen</Text>
            <Text accessibilityLiveRegion="polite" style={styles.title}>{result}</Text>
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
  page: { flex: 1, backgroundColor: colors.background },
  content: {
    width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 20,
    paddingTop: 8, paddingBottom: 24, gap: 12,
  },
  center: { flexGrow: 1, justifyContent: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '180deg' }] },
  step: { flexShrink: 1, fontSize: 15, fontWeight: '600', textAlign: 'center', color: colors.muted },
  xp: { fontWeight: '700', fontSize: 17, color: colors.primary },
  progress: { flex: 1, gap: 6 },
  steps: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.divider },
  filled: { backgroundColor: colors.primary },
  title: { color: colors.text, fontSize: 22, fontWeight: '600', textAlign: 'center' },
  flag: {
    alignSelf: 'center', width: '64%', maxWidth: 204, marginVertical: 8,
  },
  flagShadow: {
    boxShadow: '0 0 0 1px #15213B26, 0 4px 12px #15213B18',
  },
  row: { flexDirection: 'row', gap: 12 },
  answer: {
    flex: 1, minHeight: 56, justifyContent: 'center',
    padding: 8, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.outline, borderRadius: 16,
  },
  highlight: { backgroundColor: colors.primarySoft },
  name: { color: colors.text, fontWeight: '600', fontSize: 17, textAlign: 'center' },
  marked: { color: colors.surface },
  button: {
    minHeight: 52, borderRadius: 12, padding: 12, marginTop: 4,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  buttonText: { color: colors.surface, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  pressed: { backgroundColor: colors.primaryShadow },
  badge: { alignSelf: 'center', padding: 20, borderRadius: 40, backgroundColor: colors.reward, marginBottom: 8 },
  result: { color: colors.text, fontSize: 28, fontWeight: '700', textAlign: 'center' },
  detail: { color: colors.muted, fontSize: 15, textAlign: 'center', marginBottom: 16 },
  again: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});
