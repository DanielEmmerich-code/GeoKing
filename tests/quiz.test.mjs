import assert from 'node:assert/strict';
import test from 'node:test';
import {
  africaEasy, africaHard, africaMedium, asiaEasy, asiaHard, asiaMedium, europeEasy, europeHard, europeMedium,
  northAmericaEasy, northAmericaMedium, northAmericaHard, flags, paths, startMission,
  southAmericaEasy, southAmericaMedium, southAmericaHard, oceaniaEasy, oceaniaMedium, oceaniaHard,
} from '../src/flags.ts';
import { initialSession, quizReducer, maxHearts, refillTime } from '../src/quiz.ts';
import { calendarMonth, levelFor, localDay, readProgress, streak } from '../src/progress.ts';

const start = (state = initialSession, index = 0, pathId = 'europe') => quizReducer(state, startMission(pathId, index));
const next = state => quizReducer(state, { type: 'next' });
const select = (state, id, now = 0) => quizReducer(state, { type: 'select', id, now });
const visit = (state, now) => quizReducer(state, { type: 'visit', now, day: localDay(new Date(now)) });
const answer = state => state.round.questions[state.round.index].id;
const wrongAnswer = state => state.round.questions[state.round.index].options.find(id => id !== answer(state));
const play = (state, right) => next(select(state, right ? answer(state) : wrongAnswer(state)));

function checkSection(pathId, section, offset, expected) {
  const groups = new Set();
  const seen = [];
  assert.equal(section.missions.length, expected.length);
  for (let i = offset; i < offset + expected.length; i++) {
    assert.equal(paths[pathId].sectionFor(i), section);
    const { questions } = startMission(pathId, i);
    const ids = questions.map(q => q.id);
    assert.equal(questions.length, 5);
    assert.equal(new Set(ids).size, Math.min(5, expected.length));
    assert.ok(ids.every((id, index) => id !== ids[index - 1]));
    groups.add(ids.sort().join());
    seen.push(...ids);
    for (const { id, options } of questions) {
      assert.ok(flags[id]);
      assert.equal(options.length, 4);
      assert.equal(new Set(options).size, 4);
      assert.ok(options.includes(id));
      assert.equal(options.filter(option => expected.includes(option)).length, Math.min(4, expected.length));
      assert.ok(options.every(option => paths[pathId].missions.some(m => m.group.includes(option))));
    }
  }
  // With only five countries every mission necessarily contains the same set.
  assert.equal(groups.size, expected.length === 5 ? 1 : expected.length);
  for (const id of expected) assert.equal(seen.filter(x => x === id).length, 5, id);
}

test('Europe easy has 18 distinct missions with five appearances per country', () => {
  checkSection('europe', europeEasy, 0, 'DE FR IT ES GB CH AT NL BE SE DK NO FI PL GR PT UA RU'.split(' '));
});

test('Europe medium has 12 distinct missions with five appearances per country', () => {
  checkSection('europe', europeMedium, 18, 'IE IS CZ HR RS AL RO HU BG EE BA BY'.split(' '));
});

test('Europe hard has 14 distinct missions with five appearances per country', () => {
  checkSection('europe', europeHard, 30, 'AD LI LU MC SM VA LV LT MD ME MK SK SI MT'.split(' '));
});

test('Asia easy has 12 distinct missions with five appearances per country', () => {
  checkSection('asia', asiaEasy, 0, 'JP CN IN TR KR IL SA TH VN PK BD NP'.split(' '));
});

test('Asia medium has 16 distinct missions with five appearances per country', () => {
  checkSection('asia', asiaMedium, 12, 'ID MY PH SG LK KZ MN IR IQ AE QA LB GE KP BT PS'.split(' '));
});

test('Asia hard has 20 distinct missions with five appearances per country', () => {
  checkSection('asia', asiaHard, 28, 'AF AM AZ BH BN KH CY TL JO KW KG LA MV MM OM SY TJ TM UZ YE'.split(' '));
});

test('Africa easy has 11 distinct missions with five appearances per country', () => {
  checkSection('africa', africaEasy, 0, 'ZA EG MA TN KE GH NG CM SN DZ ET'.split(' '));
});

test('Africa medium has 18 distinct missions with five appearances per country', () => {
  checkSection('africa', africaMedium, 11, 'AO BW CD CI MG NA RW TZ UG ZM ZW MZ SO SS SD LY ML CV'.split(' '));
});

test('Africa hard has 25 distinct missions with five appearances per country', () => {
  checkSection('africa', africaHard, 29, 'BJ BF BI TG CF TD KM CG DJ GQ ER SZ GA GM GN GW LS LR MW MR MU NE ST SC SL'.split(' '));
});

