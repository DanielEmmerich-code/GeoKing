import assert from 'node:assert/strict';
import test from 'node:test';
import { nextGoals, profileBadges } from '../src/badges.ts';
import { canClaimDailyBonus, dailyBonus, dailyDestination, dailyGoals, secondsUntilReset, stampXp } from '../src/daily.ts';
import {
  africaEasy, africaHard, africaMedium, asiaEasy, asiaHard, asiaMedium, europeEasy, europeHard, europeMedium,
  northAmericaEasy, northAmericaMedium, northAmericaHard, flags, paths, startMission, duelQuestions,
  southAmericaEasy, southAmericaMedium, southAmericaHard, oceaniaEasy, oceaniaMedium, oceaniaHard,
} from '../src/flags.ts';
import { coinsPerMission, initialSession, quizReducer, maxHearts, refillTime } from '../src/quiz.ts';
import { duelReducer, startDuel } from '../src/duel.ts';
import { calendarMonth, dailyProgress, levelFor, localDay, readProgress, streak } from '../src/progress.ts';

const start = (state = initialSession, index = 0, pathId = 'europe') => quizReducer(state, startMission(pathId, index));
const next = state => quizReducer(state, { type: 'next' });
const select = (state, id, now = 0) => quizReducer(state, { type: 'select', id, now });
const visit = (state, now) => quizReducer(state, { type: 'visit', now, day: localDay(new Date(now)) });
const answer = state => state.round.questions[state.round.index].id;
const wrongAnswer = state => state.round.questions[state.round.index].options.find(id => id !== answer(state));
const play = (state, right) => next(select(state, right ? answer(state) : wrongAnswer(state)));

const reloadProgress = state => readProgress(JSON.stringify(state), paths, maxHearts);

test('companions cost gold once and only owned companions can be equipped', () => {
  const buy = { type: 'buyCompanion', id: 'fox' };
  const equip = { type: 'equip', id: 'fox' };
  assert.equal(quizReducer(initialSession, buy), initialSession);
  assert.equal(quizReducer(initialSession, equip), initialSession);
  const bought = quizReducer({ ...initialSession, coins: 120 }, buy);
  assert.equal(bought.coins, 70);
  assert.equal(bought.inventory.equipped, 'fox');
  assert.equal(quizReducer(bought, buy), bought);
  const saved = reloadProgress(bought);
  const removed = quizReducer(saved, { type: 'equip', id: null });
  assert.equal(removed.inventory.equipped, null);
  assert.deepEqual(quizReducer(removed, equip), saved);
});

test('only known packs with distinct transactions are credited, even after restart', () => {
  const credit = { type: 'creditPurchase', id: 'geoking_gold_500', transaction: 'apple:123', now: 0 };
  for (const invalid of [{ id: 'unknown' }, { transaction: '' }]) {
    assert.equal(quizReducer(initialSession, { ...credit, ...invalid }), initialSession);
  }
  const saved = reloadProgress(quizReducer(initialSession, credit));
  assert.equal(saved.coins, 500);
  assert.equal(quizReducer(saved, credit), saved);
  assert.equal(quizReducer(saved, { ...credit, transaction: 'apple:124' }).coins, 1000);
});

test('free heart refills take priority and excess purchased hearts stay in reserve', () => {
  const low = { ...initialSession, hearts: 1, nextHeartAt: refillTime };
  const credit = { type: 'creditPurchase', id: 'geoking_hearts_1', transaction: 'google:1', now: refillTime };
  const partial = quizReducer(low, credit);
  assert.equal(partial.hearts, 3);
  assert.equal(partial.nextHeartAt, refillTime * 2);
  const full = reloadProgress(quizReducer(partial, { ...credit, id: 'geoking_hearts_5', transaction: 'google:2' }));
  assert.equal(full.hearts, maxHearts);
  assert.equal(full.nextHeartAt, null);
  assert.equal(full.inventory.reserve, 3);
  const use = { type: 'useHeart', now: refillTime };
  assert.equal(quizReducer(full, use), full);
  const used = quizReducer({ ...full, hearts: 4, nextHeartAt: refillTime * 2 }, use);
  assert.equal(used.inventory.reserve, 2);
  assert.equal(used.hearts, maxHearts);
  assert.equal(used.nextHeartAt, null);
});

