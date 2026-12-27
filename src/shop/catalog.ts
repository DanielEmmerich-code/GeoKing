export const companions = {
  fox: { name: 'Fuchs', cost: 50, color: '#FFAD79' },
  penguin: { name: 'Pinguin', cost: 70, color: '#8ACDFF' },
  frog: { name: 'Frosch', cost: 90, color: '#83E3B1' },
  panda: { name: 'Panda', cost: 120, color: '#C4B6FF' },
  parrot: { name: 'Ara', cost: 150, color: '#FF929D' },
  cat: { name: 'Glückskatze', cost: 200, color: '#FFD275' },
} as const;

export type CompanionId = keyof typeof companions;
export const companionIds = Object.keys(companions) as CompanionId[];

export const packs = {
  geoking_gold_100: { kind: 'gold', amount: 100 },
  geoking_gold_500: { kind: 'gold', amount: 500 },
  geoking_gold_1200: { kind: 'gold', amount: 1200 },
  geoking_hearts_1: { kind: 'hearts', amount: 1 },
  geoking_hearts_5: { kind: 'hearts', amount: 5 },
} as const;
export type PackId = keyof typeof packs;
export const packIds = Object.keys(packs) as PackId[];
export const isPack = (id: string): id is PackId => Object.hasOwn(packs, id);

export type Inventory = {
  owned: CompanionId[];
  equipped: CompanionId | null;
  reserve: number;
  transactions: string[];
};

export const emptyInventory: Inventory = { owned: [], equipped: null, reserve: 0, transactions: [] };

export function readInventory(input: unknown): Inventory {
  if (input === undefined) return emptyInventory;
  if (!input || typeof input !== 'object') throw new Error('Invalid inventory');
  const { owned, equipped, reserve, transactions } = input as Inventory;
  if (!Array.isArray(owned) || !owned.every(id => typeof id === 'string' && Object.hasOwn(companions, id)) ||
      new Set(owned).size !== owned.length || (equipped !== null && !owned.includes(equipped)) ||
      !Number.isSafeInteger(reserve) || reserve < 0 ||
      !Array.isArray(transactions) || !transactions.every(id => typeof id === 'string' && id.length > 0) ||
      new Set(transactions).size !== transactions.length) {
    throw new Error('Invalid inventory');
  }
  return { owned, equipped, reserve, transactions };
}

export type ShopAction =
  | { type: 'buyCompanion'; id: CompanionId }
  | { type: 'equip'; id: CompanionId | null }
  | { type: 'useHeart'; now: number }
  | { type: 'creditPurchase'; id: PackId; transaction: string; now: number };
