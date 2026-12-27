export const avatarKey = 'geoking.avatar.v1';

export const options = {
  headwear: {
    cap: 'Cap', beanie: 'Mütze', none: 'Ohne', crown: 'Krone', headphones: 'Kopfhörer', band: 'Stirnband',
    safari: 'Safarihut', beret: 'Baskenmütze', fedora: 'Filzhut', wizard: 'Zauberhut', pirate: 'Dreispitz',
    bucket: 'Fischerhut', fox: 'Fuchsmütze',
  },
  hair: {
    curls: 'Locken', part: 'Scheitel', crop: 'Kurz', waves: 'Wellen', quiff: 'Tolle', bun: 'Dutt',
    twins: 'Doppeldutt', bob: 'Bob', long: 'Lang', spikes: 'Spitzen', afro: 'Afro', braids: 'Zöpfe', hawk: 'Irokese',
  },
  skin: {
    sand: 'Hell', almond: 'Heller Sand', peach: 'Pfirsich', honey: 'Honig', wheat: 'Goldbeige', amber: 'Mittel',
    tan: 'Karamell', copper: 'Kupfer', bronze: 'Bronze', sienna: 'Siena', chestnut: 'Kastanie', cocoa: 'Kakao', umber: 'Dunkel',
  },
  cheeks: {
    plain: 'Natürlich', freckles: 'Sommersprossen', blush: 'Rote Wangen', beauty: 'Schönheitsfleck', dimples: 'Grübchen',
    stars: 'Sternenstaub', hearts: 'Herzen', sport: 'Sportstreifen', bolt: 'Blitz', rainbow: 'Regenbogen',
    bandage: 'Pflaster', moon: 'Mondsichel', kitty: 'Schnurrhaare',
  },
  outfit: {
    hoodie: 'Hoodie', jacket: 'Jacke', jersey: 'Trikot', explorer: 'Expeditionsjacke', sailor: 'Matrosenhemd',
    royal: 'Königsmantel', knit: 'Norwegerpullover', denim: 'Jeansjacke', space: 'Raumanzug', suit: 'Anzug',
    scarf: 'Wintermantel', armor: 'Rüstung', racing: 'Rennanzug',
  },
  eyes: {
    dark: 'Dunkelbraun', espresso: 'Espresso', brown: 'Braun', amber: 'Bernstein', hazel: 'Haselnuss',
    olive: 'Oliv', forest: 'Waldgrün', green: 'Grün', teal: 'Petrol', aqua: 'Türkis', ice: 'Eisblau',
    blue: 'Blau', ocean: 'Tiefblau', slate: 'Graublau', silver: 'Silbergrau', violet: 'Violett',
  },
  expression: {
    grin: 'Grinsen', smile: 'Lächeln', laugh: 'Lachen', calm: 'Entspannt', surprise: 'Überrascht', tongue: 'Zunge raus',
    sad: 'Traurig', focused: 'Entschlossen', skeptical: 'Skeptisch',
    wink: 'Zwinkern', peaceful: 'Zufrieden', amazed: 'Begeistert', worried: 'Besorgt', sleepy: 'Müde',
    smirk: 'Schmunzeln', angry: 'Wütend', kiss: 'Kuss', shy: 'Schüchtern', curious: 'Neugierig',
  },
  glasses: {
    none: 'Keine', round: 'Rund', square: 'Eckig', cat: 'Katzenaugen', slim: 'Schmal', shades: 'Sonnenbrille',
    aviator: 'Pilotenbrille', oval: 'Oval', octagon: 'Achteckig', browline: 'Browline', half: 'Lesebrille',
    heart: 'Herzbrille', mono: 'Monokel', visor: 'Visier', goggles: 'Skibrille', retro: 'Retro',
  },
  frameColor: {
    ink: 'Schwarz', graphite: 'Graphit', silver: 'Silber', white: 'Weiß', umber: 'Braun', copper: 'Kupfer',
    gold: 'Gold', peach: 'Roségold', red: 'Rot', wine: 'Bordeaux', pink: 'Pink', lilac: 'Flieder',
    blue: 'Blau', navy: 'Marineblau', jade: 'Jade', mint: 'Minze',
  },
  beard: {
    none: 'Keiner', stache: 'Schnurrbart', chin: 'Kinnbart', goatee: 'Ziegenbart', short: 'Kurzbart', full: 'Vollbart',
    pencil: 'Bleistiftbart', chevron: 'Chevron', handlebar: 'Zwirbelbart', patch: 'Unterlippenbart', chops: 'Koteletten',
    anchor: 'Ankerbart', strap: 'Kinnriemen', ducktail: 'Spitzbart', imperial: 'Kaiserbart', fork: 'Gabelbart',
  },
  beardColor: {
    dark: 'Schwarz', ash: 'Aschbraun', coffee: 'Kaffeebraun', brown: 'Braun', chestnut: 'Kastanie', auburn: 'Rotbraun',
    ginger: 'Rot', copper: 'Kupfer', honey: 'Honig', blond: 'Blond', wheat: 'Weizenblond', pearl: 'Platin',
    graphite: 'Graphit', grey: 'Grau', silver: 'Silber', white: 'Weiß',
  },
} as const;