test('older saves get an empty inventory and corrupted inventories are rejected', () => {
  const { inventory, ...legacy } = initialSession;
  assert.deepEqual(reloadProgress(legacy).inventory, inventory);
  for (const invalid of [{ owned: ['unknown'] }, { equipped: 'fox' }, { reserve: -1 }, { transactions: ['x', 'x'] }]) {
    assert.throws(() => reloadProgress({ ...legacy, inventory: { ...inventory, ...invalid } }), /Invalid inventory/);
  }
});

test('duels pair five distinct flags per player by difficulty on every continent', () => {
  for (const [id, path] of Object.entries(paths)) {
    const groups = path.sections.map(section => new Set(section.missions.flat()));
    const questions = duelQuestions(id);
    assert.equal(questions.length, 10);
    assert.equal(new Set(questions.map(q => q.id)).size, 10);
    for (const [index, question] of questions.entries()) {
      const group = groups.find(pool => pool.has(question.id));
      assert.ok(group.has(questions[(index + 5) % 10].id));
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(question.options.includes(question.id));
      assert.ok(question.options.every(option => groups.some(pool => pool.has(option))));
    }
  }
});

test('duel scores once, pauses for handover, and resets both scores on rematch', () => {
  const questions = duelQuestions('europe');
  let state = startDuel(questions);
  const move = action => { state = duelReducer(state, action); };
  move({ type: 'select', id: 'AU' });
  move({ type: 'next' });
  assert.deepEqual(state, startDuel(questions));
  for (const [i, question] of questions.entries()) {
    const correct = { type: 'select', id: question.id };
    if (i === 5) {
      assert.equal(state.phase, 'handover');
      assert.equal(duelReducer(state, correct), state);
      move({ type: 'ready' });
    }
    assert.equal(state.index, i);
    assert.equal(state.phase, 'playing');
    move(i < 7 ? correct : { type: 'select', id: question.options.find(id => id !== question.id) });
    assert.equal(duelReducer(state, correct), state);
    move({ type: 'next' });
  }
  assert.equal(state.phase, 'result');
  assert.deepEqual(state.scores, [5, 2]);
  assert.equal(duelReducer(state, { type: 'next' }), state);
  const another = duelQuestions('asia');
  move({ type: 'rematch', questions: another });
  assert.deepEqual(state, startDuel(another));
});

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

