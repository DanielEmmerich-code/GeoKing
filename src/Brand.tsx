import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from './journey/theme';
import { entryColors } from './theme';

export function Brand({ color = entryColors.text }: { color?: string }) {
  return (
    <View style={styles.brand}>
      <Image accessible={false} source={require('../assets/design/topics/crown.svg')} style={styles.crown} />
      <Text allowFontScaling={false} style={[styles.name, { color }]}>GeoKing</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  crown: { width: 26, height: 26 },
  name: { fontFamily: fonts.display, fontSize: 25, letterSpacing: -0.7, lineHeight: 32 },
});
