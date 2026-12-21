import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Animated, PanResponder, Platform, Pressable,
  ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { FeedbackButton, Reveal, useFeedback } from './Feedback';
import { Brand } from './Brand';
import { fonts, journeyFonts } from './journey/theme';

export const topics = {
  flags: {
    title: 'Flaggen', color: '#28354E', fontSize: 29,
    image: require('../assets/design/topics/flags.png'), width: 206, height: 137.333,
  },
  capitals: {
    title: 'Hauptstädte', color: '#2B3151', fontSize: 24,
    image: require('../assets/design/topics/capitals.png'), width: 191, height: 159.167,
  },
  borders: {
    title: 'Ländergrenzen', color: '#213B44', fontSize: 21,
    image: require('../assets/design/topics/borders.png'), width: 191, height: 152.394,
  },
  landmarks: {
    title: 'Wahrzeichen', color: '#373340', fontSize: 24,
    image: require('../assets/design/topics/landmarks.png'), width: 173, height: 143.511,
  },
} as const;

export type TopicId = keyof typeof topics;
const order = Object.keys(topics) as TopicId[];
const at = (index: number) => order[((index % order.length) + order.length) % order.length];
const topicFonts = { JourneyDisplay: journeyFonts.JourneyDisplay };

type Props = {
  initialTopic: TopicId;
  storageError: boolean;
  onBack: () => void;
  onSelect: (id: TopicId) => void;
};

// Slots keep their identity across the wrap from the last topic to the first.
const stride = 287;