export type Field = keyof typeof options;
export type AvatarConfig = { [K in Field]: keyof (typeof options)[K] };

export const defaultAvatar: AvatarConfig = {
  skin: 'amber', outfit: 'hoodie', hair: 'curls', headwear: 'cap', cheeks: 'plain',
  eyes: 'dark', expression: 'grin', glasses: 'none', frameColor: 'ink', beard: 'none', beardColor: 'dark',
};

export function readAvatar(raw: string | null): AvatarConfig {
  if (!raw) return defaultAvatar;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== 'object') return defaultAvatar;
    const config = { ...defaultAvatar };
    for (const key of Object.keys(options) as Field[]) {
      const item: unknown = (value as Record<string, unknown>)[key];
      if (typeof item === 'string' && Object.prototype.hasOwnProperty.call(options[key], item)) {
        Object.assign(config, { [key]: item });
      }
    }
    return config;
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

export type BasePortrait = {
  skin: 'sand' | 'amber' | 'umber';
  outfit: 'hoodie' | 'jacket' | 'jersey';
  headwear: keyof typeof headLayers;
  hair: keyof typeof headLayers.none;
};
type Skin = BasePortrait['skin'];
type Overlay = Exclude<BasePortrait['outfit'] | {
  [H in BasePortrait['headwear']]: (typeof headLayers)[H][BasePortrait['hair']]
}[BasePortrait['headwear']], 'hoodie' | null>;
export type Sprite = Skin | `${Skin}-${Overlay}`;

export const skinMix: Record<AvatarConfig['skin'], [Skin, Skin, number]> = {
  sand: ['sand', 'sand', 0], almond: ['sand', 'amber', 0.2], peach: ['sand', 'amber', 0.4],
  honey: ['sand', 'amber', 0.6], wheat: ['sand', 'amber', 0.8], amber: ['amber', 'amber', 0],
  tan: ['amber', 'umber', 1/7], copper: ['amber', 'umber', 2/7], bronze: ['amber', 'umber', 3/7],
  sienna: ['amber', 'umber', 4/7], chestnut: ['amber', 'umber', 5/7], cocoa: ['amber', 'umber', 6/7],
  umber: ['umber', 'umber', 0],
};

export function portraitLayers({ skin, outfit, hair, headwear }: AvatarConfig) {
  const [base, blend, opacity] = skinMix[skin];
  const extraHair = hair === 'crop' || hair === 'part' || hair === 'curls' ? null : hair;
  const hat = headwear === 'none' || headwear === 'cap' || headwear === 'beanie' ? null : headwear;
  const clothing = outfit === 'hoodie' || outfit === 'jersey' || outfit === 'jacket' ? null : outfit;
  const covered = hat !== null && hat !== 'band' && hat !== 'crown' && hat !== 'headphones';
  const portrait: BasePortrait = {
    skin: base,
    hair: hair === 'part' || hair === 'curls' ? hair : 'crop',
    headwear: headwear === 'cap' || headwear === 'beanie' ? headwear : 'none',
    outfit: outfit === 'hoodie' || outfit === 'jacket' ? outfit : 'jersey',
  };
  return { portrait, blend, opacity, extraHair, hat, clothing, covered: covered || portrait.headwear !== 'none' };
}

export function avatarLayers({ skin, outfit, hair, headwear }: BasePortrait): Sprite[] {
  const head = headLayers[headwear][hair];
  const layers: Sprite[] = [skin];
  if (head) layers.push(`${skin}-${head}`);
  if (outfit !== 'hoodie') layers.push(`${skin}-${outfit}`);
  return layers;
}
