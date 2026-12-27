import { useReducer, useRef, useState } from 'react';
import { Keyboard, Modal, ScrollView, type ScrollViewInstance, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnswerGrid } from './AnswerGrid';
import { defaultAvatar, type AvatarConfig } from './avatar/avatar';
import { PixelAvatar } from './avatar/PixelAvatar';
import { useAvatar } from './avatar/useAvatar';
import type { CompanionId } from './shop/catalog';
import { duelReducer, startDuel } from './duel';
import { FeedbackButton, Reveal, useFeedback } from './Feedback';
import { FlagDeck, useCardTurn } from './FlagDeck';
import { duelQuestions, flags, paths, type PathId } from './flags';
import { Icon } from './Icon';
import { Panorama } from './journey/Panorama';
import { fonts, palettes, type JourneyTheme } from './journey/theme';
import { CardGradient } from './ProfileArtwork';

const dark = palettes.dark;
const players = [
  { title: 'Spieler 1', color: '#93C6FF', background: '#304A7D' },
  { title: 'Spieler 2', color: '#FFAFAB', background: '#733D54' },
];
const guest: AvatarConfig = {
  ...defaultAvatar, skin: 'umber', hair: 'part', headwear: 'beanie', outfit: 'jacket', expression: 'smile',
};

function ActionButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <FeedbackButton accessibilityRole="button" onPress={onPress} style={[styles.action, { backgroundColor: color }]}>
      <Text style={styles.actionText}>{label}</Text>
    </FeedbackButton>
  );
}

type Props = { theme: JourneyTheme; continent: PathId; companion: CompanionId | null; onChooseContinent: () => void };

export function DuelScreen({ theme, continent, companion, onChooseContinent }: Props) {
  const { saved } = useAvatar();
  const { reducedMotion } = useFeedback();
  const { width } = useWindowDimensions();
  const [inputs, setInputs] = useState(['', '']);
  const [playing, setPlaying] = useState(false);
  const names = inputs.map((name, i) => name.trim() || players[i].title);
  const duplicate = names[0].toLowerCase() === names[1].toLowerCase();
  const avatars = [saved, guest];
  const size = Math.min(163, Math.floor((width - 72) / 2));
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.lobby}
      keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
      <Text accessibilityRole="header" style={styles.title}>Flaggenduell</Text>
      <Text style={styles.subtitle}>Zu zweit an einem Gerät</Text>
      <View style={styles.players}>
        {players.map(({ title, color, background }, i) => (
          <View key={title} style={styles.player}>
            <CardGradient from={background} to={dark.surface} radius={20} />
            <View style={styles.portrait}>
              <PixelAvatar cutout config={avatars[i]} size={size} companion={i === 0 ? companion : null} paused={playing} />
            </View>
            <View style={styles.inputRow}>
              <TextInput accessibilityLabel={`Name für ${title}`} style={[styles.input, { color }]}
                placeholder={title} placeholderTextColor={color} value={inputs[i]} maxLength={14}
                autoCorrect={false} selectTextOnFocus returnKeyType="done"
                onChangeText={value => setInputs(current => current.map((name, j) => i === j ? value : name))} />
              <View pointerEvents="none" style={styles.pencil}><Icon name="edit" size={15} color={color} /></View>
            </View>
          </View>
        ))}
        <View pointerEvents="none" style={[styles.vs, { top: size / 2 - 9 }]}>
          <Text style={styles.vsText}>VS</Text>
        </View>
      </View>
      {duplicate && <Text accessibilityRole="alert" style={styles.warning}>Wählt zwei verschiedene Namen.</Text>}
      <Text style={styles.heading}>Kontinent</Text>
      <FeedbackButton accessibilityRole="button" onPress={() => { Keyboard.dismiss(); onChooseContinent(); }}
        accessibilityLabel={`Kontinent wechseln, aktuell ${paths[continent].title}`} style={styles.continent}>
        <Panorama art={theme.art} variant="picker" color={dark.card} />
        <Text style={styles.region}>{paths[continent].title}</Text>
        <Icon name="down" size={20} color={theme.accent} />
      </FeedbackButton>
      <Text style={styles.heading}>So spielt ihr</Text>
      <Text style={styles.rules}>Ratet nacheinander je fünf Flaggen. Für jede richtige Antwort gibt es einen Punkt. Wer mehr Punkte hat, gewinnt.</Text>
      <View style={styles.bottom}>
        <FeedbackButton accessibilityRole="button" disabled={duplicate} accessibilityState={{ disabled: duplicate }}
          onPress={() => { Keyboard.dismiss(); setPlaying(true); }}
          style={[styles.action, { backgroundColor: duplicate ? dark.muted : theme.accent }]}>
          <Icon name="duel" color={dark.background} size={22} />
          <Text style={styles.actionText}>Duell starten</Text>
        </FeedbackButton>
        <Text style={styles.note}>Herzen und XP bleiben unverändert</Text>
      </View>
      {playing && (
        <Modal animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={() => setPlaying(false)}>
          <Match continent={continent} names={names} avatars={avatars} onClose={() => setPlaying(false)} />
        </Modal>
      )}
    </ScrollView>
  );
}

