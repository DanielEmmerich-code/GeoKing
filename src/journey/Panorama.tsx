import { Image } from 'expo-image';
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { JourneyArt } from './artwork';

const gradientStops = {
  banner: [[0, 1], [0.14, 0.96], [0.34, 0.66], [0.63, 0.08], [0.88, 0], [1, 0]],
  picker: [[0, 0], [0.54, 0], [0.74, 0.27], [0.92, 0.88], [1, 1]],
} as const;

type Props = { art: JourneyArt; variant: keyof typeof gradientStops; color: string };

export function Panorama({ art, variant, color }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" aria-hidden style={styles[variant]}>
      {/* Keep the image edge under the opaque part of the fade at fractional pixel ratios. */}
      <Image source={art.banner} contentFit="cover" contentPosition="top right"
        style={[StyleSheet.absoluteFill, variant === 'banner' ? { left: 2 } : { right: 2 }]} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            {gradientStops[variant].map(([offset, opacity]) => (
              <Stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%', maxWidth: 190,
    borderTopRightRadius: 21, borderBottomRightRadius: 21, overflow: 'hidden',
  },
  picker: { width: '33.81%', maxWidth: 119, alignSelf: 'stretch', overflow: 'hidden' },
});