test('North America easy asks all five countries once per mission', () => {
  checkSection('northAmerica', northAmericaEasy, 0, 'US CA MX CU JM'.split(' '));
});

test('North America medium asks each of seven countries five times', () => {
  checkSection('northAmerica', northAmericaMedium, 5, 'BS BB CR DO PA TT HT'.split(' '));
});

test('North America hard asks each of eleven countries five times', () => {
  checkSection('northAmerica', northAmericaHard, 12, 'AG BZ DM SV GD GT HN NI KN LC VC'.split(' '));
});

test('South America rotates the extra question among four countries per section', () => {
  checkSection('southAmerica', southAmericaEasy, 0, ['BR', 'AR', 'CL', 'PE']);
  checkSection('southAmerica', southAmericaMedium, 4, ['CO', 'UY', 'VE', 'EC']);
  checkSection('southAmerica', southAmericaHard, 8, ['BO', 'PY', 'GY', 'SR']);
});

test('Oceania asks each flag five times with four distinct answers even in the three-country section', () => {
  checkSection('oceania', oceaniaEasy, 0, ['AU', 'NZ', 'FJ']);
  checkSection('oceania', oceaniaMedium, 3, ['PG', 'WS', 'TO', 'VU', 'PW']);
  checkSection('oceania', oceaniaHard, 8, ['KI', 'MH', 'FM', 'NR', 'SB', 'TV']);
});

test('missing a scheduled flag twice queues only one unscored retry for that flag', () => {
  let state = start(initialSession, 0, 'oceania');
  for (let i = 0; i < 5; i++) state = play(state, false);
  const retries = state.round.questions.slice(5);
  assert.equal(retries.length, 3);
  assert.deepEqual(new Set(retries.map(q => q.id)), new Set(['AU', 'NZ', 'FJ']));
  state = next(visit(state, 2 * refillTime));
  for (const right of [false, true, true]) state = play(state, right);
  assert.equal(state.xp, 0);
  assert.equal(state.round.index, state.round.questions.length);
  assert.equal(state.completed.oceania, 1);
});

test('North America minimizes repeated flags between consecutive missions', () => {
  const { missions } = paths.northAmerica;
  assert.equal(new Set(missions.flatMap(mission => mission.group)).size, 23);
  for (let i = 1; i < missions.length; i++) {
    const previous = missions[i - 1];
    const { group, section } = missions[i];
    const overlap = group.filter(id => previous.group.includes(id));
    const expected = section === previous.section ? Math.max(0, 10 - section.missions.length) : 0;
    assert.equal(overlap.length, expected);
  }
});