type MatchProps = { continent: PathId; names: string[]; avatars: AvatarConfig[]; onClose: () => void };

function Match({ continent, names, avatars, onClose }: MatchProps) {
  const [match, dispatch] = useReducer(duelReducer, continent, id => startDuel(duelQuestions(id)));
  const { questions, index, scores, selected, phase } = match;
  const scroll = useRef<ScrollViewInstance>(null);
  const { width, height } = useWindowDimensions();
  const { turn, animate } = useCardTurn();
  const scale = Math.min(1.05, width / 393, Math.max(0.65, (height - 280) / 445));
  const count = questions.length / 2;
  const player = index < count ? 0 : 1;
  const last = index % count === count - 1;
  const nextLabel = !last ? 'Weiter' : player === 0 ? 'Gerät weitergeben' : 'Ergebnis';
  const question = questions[index];
  const color = players[player].color;
  const tie = scores[0] === scores[1];
  const winner = scores[0] > scores[1] ? 0 : 1;

  function advance() {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (!last) animate();
    dispatch({ type: 'next' });
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView ref={scroll} key={phase} contentContainerStyle={styles.match} showsVerticalScrollIndicator={false}>
        <View style={styles.bar}>
          <Text style={styles.label}>Flaggenduell · {paths[continent].title}</Text>
          <FeedbackButton accessibilityRole="button" accessibilityLabel="Duell schließen" onPress={onClose} style={styles.close}>
            <Icon name="close" color={dark.muted} />
          </FeedbackButton>
        </View>
        {phase === 'playing' ? (
          <View style={styles.play}>
            <View style={styles.status}>
              <Text style={[styles.label, { color }]}>{names[player]}</Text>
              <Text style={styles.counter}>{scores[player]} / {count} Punkte</Text>
            </View>
            <View style={styles.steps}>
              {Array.from({ length: count }, (_, step) => (
                <View key={step} style={[styles.step, step <= index % count && { backgroundColor: color }]} />
              ))}
            </View>
            <View style={styles.question}>
              <FlagDeck questions={questions} index={index} turn={turn} scale={scale} />
              <Text accessibilityLiveRegion="polite" style={styles.prompt}>Flagge {index % count + 1} von {count}</Text>
            </View>
            <AnswerGrid question={question} selected={selected} scale={scale} turn={turn}
              onSelect={id => dispatch({ type: 'select', id })} />
            <View style={styles.advance}>
              {selected && (
                <FeedbackButton accessibilityRole="button" style={[styles.action, { backgroundColor: color }]}
                  accessibilityLabel={`${nextLabel}. ${selected === question.id ? 'Richtig' : 'Richtig wäre ' + flags[question.id].name}.`}
                  onPress={advance}>
                  <Text style={styles.actionText}>{nextLabel}</Text>
                </FeedbackButton>
              )}
            </View>
          </View>
        ) : phase === 'handover' ? (
          <Reveal style={styles.center}>
            <PixelAvatar cutout config={avatars[1]} size={156} />
            <Text accessibilityRole="header" style={styles.headline}>{names[1]} ist dran</Text>
            <Text style={styles.explanation}>Gebt das Gerät weiter. Die nächsten fünf Flaggen erscheinen, sobald ihr bereit seid.</Text>
            <ActionButton color={color} label="Ich bin bereit" onPress={() => dispatch({ type: 'ready' })} />
          </Reveal>
        ) : (
          <Reveal style={styles.center}>
            <View style={styles.award}><Icon name={tie ? 'duel' : 'trophy'} size={46} color="#FFCC86" /></View>
            <Text accessibilityRole="header" style={styles.headline}>{tie ? 'Unentschieden' : `${names[winner]} gewinnt!`}</Text>
            <View style={styles.results}>
              {players.map((item, i) => (
                <View key={item.title} style={styles.result}>
                  <Text style={[styles.label, { color: item.color }]}>{names[i]}</Text>
                  <Text style={styles.score}>{scores[i]} / {count}</Text>
                </View>
              ))}
            </View>
            <ActionButton label="Revanche" color="#FFCC86"
              onPress={() => dispatch({ type: 'rematch', questions: duelQuestions(continent) })} />
            <FeedbackButton accessibilityRole="button" style={styles.exit} onPress={onClose}>
              <Text style={styles.label}>Zurück zur Auswahl</Text>
            </FeedbackButton>
          </Reveal>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  lobby: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 22 },
  title: { color: dark.text, fontSize: 31, lineHeight: 40, letterSpacing: -0.5, fontFamily: fonts.display },
  subtitle: { color: dark.muted, fontFamily: fonts.medium, fontSize: 15, marginTop: 3 },
  players: { flexDirection: 'row', gap: 12, marginTop: 24, justifyContent: 'center' },
  player: { flex: 1, borderRadius: 20, borderWidth: 1, borderColor: dark.cardBorder, overflow: 'hidden' },
  portrait: { paddingTop: 10, alignItems: 'center' },
  vs: {
    position: 'absolute', backgroundColor: dark.background, borderRadius: 23, width: 46, height: 46,
    borderColor: '#555F7B', borderWidth: 2, alignItems: 'center', justifyContent: 'center',
  },
  vsText: { fontFamily: fonts.display, color: '#FFCC86', fontSize: 19, transform: [{ rotate: '-8deg' }] },
  inputRow: { backgroundColor: dark.surface, justifyContent: 'center', borderTopWidth: 1, borderColor: dark.divider },
  input: { paddingLeft: 8, paddingRight: 30, textAlign: 'center', fontFamily: fonts.display, minHeight: 52, fontSize: 17 },
  pencil: { position: 'absolute', right: 12 },
  warning: { color: '#FF9CA8', marginTop: 10, fontFamily: fonts.medium },
  heading: { color: dark.text, fontSize: 21, fontFamily: fonts.display, marginTop: 23, marginBottom: 10 },
  continent: {
    backgroundColor: dark.card, minHeight: 80, borderWidth: 1, borderColor: dark.cardBorder,
    borderRadius: 17, flexDirection: 'row', alignItems: 'center', paddingRight: 17, gap: 12, overflow: 'hidden',
  },
  region: { color: dark.text, fontFamily: fonts.display, fontSize: 19, flex: 1 },
  rules: { color: dark.muted, fontFamily: fonts.medium, fontSize: 15, lineHeight: 23 },
  bottom: { flexGrow: 1, paddingTop: 24, justifyContent: 'flex-end', gap: 12 },
  note: { color: dark.muted, textAlign: 'center', fontSize: 13, fontFamily: fonts.medium },
  action: {
    flexDirection: 'row', gap: 10, minHeight: 54, borderRadius: 16, alignItems: 'center',
    justifyContent: 'center', padding: 12,
  },
  actionText: { color: dark.background, fontSize: 17, fontFamily: fonts.display, textAlign: 'center', flexShrink: 1 },
  page: { flex: 1, backgroundColor: dark.background },
  match: { width: '100%', maxWidth: 480, flexGrow: 1, alignSelf: 'center', padding: 20 },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  label: { fontFamily: fonts.display, fontSize: 18, color: dark.text, flexShrink: 1 },
  close: { width: 48, height: 48, borderRadius: 24, backgroundColor: dark.card, alignItems: 'center', justifyContent: 'center' },
  play: { flexGrow: 1, paddingTop: 20 },
  status: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  counter: { color: dark.muted, fontSize: 14, fontFamily: fonts.mono },
  steps: { flexDirection: 'row', gap: 6, marginTop: 12 },
  step: { height: 5, flex: 1, borderRadius: 3, backgroundColor: dark.divider },
  question: { flexGrow: 1, justifyContent: 'center', paddingVertical: 16 },
  prompt: { textAlign: 'center', fontFamily: fonts.display, fontSize: 23, color: dark.text },
  advance: { marginTop: 14, minHeight: 54 },
  center: { flexGrow: 1, justifyContent: 'center', paddingVertical: 24, gap: 18 },
  headline: { color: dark.text, fontFamily: fonts.display, fontSize: 30, textAlign: 'center' },
  explanation: { fontFamily: fonts.medium, fontSize: 16, color: dark.muted, textAlign: 'center', lineHeight: 24, marginBottom: 14 },
  award: { alignSelf: 'center', backgroundColor: '#FFCC861A', padding: 20, borderRadius: 43 },
  results: { backgroundColor: dark.surface, borderRadius: 18, padding: 20, gap: 16, marginVertical: 12 },
  result: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  score: { fontFamily: fonts.mono, color: dark.text, fontSize: 18 },
  exit: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});
