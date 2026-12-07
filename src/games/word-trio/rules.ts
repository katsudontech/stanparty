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

type Deal = { board: string[]; targets: string[][]; hints: string[]; senders?: (string | null)[] };
export interface State {
  game: 'word-trio'; matchId: string; revision: number; processedActionIds: string[];
  turnOrder: string[]; teams: string[][]; scores: number[]; deals: Deal[];
  round: number; team: number; phase: 'clue' | 'guess' | 'finished';
  clue: string; count: number; picks: string[]; lastResult: string;
}

function prepareTurn(s: State) {
  const solo = sender(s) === null;
  s.phase = solo ? 'guess' : 'clue';
  s.clue = solo ? s.deals[s.round].hints[s.team] : '';
  s.count = 2;
  s.picks = [];
}

export function createGameState(ids: string[], random: () => number, matchId: string, teamCount: unknown): State {
  if (ids.length < 4 || ids.length > 9 || new Set(ids).size !== ids.length) throw Error('4〜9人で開始してください');
  if (teamCount !== 2 && teamCount !== 3) throw Error('2陣営か3陣営を選んでください');
  const teams: string[][] = Array.from({ length: teamCount }, () => []);
  shuffle(ids, random).forEach((id, i) => teams[i % teamCount].push(id));
  const deck = shuffle(themes, random);
  const rounds = Math.max(...teams.map(team => team.length));
  const deals = Array.from({ length: rounds }, (_, round) => {
    const groups = deck.slice(round * 8, (round + 1) * 8);
    const senders = teams.map(team => team.length > 1 ? team[round] ?? null : null);
    const hints = teams.map((_, i) => groups[i][0]);
    const targets = teams.map((): string[] => []);
    const candidates: string[] = [];
    groups.forEach(([, ...words], i) => {
      if (senders[i] === null) targets[i] = shuffle(words, random).slice(0, 2);
      else candidates.push(...words);
    });
    const reserved = targets.flat();
    const remaining = shuffle(candidates, random).slice(0, 25 - reserved.length);
    let offset = 0;
    senders.forEach((id, i) => {
      if (id !== null) {
        targets[i] = remaining.slice(offset, offset + 2);
        offset += 2;
      }
    });
    return { board: shuffle([...reserved, ...remaining], random), targets, hints, senders };
  });
  const state: State = { game: 'word-trio', matchId, revision: 0, processedActionIds: [], turnOrder: ids,
    teams, scores: teams.map(() => 0), deals, round: 0, team: 0, phase: 'clue', clue: '', count: 2, picks: [], lastResult: '' };
  prepareTurn(state);
  return state;
}

function sender(s: State) {
  const scheduled = s.deals[s.round].senders;
  if (scheduled) return scheduled[s.team];
  const members = s.teams[s.team];
  return members.length > 1 ? members[s.round % members.length] : null;
}

export function toPublicState(s: State) {
  return { game: s.game, matchId: s.matchId, revision: s.revision, phase: s.phase, turnOrder: s.turnOrder };
}

export function toPrivateState(s: State, actor: string) {
  const deal = s.deals[s.round];
  return { ...toPublicState(s), board: deal.board, teams: s.teams, team: s.team, round: s.round, roundCount: s.deals.length, scores: s.scores,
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
    if (input?.count !== 1 && input?.count !== 2) throw Error('回答数を選んでください');
    s.clue = word;
    s.count = input.count;
    s.phase = 'guess';
  } else if (action === 'guess' && s.phase === 'guess' && sender(s) !== actor) {
    if (typeof value !== 'string' || !deal.board.includes(value) || s.picks.includes(value)) throw Error('別の単語を選んでください');
    s.picks.push(value);
    if (s.picks.length === s.count) {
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
  } else throw Error('現在の役割ではこの操作はできません');
  s.revision++;
  s.processedActionIds.push(actionId);
  return s;
}
