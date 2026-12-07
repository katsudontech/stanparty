// Each row supplies a built-in clue and a pool of candidate words.
const themes = [
  ['早朝', '始発', '朝刊', '目覚まし', '朝顔'],
  ['縁日', '金魚', '浴衣', '屋台', '水あめ'],
  ['航海', '羅針盤', '帆柱', '灯台', 'いかり'],
  ['雨上がり', '虹', '水たまり', '長靴', 'しずく'],
  ['劇場', '客席', '台本', '幕', '照明'],
  ['登山', '頂上', '山小屋', '尾根', 'リュック'],
  ['給食', '牛乳', '献立', '割烹着', '配膳台'],
  ['郵便', '消印', '切手', '封筒', 'ポスト'],
  ['冬支度', '手袋', 'こたつ', '毛布', '湯たんぽ'],
  ['喫茶店', '豆', 'トースト', '角砂糖', '伝票'],
  ['天体観測', '望遠鏡', '星座', '月面', '流星'],
  ['お祝い', '花束', '祝電', '拍手', 'ご祝儀'],
  ['運動会', 'バトン', '白線', '鉢巻', '玉入れ'],
  ['引っ越し', '段ボール', '荷台', '新居', '養生テープ'],
  ['録音', 'マイク', 'ブース', '音量', 'ヘッドホン'],
  ['料理', 'まな板', '味見', '小さじ', '弱火'],
  ['砂浜', '貝殻', '足跡', '日傘', '浮き輪'],
  ['図書館', '背表紙', 'しおり', '書架', '返却日'],
  ['文化祭', '模擬店', '看板', '風船', '中庭'],
  ['動物園', 'ペンギン', 'しまうま', '飼育員', 'キリン'],
  ['温泉', '湯気', '脱衣所', '手ぬぐい', '露天風呂'],
  ['空港', '滑走路', '翼', '搭乗券', '手荷物'],
  ['遠足', '水筒', 'おやつ', '弁当箱', '敷物'],
  ['裁縫', '針', 'ボタン', '糸巻き', '型紙'],
  ['自転車', 'サドル', 'ペダル', 'ベル', '車輪'],
  ['園芸', '植木鉢', 'スコップ', '種', 'じょうろ'],
  ['野球', 'グローブ', 'ベンチ', '打席', '白球'],
  ['写真', 'レンズ', '三脚', 'ピント', 'アルバム'],
  ['手品', 'トランプ', 'シルクハット', 'タネ明かし', '白いハト'],
  ['雪山', 'ゴーグル', 'リフト', 'スキー板', '粉雪'],
  ['水族館', '水槽', 'クラゲ', 'サンゴ', 'イルカ'],
  ['茶道', '畳', '抹茶', '茶わん', '掛け軸'],
  ['工事', '足場', 'クレーン', 'ヘルメット', '設計図'],
  ['映画館', '予告編', 'ポップコーン', 'スクリーン', '半券'],
  ['銭湯', '番台', 'ロッカー', '石けん', '洗面器'],
  ['キャンプ', 'テント', 'たき火', '寝袋', 'ランタン'],
  ['遊園地', '観覧車', '迷路', '回転木馬', '入場門'],
  ['縫いぐるみ', '綿', '毛皮', 'ガラス玉', '抱き枕'],
  ['盆踊り', 'やぐら', '太鼓', '提灯', 'うちわ'],
  ['時計', '振り子', '文字盤', '秒針', 'ぜんまい'],
];

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

type Deal = { board: string[]; targets: string[][]; hints: string[]; danger?: string[]; senders?: (string | null)[] };
export interface State {
  game: 'word-trio'; matchId: string; revision: number; processedActionIds: string[];
  turnOrder: string[]; teams: string[][]; scores: number[]; deals: Deal[];
  round: number; team: number; phase: 'clue' | 'guess' | 'finished';
  progress?: { revealed: string[]; out: number[]; turns: number[]; found: number[] };
  clue: string; count: number; picks: string[]; lastResult: string;
}

