import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from './theme';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.brand}>
      <Svg width={compact ? 32 : 52} height={compact ? 35 : 56} viewBox="0 0 52 56" aria-hidden={true}>
        <Circle cx={24} cy={32} r={23} fill={colors.primary} />
        <Path
          fill="#36C895"
          d="M2 25A23 23 0 0 1 24 9l2 5-6 3-2 5-5 1-3 5 5 3 6 1 4 5-4 6-2 7-4-4-1-8-4-4-1-4Z
             M44 21a23 23 0 0 1-6 29l-4-6v-5l-5-3-1-6 4-5 6 1Z"
        />
        <G transform="rotate(16 34 10)">
          <Path
            fill={colors.reward}
            stroke={colors.surface}
            strokeWidth={2}
            strokeLinejoin="round"
            d="M22 18 18 4l10 5 6-8 6 8 10-5-4 14Z"
          />
          <Path d="M23 15h22" stroke="#ED9700" strokeWidth={2} strokeLinecap="round" />
        </G>
      </Svg>
      <Text style={[styles.name, compact && styles.compact]}>Geo<Text style={styles.king}>King</Text></Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  name: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1.5,
    paddingTop: 6,
  },
  compact: { fontSize: 23, letterSpacing: -1, paddingTop: 2 },
  king: { color: colors.primary },
});
