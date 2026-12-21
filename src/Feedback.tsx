import {
  createContext, useContext, useEffect, useState, type PropsWithChildren,
} from 'react';
import {
  AccessibilityInfo, Animated, Easing, Platform, Pressable, type PressableProps,
  StyleSheet, type ViewProps,
} from 'react-native';

const FeedbackContext = createContext({ reducedMotion: true });
const useNativeDriver = Platform.OS !== 'web';

export function useFeedback() {
  return useContext(FeedbackContext);
}

export function FeedbackProvider({ children }: PropsWithChildren) {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion).catch(() => setReducedMotion(true));
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => subscription.remove();
  }, []);

  return (
    <FeedbackContext.Provider value={{ reducedMotion }}>
      {children}
    </FeedbackContext.Provider>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FeedbackButton({ style, ...props }: PressableProps) {
  const { reducedMotion } = useFeedback();
  const [pressed, setPressed] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));
  const base = StyleSheet.flatten(typeof style === 'function' ? style({ pressed }) : style);

  function press(down: boolean) {
    setPressed(down);
    if (reducedMotion) return;
    if (down) {
      Animated.timing(scale, { toValue: 0.96, duration: 75, useNativeDriver }).start();
    } else {
      Animated.spring(scale, { toValue: 1, speed: 28, bounciness: 7, useNativeDriver }).start();
    }
  }

  return (
    <AnimatedPressable
      {...props}
      android_disableSound
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      style={[base, pressed && { opacity: 0.78 }, !reducedMotion && {
        transform: [...(Array.isArray(base?.transform) ? base.transform : []), { scale }],
      }]}
    />
  );
}

// Animate only the visual layer so layout and scroll measurements stay stable.
export function Reveal({ style, pop, ...props }: ViewProps & { pop?: boolean }) {
  const { reducedMotion } = useFeedback();
  const [progress] = useState(() => new Animated.Value(reducedMotion ? 1 : 0));
  useEffect(() => {
    if (reducedMotion) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, reducedMotion]);
  return (
    <Animated.View {...props} style={[style, {
      opacity: progress,
      transform: pop
        ? [{ scale: progress.interpolate({ inputRange: [0, 0.8, 1], outputRange: [0.8, 1.05, 1] }) }]
        : [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
    }]} />
  );
}
