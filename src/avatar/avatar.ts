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

// The cap and beanie use trimmed hair sprites. Removing either restores the full style.
export function avatarLayers({ skin, outfit, hair, headwear }: AvatarConfig) {
  const under = { curls: 'curlsUnder', part: 'partUnder', crop: 'cropUnder' } as const;
  const base = ['dusk', skin, outfit, 'expression'] as const;
  return headwear === 'none' ? [...base, hair] as const : [...base, under[hair], headwear] as const;
}
