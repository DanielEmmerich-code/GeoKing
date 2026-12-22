import { Image, StyleSheet, View } from 'react-native';
import { avatarLayers, options, type AvatarConfig } from './avatar';

// Metro requires literal paths. The 128px grid is pre-scaled 6x with nearest-neighbour
// sampling to keep the steps sharp on high-density screens.
const sprites = {
  amber: require('../../assets/avatar/amber.png'),
  beanie: require('../../assets/avatar/beanie.png'),
  cap: require('../../assets/avatar/cap.png'),
  crop: require('../../assets/avatar/crop.png'),
  cropUnder: require('../../assets/avatar/cropUnder.png'),
  curls: require('../../assets/avatar/curls.png'),
  curlsUnder: require('../../assets/avatar/curlsUnder.png'),
  dusk: require('../../assets/avatar/dusk.png'),
  expression: require('../../assets/avatar/expression.png'),
  hoodie: require('../../assets/avatar/hoodie.png'),
  jacket: require('../../assets/avatar/jacket.png'),
  jersey: require('../../assets/avatar/jersey.png'),
  part: require('../../assets/avatar/part.png'),
  partUnder: require('../../assets/avatar/partUnder.png'),
  sand: require('../../assets/avatar/sand.png'),
  umber: require('../../assets/avatar/umber.png'),
};

export function PixelAvatar({ config, size }: { config: AvatarConfig; size: number }) {
  const { hair, skin, outfit, headwear } = config;
  const label = [
    'Pixel-Avatar', options.hair[hair], 'Hautton ' + options.skin[skin],
    options.outfit[outfit], headwear === 'none' ? 'ohne Kopfbedeckung' : options.headwear[headwear],
  ].join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}
      style={[styles.frame, { width: size, borderRadius: size / 10 }]}>
      {avatarLayers(config).map(id => (
        <Image key={id} source={sprites[id]} fadeDuration={0} accessible={false}
          resizeMode="stretch" style={styles.layer} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { maxWidth: '100%', aspectRatio: 1, overflow: 'hidden', backgroundColor: '#49176C', alignSelf: 'center' },
  layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