test('coins are paid once on completion including replays and across continents', () => {
  let state = start();
  for (let i = 0; i < 4; i++) state = play(state, true);
  state = play(state, false);
  assert.equal(state.coins, 0);
  assert.equal(quizReducer(state, { type: 'exit' }).coins, 0);
  const final = select(state, answer(state));
  assert.equal(final.coins, 10);
  assert.equal(select(final, answer(state)).coins, 10);
  assert.equal(next(final).coins, 10);
  const replay = finishMission(next(final), 'europe', 0);
  assert.equal(replay.coins, 20);
  assert.equal(finishMission(replay, 'asia', 0).coins, 30);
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
  assert.equal(again.roundsPlayed, 1);
  assert.equal(again.perfectRounds, 1);
  const replay = finishMission(state, 'europe', 0);
  assert.equal(replay.roundsPlayed, 2);
  assert.equal(replay.perfectRounds, 2);
  assert.equal(replay.completed.europe, 1);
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
  assert.equal(state.roundsPlayed, 1);
  assert.equal(state.perfectRounds, 0);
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
  assert.equal(state.roundsPlayed, 0);
  assert.equal(select(final, answer(state)), final);
  assert.deepEqual(quizReducer(final, { type: 'exit' }), {
    ...initialSession, xp: 10, coins: coinsPerMission, roundsPlayed: 1, perfectRounds: 1,
    recentBadges: ['quiz', 'perfect'],
    completed: { ...initialSession.completed, europe: 1 }, round: null,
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

const visitDay = (day, state = initialSession) => quizReducer(state, { type: 'visit', now: 0, day });

test('daily rotation covers 16 goals in 140 distinct sets, with three changes at midnight', () => {
  const sets = new Set();
  const pool = new Set();
  let yesterday = [];
  for (let day = 0; day < 140; day++) {
    const state = visitDay(day);
    const goals = dailyGoals(state);
    assert.equal(goals.length, 3);
    assert.deepEqual(goals, dailyGoals(readProgress(JSON.stringify(state), paths, maxHearts)));
    const ids = goals.map(goal => JSON.stringify(goal));
    for (const id of ids) {
      assert.ok(!yesterday.includes(id));
      pool.add(id);
    }
    sets.add(JSON.stringify(ids));
    yesterday = ids;
  }
  assert.equal(sets.size, 140);
  assert.equal(pool.size, 16);
});

const claim = (state, day = state.daily?.day) => quizReducer(state, { type: 'claimDailyBonus', day });

test('the pass countdown uses local midnight and rounds up the last second', () => {
  assert.equal(secondsUntilReset(new Date(2026, 11, 31, 15, 17, 44)), 8 * 3600 + 42 * 60 + 16);
  assert.equal(secondsUntilReset(new Date(2026, 11, 31, 23, 59, 59, 990)), 1);
  assert.equal(secondsUntilReset(new Date(2027, 0, 1)), 86400);
});

test('the three stamps award their XP together on claim and can unlock an XP badge', () => {
  assert.deepEqual(stampXp, [5, 10, 15]);
  let state = visitDay(0, { ...initialSession, xp: 40 });
  for (let i = 0; i < 3; i++) state = finishMission(state, 'europe', 0);
  assert.equal(state.xp, 70);
  assert.equal(canClaimDailyBonus(state), true);
  const claimed = claim(state);
  assert.equal(claimed.xp, 100);
  assert.equal(levelFor(claimed.xp), 2);
  assert.equal(claimed.recentBadges[0], 'xp');
  assert.ok(dailyGoals(claimed).every(goal => goal.value >= goal.target));
  assert.equal(claim(claimed).xp, 100);
});

test('daily coins require a manual claim and can only be collected once, even after reload', () => {
  let state = visitDay(0);
  for (let i = 0; i < 2; i++) state = finishMission(state, 'europe', 0);
  assert.equal(state.coins, 2 * coinsPerMission);
  assert.equal(claim(state), state);
  state = start(state);
  for (let i = 0; i < 4; i++) state = play(state, true);
  const final = select(state, answer(state));
  assert.equal(final.coins, 3 * coinsPerMission);
  assert.equal(canClaimDailyBonus(final), true);
  assert.equal(select(final, answer(state)), final);
  const restored = quizReducer(initialSession, { type: 'restore', progress: readProgress(JSON.stringify(final), paths, maxHearts) });
  assert.equal(claim(restored, 1), restored);
  const expired = visitDay(1, restored);
  assert.equal(claim(expired, 0), expired);
  assert.equal(claim(expired), expired);
  const claimed = claim(restored);
  assert.equal(claimed.coins, 3 * coinsPerMission + 30);
  assert.equal(claimed.xp, restored.xp + 30);
  assert.equal(canClaimDailyBonus(claimed), false);
  assert.equal(claim(claimed), claimed);
  const reopened = quizReducer(initialSession, { type: 'restore', progress: readProgress(JSON.stringify(claimed), paths, maxHearts) });
  assert.equal(claim(reopened), reopened);
  assert.equal(reopened.xp, claimed.xp);
  const replay = finishMission(visitDay(0, reopened), 'europe', 0);
  assert.equal(replay.coins, 4 * coinsPerMission + dailyBonus);
  assert.equal(claim(replay), replay);
  const tomorrow = visitDay(1, replay);
  assert.equal(tomorrow.daily.rewarded, false);
  assert.ok(dailyGoals(tomorrow).every(goal => goal.value === 0));
  assert.equal(dailyDestination(dailyGoals(tomorrow)[2], [], 'europe'), 'asia');
  const again = finishMission(finishMission(tomorrow, 'asia', 0), 'asia', 0);
  assert.equal(again.coins, 6 * coinsPerMission + dailyBonus);
  assert.equal(claim(again).coins, 6 * coinsPerMission + 2 * dailyBonus);
});

test('study time unlocks the manual bonus and a mistake resets only the active combo', () => {
  let state = visitDay(2);
  for (let i = 0; i < 2; i++) state = finishMission(state, 'africa', 0);
  state = start(state);
  state = play(state, false);
  assert.equal(state.daily.combo, 0);
  assert.equal(state.daily.bestCombo, 10);
  const study = elapsed => quizReducer(state, { type: 'study', day: 2, elapsed });
  state = study(179999);
  assert.equal(claim(state), state);
  state = study(1);
  assert.equal(state.coins, 2 * coinsPerMission);
  assert.equal(claim(state).coins, state.coins + dailyBonus);
  assert.equal(study(1000).coins, state.coins);
});

test('travel counts distinct completed continents and suggests a missing one', () => {
  let state = visitDay(6);
  for (let i = 0; i < 2; i++) state = finishMission(state, 'asia', 0);
  const travel = dailyGoals(state)[2];
  assert.equal(travel.value, 1);
  assert.equal(state.daily.rewarded, false);
  const destination = dailyDestination(travel, state.daily.continents, 'asia');
  assert.notEqual(destination, 'asia');
  state = finishMission(state, destination, 0);
  assert.equal(canClaimDailyBonus(state), true);
  assert.equal(state.daily.rewarded, false);
  assert.equal(dailyDestination(dailyGoals(state)[2], state.daily.continents, 'asia'), 'asia');
});

test('daily goals track earned XP, finished rounds and study time across reloads until local midnight', () => {
  const evening = new Date(2026, 11, 31, 23, 45).getTime();
  const old = finishMission(initialSession, 'europe', 0);
  let state = visit(old, evening);
  const empty = { rounds: 0, xp: 0, seconds: 0 };
  assert.deepEqual(dailyProgress(state), empty);
  const day = state.daily.day;
  state = quizReducer(state, { type: 'study', day, elapsed: 12550 });
  state = finishMission(state, 'europe', 0);
  state = visit(state, evening + 60000);
  const restored = readProgress(JSON.stringify(state), paths, maxHearts);
  assert.deepEqual(dailyProgress(restored), { rounds: 1, xp: 10, seconds: 12 });
  const tomorrow = visit(state, new Date(2027, 0, 1).getTime());
  assert.deepEqual(dailyProgress(tomorrow), empty);
  assert.equal(quizReducer(tomorrow, { type: 'study', day, elapsed: 30000 }), tomorrow);
  assert.equal(tomorrow.xp, 20);
  assert.equal(tomorrow.roundsPlayed, 2);
  assert.equal(tomorrow.coins, 2 * coinsPerMission);
});

test('flame tiers survive gaps while progress towards the next tier restarts', () => {
  const series = n => Array.from({ length: n }, (_, i) => n - i);
  for (const [length, expected] of [[9, null], [10, 'bronze'], [29, 'bronze'], [30, 'silver'],
    [99, 'silver'], [100, 'gold']]) {
    const days = series(length);
    const flame = profileBadges({ ...initialSession, days }, streak(days, length)).find(b => b.id === 'streak');
    assert.equal(flame.tier, expected);
  }
  const days = [...series(12), 12, 14, 15];
  const flame = profileBadges({ ...initialSession, days }, streak(days, 15)).find(b => b.id === 'streak');
  assert.equal(flame.record, 12);
  assert.equal(flame.current, 2);
  assert.equal(flame.next.target, 30);
});

test('replays count for quiz and perfect badges, unique missions and continents count once', () => {
  let state = initialSession;
  for (let i = 0; i < 10; i++) state = finishMission(state, 'europe', 0);
  state = finishMission(state, 'asia', 0);
  const badges = profileBadges(state, 0);
  const byId = Object.fromEntries(badges.map(b => [b.id, b]));
  assert.equal(byId.quiz.current, 11);
  assert.equal(byId.perfect.tier, 'silver');
  assert.equal(byId.missions.current, 2);
  assert.equal(byId.missions.tier, null);
  assert.equal(byId.explorer.tier, 'bronze');
  assert.equal(byId.xp.tier, 'bronze');
  assert.deepEqual(nextGoals(badges).map(b => b.id), ['missions', 'explorer', 'quiz']);
});

test('the three most recent badges survive reload and only move forward on an upgrade', () => {
  const reload = state => readProgress(JSON.stringify(state), paths, maxHearts);
  let state = finishMission(initialSession, 'europe', 0);
  assert.deepEqual(state.recentBadges, ['quiz', 'perfect']);
  state = finishMission(state, 'asia', 0);
  state = finishMission(state, 'asia', 1);
  assert.deepEqual(state.recentBadges, ['missions', 'explorer', 'quiz']);
  state = quizReducer(initialSession, { type: 'restore', progress: reload(state) });
  assert.deepEqual(state.recentBadges, ['missions', 'explorer', 'quiz']);
  for (let i = 3; i < 10; i++) state = finishMission(state, 'asia', 0);
  assert.deepEqual(state.recentBadges, ['perfect', 'xp', 'missions']);
  const day = n => quizReducer(state, { type: 'visit', now: 0, day: n });
  for (let i = 1; i <= 10; i++) state = day(i);
  assert.deepEqual(state.recentBadges, ['streak', 'perfect', 'xp']);
  for (let i = 10; i < 25; i++) state = finishMission(state, 'asia', 0);
  for (let i = 12; i <= 21; i++) state = day(i);
  assert.deepEqual(state.recentBadges, ['quiz', 'streak', 'perfect']);
  for (let i = 22; i <= 41; i++) state = day(i);
  assert.deepEqual(reload(state).recentBadges, ['streak', 'quiz', 'perfect']);
  assert.deepEqual(reload({ ...state, recentBadges: undefined }).recentBadges, ['streak', 'quiz', 'perfect']);
  assert.deepEqual(reload({ ...state, recentBadges: ['xp', 'xp', 'unknown'] }).recentBadges, ['xp', 'streak', 'quiz']);
  assert.deepEqual(reload({ ...initialSession, recentBadges: ['quiz'] }).recentBadges, []);
});

test('gold badges are complete and leave the goals list', () => {
  assert.ok(profileBadges(initialSession, 0).every(b => b.tier === null));
  const completed = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, path.missions.length]));
  const days = Array.from({ length: 100 }, (_, i) => i);
  const badges = profileBadges({ ...initialSession, completed, days, xp: 2000, roundsPlayed: 200, perfectRounds: 50 }, 100);
  assert.equal(badges.length, 6);
  assert.ok(badges.every(b => b.tier === 'gold' && b.next === null && b.steps.every(step => step.earned)));
  assert.deepEqual(nextGoals(badges), []);
});

test('local progress restores hearts, visits, XP and unlocks without an in-flight round', () => {
  const state = visit(finishMission(initialSession, 'asia', 0), 0);
  const round = start(state);
  const saved = select(round, wrongAnswer(round), 0);
  const parse = data => readProgress(JSON.stringify(data), paths, maxHearts);
  const restored = quizReducer(initialSession, { type: 'restore', progress: parse(saved) });
  assert.deepEqual(restored, { ...saved, round: null });
  assert.equal(visit(restored, refillTime).hearts, 5);
  assert.equal(restored.coins, coinsPerMission);
  const legacy = parse({ ...saved, coins: undefined, roundsPlayed: undefined, perfectRounds: undefined, daily: undefined });
  assert.equal(legacy.coins, 0);
  assert.equal(legacy.daily, null);
  assert.equal(legacy.roundsPlayed, 1);
  assert.equal(legacy.perfectRounds, 0);
  assert.deepEqual(parse({ ...saved, daily: { day: saved.daily.day, startXp: 10, startRounds: 1, studyMs: 0 } }).daily, saved.daily);
  assert.equal(parse({ ...saved, perfectRounds: undefined, hasPerfectRound: true }).perfectRounds, 1);
  for (const invalid of [{ hearts: 6 }, { xp: -1 }, { nextHeartAt: null }, { days: ['today'] },
    { coins: -1 }, { coins: 1.5 }, { coins: '10' }, { coins: Number.MAX_SAFE_INTEGER + 1 },
    { completed: { asia: 99 } }, { roundsPlayed: 0 }, { hasPerfectRound: 'yes' },
    { perfectRounds: -1 }, { perfectRounds: 0.5 }, { perfectRounds: 2 },
    { daily: { ...saved.daily, rewarded: 'yes' } }, { daily: { ...saved.daily, perfect: 1 } },
    { daily: { ...saved.daily, combo: 1 } }, { daily: { ...saved.daily, continents: ['unknown'] } },
    { daily: { ...saved.daily, studyMs: -1 } }, { daily: { ...saved.daily, startXp: saved.xp + 1 } }]) {
    assert.throws(() => parse({ ...saved, ...invalid }));
  }
});
