import type { CountryId, PathId, startMission } from './flags';

export const xpPerFlag = 2;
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
  xp: number;
  hearts: number;
  nextHeartAt: number | null;
  days: number[];
  completed: Record<PathId, number>;
  round: Round | null;
};

export const initialSession: Session = {
  xp: 0,
  hearts: maxHearts, nextHeartAt: null, days: [],
  completed: { europe: 0, asia: 0, africa: 0, northAmerica: 0, southAmerica: 0, oceania: 0 },
  round: null,
};

export type Action =
  | Start
  | { type: 'select'; id: CountryId; now: number }
  | { type: 'visit'; day: number; now: number }
  | { type: 'restore'; progress: Omit<Session, 'round'> }
  | { type: 'next' | 'exit' };

function refill(state: Session, now: number): Session {
  const { nextHeartAt } = state;
  if (nextHeartAt === null || nextHeartAt > now) return state;
  const earned = 1 + Math.floor((now - nextHeartAt) / refillTime);
  const hearts = Math.min(maxHearts, state.hearts + earned);
  return { ...state, hearts, nextHeartAt: hearts === maxHearts ? null : nextHeartAt + earned * refillTime };
}

export function quizReducer(state: Session, action: Action): Session {
  if (action.type === 'restore') return { ...action.progress, round: null };
  if (action.type === 'visit') {
    const updated = refill(state, action.now);
    return updated.days.includes(action.day) ? updated : { ...updated, days: [...updated.days, action.day] };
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
      return {
        ...state,
        hearts: state.hearts - Number(!correct),
        nextHeartAt: !correct && state.nextHeartAt === null ? action.now + refillTime : state.nextHeartAt,
        completed: round.index + 1 === questions.length
          ? { ...state.completed, [round.pathId]: Math.max(state.completed[round.pathId], round.missionIndex + 1) }
          : state.completed,
        xp: state.xp + (correct && !review ? xpPerFlag : 0),
        round: {
          ...round, questions, selected: action.id,
          firstTryCorrect: round.firstTryCorrect + Number(correct && !review),
          reviewCorrect: round.reviewCorrect + Number(correct && review),
        },
      };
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
