import type { PathId } from './flags';
import type { Session } from './quiz';

export type Progress = Omit<Session, 'round'>;
export const xpPerLevel = 100;
export const levelFor = (xp: number) => 1 + Math.floor(xp / xpPerLevel);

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
  const { xp, hearts, nextHeartAt, days } = data;
  if (!Number.isSafeInteger(xp) || xp < 0 ||
      !Number.isInteger(hearts) || hearts < 0 || hearts > maxHearts ||
      (hearts === maxHearts ? nextHeartAt !== null : !Number.isSafeInteger(nextHeartAt) || nextHeartAt < 0) ||
      !Array.isArray(days) || !days.every(Number.isSafeInteger)) {
    throw new Error('Invalid progress');
  }
  return { xp, hearts, nextHeartAt, days: [...new Set<number>(days)], completed };
}
