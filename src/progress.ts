import { restoreRecentBadges } from './badges.ts';
import type { DailyState } from './daily';
import type { PathId } from './flags';
import type { Session } from './quiz';
import { readInventory } from './shop/catalog.ts';

export type Progress = Omit<Session, 'round'>;
export const xpPerLevel = 100;
export const levelFor = (xp: number) => 1 + Math.floor(xp / xpPerLevel);

export function dailyProgress({ xp, roundsPlayed, daily }: Pick<Progress, 'xp' | 'roundsPlayed' | 'daily'>) {
  return {
    rounds: daily ? roundsPlayed - daily.startRounds : 0,
    xp: daily ? xp - daily.startXp : 0,
    seconds: daily ? Math.floor(daily.studyMs / 1000) : 0,
  };
}

// Use local calendar dates as day numbers so DST never changes the gap between dates.
const dayMs = 86_400_000;
export function localDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayMs;
}

export function streak(days: number[], today: number) {
  const visited = new Set(days);
  let count = 0;
  while (visited.has(today - count)) count++;
  return count;
}

export function calendarMonth(today: number, offset: number) {
  const date = new Date(today * dayMs);
  const first = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return { year, month, length, start: first.getTime() / dayMs, padding: (first.getUTCDay() + 6) % 7 };
}

export function readProgress(raw: string, paths: typeof import('./flags').paths, maxHearts: number): Progress {
  const data = JSON.parse(raw);
  const completed = {} as Record<PathId, number>;
  for (const id of Object.keys(paths) as PathId[]) {
    const count = data?.completed?.[id] ?? 0;
    if (!Number.isInteger(count) || count < 0 || count > paths[id].missions.length) {
      throw new Error('Invalid mission count');
    }
    completed[id] = count;
  }
  // Older saves only recorded the number of distinct missions per continent.
  const missions = Object.values(completed).reduce((sum, count) => sum + count, 0);
  // The old boolean proves at most one perfect round for migration purposes.
  const { xp, coins = 0, hearts, nextHeartAt, days, roundsPlayed = missions,
    hasPerfectRound = false, perfectRounds = Number(hasPerfectRound === true) } = data;
  if (!Number.isSafeInteger(xp) || xp < 0 ||
      !Number.isSafeInteger(coins) || coins < 0 ||
      !Number.isSafeInteger(roundsPlayed) || roundsPlayed < missions || typeof hasPerfectRound !== 'boolean' ||
      !Number.isSafeInteger(perfectRounds) || perfectRounds < 0 || perfectRounds > roundsPlayed ||
      !Number.isInteger(hearts) || hearts < 0 || hearts > maxHearts ||
      (hearts === maxHearts ? nextHeartAt !== null : !Number.isSafeInteger(nextHeartAt) || nextHeartAt < 0) ||
      !Array.isArray(days) || !days.every(Number.isSafeInteger)) {
    throw new Error('Invalid progress');
  }
  let daily: DailyState | null = null;
  if (data.daily != null) {
    const { day, startXp, startRounds, studyMs, perfect = 0, combo = 0, bestCombo = 0,
      continents = [], rewarded = false } = data.daily;
    if (!days.includes(day) || !Number.isSafeInteger(startXp) || startXp < 0 || startXp > xp ||
        !Number.isSafeInteger(startRounds) || startRounds < 0 || startRounds > roundsPlayed ||
        !Number.isSafeInteger(studyMs) || studyMs < 0 ||
        !Number.isSafeInteger(perfect) || perfect < 0 || perfect > roundsPlayed - startRounds ||
        !Number.isSafeInteger(combo) || combo < 0 || !Number.isSafeInteger(bestCombo) || bestCombo < combo ||
        !Array.isArray(continents) || continents.length > roundsPlayed - startRounds ||
        !continents.every(id => typeof id === 'string' && Object.hasOwn(paths, id)) ||
        new Set(continents).size !== continents.length || typeof rewarded !== 'boolean') {
      throw new Error('Invalid daily progress');
    }
    daily = { day, startXp, startRounds, studyMs, perfect, combo, bestCombo, continents, rewarded };
  }
  const progress = { xp, coins, inventory: readInventory(data.inventory), hearts, nextHeartAt, days: [...new Set<number>(days)], completed,
    roundsPlayed, perfectRounds, daily };
  return { ...progress, recentBadges: restoreRecentBadges(progress, data.recentBadges) };
}
