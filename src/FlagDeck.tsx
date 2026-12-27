import { useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { useFeedback } from './Feedback';
import { flags, type CountryId } from './flags';
import { flagImages } from './flagImages';
import { palettes } from './journey/theme';

type Props = {
  index: number;
  questions: readonly { id: CountryId }[];
  scale: number;
  turn: Animated.Value | null;
};

export function useCardTurn() {
  const { reducedMotion } = useFeedback();
  const [turn, setTurn] = useState<Animated.Value | null>(null);

  useEffect(() => {
    if (!turn) return;
    if (reducedMotion) {
      setTurn(null);
      return;
    }
    const slide = Animated.timing(turn, {
      // The deck animates zIndex as well as transforms.
      toValue: 1, duration: 420, easing: Easing.linear, useNativeDriver: false,
    });
    slide.start(({ finished }) => { if (finished) setTurn(null); });
    return () => slide.stop();
  }, [turn, reducedMotion]);

  function animate() {
    if (!reducedMotion) setTurn(new Animated.Value(0));
  }
  return { turn, animate };
}

export function FlagDeck({ index, questions, scale, turn }: Props) {
  // Align both backs under the new face for the depth swap. Then fan them
  // out over the exposed edge of the old card before it slides back in.
  const ease = Easing.inOut(Easing.quad);
  const fan = turn?.interpolate({
    inputRange: [0, 0.46, 0.54, 0.84, 1], outputRange: [1, 0, 0, 1, 1], easing: ease,
  });
  const arc = turn?.interpolate({
    inputRange: [0, 0.42, 0.58, 1], outputRange: [0, 1, 1, 0], easing: ease,
  });
  const tuck = turn && arc && {
    zIndex: turn.interpolate({
      inputRange: [0, 1], outputRange: [2, 0], easing: t => t < 0.5 ? 0 : 1,
    }),
    transform: [
      { translateX: Animated.multiply(arc, -60 * scale) },
      { translateY: Animated.multiply(arc, -18 * scale) },
      { rotate: arc.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-12deg'] }) },
    ],
  };
  const deal = turn && {
    opacity: turn.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
    transform: [
      { translateX: turn.interpolate({ inputRange: [0, 0.16, 0.46, 1], outputRange: [22 * scale, 38 * scale, 0, 0], easing: ease }) },
      { rotate: turn.interpolate({ inputRange: [0, 0.46, 1], outputRange: ['11deg', '0deg', '0deg'], easing: ease }) },
    ],
  };

  return (
    <View style={[styles.deck, { height: 232 * scale }]} pointerEvents="none">
      {[-1, 1].map(side => (
        <Animated.View key={side} style={[styles.back, {
          width: 228 * scale, height: 176 * scale, top: 22 * scale, borderRadius: 17 * scale,
          transform: [
            { translateX: fan ? Animated.multiply(fan, side * 22 * scale) : side * 22 * scale },
            { translateY: fan ? fan.interpolate({ inputRange: [0, 1], outputRange: [3.5 * scale, 0] }) : 0 },
            { rotate: fan ? fan.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${side * 11}deg`] }) : `${side * 11}deg` },
          ],
        }]} />
      ))}
      {/* Preload one card ahead and keep the same image mounted throughout the turn. */}
      {[index - 1, index, index + 1].map(slot => {
        if (!questions[slot]) return null;
        const { id } = questions[slot];
        const { source, ratio } = flagImages[id];
        const width = Math.min(192, 120 * ratio) * scale;
        const current = slot === index;
        const motion = slot > index ? styles.preload : current ? deal : tuck ?? styles.rear;
        return (
          <Animated.View key={`card-${slot}`} aria-hidden={!current} style={[styles.front, {
            top: 26 * scale, width: 224 * scale, height: 175 * scale,
            borderRadius: 19 * scale, paddingBottom: 7 * scale,
          }, motion]}>
            <View style={[id !== 'NP' && styles.flag, {
              width, height: width / ratio, borderRadius: id === 'NP' ? 0 : 8 * scale,
            }]}>
              <Image source={source} resizeMode="contain" fadeDuration={0} style={styles.image}
                accessible={current} accessibilityRole="image" accessibilityLabel={flags[id].description} />
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  deck: { alignItems: 'center' },
  back: {
    position: 'absolute', zIndex: 1, backgroundColor: '#272F47', borderColor: palettes.dark.cardBorder, borderWidth: 1,
  },
  front: {
    position: 'absolute', zIndex: 3, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#272F47', borderWidth: 1, borderColor: '#485571',
    boxShadow: '0 6px 10px #050A1B3D',
  },
  preload: { opacity: 0 },
  rear: { zIndex: 0, boxShadow: 'none' },
  flag: { overflow: 'hidden', boxShadow: '0 8px 18px #050A1B2B' },
  image: { width: '100%', height: '100%' },
});
