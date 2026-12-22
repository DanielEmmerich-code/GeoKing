export const avatarKey = 'geoking.avatar.v1';

export const options = {
  headwear: { cap: 'Cap', beanie: 'Mütze', none: 'Ohne' },
  hair: { curls: 'Locken', part: 'Scheitel', crop: 'Kurz' },
  skin: { sand: 'Hell', amber: 'Mittel', umber: 'Dunkel' },
  outfit: { hoodie: 'Hoodie', jacket: 'Jacke', jersey: 'Trikot' },
} as const;

export type Field = keyof typeof options;
export type AvatarConfig = { [K in Field]: keyof (typeof options)[K] };

export const defaultAvatar: AvatarConfig = {
  skin: 'amber', outfit: 'hoodie', hair: 'curls', headwear: 'cap',
};

export function readAvatar(raw: string | null): AvatarConfig {
  if (!raw) return defaultAvatar;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return defaultAvatar;
    const valid = <K extends Field>(key: K): AvatarConfig[K] => {
      const item: unknown = (value as Record<string, unknown>)[key];
      return typeof item === 'string' && Object.prototype.hasOwnProperty.call(options[key], item)
        ? item as AvatarConfig[K] : defaultAvatar[key];
    };
    return { hair: valid('hair'), skin: valid('skin'), outfit: valid('outfit'), headwear: valid('headwear') };
  } catch {
    return defaultAvatar;
  }
}

// Each base is a whole portrait. Figma 128:159 is the unmodified amber base.
// The two optional overlays cover only the selected hair/headwear and outfit.
const headLayers = {
  cap: { curls: null, part: 'partCap', crop: 'cropCap' },
  none: { curls: 'curls', part: 'part', crop: 'crop' },
  beanie: { curls: 'curlsBeanie', part: 'partBeanie', crop: 'cropBeanie' },
} as const;

type Skin = AvatarConfig['skin'];
type Overlay = Exclude<AvatarConfig['outfit'] | {
  [H in AvatarConfig['headwear']]: (typeof headLayers)[H][AvatarConfig['hair']]
}[AvatarConfig['headwear']], 'hoodie' | null>;
export type Sprite = Skin | `${Skin}-${Overlay}`;

export function avatarLayers({ skin, outfit, hair, headwear }: AvatarConfig): Sprite[] {
  const head = headLayers[headwear][hair];
  const layers: Sprite[] = [skin];
  if (head) layers.push(`${skin}-${head}`);
  if (outfit !== 'hoodie') layers.push(`${skin}-${outfit}`);
  return layers;
}
