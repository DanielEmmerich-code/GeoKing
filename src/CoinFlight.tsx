import { useEffect, useRef, useState, type RefObject } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type ViewInstance } from 'react-native';
import { useFeedback } from './Feedback';
import { JourneyIcon, type JourneyArt } from './journey/artwork';

type Point = { x: number; y: number };
type Props = {
  source: RefObject<ViewInstance | null>;
  target: RefObject<ViewInstance | null>;
  claimed: boolean;
  art: JourneyArt;
};

function bounds(view: ViewInstance) {
  return new Promise<Point & { width: number; height: number }>(resolve => {
    view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  });
}

// Measure after the balance changes, including the scroll offset and safe areas.
export function CoinFlight({ source, target, claimed, art }: Props) {
  const { reducedMotion } = useFeedback();
  const layer = useRef<ViewInstance>(null);
  const previous = useRef(claimed);
  const [route, setRoute] = useState<{ from: Point; to: Point } | null>(null);
  const [time] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const collected = claimed && !previous.current;
    previous.current = claimed;
    if (!collected || reducedMotion || !layer.current || !source.current || !target.current) return;
    let active = true;
    Promise.all([bounds(layer.current), bounds(source.current), bounds(target.current)]).then(([origin, start, end]) => {
      if (!active || !start.width || !end.width) return;
      const center = (box: typeof start) => ({
        x: box.x + box.width / 2 - origin.x,
        y: box.y + box.height / 2 - origin.y,
      });
      setRoute({ from: center(start), to: center(end) });
    });
    return () => { active = false; };
  }, [claimed, reducedMotion, source, target]);

  useEffect(() => {
    if (!route) return;
    time.setValue(0);
    const animation = Animated.timing(time, {
      toValue: 1, duration: 780, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web',
    });
    animation.start(({ finished }) => { if (finished) setRoute(null); });
    return () => animation.stop();
  }, [route, time]);

  return (
    <View ref={layer} collapsable={false} aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {route && !reducedMotion && [20, 54, 6, 36].map((arc, index) => {
        const { from, to } = route;
        const start = index * 0.09;
        const inputRange = [start, start + 0.12, start + 0.36, start + 0.63, start + 0.73];
        const move = (outputRange: number[]) => time.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
        return (
          <Animated.View key={arc} style={[styles.coin, {
            opacity: move([0, 1, 1, 1, 0]),
            transform: [
              { translateX: move([from.x, from.x + arc, (from.x + to.x) / 2 + arc, to.x, to.x]) },
              { translateY: move([from.y, from.y - 42, (from.y + to.y) / 2, to.y + 16, to.y]) },
              { scale: move([0.6, 1.12, 1, 0.78, 0.55]) },
            ],
          }]}>
            <JourneyIcon name="coins" art={art} size={28} />
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  coin: { position: 'absolute', top: -14, left: -14 },
});
