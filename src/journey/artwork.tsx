import { Image } from 'expo-image';
import { View } from 'react-native';

const sharedIcons = {
  flame: [require('../../assets/design/europe/flame.svg'), 19],
  level: [require('../../assets/design/europe/level.svg'), 19],
  hearts: [require('../../assets/design/europe/heart.svg'), 19],
  expand: [require('../../assets/design/europe/expand.svg'), 18],
  done: [require('../../assets/design/europe/done.svg'), 22],
} as const;

type IconName = keyof typeof sharedIcons | 'crown' | 'lock' | 'home' | 'tasks' | 'user' | 'trophy';

export function JourneyIcon({ art, name }: { art: JourneyArt; name: IconName }) {
  const [source, size] = art.icons[name];
  return <Image source={source} accessible={false} style={{ width: size, height: size }} />;
}

// Original layer bounds relative to each illustration, including stroke overhangs.
type Layer = [source: number, x: number, y: number, width: number, height: number];
type Illustration = { x: number; y: number; width: number; height: number; layers: Layer[] };

export type JourneyArt = {
  banner: number;
  bannerRow: 0 | 1;
  bannerLeft: `${number}%`;
  icons: Record<IconName, readonly [source: number, size: number]>;
  landmarks: Illustration[];
};

// The continent cards crop different parts of the same original panorama.
const panorama = require('../../assets/design/europe/alps-castle.png');

export const europeArt: JourneyArt = {
  banner: panorama,
  bannerRow: 0,
  bannerLeft: '-3.25%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/europe/crown.svg'), 22],
    lock: [require('../../assets/design/europe/lock.svg'), 22],
    home: [require('../../assets/design/europe/home.svg'), 22],
    tasks: [require('../../assets/design/europe/tasks.svg'), 22],
    user: [require('../../assets/design/europe/user.svg'), 22],
    trophy: [require('../../assets/design/europe/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 207, y: 26, width: 169, height: 141,
      layers: [
        [require('../../assets/design/europe/seine.svg'), 16.9, 108.87, 136.139, 23.515],
        [require('../../assets/design/europe/paris-left.svg'), 18.78, 60.09, 38.495, 48.822],
        [require('../../assets/design/europe/paris-right.svg'), 114.54, 58.21, 32.861, 48.822],
        [require('../../assets/design/europe/eiffel-tower.svg'), 55.39, 9.62, 58.211, 104.921],
        [require('../../assets/design/europe/bridge.svg'), 100.46, 101.4, 52.578, 16.9],
        [require('../../assets/design/europe/warm-reflections.svg'), 35.68, 114.54, 103.278, 8.45],
      ],
    },
    {
      x: 15, y: 257, width: 131, height: 108,
      layers: [
        [require('../../assets/design/europe/windmill.svg'), 10.92, 16.74, 48.761, 66.228],
        [require('../../assets/design/europe/canal-left.svg'), 63.32, 33.48, 23.289, 49.489],
        [require('../../assets/design/europe/canal-right.svg'), 88.79, 29.11, 24.745, 53.856],
        [require('../../assets/design/europe/canal-edge.svg'), 11.64, 82.24, 107.711, 3.639],
        [require('../../assets/design/europe/water-reflections.svg'), 18.19, 88.79, 94.611, 10.189],
      ],
    },
  ],
};

