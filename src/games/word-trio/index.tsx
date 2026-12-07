'use client';

import { useState } from 'react';
import type { RoomState } from '@/games/core/types';
import type { PrivateState } from './rules';
import { useWordTrio } from './useWordTrio';

const names = ['赤', '青', '緑'];
const colors = ['#a23e2c', '#315c92', '#276345'];
const cardColors: Record<string, string> = { 赤: '#ffded6', 青: '#d9e9ff', 緑: '#d8f0df', 即敗北: '#302735', 中立: '#eeeae1' };
const stepButton = 'size-11 rounded-lg border-2 bg-white text-xl font-bold disabled:opacity-35';
const panel = 'rounded-xl border-2 border-[var(--line)] bg-[var(--surface)] p-4';
type Props = { roomState: RoomState; myUserId: string; onBackToLobby: () => Promise<void> };
type Send = (action: string, payload: Record<string, unknown>) => Promise<boolean>;

function Turn({ state, me, send }: { state: PrivateState; me: string; send: Send }) {
  const [word, setWord] = useState('');
  const [count, setCount] = useState(1);
  const answerCount = Math.min(count, state.limit);
  const [selected, select] = useState('');
  const [busy, setBusy] = useState(false);
  const guessing = state.phase === 'guess' && state.teams[state.team].includes(me) && me !== state.sender;
  async function submit(action: string, value: unknown) {
    setBusy(true);
    try { await send(action, { value }); } finally { setBusy(false); }
  }
  return <section className={panel}>
    <h2 className="text-xl font-black">{names[state.team]}陣営の手番</h2>
    {state.phase === 'clue' && (state.sender === me ? <form className="my-4 grid gap-2" onSubmit={e => { e.preventDefault(); void submit('clue', { word, count: answerCount }); }}>
      <p>自陣営のお題 <strong>{state.targets.join('・')}</strong></p>
      <label>ヒントの単語<input className="block w-full rounded border bg-white p-2" maxLength={24} value={word} onChange={e => setWord(e.target.value)} /></label>
      <fieldset disabled={busy}>
        <legend className="mb-2 font-bold">狙う数</legend>
        <div className="inline-flex items-center gap-2">
          <button type="button" aria-label="狙う数を1枚減らす" className={stepButton} disabled={answerCount <= 1} onClick={() => setCount(n => Math.max(1, n - 1))}>−</button>
          <output className="min-w-14 text-center text-xl font-black tabular-nums">{answerCount}枚</output>
          <button type="button" aria-label="狙う数を1枚増やす" className={stepButton} disabled={answerCount >= state.limit} onClick={() => setCount(n => Math.min(state.limit, n + 1))}>＋</button>
        </div>
        {state.fixed && <p className="mt-2 text-sm">最大{answerCount + 1}枚までめくれます</p>}
      </fieldset>
      <button className="button-primary" disabled={busy || !word.trim()}>ヒントを送る</button>
    </form> : <p className="my-3">出題役がヒントを考えています。</p>)}
    {state.phase === 'guess' && <div className="my-4 rounded-lg bg-amber-50 p-3" aria-live="polite">
      <p className="text-sm">{state.sender ? 'ヒント' : 'アプリのヒント'}</p>
      <p className="my-1 break-words text-2xl font-black">{state.clue} <span className="tabular-nums">{state.count}</span></p>
      <p className="text-sm">あと{state.remainingGuesses}枚までめくれます</p>
    </div>}
    <div className="grid grid-cols-5 gap-1 sm:gap-2">
      {state.board.map(w => {
        const opened = state.revealed.includes(w) || state.picks.includes(w);
        const label = state.labels[w];
        return <button key={w} disabled={!guessing || busy || opened} aria-pressed={selected === w}
          aria-label={[w, label, opened && '公開済み'].filter(Boolean).join('、')}
          className={'min-h-14 break-words rounded-lg border-2 px-1 font-bold ' + (selected === w || state.targets.includes(w) ? 'bg-amber-200 border-amber-700' : 'bg-white')}
          style={{ backgroundColor: cardColors[label], color: label === '即敗北' ? 'white' : undefined, filter: opened ? 'brightness(0.85)' : undefined }}
          onClick={() => select(w)}>
          {w}<small className="block min-h-4 text-xs">{label}</small>
        </button>;
      })}
    </div>
    {guessing && state.fixed && state.picks.length > 0 && <button className="button-secondary mt-2" disabled={busy} onClick={() => void submit('pass', null)}>ここで手番を終える</button>}
    {guessing && <button className="button-primary mt-4 w-full" disabled={!selected || busy} onClick={() => void submit('guess', selected)}>{selected ? '「' + selected + '」で回答する' : '回答する単語を選ぶ'}</button>}
  </section>;
}