function prepareTurn(s: State) {
  const solo = sender(s) === null;
  s.phase = solo ? 'guess' : 'clue';
  s.clue = solo ? s.deals[s.round].hints[s.team] : '';
  s.count = 2;
  s.picks = [];
  if (solo && s.progress) {
    const remaining = s.deals[s.round].targets[s.team].filter(w => !s.progress!.revealed.includes(w));
    const theme = themes.find(([, ...words]) => words.includes(remaining[0]));
    if (!theme) throw Error('自動ヒントを作成できません');
    s.clue = theme[0];
    s.count = remaining.filter(w => theme.slice(1).includes(w)).length;
  }
}

export function createGameState(ids: string[], random: () => number, matchId: string, settings: unknown): State {
  const options = settings as { teamCount?: unknown; dangerCount?: unknown } | null;
  const teamCount = typeof settings === 'number' ? settings : options?.teamCount;
  const dangerCount = typeof settings === 'number' ? 1 : options?.dangerCount;
  if (typeof dangerCount !== 'number' || !Number.isInteger(dangerCount) || dangerCount < 0 || dangerCount > (teamCount === 3 ? 3 : 5)) throw Error('即敗北カードは0〜' + (teamCount === 3 ? 3 : 5) + '枚で指定してください');
  if (ids.length < 4 || ids.length > 9 || new Set(ids).size !== ids.length) throw Error('4〜9人で開始してください');
  if (teamCount !== 2 && teamCount !== 3) throw Error('2陣営か3陣営を選んでください');
  const teams: string[][] = Array.from({ length: teamCount }, () => []);
  shuffle(ids, random).forEach((id, i) => teams[i % teamCount].push(id));
  const deck = shuffle(themes, random);
  const rounds = Math.max(...teams.map(team => team.length));
  const deals = Array.from({ length: rounds }, (_, round) => {
    const groups = deck.slice(round * 8, (round + 1) * 8);
    const senders = teams.map(team => team.length > 1 ? team[round] ?? null : null);
    const board = shuffle(groups.flatMap(([, ...words]) => words), random).slice(0, 25);
    const targets = teamCount === 3 ? [board.slice(0, 8), board.slice(8, 15), board.slice(15, 21)] : [board.slice(0, 9), board.slice(9, 17)];

    const occupied = teamCount === 3 ? 21 : 17;
    const danger = board.slice(occupied, occupied + dangerCount);
    return { board: shuffle(board, random), targets, hints: [], senders, danger };
  });
  const state: State = { game: 'word-trio', matchId, revision: 0, processedActionIds: [], turnOrder: ids,
    teams, scores: teams.map(() => 0), deals, round: 0, team: 0, phase: 'clue', clue: '', count: 2, picks: [], lastResult: '' };
  state.progress = newBoard(teams.length);
  prepareTurn(state);
  return state;
}

function sender(s: State) {
  const scheduled = s.deals[s.round].senders;
  if (scheduled) return scheduled[s.team];
  const members = s.teams[s.team];
  return members.length > 1 ? members[s.round % members.length] : null;
}

function newBoard(size: number) {
  return { revealed: [] as string[], out: [] as number[], turns: Array<number>(size).fill(0), found: Array<number>(size).fill(0) };
}

function cardLabel(deal: Deal, word: string) {
  if (deal.danger?.includes(word)) return '即敗北';
  return ['赤', '青', '緑'][deal.targets.findIndex(words => words.includes(word))] ?? '中立';
}

function finishTurn(s: State) {
  const p = s.progress!;
  p.turns[s.team]++;
  const alive = s.teams.map((_, i) => i).filter(i => !p.out.includes(i));
  const deal = s.deals[s.round];
  const winner = alive.length === 1 ? alive[0] : alive.find(i => deal.targets[i].every(w => p.revealed.includes(w)));
  if (winner === undefined) {
    do { s.team = (s.team + 1) % s.teams.length; } while (p.out.includes(s.team));
    prepareTurn(s);
    return;
  }
  s.scores[winner]++;
  s.lastResult += ' ／ 盤面の勝者：' + ['赤', '青', '緑'][winner];
  if (s.round === s.deals.length - 1) s.phase = 'finished';
  else {
    s.round++;
    s.team = 0;
    s.progress = newBoard(s.teams.length);
    prepareTurn(s);
  }
}
export function toPublicState(s: State) {
  return { game: s.game, matchId: s.matchId, revision: s.revision, phase: s.phase, turnOrder: s.turnOrder };
}