export const asiaArt: JourneyArt = {
  banner: panorama,
  bannerRow: 0,
  bannerLeft: '-109.74%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/asia/crown.svg'), 22],
    lock: [require('../../assets/design/asia/lock.svg'), 22],
    home: [require('../../assets/design/asia/home.svg'), 22],
    tasks: [require('../../assets/design/asia/tasks.svg'), 22],
    user: [require('../../assets/design/asia/user.svg'), 22],
    trophy: [require('../../assets/design/asia/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 202.5, y: 31.41, width: 175, height: 145.17,
      layers: [
        [require('../../assets/design/asia/land.svg'), 11.935, 107.063, 152.131, 30.1564],
        [require('../../assets/design/asia/rear-cherry.svg'), 109.095, 37.643, 59.7382, 81.6725],
        [require('../../assets/design/asia/pagoda-base.svg'), 46.725, 118.328, 76.5625, 12.9261],
        [require('../../assets/design/asia/pagoda-walls.svg'), 55.685, 39.777, 59.6592, 78.5512],
        [require('../../assets/design/asia/pagoda-roofs.svg'), 30.817, 12.92, 109.375, 84.5172],
        [require('../../assets/design/asia/lanterns.svg'), 54.688, 95.449, 61.6477, 16.9035],
        [require('../../assets/design/asia/front-cherry.svg'), 7.875, 45.482, 59.979, 78.8127],
        [require('../../assets/design/asia/low-blossoms.svg'), 18.9, 107.252, 137.375, 23.9942],
      ],
    },
    {
      x: 19.5, y: 262.47, width: 117, height: 97.057,
      layers: [
        [require('../../assets/design/asia/rear-bamboo.svg'), 23.927, 15.956, 64.483, 67.1421],
        [require('../../assets/design/asia/rear-leaves.svg'), 12.636, 9.968, 91.0739, 35.8977],
        [require('../../assets/design/asia/central-bamboo.svg'), 43.711, 9.308, 23.1041, 73.7898],
        [require('../../assets/design/asia/upper-leaf-spray.svg'), 24.593, 5.979, 37.892, 23.6331],
        [require('../../assets/design/asia/lantern-branch.svg'), 64.479, 23.265, 27.2557, 25.2614],
        [require('../../assets/design/asia/red-lantern.svg'), 80.438, 37.891, 15.9545, 31.9091],
        [require('../../assets/design/asia/lower-leaf-spray.svg'), 18.615, 42.55, 42.5455, 35.8977],
        [require('../../assets/design/asia/base-stones.svg'), 17.281, 77.112, 83.0966, 15.2899],
      ],
    },
  ],
};

export const africaArt: JourneyArt = {
  banner: panorama,
  bannerRow: 0,
  bannerLeft: '-216.24%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/africa/crown.svg'), 22],
    lock: [require('../../assets/design/africa/lock.svg'), 22],
    home: [require('../../assets/design/africa/home.svg'), 22],
    tasks: [require('../../assets/design/africa/tasks.svg'), 22],
    user: [require('../../assets/design/africa/user.svg'), 22],
    trophy: [require('../../assets/design/africa/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 208.5, y: 36.39, width: 163, height: 135.216,
      layers: [
        [require('../../assets/design/africa/sunset.svg'), 86.129, 14.82, 48.1591, 48.1591],
        [require('../../assets/design/africa/distant-dune.svg'), 12.046, 83.996, 138.92, 26.2183],
        [require('../../assets/design/africa/western-pyramid.svg'), 14.817, 48.164, 69.4603, 52.7899],
        [require('../../assets/design/africa/eastern-pyramid.svg'), 91.688, 57.426, 60.1989, 45.3807],
        [require('../../assets/design/africa/great-pyramid.svg'), 39.821, 31.492, 94.4659, 80.574],
        [require('../../assets/design/africa/foreground-dunes.svg'), 7.873, 98.694, 145.867, 25.7871],
        [require('../../assets/design/africa/small-palm.svg'), 11.117, 62.051, 36.1193, 46.6906],
      ],
    },
    {
      x: 12, y: 256.25, width: 132, height: 109.5,
      layers: [
        [require('../../assets/design/africa/sun.svg'), 72.006, 22.502, 40.5, 40.5301],
        [require('../../assets/design/africa/savanna-ground.svg'), 9.002, 77.964, 114, 21.1439],
        [require('../../assets/design/africa/acacia.svg'), 16.104, 24.977, 85.7665, 65.027],
        [require('../../assets/design/africa/giraffe-left.svg'), 75.002, 59.25, 19.5, 27.75],
        [require('../../assets/design/africa/giraffe-right.svg'), 96.004, 64.496, 17.25, 23.25],
        [require('../../assets/design/africa/grass.svg'), 17.252, 78.752, 101.25, 17.25],
      ],
    },
  ],
};

