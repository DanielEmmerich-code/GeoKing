import { Image, StyleSheet, View } from 'react-native';
import { useFeedback } from '../Feedback';
import { Companion } from '../shop/Companion';
import { companions, type CompanionId } from '../shop/catalog';
import { avatarLayers, portraitLayers, options, type AvatarConfig } from './avatar';
import { Backdrop, PortraitCutout } from './Backdrop';
import { Blink } from './Blink';
import { Face, Glasses } from './Features';
import { eyeShape, isEyeOpen } from './Eyes';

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

const underHat = {
  waves: require('../../assets/avatar/wavesSides.png'),
  quiff: require('../../assets/avatar/quiffSides.png'),
  bun: require('../../assets/avatar/bunSides.png'),
  twins: require('../../assets/avatar/twinsSides.png'),
  bob: require('../../assets/avatar/bobSides.png'),
  long: require('../../assets/avatar/longSides.png'),
  spikes: require('../../assets/avatar/spikesSides.png'),
  afro: require('../../assets/avatar/afroSides.png'),
  braids: require('../../assets/avatar/braidsSides.png'),
  hawk: require('../../assets/avatar/hawkSides.png'),
};

const extras = {
  explorer: require('../../assets/avatar/explorer.png'),
  sailor: require('../../assets/avatar/sailor.png'),
  royal: require('../../assets/avatar/royal.png'),
  knit: require('../../assets/avatar/knit.png'),
  denim: require('../../assets/avatar/denim.png'),
  space: require('../../assets/avatar/space.png'),
  suit: require('../../assets/avatar/suit.png'),
  scarf: require('../../assets/avatar/scarf.png'),
  armor: require('../../assets/avatar/armor.png'),
  racing: require('../../assets/avatar/racing.png'),
  waves: require('../../assets/avatar/waves.png'),
  quiff: require('../../assets/avatar/quiff.png'),
  bun: require('../../assets/avatar/bun.png'),
  twins: require('../../assets/avatar/twins.png'),
  bob: require('../../assets/avatar/bob.png'),
  long: require('../../assets/avatar/long.png'),
  spikes: require('../../assets/avatar/spikes.png'),
  afro: require('../../assets/avatar/afro.png'),
  braids: require('../../assets/avatar/braids.png'),
  hawk: require('../../assets/avatar/hawk.png'),
  crown: require('../../assets/avatar/crown.png'),
  headphones: require('../../assets/avatar/headphones.png'),
  band: require('../../assets/avatar/band.png'),
  safari: require('../../assets/avatar/safari.png'),
  beret: require('../../assets/avatar/beret.png'),
  fedora: require('../../assets/avatar/fedora.png'),
  wizard: require('../../assets/avatar/wizard.png'),
  pirate: require('../../assets/avatar/pirate.png'),
  bucket: require('../../assets/avatar/bucket.png'),
  fox: require('../../assets/avatar/fox.png'),
};

type Props = { config: AvatarConfig; size: number; paused?: boolean; cutout?: boolean; companion?: CompanionId | null };

export function PixelAvatar({ config, size, paused, cutout, companion }: Props) {
  const { reducedMotion } = useFeedback();
  const { hair, skin, outfit, headwear, eyes, expression, glasses, beard, cheeks } = config;
  const { portrait, blend, opacity, extraHair, hat, clothing, covered } = portraitLayers(config);
  const layers = avatarLayers(portrait);
  const blended = avatarLayers({ ...portrait, skin: blend });
  const original = cutout && layers.length === 1 && layers[0] === 'amber' && !opacity;
  const maskedHat = cutout && covered && hat;
  const label = [
    'Pixel-Avatar', options.hair[hair], 'Hautton ' + options.skin[skin],
    options.outfit[outfit], headwear === 'none' ? 'ohne Kopfbedeckung' : options.headwear[headwear],
    options.expression[expression], 'Augenfarbe ' + options.eyes[eyes],
    options.cheeks[cheeks],
    glasses === 'none' ? 'ohne Brille' : options.glasses[glasses] + ', Rahmenfarbe ' + options.frameColor[config.frameColor],
    beard === 'none' ? 'ohne Bart' : options.beard[beard] + ', Bartfarbe ' + options.beardColor[config.beardColor],
  ].join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={companion ? label + ', mit ' + companions[companion].name : label}
      style={[styles.frame, { width: size }]}>
      {original ? (
        <Image source={require('../../assets/design/profile/avatar.png')} accessible={false} fadeDuration={0} style={styles.layer} />
      ) : cutout ? (
        <PortraitCutout portrait={portrait} headwear={headwear} hatSource={maskedHat ? extras[maskedHat] : undefined}
          layers={layers.flatMap((id, index) => [
            { source: sprites[id], opacity: 1 },
            ...(opacity ? [{ source: sprites[blended[index]], opacity }] : []),
          ])} />
      ) : layers.map((id, index) => (
        <View key={id} style={styles.layer}>
          <Image source={sprites[id]} fadeDuration={0} accessible={false} resizeMode="stretch" style={styles.layer} />
          {opacity > 0 && <Image source={sprites[blended[index]]} fadeDuration={0} accessible={false}
            resizeMode="stretch" style={[styles.layer, { opacity }]} />}
        </View>
      ))}
      {!cutout && <Backdrop {...portrait} />}
      {clothing && <Image source={extras[clothing]} accessible={false} fadeDuration={0} style={styles.layer} />}
      {extraHair && (
        <Image source={covered ? underHat[extraHair] : extras[extraHair]} accessible={false}
          fadeDuration={0} style={styles.layer} />
      )}
      {hat && !maskedHat && <Image source={extras[hat]} accessible={false} fadeDuration={0} style={styles.layer} />}
      <Face config={config} />
      {!paused && !reducedMotion && (isEyeOpen(eyeShape(expression, 0)) || isEyeOpen(eyeShape(expression, 1))) &&
        <Blink skin={skin} expression={expression} />}
      <Glasses glasses={glasses} frameColor={config.frameColor} />
      {companion && (
        <View style={{ position: 'absolute', right: 0, bottom: '6%' }}>
          <Companion id={companion} size={Math.round(size * 0.34)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { maxWidth: '100%', aspectRatio: 1, overflow: 'hidden', alignSelf: 'center' },
  layer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
});
