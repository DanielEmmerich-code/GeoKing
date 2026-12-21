import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { FeedbackButton, Reveal } from './Feedback';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { fonts, journeyFonts } from './journey/theme';
import { entryColors } from './theme';

const { background, primary: accent } = entryColors;
const fadeStops = [
  [0, 0.78], [22, 0.04], [45, 0], [61, 0.3], [77, 0.82], [96, 1], [100, 1],
] as const;

// Mask the panorama itself on web so fractional pixels cannot expose it under an overlay.
const webMask = Platform.OS === 'web'
  ? `linear-gradient(to bottom, ${fadeStops.map(([offset, opacity]) =>
    `rgba(0,0,0,${1 - opacity}) ${offset}%`).join(', ')})`
  : null;
const welcomeFonts = {
  JourneyDisplay: journeyFonts.JourneyDisplay,
  JourneyStatus: journeyFonts.JourneyStatus,
  WelcomeRegular: Inter_400Regular,
};

type Props = {
  ready: boolean;
  onLogin: () => void;
  onGuest: () => void;
  onRegister: () => void;
};

function IslandBackdrop({ scale, imageScale }: { scale: number; imageScale: number }) {
  const fadeHeight = Math.round(643 * scale);
  const mask = webMask && {
    // Keep the left edge pixel-aligned and let the mask cover the last fractional column.
    right: -2, willChange: 'transform',
    maskImage: webMask, maskPosition: 'bottom', maskSize: `100% ${fadeHeight}px`, maskRepeat: 'no-repeat',
  };
  // Keep the summit at y = 69 in the reference frame when cropping on shorter screens.
  return (
    <View pointerEvents="none" aria-hidden style={{ ...styles.island, ...mask }}>
      <View style={[styles.imageLayer, { top: 69 * scale - 128 * imageScale, height: 501 * imageScale }]}>
        <Image source={require('../assets/design/europe/alps-castle.png')} contentFit="fill" style={styles.panorama} />
      </View>
      {!webMask && (
        <View style={[styles.nativeFade, { height: fadeHeight }]}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="islandFade" x1="0%" y1="0%" x2="0%" y2="100%">
                {fadeStops.map(([offset, opacity]) => (
                  <Stop key={offset} offset={offset / 100} stopColor={background} stopOpacity={opacity} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#islandFade)" />
          </Svg>
        </View>
      )}
    </View>
  );
}

export function WelcomeScreen({ ready, onLogin, onGuest, onRegister }: Props) {
  const [loaded, fontError] = useFonts(welcomeFonts);
  useEffect(() => {
    // Fractional viewport pixels can reveal the browser canvas behind the scroll view.
    if (Platform.OS !== 'web') return;
    const root = document.documentElement.style;
    const previous = root.backgroundColor;
    root.backgroundColor = background;
    return () => { root.backgroundColor = previous; };
  }, []);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const imageScale = Math.min(width / 393, 1.35);
  const scale = Math.min(imageScale, Math.max(0.75, height / 852));
  const islandHeight = Math.round(442 * scale);
  const paddingBottom = Math.max(insets.bottom + 19, Math.min(53, height - islandHeight - 213));
  const padding = Math.max(24, insets.left, insets.right);
  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { paddingBottom }]}>
      <StatusBar style="light" />
      <View style={{ width: Math.round(393 * imageScale), height: islandHeight }}>
        <IslandBackdrop scale={scale} imageScale={imageScale} />
        <View style={[styles.brand, { top: Math.max(285 * scale, insets.top) }]}>
          <Image accessible={false} source={require('../assets/design/welcome/crown.svg')}
            style={{ width: 53 * scale, height: 53 * scale }} />
          <Text accessibilityRole="header" allowFontScaling={false} style={[styles.wordmark, {
            fontSize: 66 * scale, lineHeight: 74 * scale, letterSpacing: -3 * scale,
          }]}>GeoKing</Text>
        </View>
      </View>
      {ready && (loaded || fontError) && (
        <Reveal style={[styles.actions, { paddingHorizontal: padding }]}>
          <FeedbackButton accessibilityRole="button" onPress={onLogin}
            style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}>
            <Text style={[styles.buttonText, styles.primaryText]}>Anmelden</Text>
          </FeedbackButton>
          <FeedbackButton accessibilityRole="button" onPress={onGuest}
            style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>Als Gast fortfahren</Text>
          </FeedbackButton>
          <View style={styles.footer}>
            <Text style={styles.hint}>Noch kein Konto?</Text>
            <FeedbackButton accessibilityRole="button" onPress={onRegister}
              style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
              <Text style={styles.linkText}>Registrieren</Text>
            </FeedbackButton>
          </View>
        </Reveal>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: background },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  island: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  imageLayer: { position: 'absolute', left: 0, right: webMask ? 2 : 0 },
  nativeFade: { position: 'absolute', width: '100%', bottom: 0 },
  panorama: { position: 'absolute', width: '451.65%', height: '208.33%', left: '-326.88%', top: '-106.25%' },
  brand: { position: 'absolute', width: '100%', alignItems: 'center' },
  wordmark: { fontFamily: fonts.display, color: '#F6F8FF', textAlign: 'center' },
  actions: { width: '100%', maxWidth: 480, gap: 14 },
  button: { minHeight: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', padding: 12 },
  primary: { backgroundColor: accent },
  secondary: { backgroundColor: entryColors.surface, borderWidth: 1, borderColor: entryColors.outline },
  buttonText: { fontFamily: fonts.display, color: entryColors.text, fontSize: 17, lineHeight: 22, textAlign: 'center' },
  primaryText: { color: entryColors.onPrimary },
  footer: {
    marginTop: 5, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center',
    alignItems: 'center', columnGap: 3, paddingRight: 21,
  },
  hint: { fontFamily: 'WelcomeRegular', fontSize: 14, lineHeight: 20, color: entryColors.muted, minWidth: 128, textAlign: 'center' },
  link: { minHeight: 48, minWidth: 109, justifyContent: 'center', alignItems: 'center' },
  linkText: { fontFamily: fonts.status, fontSize: 14, lineHeight: 20, color: accent },
  pressed: { opacity: 0.8 },
});
