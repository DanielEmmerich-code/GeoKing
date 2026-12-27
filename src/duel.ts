import type { CountryId, duelQuestions } from './flags';

type Questions = ReturnType<typeof duelQuestions>;
type Duel = {
  questions: Questions;
  index: number;
  selected: CountryId | null;
  phase: 'playing' | 'handover' | 'result';
  scores: [number, number];
};
type Action =
  | { type: 'select'; id: CountryId }
  | { type: 'next' | 'ready' }
  | { type: 'rematch'; questions: Questions };

export function startDuel(questions: Questions): Duel {
  return { questions, index: 0, selected: null, phase: 'playing', scores: [0, 0] };
}

export function duelReducer(state: Duel, action: Action): Duel {
  const { questions, index, selected, phase } = state;
  if (phase === 'result') return action.type === 'rematch' ? startDuel(action.questions) : state;
  if (phase === 'handover') return action.type === 'ready' ? { ...state, phase: 'playing' } : state;

  const halfway = questions.length / 2;
  if (action.type === 'select') {
    const question = questions[index];
    if (selected || !question.options.includes(action.id)) return state;
    const scores: Duel['scores'] = [...state.scores];
    if (action.id === question.id) scores[index < halfway ? 0 : 1]++;
    return { ...state, selected: action.id, scores };
  }
  if (action.type !== 'next' || !selected) return state;
  const next = index + 1;
  return {
    ...state, index: next, selected: null,
    phase: next === halfway ? 'handover' : next === questions.length ? 'result' : 'playing',
  };
}
