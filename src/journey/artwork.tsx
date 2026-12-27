import { Image } from 'expo-image';
import { Platform, View } from 'react-native';

const sharedIcons = {
  crown: [require('../../assets/design/europe/crown.svg'), 22],
  lock: [require('../../assets/design/europe/lock.svg'), 22],
  tasks: [require('../../assets/design/europe/tasks.svg'), 22],
  user: [require('../../assets/design/europe/user.svg'), 22],
  homeIdle: [require('../../assets/design/profile/home.svg'), 22],
  profile: [require('../../assets/design/profile/user.svg'), 22],
  close: [require('../../assets/design/picker/close.svg'), 18],
  select: [require('../../assets/design/picker/select.svg'), 18],
  flame: [require('../../assets/design/europe/flame.svg'), 19],
  level: [require('../../assets/design/europe/level.svg'), 19],
  coins: [require('../../assets/design/coin.svg'), 20],
  hearts: [require('../../assets/design/europe/heart.svg'), 19],
  expand: [require('../../assets/design/europe/expand.svg'), 18],
  done: [require('../../assets/design/europe/done.svg'), 22],
} as const;

type IconName = keyof typeof sharedIcons | 'home';

export function JourneyIcon({ art, name, tintColor, size: customSize }: {
  art: JourneyArt; name: IconName; tintColor?: string; size?: number;
}) {
  const [source, originalSize] = art.icons[name];
  const size = customSize ?? originalSize;
  return <Image source={source} accessible={false} tintColor={tintColor} style={{ width: size, height: size }} />;
}

type ArtworkSource = number | { uri: string };
type Illustration = { x: number; y: number; width: number; height: number; half?: 'left' | 'right'; source: ArtworkSource };

export type JourneyArt = {
  banner: number;
  icons: Record<IconName, readonly [source: number, size: number]>;
  landmarks: { pairs: ArtworkSource[]; finale?: ArtworkSource };
};

function miniatureFrame(side: number, remaining: number) {
  if (side === 0) {
    return remaining === 2 ? { x: 224, y: 30, width: 150 } : { x: 208, y: 48, width: 166 };
  }
  // Keep the second scene above the divider in a four-stop section.
  return remaining === 4 ? { x: 12, y: 254, width: 122 } : { x: 12, y: 324, width: 148 };
}

// A section restarts on the right, even when its first scene is the second half of a strip.
export function landmarksForBend(landmarks: JourneyArt['landmarks'], firstMission: number, remaining: number): Illustration[] {
  // Round both boundaries so splitting the preview into sections never skips a scene.
  const start = Math.round(firstMission / 3);
  const count = Math.min(2, Math.round((firstMission + remaining) / 3) - start);
  return Array.from({ length: count }, (_, side) => {
    const index = start + side;
    const pair = landmarks.pairs[Math.floor(index / 2)];
    const half = pair ? (index % 2 === 0 ? 'left' : 'right') : undefined;
    const source = pair ?? landmarks.finale;
    if (!source) throw new Error(`Missing miniature for mission ${firstMission + 1}`);

    const { x, y, width } = miniatureFrame(side, remaining);
    const height = width * 303 / (1024 / 3);
    return { x, y, width, height, half, source };
  });
}

export const europeArt: JourneyArt = {
  banner: require('../../assets/design/europe/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/europe/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/europe/santorini-london.png'),
      require('../../assets/design/europe/matterhorn-rome.png'),
      require('../../assets/design/europe/fjord-venice.png'),
      require('../../assets/design/europe/lisbon-barcelona.png'),
      require('../../assets/design/europe/lighthouse-budapest.png'),
      require('../../assets/design/europe/dover-castle.png'),
      require('../../assets/design/europe/athens-prague.png'),
    ],
    finale: require('../../assets/design/europe/iceland.png'),
  },
};

export const asiaArt: JourneyArt = {
  banner: require('../../assets/design/asia/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/asia/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/asia/kyoto-wall.png'),
      require('../../assets/design/asia/agra-cappadocia.png'),
      require('../../assets/design/asia/halong-bali.png'),
      require('../../assets/design/asia/singapore-samarkand.png'),
      require('../../assets/design/asia/everest-petra.png'),
      require('../../assets/design/asia/angkor-dubai.png'),
      require('../../assets/design/asia/bhutan-seoul.png'),
      require('../../assets/design/asia/maldives-bagan.png'),
    ],
  },
};

export const africaArt: JourneyArt = {
  banner: require('../../assets/design/africa/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/africa/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/africa/giza-mara.png'),
      require('../../assets/design/africa/chefchaouen-cape-town.png'),
      require('../../assets/design/africa/baobabs-zanzibar.png'),
      require('../../assets/design/africa/namib-okavango.png'),
      require('../../assets/design/africa/djenne-victoria.png'),
      require('../../assets/design/africa/ganvie-lesotho.png'),
      require('../../assets/design/africa/seychelles-loango.png'),
      require('../../assets/design/africa/asmara-assal.png'),
      require('../../assets/design/africa/sao-tome-mauritius.png'),
    ],
  },
};

export const northAmericaArt: JourneyArt = {
  banner: require('../../assets/design/north-america/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/north-america/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/north-america/new-york-banff.png'),
      require('../../assets/design/north-america/chichen-havana.png'),
      require('../../assets/design/north-america/panama-arenal.png'),
      require('../../assets/design/north-america/antigua-pitons.png'),
    ],
  },
};

export const southAmericaArt: JourneyArt = {
  banner: require('../../assets/design/south-america/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/south-america/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/south-america/rio-machu-picchu.png'),
      require('../../assets/design/south-america/cartagena-uyuni.png'),
    ],
  },
};

export const oceaniaArt: JourneyArt = {
  banner: require('../../assets/design/oceania/daylight.png'),
  icons: { ...sharedIcons, home: [require('../../assets/design/oceania/home.svg'), 22] },
  landmarks: {
    pairs: [
      require('../../assets/design/oceania/sydney-samoa.png'),
      require('../../assets/design/oceania/palau-nan-madol.png'),
    ],
    finale: require('../../assets/design/oceania/pacific-reef.png'),
  },
};

export function Landmark({ art, scale, top }: { art: Illustration; scale: number; top: number }) {
  // Match the preview's percentage-based crop even at fractional browser widths.
  const { source } = art;
  const webCrop = Platform.OS === 'web' && art.half && typeof source === 'object' && source.uri
    ? {
      backgroundImage: `url("${source.uri}")`,
      backgroundSize: '200% 100%',
      backgroundPosition: `${art.half} center`,
      backgroundRepeat: 'no-repeat',
    } as const
    : null;
  return (
    <View pointerEvents="none" aria-hidden style={{
      position: 'absolute', top: top + art.y * scale, left: art.x * scale,
      width: art.width * scale, height: art.height * scale,
      overflow: art.half ? 'hidden' : 'visible',
      ...webCrop,
    }}>
      {!webCrop && (
        <Image source={source} contentFit="fill" style={{
          position: 'absolute', left: art.half === 'right' ? -art.width * scale : 0, top: 0,
          width: art.width * scale * (art.half ? 2 : 1), height: art.height * scale,
        }} />
      )}
    </View>
  );
}