export function WordTrioGame({ roomState, myUserId, onBackToLobby }: Props) {
  const { state, initialize, action, error, retry, snapshotAvailable } = useWordTrio(roomState);
  const [count, setCount] = useState(2);
  const [dangerCount, setDangerCount] = useState(1);
  const [starting, setStarting] = useState(false);
  const host = roomState.host_id === myUserId;
  const name = (id: string) => roomState.players.find(p => p.userId === id)?.name ?? '参加者';
  return <div className="mx-auto grid max-w-2xl gap-4">
    <h1 className="text-3xl font-black">ことばポスト</h1>
    {error && <p role="alert">{error} {snapshotAvailable && <button onClick={retry}>更新</button>}</p>}
    {!state && <section className={panel}>{host && !snapshotAvailable ? <>
      <h2 className="text-lg font-bold">陣営数を選ぶ</h2>
      <div className="my-3 flex gap-2">{[2, 3].map(n => <button key={n} aria-pressed={count === n} className={count === n ? 'button-primary' : 'button-secondary'} onClick={() => { setCount(n); if (n === 3) setDangerCount(current => Math.min(current, 3)); }}>{n}陣営</button>)}</div>
      <label className="mb-3 block">即敗北カードの枚数　<select value={dangerCount} onChange={e => setDangerCount(Number(e.target.value))}>{Array.from({ length: count === 3 ? 4 : 6 }, (_, i) => i).map(n => <option key={n} value={n}>{n}枚</option>)}</select></label>
      <p>メンバーは均等に抽選します。1人陣営のヒントはアプリが担当します。</p>
      <button className="button-primary mt-3" disabled={starting} onClick={async () => { setStarting(true); try { await initialize(count, dangerCount); } catch { /* Error shown above. */ } finally { setStarting(false); } }}>陣営を決めて始める</button>
    </> : <p>{snapshotAvailable ? '盤面を読み込み中…' : 'ホストが陣営数を選んでいます。'}</p>}</section>}
    {state && <>
      <p className="font-bold">{state.phase === 'finished' ? '最終結果' : '第' + (state.round + 1) + 'ラウンド ／ 全' + state.roundCount + 'ラウンド'}</p>
      {state.fixed && <p>即敗北カード {state.dangerCount}枚 ／ 自陣のお題を先に集めきれば1勝点</p>}
      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(' + state.teams.length + ', minmax(0, 1fr))' }}>
        {state.teams.map((ids, i) => <section key={i} className="rounded-lg border-t-4 bg-white p-2" style={{ borderColor: colors[i] }}>
          <h2 className="font-bold">{names[i]} ／ {state.scores[i]}点</h2>
          {state.fixed && <p>{state.out.includes(i) ? 'この盤面は敗退' : '的中 ' + state.found[i] + '枚'}</p>}
          {ids.map(id => <p className="break-words text-sm" key={id}>{name(id)}{id === myUserId && '（自分）'}{(state.fixed ? state.senders.includes(id) : id === state.sender) && state.phase !== 'finished' && '・出題'}</p>)}
        </section>)}
      </div>
      {state.lastResult && <p aria-live="polite">直前の結果　{state.lastResult}</p>}
      {state.phase === 'finished' ? <section className={panel}><h2 className="text-2xl font-black">{names.filter((_, i) => state.scores[i] === Math.max(...state.scores)).join('・')}陣営の勝利！</h2>{host && <button className="button-primary mt-3" onClick={onBackToLobby}>ロビーに戻る</button>}</section>
        : <Turn key={state.matchId + ':' + state.revision} state={state} me={myUserId} send={action} />}
    </>}
    <details className={panel}><summary className="font-bold">遊び方と得点</summary><p className="mt-2">毎ラウンド赤が先攻です。2陣営戦は赤9枚・青8枚、3陣営戦は赤8枚・青7枚・緑6枚です。出題役は全配置を見て、好きな自陣の単語を結ぶヒント1語と狙う数を送ります。正解を続けると、狙う数＋1枚までめくれます。回答役は1枚ずつ確定。外すと手番終了、即敗北カードならその盤面から脱落します。</p><p className="mt-2">手番を繰り返し、自陣のお題を最初に全部集めた陣営が1勝点。相手のお題を選ぶと所属が判明して手番が終わり、その札は盤面に残ります。最後の1陣営になればその場で1勝点です。新しい盤面で出題役を交代し、一周した時点の合計勝点で競います。1人陣営や出題を一周した陣営にはアプリがヒントを出します。</p></details>
  </div>;
}