function Card({ slot, position, scale }: { slot: number; position: Animated.Value; scale: number }) {
  const topic = topics[at(slot)];
  const gradient = useId().replace(/[^a-zA-Z0-9]/g, '');
  const radius = 26 * scale;
  const distance = Animated.subtract(slot, position);
  const focus = (edge: number) => distance.interpolate({
    inputRange: [-1, 0, 1], outputRange: [edge, 1, edge], extrapolate: 'clamp',
  });

  return (
    <Animated.View pointerEvents="none" aria-hidden style={[styles.card, {
      left: 51 * scale, width: 291 * scale, height: 338 * scale,
      borderRadius: radius, opacity: focus(0.69),
      transform: [
        { translateX: Animated.multiply(distance, stride * scale) },
        { scaleX: focus(253 / 291) }, { scaleY: focus(284 / 338) },
      ],
    }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={gradient} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={topic.color} />
            <Stop offset="1" stopColor="#192135" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradient})`} rx={radius} />
      </Svg>
      <View style={[StyleSheet.absoluteFill, {
        borderColor: '#B5C8EC3B', borderWidth: 1.15, borderRadius: radius,
      }]} />
      <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', opacity: distance.interpolate({
        inputRange: [-1, -0.5, 0, 0.5, 1], outputRange: [0, 0.85, 1, 0.85, 0], extrapolate: 'clamp',
      }) }]}>
        <Image source={topic.image} contentFit="fill" style={{
          position: 'absolute', top: (132 - topic.height / 2) * scale,
          width: topic.width * scale, height: topic.height * scale,
        }} />
        <Text maxFontSizeMultiplier={1.12} numberOfLines={1} adjustsFontSizeToFit style={[styles.label, {
          top: 247 * scale, width: 179 * scale, fontSize: topic.fontSize * scale, lineHeight: 44 * scale,
        }]}>{topic.title}</Text>
        <Image style={[styles.chevron, { top: 269 * scale - 10, left: 35 * scale - 10, transform: [{ rotate: '90deg' }] }]}
          source={require('../assets/design/topics/previous.svg')} />
        <Image style={[styles.chevron, { top: 269 * scale - 10, right: 35 * scale - 10, transform: [{ rotate: '-90deg' }] }]}
          source={require('../assets/design/topics/next.svg')} />
      </Animated.View>
    </Animated.View>
  );
}

function TopicCarousel({ initialTopic, onSelect, scale }: Pick<Props, 'initialTopic' | 'onSelect'> & { scale: number }) {
  const [index, setIndex] = useState(order.indexOf(initialTopic));
  const [position] = useState(() => new Animated.Value(index));
  const { reducedMotion } = useFeedback();
  const dragged = useRef(false);

  const move = useCallback((direction: -1 | 0 | 1) => {
    const target = index + direction;
    setIndex(target);
    if (reducedMotion) {
      position.setValue(target);
    } else {
      // Keep at least one visible card mounted even on rapid repeated key presses.
      position.stopAnimation(value => {
        if (Math.abs(value - target) > 1) position.setValue(target - direction);
      });
      // The indicator widths follow the same value as the cards, including while dragging.
      Animated.spring(position, {
        toValue: target, stiffness: 360, damping: 34, mass: 0.85, useNativeDriver: false,
      }).start();
    }
  }, [index, position, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) position.setValue(index);
  }, [reducedMotion, index, position]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [move]);

  const swipe = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponderCapture: () => {
      dragged.current = false;
      return false;
    },
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => Math.abs(dx) > 10 && Math.abs(dx) > 1.5 * Math.abs(dy),
    onPanResponderGrant: () => { dragged.current = true; },
    onPanResponderMove: (_, { dx }) => {
      if (!reducedMotion) position.setValue(index - Math.max(-1, Math.min(1, dx / (stride * scale))));
    },
    onPanResponderTerminate: () => {
      dragged.current = false;
      move(0);
    },
    onPanResponderRelease: (_, { dx }) => {
      move(Math.abs(dx) <= 35 ? 0 : dx < 0 ? 1 : -1);
      // The browser also emits a click when a mouse drag ends on the same button.
      requestAnimationFrame(() => { dragged.current = false; });
    },
  }), [index, move, position, reducedMotion, scale]);
  const selected = at(index);
  return (
    <View>
      <View {...swipe.panHandlers} style={[styles.carousel, { height: 338 * scale }]}>
        {[-2, -1, 0, 1, 2].map(offset => (
          <Card key={index + offset} slot={index + offset} scale={scale} position={position} />
        ))}
        <Pressable android_disableSound accessibilityRole="button" accessibilityLabel={`${topics[selected].title} auswählen`}
          accessibilityLiveRegion="polite" onPress={() => { if (!dragged.current) onSelect(selected); }}
          style={({ pressed }) => [styles.select, { left: 51 * scale, right: 51 * scale, borderRadius: 26 * scale },
            pressed && styles.highlight]} />
        {([-1, 1] as const).map(direction => {
          const left = direction === -1;
          const edge = left ? { left: 0 } : { right: 0 };
          const onPress = () => { if (!dragged.current) move(direction); };
          return (
            <View key={direction} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
              <Pressable android_disableSound accessible={false} focusable={false} onPress={onPress}
                style={[styles.peek, edge, { width: 49 * scale, top: 27 * scale, height: 284 * scale }]} />
              <Pressable android_disableSound accessibilityRole="button"
                accessibilityLabel={`${left ? 'Vorheriges' : 'Nächstes'} Thema, ${topics[at(index + direction)].title}`}
                onPress={onPress}
                style={({ pressed }) => [styles.arrow, {
                  top: 269 * scale - 24, [left ? 'left' : 'right']: 86 * scale - 24,
                }, pressed && styles.highlight]} />
            </View>
          );
        })}
      </View>
      <View accessibilityRole="text" accessibilityLabel={`Thema ${order.indexOf(selected) + 1} von ${order.length}`}
        style={[styles.dots, { marginTop: 33 * scale }]}>
        {order.map((id, i) => {
          const slot = i + Math.round((index - i) / order.length) * order.length;
          const inputRange = [slot - 1, slot, slot + 1];
          return (
            <Animated.View key={id} style={[styles.dot, {
              width: position.interpolate({ inputRange, outputRange: [7, 23, 7], extrapolate: 'clamp' }),
              backgroundColor: position.interpolate({
                inputRange, outputRange: ['#F6F8FF52', '#FFCA76', '#F6F8FF52'], extrapolate: 'clamp',
              }),
            }]} />
          );
        })}
      </View>
    </View>
  );
}

export function TopicScreen({ initialTopic, storageError, onBack, onSelect }: Props) {
  const [loaded, fontError] = useFonts(topicFonts);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const column = Math.min(480, width - insets.left - insets.right);
  const scale = column / 393;
  const top = Math.max(46, insets.top);
  const spacing = Math.max(0.25, Math.min(scale, (height - top - insets.bottom - 90 - 463 * scale) / 114));
  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false} contentContainerStyle={{
      paddingTop: top + 12, paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom + 24,
    }}>
      <StatusBar style="light" />
      {(loaded || fontError) && (
        <Reveal style={{ width: column, alignSelf: 'center' }}>
          <View style={styles.header}>
            <FeedbackButton accessibilityRole="button" accessibilityLabel="Zurück zum Startbildschirm" onPress={onBack}
              style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
              <Image accessible={false} source={require('../assets/design/topics/back.svg')} style={styles.backIcon} />
            </FeedbackButton>
            <Brand />
          </View>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[styles.heading, {
            marginHorizontal: 24 * scale, marginTop: 64 * spacing, marginBottom: 50 * spacing,
            fontSize: 43 * scale, lineHeight: 46 * scale, letterSpacing: -1.25 * scale,
          }]}>{'Was möchtest\ndu lernen?'}</Text>
          <TopicCarousel initialTopic={initialTopic} onSelect={onSelect} scale={scale} />
          {storageError && <Text style={styles.note}>Fortschritt nur in dieser Sitzung verfügbar.</Text>}
        </Reveal>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#101522' },
  header: { height: 48, alignItems: 'center', justifyContent: 'center' },
  back: { position: 'absolute', left: 11, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  backIcon: { width: 19.3, height: 15.467, transform: [{ rotate: '180deg' }] },
  heading: { fontFamily: fonts.display, color: '#F6F8FF' },
  carousel: { overflow: 'hidden', ...Platform.select({ web: { touchAction: 'pan-y' } }) },
  card: { position: 'absolute', alignItems: 'center', overflow: 'hidden' },
  label: { position: 'absolute', color: '#FAF7FF', textAlign: 'center', fontFamily: fonts.display, letterSpacing: -0.55 },
  select: { position: 'absolute', top: 0, bottom: 0 },
  peek: { position: 'absolute' },
  arrow: { position: 'absolute', borderRadius: 24, width: 48, height: 48 },
  chevron: { position: 'absolute', width: 20, height: 20 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { height: 7, borderRadius: 4 },
  highlight: { backgroundColor: '#FFFFFF0A' },
  pressed: { opacity: 0.65 },
  note: { margin: 20, color: '#B1BED4', textAlign: 'center' },
});