export const northAmericaArt: JourneyArt = {
  banner: panorama,
  bannerRow: 1,
  bannerLeft: '-3.25%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/north-america/crown.svg'), 22],
    lock: [require('../../assets/design/north-america/lock.svg'), 22],
    home: [require('../../assets/design/north-america/home.svg'), 22],
    tasks: [require('../../assets/design/north-america/tasks.svg'), 22],
    user: [require('../../assets/design/north-america/user.svg'), 22],
    trophy: [require('../../assets/design/north-america/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 205.5, y: 33.9, width: 169, height: 140.193,
      layers: [
        [require('../../assets/design/north-america/dusk-sky.svg'), 12.252, 20.37, 144.264, 87.1741],
        [require('../../assets/design/north-america/distant-skyline.svg'), 19.198, 41.287, 132.511, 56.6534],
        [require('../../assets/design/north-america/city-buildings.svg'), 15.362, 66.255, 134.432, 37.4489],
        [require('../../assets/design/north-america/empire-state-building.svg'), 52.813, 22.08, 36.4886, 81.6193],
        [require('../../assets/design/north-america/water.svg'), 10.563, 97.897, 147.875, 27.6777],
        [require('../../assets/design/north-america/suspension-bridge.svg'), 80.664, 80.653, 78.7387, 27.8467],
        [require('../../assets/design/north-america/foreground-shore.svg'), 11.526, 91.224, 61.4545, 12.483],
      ],
    },
    {
      x: 11.5, y: 255.84, width: 133, height: 110.33,
      layers: [
        [require('../../assets/design/north-america/distant-mesas.svg'), 49.875, 47.607, 71.7898, 31.7387],
        [require('../../assets/design/north-america/left-mitten.svg'), 14.364, 21.912, 51.3864, 60.4546],
        [require('../../assets/design/north-america/right-mitten.svg'), 69.519, 29.469, 46.0966, 54.4092],
        [require('../../assets/design/north-america/ground.svg'), 9.829, 76.326, 114.108, 21.9148],
        [require('../../assets/design/north-america/saguaro.svg'), 24.179, 62.866, 24.1819, 30.08],
      ],
    },
  ],
};

export const southAmericaArt: JourneyArt = {
  banner: panorama,
  bannerRow: 1,
  bannerLeft: '-109.74%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/south-america/crown.svg'), 22],
    lock: [require('../../assets/design/south-america/lock.svg'), 22],
    home: [require('../../assets/design/south-america/home.svg'), 22],
    tasks: [require('../../assets/design/south-america/tasks.svg'), 22],
    user: [require('../../assets/design/south-america/user.svg'), 22],
    trophy: [require('../../assets/design/south-america/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 203.5, y: 32.244, width: 173, height: 143.511,
      layers: [
        [require('../../assets/design/south-america/distant-peaks.svg'), 16.712, 24.569, 141.545, 61.9262],
        [require('../../assets/design/south-america/andean-summit.svg'), 48.163, 12.773, 92.3981, 79.6194],
        [require('../../assets/design/south-america/terraced-hillside.svg'), 14.74, 73.722, 141.546, 61.9262],
        [require('../../assets/design/south-america/upper-stone-walls.svg'), 34.41, 74.698, 98.2958, 17.6932],
        [require('../../assets/design/south-america/left-stone-house.svg'), 42.264, 53.085, 33.4205, 29.4887],
        [require('../../assets/design/south-america/central-stone-house.svg'), 77.66, 57.017, 37.3524, 35.3865],
        [require('../../assets/design/south-america/terrace-stairway.svg'), 48.163, 90.427, 32.4375, 37.3523],
      ],
    },
    {
      x: 14, y: 257.909, width: 128, height: 106.182,
      layers: [
        [require('../../assets/design/south-america/rear-foliage.svg'), 9.459, 12.36, 109.887, 78.5456],
        [require('../../assets/design/south-america/left-monstera.svg'), 15.27, 26.938, 47.4545, 63.9753],
        [require('../../assets/design/south-america/perch.svg'), 46.541, 64.728, 53.091, 12.3637],
        [require('../../assets/design/south-america/toucan.svg'), 55.13, 21.82, 61.7336, 60.9492],
        [require('../../assets/design/south-america/right-monstera.svg'), 76.262, 57.997, 40.1077, 39.4621],
        [require('../../assets/design/south-america/foreground-leaves.svg'), 21.094, 71.269, 65.5095, 26.9091],
        [require('../../assets/design/south-america/golden-highlights.svg'), 12.186, 16.724, 101.887, 56.7273],
      ],
    },
  ],
};

