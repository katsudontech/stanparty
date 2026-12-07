import { describe, expect, it } from 'vitest';
import { applyAction, createGameState, toPrivateState, toPublicState } from './rules';

describe.each([2, 3])('%i陣営', teamCount => {
  it.each([4, 5, 6, 7, 8, 9])('%i人で全陣営が同じ回数プレイできる', count => {
    const ids = Array.from({ length: count }, (_, i) => String(i));
    let state = createGameState(ids, Math.random, 'match', teamCount);
    expect(state.teams).toHaveLength(teamCount);
    expect(state.teams.flat().sort()).toEqual(ids);
    const rounds = Math.ceil(count / teamCount);
    expect(state.deals).toHaveLength(rounds);
    for (const deal of state.deals) {
      expect(deal.board).toHaveLength(25);
      expect(deal.targets.map(words => words.length)).toEqual(teamCount === 3 ? [8, 7, 6] : [9, 8]);
    }
    expect(new Set(state.deals.flatMap(d => d.board)).size).toBe(25 * rounds);
    const senders = new Set<string>();
    while (state.phase !== 'finished') {
      if (state.progress!.revealed.length === 0) expect(state.team).toBe(0);
      const target = state.deals[state.round].targets[state.team];
      const view = toPrivateState(state, '');
      const answerer = state.teams[state.team].find(id => id !== view.sender)!;
      expect(toPublicState(state)).not.toHaveProperty('deals');
      expect(toPrivateState(state, answerer).targets).toEqual([]);
      if (view.sender) {
        senders.add(view.sender);
        expect(Object.keys(toPrivateState(state, view.sender).labels)).toHaveLength(25);
        expect(() => applyAction(state, answerer, 'clue', { word: '連想', count: Math.min(2, view.limit) }, 'invalid')).toThrow();
        state = applyAction(state, view.sender, 'clue', { word: '連想', count: Math.min(2, view.limit) }, String(state.revision));
      } else {
        expect(view.clue).toBeTruthy();
      }
      const answers = target.filter(w => !state.progress!.revealed.includes(w)).slice(0, state.count + 1);
      for (const word of answers) {
        state = applyAction(state, answerer, 'guess', word, String(state.revision));
      }
    }
    expect([...senders].sort()).toEqual(state.teams.filter(team => team.length > 1).flat().sort());
    expect(Math.max(...state.scores)).toBeGreaterThan(0);
  });
});

it('1枚を宣言すると2枚目まで回答できる', () => {
  let state = createGameState(['a', 'b', 'c', 'd'], Math.random, 'match', 2);
  const [sender, answerer] = state.teams[0];
  state = applyAction(state, sender, 'clue', { word: '連想', count: 1 }, 'clue');
  state = applyAction(state, answerer, 'guess', state.deals[0].targets[0][0], 'guess');
  expect(state.team).toBe(0);
  expect(toPrivateState(state, answerer)).toMatchObject({ count: 1, remainingGuesses: 1 });
  state = applyAction(state, answerer, 'guess', state.deals[0].targets[0][1], 'bonus');
  expect(state.progress!.found).toEqual([2, 0]);
  expect(state.team).toBe(1);
});

it.each([0, 1, 2, 3])('即敗北カードを各盤面に指定した枚数だけ配置する（%i枚）', dangerCount => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  let state = createGameState(ids, Math.random, 'match', { teamCount: 3, dangerCount });
  for (const deal of state.deals) {
    expect(deal.danger).toHaveLength(dangerCount);
    expect(new Set([...deal.targets.flat(), ...deal.danger!]).size).toBe(21 + dangerCount);
  }
  const [author, player] = state.teams[0];
  expect(Object.keys(toPrivateState(state, author).labels)).toHaveLength(25);
  expect(toPrivateState(state, player).labels).toEqual({});
  if (dangerCount > 0) {
    state = applyAction(state, author, 'clue', { word: '連想', count: 4 }, 'clue');
    state = applyAction(state, player, 'guess', state.deals[0].danger![0], 'guess');
    expect(state.progress!.out).toEqual([0]);
    expect(state.team).toBe(1);
    expect(state.round).toBe(0);
  }
});
