import { Image } from 'expo-image';
import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { JourneyArt } from './artwork';

const crops = {
  banner: {
    ratio: 178 / 148, width: '319.49%', top: '-14.04%',
    left: ['-3.25%', '-109.74%', '-216.24%'],
    stops: [[0, 1], [0.14, 0.96], [0.34, 0.66], [0.63, 0.08], [0.88, 0], [1, 0]],
  },
  picker: {
    ratio: 119 / 95, width: '314.47%', top: '-15.65%',
    left: ['-2.41%', '-107.23%', '-212.05%'],
    stops: [[0, 0], [0.54, 0], [0.74, 0.27], [0.92, 0.88], [1, 1]],
  },
} as const;

type Props = { art: JourneyArt; variant: keyof typeof crops; color: string };

export function Panorama({ art, variant, color }: Props) {
  const crop = crops[variant];
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" aria-hidden style={styles[variant]}>
      <View style={[styles.crop, { aspectRatio: crop.ratio }]}>
        <Image source={art.banner} contentFit="fill" style={{
          position: 'absolute', width: crop.width, aspectRatio: 1.5,
          left: crop.left[art.bannerColumn], top: crop.top,
          transform: [{ translateY: art.bannerRow ? '-50%' : '0%' }],
        }} />
      </View>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
            {crop.stops.map(([offset, opacity]) => (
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
    position: 'absolute', right: 0, top: 0, bottom: 0, width: '50%',
    borderTopRightRadius: 21, borderBottomRightRadius: 21, overflow: 'hidden',
  },
  picker: { width: '33.81%', maxWidth: 119, alignSelf: 'stretch', overflow: 'hidden' },
  crop: { alignSelf: 'center', height: '100%', minWidth: '100%' },
});