export const oceaniaArt: JourneyArt = {
  banner: panorama,
  bannerRow: 1,
  bannerLeft: '-216.24%',
  icons: {
    ...sharedIcons,
    crown: [require('../../assets/design/oceania/crown.svg'), 22],
    lock: [require('../../assets/design/oceania/lock.svg'), 22],
    home: [require('../../assets/design/oceania/home.svg'), 22],
    tasks: [require('../../assets/design/oceania/tasks.svg'), 22],
    user: [require('../../assets/design/oceania/user.svg'), 22],
    trophy: [require('../../assets/design/oceania/trophy.svg'), 22],
  },
  landmarks: [
    {
      x: 208.5, y: 36.392, width: 163, height: 135.216,
      layers: [
        [require('../../assets/design/oceania/reef-foundation.svg'), 16.675, 98.613, 130.585, 24.7781],
        [require('../../assets/design/oceania/rear-seaweed.svg'), 57.001, 33.344, 46.6445, 81.5001],
        [require('../../assets/design/oceania/pink-branching-coral.svg'), 17.604, 45.378, 52.7898, 65.7557],
        [require('../../assets/design/oceania/lavender-branching-coral.svg'), 93.546, 50.016, 52.7898, 63.9034],
        [require('../../assets/design/oceania/foreground-seaweed.svg'), 49.927, 87.052, 97.4504, 29.6364],
        [require('../../assets/design/oceania/clownfish.svg'), 84.271, 27.99, 37.0455, 23.3006],
        [require('../../assets/design/oceania/bubbles.svg'), 61.125, 19.917, 76.4062, 17.1336],
        [require('../../assets/design/oceania/reef-pebbles.svg'), 30.563, 112.986, 75.4801, 7.4092],
      ],
    },
    {
      x: 13.5, y: 257.494, width: 129, height: 107.011,
      layers: [
        [require('../../assets/design/oceania/sunset.svg'), 53.509, 16.854, 43.9773, 43.9773],
        [require('../../assets/design/oceania/distant-water.svg'), 21.259, 69.814, 85.0227, 7.87511],
        [require('../../assets/design/oceania/island.svg'), 27.851, 72.457, 73.2955, 15.6761],
        [require('../../assets/design/oceania/right-palm.svg'), 60.836, 23.457, 46.1764, 54.9716],
        [require('../../assets/design/oceania/left-palm.svg'), 10.256, 10.99, 54.2388, 68.1648],
        [require('../../assets/design/oceania/shore-waves.svg'), 13.197, 74.105, 103.346, 20.7088],
      ],
    },
  ],
};

export function Landmark({ art, scale, top }: { art: Illustration; scale: number; top: number }) {
  return (
    <View pointerEvents="none" aria-hidden style={{
      position: 'absolute', top: top + art.y * scale, left: art.x * scale,
      width: art.width * scale, height: art.height * scale,
    }}>
      {art.layers.map(([source, x, y, width, height], index) => (
        <Image key={index} source={source} contentFit="fill" style={{
          position: 'absolute', left: x * scale, top: y * scale, width: width * scale, height: height * scale,
        }} />
      ))}
    </View>
  );
}