for (const [pathId, size] of [['asia', 48], ['africa', 54]]) {
  test(`${pathId} schedules each flag five times, never in consecutive missions`, () => {
    const counts = new Map();
    let previous = [];
    for (const { group } of paths[pathId].missions) {
      for (const id of group) {
        assert.ok(!previous.includes(id), id);
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
      previous = group;
    }
    assert.equal(counts.size, size);
    for (const [id, count] of counts) assert.equal(count, 5, id);
  });
}

function finishMission(state, pathId, index) {
  state = start(state, index, pathId);
  assert.equal(state.round.pathId, pathId);
  assert.equal(state.round.missionIndex, index);
  for (let i = 0; i < 5; i++) state = play(state, true);
  return state;
}

test('all paths are playable immediately and preserve separate progress and shared XP', () => {
  let state = finishMission(initialSession, 'africa', 0);
  assert.deepEqual(state.completed, { ...initialSession.completed, africa: 1 });
  assert.equal(start(state, 1, 'northAmerica'), state);
  state = finishMission(state, 'northAmerica', 0);
  assert.equal(start(state, 1, 'asia'), state);
  state = finishMission(state, 'asia', 0);
  assert.equal(start(state, 1, 'europe'), state);
  state = finishMission(state, 'europe', 0);
  state = finishMission(state, 'asia', 1);
  state = finishMission(state, 'southAmerica', 0);
  assert.equal(start(state, 1, 'oceania'), state);
  state = finishMission(state, 'oceania', 0);
  assert.deepEqual(state.completed, { europe: 1, asia: 2, africa: 1, northAmerica: 1, southAmerica: 1, oceania: 1 });
  assert.equal(state.xp, 70);
  assert.equal(start(state, 2, 'europe'), state);
  const active = start(state, 1, 'europe');
  assert.equal(start(active, 2, 'asia'), active);
  const exit = quizReducer(active, { type: 'exit' });
  assert.deepEqual(exit.completed, state.completed);
  assert.equal(start(exit, 2, 'asia').round.pathId, 'asia');
});

for (const [pathId, count, boundaries, lastSection] of [
  ['europe', 44, [18, 30], europeHard],
  ['asia', 48, [12, 28], asiaHard],
  ['africa', 54, [11, 29], africaHard],
  ['northAmerica', 23, [5, 12], northAmericaHard],
  ['southAmerica', 12, [4, 8], southAmericaHard],
  ['oceania', 14, [3, 8], oceaniaHard],
]) {
  for (const boundary of boundaries) {
    test(`${pathId} mission ${boundary} must finish its retry before the next section unlocks`, () => {
      const completed = { ...initialSession.completed, [pathId]: boundary - 1 };
      let state = start({ ...initialSession, completed }, boundary - 1, pathId);
      for (const correct of [true, true, true, true, false]) state = play(state, correct);
      assert.equal(start(quizReducer(state, { type: 'exit' }), boundary, pathId).round, null);
      state = play(state, true);
      assert.equal(state.xp, 8);
      assert.equal(start(state, boundary, pathId).round.missionIndex, boundary);
    });
  }

  test(`${pathId} unlocks ${count} missions independently and ends on its own final mission`, () => {
    const path = paths[pathId];
    assert.equal(path.missions.length, count);
    let state = initialSession;
    for (let i = 0; i < count; i++) {
      if (i + 1 < count) assert.equal(start(state, i + 1, pathId), state);
      state = finishMission(state, pathId, i);
      assert.deepEqual(state.completed, { ...initialSession.completed, [pathId]: i + 1 });
      assert.equal(state.xp, (i + 1) * 10);
    }
    const replay = finishMission(state, pathId, 0);
    assert.deepEqual(replay.completed, state.completed);
    assert.equal(path.sectionFor(count), lastSection);
    assert.throws(() => startMission(pathId, count), RangeError);
  });
}

test('the first tap scores and locks the answer, duplicate input cannot skip a flag', () => {
  const state = start();
  assert.equal(next(state), state);
  assert.equal(select(state, 'ZZ'), state);
  const checked = select(state, answer(state));
  assert.equal(checked.xp, 2);
  assert.equal(select(checked, answer(state)), checked);
  assert.equal(select(checked, wrongAnswer(state)), checked);
  const missed = select(state, wrongAnswer(state));
  assert.equal(select(missed, answer(state)), missed);
  assert.equal(missed.round.questions.length, 6);
  const second = next(checked);
  assert.equal(second.round.index, 1);
  assert.equal(second.round.selected, null);
  assert.equal(next(second), second);
});

test('perfect round ends on flag five, replay retains session XP', () => {
  let state = start();
  for (let i = 0; i < 5; i++) state = play(state, true);
  assert.equal(state.xp, 10);
  assert.equal(state.completed.europe, 1);
  assert.equal(state.round.index, state.round.questions.length);
  assert.equal(next(state), state);
  assert.equal(select(state, 'DE'), state);
  const again = start(state);
  assert.equal(again.round.firstTryCorrect, 0);
  assert.equal(again.round.reviewCorrect, 0);
  assert.equal(again.round.index, 0);
  assert.equal(play(again, true).xp, 12);
});

test('mistakes including the last flag return once in order and never earn XP', () => {
  let state = start();
  const original = state.round.questions;
  for (const right of [true, false, true, true, false]) state = play(state, right);
  assert.equal(state.xp, 6);
  assert.equal(state.completed.europe, 0);
  assert.equal(answer(state), original[1].id);
  state = play(state, false);
  assert.equal(answer(state), original[4].id);
  state = play(state, true);
  assert.equal(state.round.index, 7);
  assert.equal(state.round.questions.length, 7);
  assert.equal(state.round.firstTryCorrect, 3);
  assert.equal(state.round.reviewCorrect, 1);
  assert.equal(state.xp, 6);
  assert.equal(state.completed.europe, 1);
});

test('empty hearts pause play until refill, including retries, but allow a final result', () => {
  let state = start();
  for (let i = 0; i < 5; i++) state = play(state, false);
  assert.equal(state.hearts, 0);
  assert.equal(state.round.index, 4);
  assert.equal(next(state), state);
  const exited = quizReducer(state, { type: 'exit' });
  assert.equal(start(exited), exited);
  assert.equal(state.completed.europe, 0);
  state = next(visit(state, 5 * refillTime));
  for (let i = 0; i < 5; i++) state = next(select(state, wrongAnswer(state), 5 * refillTime));
  assert.equal(state.hearts, 0);
  assert.equal(state.round.index, 10);
  assert.equal(state.xp, 0);
  assert.equal(state.round.questions.length, 10);
  assert.equal(state.completed.europe, 1);
});

test('leaving early retains earned XP without completing the mission', () => {
  const state = quizReducer(play(start(), true), { type: 'exit' });
  assert.deepEqual(state, { ...initialSession, xp: 2 });
  assert.equal(select(state, 'DE'), state);
});

test('exiting after the final answer keeps the completed mission', () => {
  let state = start();
  for (let i = 0; i < 4; i++) state = play(state, true);
  const final = select(state, answer(state));
  assert.deepEqual(quizReducer(final, { type: 'exit' }), {
    ...initialSession, xp: 10, completed: { ...initialSession.completed, europe: 1 }, round: null,
  });
});

test('a miss starts a 30-minute timer, repeated input and later misses do not reset it', () => {
  const time = 30 * 60 * 1000;
  assert.equal(initialSession.hearts, 5);
  const first = start();
  const missed = select(first, wrongAnswer(first), 1000);
  assert.equal(missed.hearts, 4);
  assert.equal(missed.nextHeartAt, time + 1000);
  assert.equal(select(missed, wrongAnswer(missed), 2000), missed);
  const second = next(missed);
  const twice = select(second, wrongAnswer(second), 3000);
  assert.equal(twice.hearts, 3);
  assert.equal(visit(twice, time + 999).hearts, 3);
  const recovered = visit(twice, time + 1000);
  assert.equal(recovered.hearts, 4);
  assert.equal(recovered.nextHeartAt, 2 * time + 1000);
  const full = visit(twice, 10 * time);
  assert.equal(full.hearts, 5);
  assert.equal(full.nextHeartAt, null);
  const third = next(full);
  assert.equal(select(third, wrongAnswer(third), 10 * time).nextHeartAt, 11 * time);
});

test('refill is counted before charging an answer on the timer boundary', () => {
  const first = start();
  const second = next(select(first, wrongAnswer(first), 0));
  const missed = select(second, wrongAnswer(second), refillTime);
  assert.equal(missed.hearts, 4);
  assert.equal(missed.nextHeartAt, 2 * refillTime);
});

test('visits count once per local date and gaps reset only the current streak', () => {
  let state = visit(initialSession, new Date(2026, 11, 31, 23, 58).getTime());
  state = visit(state, new Date(2026, 11, 31, 23, 59).getTime());
  assert.equal(state.days.length, 1);
  state = visit(state, new Date(2027, 0, 1, 0, 1).getTime());
  assert.equal(streak(state.days, state.days[1]), 2);
  state = visit(state, new Date(2027, 0, 3).getTime());
  assert.equal(streak(state.days, state.days[2]), 1);
  assert.equal(state.days.length, 3);
  const march = new Date(2026, 2, 29);
  assert.equal(localDay(new Date(2026, 2, 30)) - localDay(march), 1);
});

test('calendar uses Monday first and handles leap days and year changes', () => {
  const today = localDay(new Date(2024, 2, 1));
  const feb = calendarMonth(today, -1);
  assert.equal(feb.padding, 3);
  assert.equal(feb.length, 29);
  assert.equal(feb.start + feb.length, today);
  assert.equal(calendarMonth(today, -3).year, 2023);
  assert.equal(calendarMonth(today, -2).padding, 0);
});

test('level starts at one and advances every 100 XP across paths', () => {
  assert.deepEqual([0, 98, 99, 100, 199, 200].map(levelFor), [1, 1, 1, 2, 2, 3]);
  const state = start({ ...initialSession, xp: 98 }, 0, 'asia');
  assert.equal(levelFor(play(state, true).xp), 2);
});

test('local progress restores hearts, visits, XP and unlocks without an in-flight round', () => {
  const state = visit(finishMission(initialSession, 'asia', 0), 0);
  const round = start(state);
  const saved = select(round, wrongAnswer(round), 0);
  const parse = data => readProgress(JSON.stringify(data), paths, maxHearts);
  const restored = quizReducer(initialSession, { type: 'restore', progress: parse(saved) });
  assert.deepEqual(restored, { ...saved, round: null });
  assert.equal(visit(restored, refillTime).hearts, 5);
  for (const invalid of [{ hearts: 6 }, { xp: -1 }, { nextHeartAt: null }, { days: ['today'] }, { completed: { asia: 99 } }]) {
    assert.throws(() => parse({ ...saved, ...invalid }));
  }
});
