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
    for (const deal of state.deals) expect(deal.board).toHaveLength(25);
    expect(new Set(state.deals.flatMap(d => d.board)).size).toBe(25 * rounds);
    const senders: string[] = [];
    while (state.phase !== 'finished') {
      const target = state.deals[state.round].targets[state.team];
      const view = toPrivateState(state, '');
      const answerer = state.teams[state.team].find(id => id !== view.sender)!;
      expect(toPublicState(state)).not.toHaveProperty('deals');
      expect(toPrivateState(state, answerer).targets).toEqual([]);
      if (view.sender) {
        senders.push(view.sender);
        expect(toPrivateState(state, view.sender).targets).toEqual(target);
        expect(() => applyAction(state, answerer, 'clue', { word: '連想', count: 2 }, 'invalid')).toThrow();
        state = applyAction(state, view.sender, 'clue', { word: '連想', count: 2 }, String(state.revision));
      } else {
        expect(view.clue).toBeTruthy();
      }
      for (const word of target) {
        state = applyAction(state, answerer, 'guess', word, String(state.revision));
      }
    }
    expect(senders.sort()).toEqual(state.teams.filter(team => team.length > 1).flat().sort());
    expect(state.scores).toEqual(Array(teamCount).fill(rounds * 3));
  });
});

it('1語を選んだ手番では的中で2点を得て次の陣営に移る', () => {
  let state = createGameState(['a', 'b', 'c', 'd'], Math.random, 'match', 2);
  const [sender, answerer] = state.teams[0];
  state = applyAction(state, sender, 'clue', { word: '連想', count: 1 }, 'clue');
  state = applyAction(state, answerer, 'guess', state.deals[0].targets[0][0], 'guess');
  expect(state.scores).toEqual([2, 0]);
  expect(state.team).toBe(1);
});
