import { pathIds, type PathId } from './flags.ts';
import { dailyProgress, type Progress } from './progress.ts';

export const dailyBonus = 30;
export const stampXp = [5, 10, 15] as const;
export const dailyBonusXp = stampXp.reduce<number>((sum, xp) => sum + xp, 0);

export function secondsUntilReset(now: Date) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.ceil((midnight.getTime() - now.getTime()) / 1000);
}

export type DailyState = {
  day: number;
  startXp: number;
  startRounds: number;
  studyMs: number;
  perfect: number;
  combo: number;
  bestCombo: number;
  continents: PathId[];
  rewarded: boolean;
};

export function newDay(day: number, xp: number, rounds: number): DailyState {
  return {
    day, startXp: xp, startRounds: rounds, studyMs: 0,
    perfect: 0, combo: 0, bestCombo: 0, continents: [], rewarded: false,
  };
}

// The three cycles have lengths 5, 4 and 7. A set repeats after 140 local days.
const practice = [
  { kind: 'rounds', target: 3 },
  { kind: 'xp', target: 20 },
  { kind: 'seconds', target: 180 },
  { kind: 'rounds', target: 4 },
  { kind: 'xp', target: 40 },
] as const;
const accuracy = [
  { kind: 'perfect', target: 1 },
  { kind: 'bestCombo', target: 7 },
  { kind: 'perfect', target: 2 },
  { kind: 'bestCombo', target: 4 },
] as const;
const travel = [...pathIds, null];

function pick<T>(pool: readonly T[], day: number) {
  return pool[((day % pool.length) + pool.length) % pool.length];
}

export function dailyGoals(progress: Progress) {
  const { daily } = progress;
  const day = daily?.day ?? 0;
  const activity = pick(practice, day);
  const skill = pick(accuracy, day);
  const path = pick(travel, day);
  const continents = daily?.continents ?? [];
  return [
    { ...activity, value: dailyProgress(progress)[activity.kind] },
    { ...skill, value: daily?.[skill.kind] ?? 0 },
    { kind: 'travel', path, target: path ? 1 : 2, value: path ? Number(continents.includes(path)) : continents.length },
  ] as const;
}

export type DailyGoal = ReturnType<typeof dailyGoals>[number];

export function canClaimDailyBonus(progress: Progress) {
  return !!progress.daily && !progress.daily.rewarded && dailyGoals(progress).every(goal => goal.value >= goal.target);
}

export function dailyDestination(travel: Extract<DailyGoal, { kind: 'travel' }>, played: PathId[], current: PathId) {
  if (travel.value >= travel.target) return current;
  if (travel.path) return travel.path;
  if (!played.includes(current)) return current;
  return pathIds.find(id => !played.includes(id)) ?? current;
}
