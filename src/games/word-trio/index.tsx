'use client';

import { useState } from 'react';
import type { RoomState } from '@/games/core/types';
import type { PrivateState } from './rules';
import { useWordTrio } from './useWordTrio';

const names = ['朱', '藍', '翠'];
const colors = ['#a23e2c', '#315c92', '#276345'];
const panel = 'rounded-xl border-2 border-[var(--line)] bg-[var(--surface)] p-4';
type Props = { roomState: RoomState; myUserId: string; onBackToLobby: () => Promise<void> };
type Send = (action: string, payload: Record<string, unknown>) => Promise<boolean>;

function Turn({ state, me, send }: { state: PrivateState; me: string; send: Send }) {
  const [word, setWord] = useState('');
  const [count, setCount] = useState(2);
  const [selected, select] = useState('');
  const [busy, setBusy] = useState(false);
  const guessing = state.phase === 'guess' && state.teams[state.team].includes(me) && me !== state.sender;
  async function submit(action: string, value: unknown) {
    setBusy(true);
    try { await send(action, { value }); } finally { setBusy(false); }
  }
  return <section className={panel}>
    <h2 className="text-xl font-black">{names[state.team]}陣営の手番</h2>
    {state.phase === 'clue' && (state.sender === me ? <form className="my-4 grid gap-2" onSubmit={e => { e.preventDefault(); void submit('clue', { word, count }); }}>
      <p>あなたが伝えるお題は <strong>{state.targets.join('・')}</strong></p>
      <label>ヒントの単語<input className="block w-full rounded border bg-white p-2" maxLength={24} value={word} onChange={e => setWord(e.target.value)} /></label>
      <label>狙う数 <select value={count} onChange={e => setCount(Number(e.target.value))}><option value={1}>1語（正解で2点）</option><option value={2}>2語（両方正解で3点）</option></select></label>
      <button className="button-primary" disabled={busy || !word.trim()}>ヒントを送る</button>
    </form> : <p className="my-3">出題役がヒントを考えています。</p>)}
    {state.phase === 'guess' && <p className="my-3" aria-live="polite">{state.sender ? 'ヒント' : 'アプリのヒント'} <strong className="text-xl">{state.clue}</strong> ／ あと{state.count - state.picks.length}語</p>}
    <div className="grid grid-cols-5 gap-1 sm:gap-2">
      {state.board.map(w => <button key={w} disabled={!guessing || busy || state.picks.includes(w)} aria-pressed={selected === w}
        className={'min-h-14 break-words rounded-lg border-2 px-1 font-bold ' + (state.picks.includes(w) ? 'bg-slate-200' : selected === w || state.targets.includes(w) ? 'bg-amber-200 border-amber-700' : 'bg-white')}
        onClick={() => select(w)}>{w}{state.picks.includes(w) && ' ✓'}</button>)}
    </div>
    {guessing && <button className="button-primary mt-4 w-full" disabled={!selected || busy} onClick={() => void submit('guess', selected)}>{selected ? '「' + selected + '」で回答する' : '回答する単語を選ぶ'}</button>}
  </section>;
}

export function WordTrioGame({ roomState, myUserId, onBackToLobby }: Props) {
  const { state, initialize, action, error, retry, snapshotAvailable } = useWordTrio(roomState);
  const [count, setCount] = useState(2);
  const [starting, setStarting] = useState(false);
  const host = roomState.host_id === myUserId;
  const name = (id: string) => roomState.players.find(p => p.userId === id)?.name ?? '参加者';
  return <div className="mx-auto grid max-w-2xl gap-4">
    <h1 className="text-3xl font-black">ことばポスト</h1>
    {error && <p role="alert">{error} {snapshotAvailable && <button onClick={retry}>更新</button>}</p>}
    {!state && <section className={panel}>{host && !snapshotAvailable ? <>
      <h2 className="text-lg font-bold">陣営数を選ぶ</h2>
      <div className="my-3 flex gap-2">{[2, 3].map(n => <button key={n} aria-pressed={count === n} className={count === n ? 'button-primary' : 'button-secondary'} onClick={() => setCount(n)}>{n}陣営</button>)}</div>
      <p>メンバーは均等に抽選します。1人陣営のヒントはアプリが担当します。</p>
      <button className="button-primary mt-3" disabled={starting} onClick={async () => { setStarting(true); try { await initialize(count); } catch { /* Error shown above. */ } finally { setStarting(false); } }}>陣営を決めて始める</button>
    </> : <p>{snapshotAvailable ? '盤面を読み込み中…' : 'ホストが陣営数を選んでいます。'}</p>}</section>}
    {state && <>
      <p className="font-bold">{state.phase === 'finished' ? '最終結果' : '第' + (state.round + 1) + 'ラウンド ／ 全' + state.roundCount + 'ラウンド'}</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(' + state.teams.length + ', minmax(0, 1fr))' }}>
        {state.teams.map((ids, i) => <section key={i} className="rounded-lg border-t-4 bg-white p-2" style={{ borderColor: colors[i] }}>
          <h2 className="font-bold">{names[i]} ／ {state.scores[i]}点</h2>
          {ids.map(id => <p className="break-words text-sm" key={id}>{name(id)}{id === myUserId && '（自分）'}{id === state.sender && state.phase !== 'finished' && '・出題'}</p>)}
        </section>)}
      </div>
      {state.lastResult && <p aria-live="polite">直前の結果　{state.lastResult}</p>}
      {state.phase === 'finished' ? <section className={panel}><h2 className="text-2xl font-black">{names.filter((_, i) => state.scores[i] === Math.max(...state.scores)).join('・')}陣営の勝利！</h2>{host && <button className="button-primary mt-3" onClick={onBackToLobby}>ロビーに戻る</button>}</section>
        : <Turn key={state.matchId + ':' + state.revision} state={state} me={myUserId} send={action} />}
    </>}
    <details className={panel}><summary className="font-bold">遊び方と得点</summary><p className="mt-2">各陣営には盤面の中から秘密の2語が届きます。出題役は1語のヒントと狙う数を送信。味方は相談して1枚ずつ確定します。1語狙いは的中で2点。2語狙いは片方で1点、両方で3点です。盤面の単語はヒントに使えません。</p><p className="mt-2">全陣営が回答したら盤面を入れ替え、出題役を交代します。1人陣営と、先に全員が出題を終えた陣営には、アプリがヒントを出します。各陣営の出題役が一周したら合計点で勝負し、同点は同順位です。</p></details>
  </div>;
}
