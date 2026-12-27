import type { Progress } from './progress';

export const tiers = ['bronze', 'silver', 'gold'] as const;
export type Tier = typeof tiers[number];

const thresholds = {
  streak: [10, 30, 100],
  quiz: [1, 25, 100],
  perfect: [1, 10, 50],
  missions: [3, 30, 150],
  explorer: [2, 4, 6],
  xp: [100, 500, 2000],
} as const satisfies Record<string, readonly [number, number, number]>;

export type BadgeId = keyof typeof thresholds;
const badgeIds = Object.keys(thresholds) as BadgeId[];
const recentLimit = 3;

function longestStreak(days: number[]) {
  const visited = new Set(days);
  let best = 0;
  // Only walk forward from the first day of each distinct run.
  for (const day of visited) {
    if (visited.has(day - 1)) continue;
    let length = 1;
    while (visited.has(day + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}

type BadgeProgress = Pick<Progress, 'days' | 'completed' | 'roundsPlayed' | 'perfectRounds' | 'xp'>;

function badgeValues(progress: BadgeProgress, includeStreak = true): Record<BadgeId, number> {
  const completed = Object.values(progress.completed);
  return {
    streak: includeStreak ? longestStreak(progress.days) : 0,
    quiz: progress.roundsPlayed,
    perfect: progress.perfectRounds,
    missions: completed.reduce((sum, count) => sum + count, 0),
    explorer: completed.filter(count => count > 0).length,
    xp: progress.xp,
  };
}

// Upgrades move the badge to the front. Reaching an old streak again is not an upgrade.
export function trackBadges(previous: Progress, updated: Progress) {
  const daysChanged = previous.days !== updated.days;
  const before = badgeValues(previous, daysChanged);
  const after = badgeValues(updated, daysChanged);
  const unlocked = badgeIds.filter(id =>
    thresholds[id].some(target => before[id] < target && after[id] >= target));
  if (!unlocked.length) return previous.recentBadges;
  return [...new Set([...unlocked, ...previous.recentBadges])].slice(0, recentLimit);
}

export function restoreRecentBadges(progress: BadgeProgress, saved: unknown) {
  // Legacy saves lack unlock order. Prefer the highest tiers for the remaining slots.
  const values = badgeValues(progress);
  const rank = (id: BadgeId) => thresholds[id].filter(target => values[id] >= target).length;
  const earned = badgeIds.filter(id => rank(id) > 0).sort((a, b) => rank(b) - rank(a));
  const recent = Array.isArray(saved) ? saved.filter((id): id is BadgeId => earned.includes(id)) : [];
  return [...new Set([...recent, ...earned])].slice(0, recentLimit);
}

export function profileBadges(progress: Progress, currentStreak: number) {
  const values = badgeValues(progress);
  return badgeIds.map(id => {
    const record = values[id];
    const current = id === 'streak' ? currentStreak : record;
    const steps = tiers.map((tier, i) => {
      const target = thresholds[id][i];
      return { tier, target, earned: record >= target };
    });
    const earned = steps.filter(step => step.earned);
    const tier = earned.at(-1)?.tier ?? null;
    const next = steps.at(earned.length) ?? null;
    return { id, record, current, steps, tier, next };
  });
}

export type Badge = ReturnType<typeof profileBadges>[number];

export function nextGoals(badges: Badge[]) {
  return badges
    .filter((badge): badge is Badge & { next: NonNullable<Badge['next']> } => badge.next !== null)
    .sort((a, b) => b.current / b.next.target - a.current / a.next.target)
    .slice(0, 3);
}