export function toPrivateState(s: State, actor: string) {
  const deal = s.deals[s.round];
  return { ...toPublicState(s), board: deal.board, teams: s.teams, team: s.team, round: s.round, roundCount: s.deals.length, scores: s.scores,
    remainingGuesses: s.count + Number(!!s.progress) - s.picks.length,
    fixed: !!s.progress, dangerCount: deal.danger?.length ?? 0, senders: deal.senders ?? [],
    revealed: s.progress?.revealed ?? [], out: s.progress?.out ?? [], found: s.progress?.found ?? [],
    labels: Object.fromEntries(deal.board.filter(w => s.progress && (deal.senders?.includes(actor) || s.progress.revealed.includes(w))).map(w => [w, cardLabel(deal, w)])),
    limit: s.progress ? deal.targets[s.team].filter(w => !s.progress!.revealed.includes(w)).length : 2,
    sender: sender(s), targets: sender(s) === actor ? deal.targets[s.team] : [], clue: s.clue,
    count: s.count, picks: s.picks, lastResult: s.lastResult };
}
export type PrivateState = ReturnType<typeof toPrivateState>;

export function applyAction(current: State, actor: string, action: string, value: unknown, actionId: string) {
  const s = structuredClone(current);
  const deal = s.deals[s.round];
  if (!s.teams[s.team].includes(actor)) throw Error('自分の陣営の手番を待ってください');
  if (action === 'clue' && s.phase === 'clue' && sender(s) === actor) {
    const input = value as { word?: unknown; count?: unknown } | null;
    const word = typeof input?.word === 'string' ? input.word.normalize('NFKC').trim() : '';
    if (!word || word.length > 24 || /\s/.test(word) || deal.board.some(w => word.includes(w))) throw Error('盤面の言葉を含まないヒントを1語入力してください');
    const max = s.progress ? deal.targets[s.team].filter(w => !s.progress!.revealed.includes(w)).length : 2;
    if (typeof input?.count !== 'number' || !Number.isInteger(input.count) || input.count < 1 || input.count > max) throw Error('回答数を選んでください');
    s.clue = word;
    s.count = input.count;
    s.phase = 'guess';
  } else if (action === 'guess' && s.phase === 'guess' && sender(s) !== actor) {
    if (typeof value !== 'string' || !deal.board.includes(value) || s.picks.includes(value) || s.progress?.revealed.includes(value)) throw Error('別の単語を選んでください');
    s.picks.push(value);
    if (s.progress) {
      const p = s.progress;
      const owner = deal.targets.findIndex(words => words.includes(value));
      if (owner < 0 || owner === s.team) p.revealed.push(value);
      const hit = owner === s.team;
      if (hit) p.found[s.team]++;
      if (deal.danger?.includes(value)) p.out.push(s.team);
      s.lastResult = ['赤', '青', '緑'][s.team] + '「' + value + '」：' + cardLabel(deal, value);
      const allFound = deal.targets[s.team].every(w => p.revealed.includes(w));
      if (!hit || allFound || s.picks.length >= s.count + 1) finishTurn(s);
    } else if (s.picks.length === s.count) {
      const hits = s.picks.filter(w => deal.targets[s.team].includes(w)).length;
      const points = s.count === 1 ? hits * 2 : hits + Number(hits === 2);
      s.scores[s.team] += points;
      s.lastResult = ['朱', '藍', '翠'][s.team] + '「' + s.clue + '」 → ' + s.picks.join('・') + '（正解 ' + deal.targets[s.team].join('・') + '／' + points + '点）';
      if (s.team === s.teams.length - 1 && s.round === s.deals.length - 1) s.phase = 'finished';
      else {
        s.team = (s.team + 1) % s.teams.length;
        if (s.team === 0) s.round++;
        prepareTurn(s);
      }
    }
  } else if (action === 'pass' && s.progress && s.phase === 'guess' && sender(s) !== actor && s.picks.length > 0) {
    finishTurn(s);
  } else throw Error('現在の役割ではこの操作はできません');
  s.revision++;
  s.processedActionIds.push(actionId);
  return s;
}
