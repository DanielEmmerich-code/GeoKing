import { trackBadges, type BadgeId } from './badges.ts';
import { canClaimDailyBonus, dailyBonus, dailyBonusXp, newDay, type DailyState } from './daily.ts';
import type { CountryId, PathId, startMission } from './flags';
import { companions, emptyInventory, isPack, packs, type Inventory, type ShopAction } from './shop/catalog.ts';

export const xpPerFlag = 2;
export const coinsPerMission = 10;
export const maxHearts = 5;
export const refillTime = 30 * 60 * 1000;

type Start = ReturnType<typeof startMission>;
type Round = {
  pathId: PathId;
  missionIndex: number;
  questions: Start['questions'];
  initialCount: number;
  index: number;
  selected: CountryId | null;
  firstTryCorrect: number;
  reviewCorrect: number;
};

export type Session = {
  inventory: Inventory;
  xp: number;
  coins: number;
  daily: DailyState | null;
  roundsPlayed: number;
  perfectRounds: number;
  recentBadges: BadgeId[];
  hearts: number;
  nextHeartAt: number | null;
  days: number[];
  completed: Record<PathId, number>;
  round: Round | null;
};

export const initialSession: Session = {
  inventory: emptyInventory,
  xp: 0,
  coins: 0,
  daily: null,
  roundsPlayed: 0, perfectRounds: 0,
  recentBadges: [],
  hearts: maxHearts, nextHeartAt: null, days: [],
  completed: { europe: 0, asia: 0, africa: 0, northAmerica: 0, southAmerica: 0, oceania: 0 },
  round: null,
};

export type Action =
  | ShopAction
  | Start
  | { type: 'select'; id: CountryId; now: number }
  | { type: 'visit'; day: number; now: number }
  | { type: 'study'; day: number; elapsed: number }
  | { type: 'claimDailyBonus'; day: number }
  | { type: 'restore'; progress: Omit<Session, 'round'> }
  | { type: 'next' | 'exit' };

function refill(state: Session, now: number): Session {
  const { nextHeartAt } = state;
  if (nextHeartAt === null || nextHeartAt > now) return state;
  const earned = 1 + Math.floor((now - nextHeartAt) / refillTime);
  const hearts = Math.min(maxHearts, state.hearts + earned);
  return { ...state, hearts, nextHeartAt: hearts === maxHearts ? null : nextHeartAt + earned * refillTime };
}

function withBadges(state: Session, updated: Session): Session {
  const recentBadges = trackBadges(state, updated);
  return recentBadges === state.recentBadges ? updated : { ...updated, recentBadges };
}

