import { Animated, StyleSheet, Text, View } from 'react-native';
import { FeedbackButton } from './Feedback';
import { flags, type CountryId } from './flags';
import { fonts, palettes } from './journey/theme';
import { colors } from './theme';

const theme = palettes.dark;

type Props = {
  question: { id: CountryId; options: CountryId[] };
  selected: CountryId | null;
  scale: number;
  turn: Animated.Value | null;
  onSelect: (id: CountryId) => void;
};

export function AnswerGrid({ question, selected, scale, turn, onSelect }: Props) {
  const answered = selected !== null;
  return (
    <Animated.View style={{ gap: 13 * scale, opacity: turn ?? 1 }}>
      {[0, 2].map(start => (
        <View key={start} style={[styles.row, { gap: 13 * scale }]}>
          {question.options.slice(start, start + 2).map((id, offset) => {
            const solution = answered && id === question.id;
            const wrong = id === selected && !solution;
            const fill = solution ? colors.success : wrong ? colors.error : null;
            return (
              <FeedbackButton key={id} accessibilityRole="button"
                accessibilityState={{ disabled: answered || !!turn, selected: id === selected }}
                accessibilityLabel={flags[id].name + (solution ? ', richtig' : wrong ? ', falsch' : '')}
                disabled={answered || !!turn}
                onPress={() => onSelect(id)}
                style={({ pressed }) => [
                  styles.answer, {
                    minHeight: 98 * scale, paddingLeft: 16 * scale,
                    paddingTop: 9 * scale, paddingBottom: scale < 0.8 ? 8 : 16 * scale,
                  },
                  pressed && styles.highlight, fill && { backgroundColor: fill, borderColor: fill },
                ]}>
                <Text style={[styles.letter, fill && styles.marked]}>{'ABCD'[start + offset]}</Text>
                <Text style={[styles.name, {
                  fontSize: Math.max(16, 20 * scale), lineHeight: Math.max(21, 27 * scale),
                }, fill && styles.marked]}>{flags[id].name}</Text>
              </FeedbackButton>
            );
          })}
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  answer: {
    flex: 1, justifyContent: 'space-between', paddingRight: 5,
    backgroundColor: theme.card, borderWidth: 1.25, borderColor: theme.cardBorder, borderRadius: 18,
  },
  highlight: { backgroundColor: theme.divider },
  letter: { color: '#9EC7FF', fontFamily: fonts.mono, fontSize: 13, lineHeight: 20 },
  name: { color: theme.text, fontFamily: fonts.display, letterSpacing: -0.5 },
  marked: { color: colors.surface },
});
