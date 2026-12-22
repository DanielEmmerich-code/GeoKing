import { Image, StyleSheet, View } from 'react-native';
import { avatarLayers, options, type AvatarConfig } from './avatar';

// Metro resolves these paths at bundle time. Keep every overlay aligned to the
// 336 x 336 Figma export, including its transparent corners.
const sprites = {
  'amber-crop': require('../../assets/avatar/amber-crop.png'),
  'amber-cropBeanie': require('../../assets/avatar/amber-cropBeanie.png'),
  'amber-cropCap': require('../../assets/avatar/amber-cropCap.png'),
  'amber-curls': require('../../assets/avatar/amber-curls.png'),
  'amber-curlsBeanie': require('../../assets/avatar/amber-curlsBeanie.png'),
  'amber-jacket': require('../../assets/avatar/amber-jacket.png'),
  'amber-jersey': require('../../assets/avatar/amber-jersey.png'),
  'amber-part': require('../../assets/avatar/amber-part.png'),
  'amber-partBeanie': require('../../assets/avatar/amber-partBeanie.png'),
  'amber-partCap': require('../../assets/avatar/amber-partCap.png'),
  'amber': require('../../assets/avatar/amber.png'),
  'sand-crop': require('../../assets/avatar/sand-crop.png'),
  'sand-cropBeanie': require('../../assets/avatar/sand-cropBeanie.png'),
  'sand-cropCap': require('../../assets/avatar/sand-cropCap.png'),
  'sand-curls': require('../../assets/avatar/sand-curls.png'),
  'sand-curlsBeanie': require('../../assets/avatar/sand-curlsBeanie.png'),
  'sand-jacket': require('../../assets/avatar/sand-jacket.png'),
  'sand-jersey': require('../../assets/avatar/sand-jersey.png'),
  'sand-part': require('../../assets/avatar/sand-part.png'),
  'sand-partBeanie': require('../../assets/avatar/sand-partBeanie.png'),
  'sand-partCap': require('../../assets/avatar/sand-partCap.png'),
  'sand': require('../../assets/avatar/sand.png'),
  'umber-crop': require('../../assets/avatar/umber-crop.png'),
  'umber-cropBeanie': require('../../assets/avatar/umber-cropBeanie.png'),
  'umber-cropCap': require('../../assets/avatar/umber-cropCap.png'),
  'umber-curls': require('../../assets/avatar/umber-curls.png'),
  'umber-curlsBeanie': require('../../assets/avatar/umber-curlsBeanie.png'),
  'umber-jacket': require('../../assets/avatar/umber-jacket.png'),
  'umber-jersey': require('../../assets/avatar/umber-jersey.png'),
  'umber-part': require('../../assets/avatar/umber-part.png'),
  'umber-partBeanie': require('../../assets/avatar/umber-partBeanie.png'),
  'umber-partCap': require('../../assets/avatar/umber-partCap.png'),
  'umber': require('../../assets/avatar/umber.png'),
};

export function PixelAvatar({ config, size }: { config: AvatarConfig; size: number }) {
  const { hair, skin, outfit, headwear } = config;
  const label = [
    'Pixel-Avatar', options.hair[hair], 'Hautton ' + options.skin[skin],
    options.outfit[outfit], headwear === 'none' ? 'ohne Kopfbedeckung' : options.headwear[headwear],
  ].join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}
      style={[styles.frame, { width: size, borderRadius: size / 14 }]}>
      {avatarLayers(config).map(id => (
        <Image key={id} source={sprites[id]} fadeDuration={0} accessible={false}
          resizeMode="stretch" style={styles.layer} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { maxWidth: '100%', aspectRatio: 1, overflow: 'hidden', alignSelf: 'center' },
  layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