export function quizReducer(state: Session, action: Action): Session {
  if (action.type === 'restore') return { ...action.progress, round: null };
  const { inventory } = state;
  if (action.type === 'buyCompanion') {
    const { id } = action;
    if (!Object.hasOwn(companions, id) || inventory.owned.includes(id) || state.coins < companions[id].cost) return state;
    return {
      ...state, coins: state.coins - companions[id].cost,
      inventory: { ...inventory, owned: [...inventory.owned, id], equipped: id },
    };
  }
  if (action.type === 'equip') {
    if (action.id !== null && !inventory.owned.includes(action.id)) return state;
    return { ...state, inventory: { ...inventory, equipped: action.id } };
  }
  if (action.type === 'useHeart') {
    const updated = refill(state, action.now);
    if (!inventory.reserve || updated.hearts >= maxHearts) return updated;
    const hearts = updated.hearts + 1;
    return { ...updated, hearts, nextHeartAt: hearts === maxHearts ? null : updated.nextHeartAt,
      inventory: { ...inventory, reserve: inventory.reserve - 1 } };
  }
  if (action.type === 'creditPurchase') {
    const { id, transaction } = action;
    if (!isPack(id) || !transaction || inventory.transactions.includes(transaction)) return state;
    const { kind, amount } = packs[id];
    const updated = refill(state, action.now);
    const coins = updated.coins + (kind === 'gold' ? amount : 0);
    const total = updated.hearts + (kind === 'hearts' ? amount : 0);
    const hearts = Math.min(maxHearts, total);
    const reserve = inventory.reserve + (total - hearts);
    if (!Number.isSafeInteger(coins) || !Number.isSafeInteger(reserve)) return state;
    return { ...updated, coins, hearts, nextHeartAt: hearts === maxHearts ? null : updated.nextHeartAt,
      inventory: { ...inventory, reserve, transactions: [...inventory.transactions, transaction] } };
  }
  if (action.type === 'claimDailyBonus') {
    const { daily } = state;
    if (!daily || daily.day !== action.day || !canClaimDailyBonus(state)) return state;
    return withBadges(state, {
      ...state, coins: state.coins + dailyBonus, xp: state.xp + dailyBonusXp, daily: { ...daily, rewarded: true },
    });
  }
  if (action.type === 'study') {
    const { daily } = state;
    if (!daily || daily.day !== action.day || action.elapsed <= 0) return state;
    return { ...state, daily: { ...daily, studyMs: daily.studyMs + action.elapsed } };
  }
  if (action.type === 'visit') {
    const updated = refill(state, action.now);
    if (updated.daily?.day === action.day) return updated;
    return withBadges(state, {
      ...updated,
      days: updated.days.includes(action.day) ? updated.days : [...updated.days, action.day],
      daily: newDay(action.day, updated.xp, updated.roundsPlayed),
    });
  }
  const { round } = state;
  if (action.type === 'exit') return { ...state, round: null };
  if (action.type === 'start') {
    if (!state.hearts || action.missionIndex > state.completed[action.pathId]) return state;
    if (round && round.index < round.questions.length) return state;
    return {
      ...state,
      round: {
        pathId: action.pathId,
        missionIndex: action.missionIndex,
        questions: action.questions, initialCount: action.questions.length,
        index: 0, selected: null, firstTryCorrect: 0, reviewCorrect: 0,
      },
    };
  }
  if (!round) return state;
  const question = round.questions[round.index];
  if (!question) return state;

  switch (action.type) {
    case 'select': {
      if (round.selected || !question.options.includes(action.id)) return state;
      state = refill(state, action.now);
      if (!state.hearts) return state;
      const correct = action.id === question.id;
      const review = round.index >= round.initialCount;
      const retry = !correct && !review &&
        !round.questions.slice(round.initialCount).some(q => q.id === question.id);
      const questions = retry ? [...round.questions, question] : round.questions;
      const finished = round.index + 1 === questions.length;
      const firstTryCorrect = round.firstTryCorrect + Number(correct && !review);
      const perfect = finished && firstTryCorrect === round.initialCount;
      const { daily } = state;
      const combo = correct && daily ? daily.combo + 1 : 0;
      return withBadges(state, {
        ...state,
        daily: daily && {
          ...daily, combo, bestCombo: Math.max(combo, daily.bestCombo),
          perfect: daily.perfect + Number(perfect),
          continents: finished && !daily.continents.includes(round.pathId)
            ? [...daily.continents, round.pathId] : daily.continents,
        },
        hearts: state.hearts - Number(!correct),
        nextHeartAt: !correct && state.nextHeartAt === null ? action.now + refillTime : state.nextHeartAt,
        roundsPlayed: state.roundsPlayed + Number(finished),
        coins: state.coins + (finished ? coinsPerMission : 0),
        perfectRounds: state.perfectRounds + Number(perfect),
        completed: finished
          ? { ...state.completed, [round.pathId]: Math.max(state.completed[round.pathId], round.missionIndex + 1) }
          : state.completed,
        xp: state.xp + (correct && !review ? xpPerFlag : 0),
        round: {
          ...round, questions, selected: action.id,
          firstTryCorrect,
          reviewCorrect: round.reviewCorrect + Number(correct && review),
        },
      });
    }
    case 'next': {
      if (!round.selected || (!state.hearts && round.index + 1 < round.questions.length)) return state;
      const index = round.index + 1;
      return {
        ...state,
        round: { ...round, index, selected: null },
      };
    }
  }
}
