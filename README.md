# StanParty

テーマパークの待ち時間に、友人とそれぞれのスマホで遊べるパーティーゲーム集を作りました。一人がルームを作り、ほかの人は共有URLを開いて名前を入れると参加できます。その場で遊ぶゲームを変えても、同じルームを使えます。

[StanPartyで遊ぶ](https://stanparty.katsudon.app)

## ロビーで選べるゲーム

| ゲーム（実装へのリンク） | 人数 | 遊び方 |
| --- | --- | --- |
| [エセ芸術家 ニューヨークへ行く](src/games/fake-artist/) | 3〜10人 | 一人一筆ずつ絵を描き、お題を知らずに描いていた人を投票で当てる。 |
| [Coyote Online Forehead](src/games/coyote/) | 2〜10人 | スマホを額に掲げ、周りの人のカードから場の合計を予想する。 |
| [ito クモノイト2.0](src/games/ito/) | 2〜14人 | 自分の数字をお題に沿った言葉でたとえ、全員のカードを小さい順に並べる。 |
| [AIにバレるな！](src/games/ai-barenai/) | 2〜14人 | 人間の回答者にだけ伝わるヒントを考え、AIに先を越される前にお題を当てる。 |
| [AIにバレるな！お絵かき版](src/games/ai-barenai-drawing/) | 2〜14人 | 絵を少しずつ描き足して、人間に伝わりAIには見破られにくい絵を目指す。 |
| [ピンチにひらめき！](src/games/pinch-hint/) | 2〜10人 | 手札のアイテムでピンチを切り抜ける方法を発表し、ほかの人がアリかナシかに投票する。 |
| [炭酸シェイク！](src/games/carbonated-shake/) | 2〜14人 | 順番にスマホを振って得点を伸ばし、炭酸が吹き出す前に次の人へ渡す。 |
| [犯人は踊る](src/games/criminal-dances/) | 3〜8人 | 手札の交換で人から人へ移る犯人カードの持ち主を推理する。 |
| [あいうえバトル](src/games/aiue-battle/) | 2〜8人 | かなを一文字ずつ宣言して相手の言葉を開き、自分の言葉が最後まで残れば勝ち。 |
| [知ったかぶりショー](src/games/shittakaburi-show/) | 3〜14人 | 選ばれた言葉を全員が知っているふりで説明し、本当の出題者を見抜く。 |
| [スカル](src/games/skull/) | 3〜6人 | 伏せた花とドクロを読み合い、花だけを何枚めくれるか宣言する。 |
| [ことばポスト](src/games/word-trio/) | 4〜9人 | 2陣営または3陣営に分かれ、出題役のヒントから盤面にある自陣のお題を探す。 |

参加人数に合うゲームから順にロビーに表示します。人数条件と遊び方は[ゲームカタログ](src/games/catalog.ts)で管理しています。ワンナイト人狼には開発中の画面がありますが、ロビーの選択肢には含まれていません。

## 開発について

生成AIを使って個人で開発しています。遊び方や画面の仕様は自分で決め、設計案の比較やコードの生成、デバッグ、リファクタリングにはAIを使っています。変更を取り込むときは差分を読み、意図した遊び方になっているかを実際の画面で確認しています。

たとえばコヨーテでは、自分のカードを周りの人にだけ見せるため、スマホを額に当てて遊びます。その持ち方でも誤って宣言しにくいように、宣言の操作はダブルタップにしました。

## アプリの仕組み

- **ルーム**　ホストがルームを作り、参加者は名前を決めて入室します。公開ルームは一覧から、非公開ルームは招待URLから参加できます。ロビーや参加者管理は全ゲームで共通です。[待機画面](src/components/shared/WaitingRoom.tsx)
- **複数端末の同期**　現在のゲームと進行状態をルームに保存し、描画や投票などの操作はゲームに応じてイベントとして記録します。画面はSupabase Realtimeで変更を購読します。[イベントの購読処理](src/hooks/useGameEvents.ts)
- **秘密の手札**　たとえば「スカル」は全員に見える場の状態と、本人だけに見せるディスクの情報を分けています。認証付きAPIが参加者を確認し、その人向けの状態を返します。[スカルの実装メモ](src/games/skull/README.md)
- **スマホ対応**　ホーム画面への追加、オフライン時の案内、コヨーテでの画面消灯防止に対応しています。

Next.js・React・TypeScriptで画面とサーバーAPIを実装し、SupabaseのPostgreSQL、匿名認証、Realtimeを利用しています。公開先はVercelです。[依存パッケージ](package.json)

## ローカルで起動する

Node.js 20.19以上、npm、Supabaseプロジェクトを用意します。

```sh
git clone https://github.com/katsudontech/stanparty.git
cd stanparty
npm ci
```

[.env.example](.env.example) をプロジェクト直下の `.env.local` にコピーし、利用する機能に合わせて値を設定します。

| 用途 | 環境変数 |
| --- | --- |
| ブラウザからのSupabase接続 | `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| サイトの公開URL | `NEXT_PUBLIC_SITE_URL`（ローカルでは `http://localhost:3000`） |
| ゲームAPI・ルームリアクションなどのサーバー処理 | `SUPABASE_SERVICE_ROLE_KEY` |
| AIが回答するゲーム | `GEMINI_API_KEY`、`GEMINI_MODEL` |
| 任意の定期Keep-alive | `CRON_SECRET` |

service roleキー、GeminiのAPIキー、Cronのシークレットはサーバー側にだけ設定します。

**データベースの前提**　匿名サインインとRealtimeを有効にし、既存の基本テーブルを用意してからマイグレーションを適用します。[最初のSQL](supabase/migrations/20260812000000_anonymous_auth_rls.sql) は既存の `public.rooms` と `public.game_events` を更新するため、空のSupabaseプロジェクトにそのまま適用すると失敗します。基本スキーマを用意した環境では、次の手順で[保留中のマイグレーション](supabase/migrations/)を確認・適用します。

```sh
supabase link --project-ref <PROJECT_REF>
supabase db push --dry-run
supabase db push
npm run dev
```

ブラウザで [localhost:3000](http://localhost:3000) を開きます。

## テストと静的チェック

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

Vitestではゲームルールのほか、[待機ルーム](src/components/shared/WaitingRoom.test.tsx)、[再接続](src/hooks/reconnection.test.ts)、[ゲームAPI](src/app/api/skull/route.test.ts)もテストしています。SQLの動作をPGliteで検証する[データベーステスト](src/games/skull/database.test.mjs)もあります。

## 運用・ゲーム別のメモ

<details>
<summary>Keep-alive、リアクション配信、古いデータの自動削除</summary>

### cron-job.orgによるSupabase Keep-alive

Supabaseプロジェクトの停止を避けるため、デプロイ後にcron-job.orgからKeep-aliveエンドポイントを定期的に呼び出せます。Vercelの本番環境へ、`NEXT_PUBLIC_SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY`、`CRON_SECRET`を環境変数として設定してください。`CRON_SECRET`は十分に長くランダムな値にし、URLやリポジトリへ含めないでください。

cron-job.orgでは次のようにジョブを作成します。

- 実行間隔: 6時間ごと（1日4回）
- URL: `https://stanparty.katsudon.app/api/keep-alive`
- メソッド: `GET`
- ヘッダー: `Authorization: Bearer <CRON_SECRET>`（`<CRON_SECRET>`はVercelと同じ値）

成功時はHTTP 200で`{"ok":true}`が返ります。401の場合はヘッダーまたはシークレットの不一致、500の場合はVercelのSupabase設定、503の場合は一時的なSupabase障害を確認してください。

`20260915000000_room_reactions.sql` はSupabase RealtimeのBroadcast読み取りポリシーとクライアントの直接送信を拒否するポリシーを追加します。利用開始前に開発・検証用DBでマイグレーションを適用し、Realtimeが有効であることを確認してください。既存の`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`に加え、サーバー環境の`SUPABASE_SERVICE_ROLE_KEY`が必要です。リアクション送信はこのキーを使うサーバーAPIだけが行い、キーをブラウザへ公開しません。

リアクションは送信時点の参加者一覧に含まれる各ユーザーの非公開チャンネルへ配信します。受信権限は本人のチャンネルかつ参加中のルームに限定します。退出後のユーザーは次の送信の宛先に含めないため、接続中にキャッシュされた受信権限への依存を避けています。履歴は保存せず、[Broadcast REST API](https://supabase.com/docs/guides/realtime/broadcast#broadcast-using-the-rest-api)を使います（メッセージをDBに保存する`realtime.send()`は使いません）。再接続や途中参加で過去のスタンプは再配信しません。

送信UIとサーバープロセスで約1秒の送信間隔を設け、受信側は最大3件を約3秒だけ表示します。プロセス内の送信制限は単一サーバーインスタンスの範囲で、複数インスタンス間では共有されません。実Supabaseでの最終確認には2つの独立したブラウザセッションで同じルームへ参加し、送信者自身にも1回だけ表示されること、退出後の送信拒否、再接続時に履歴が戻らないことを確認してください。

`20260828010000_schedule_stale_data_cleanup.sql` はSupabase Cronを有効にし、毎時17分（UTC）に次のデータを自動削除します。既存環境では、続けて`20260917010000_fix_stale_data_cleanup.sql`も適用してください。このフォワードマイグレーションは、過去のマイグレーションを編集せずにクリーンアップ関数を修正し、Cronジョブを重複登録しません。

- 最後のルーム更新から24時間を超え、直近24時間のゲームイベントもないルームと、そのゲームイベント
- 最終利用から30日を超え、残っているルームから参照されていない匿名ユーザーとプロフィール

最初の`20260828010000_schedule_stale_data_cleanup.sql`を適用したときだけ、既存ルームの`last_activity_at`と既存ユーザーの`last_seen_at`が適用時刻で初期化されます。そのため、新規導入直後に古いデータが削除されることはありません。既存環境へ修正マイグレーションだけを適用する場合は既存データを初期化せず、次回のCron実行から期限切れデータを削除できます。

適用後は、次のSQLでCron登録を読み取り専用で確認できます。これは登録を作成・変更しません。結果はスケジュールが`17 * * * *`、`active`が`true`であることを確認します。

```sql
select jobid, jobname, schedule, command, active
from cron.job
where jobname = 'stanparty-cleanup-stale-data';
```

実行履歴も次の読み取り専用SQLで確認できます。

```sql
select runid, status, return_message, start_time, end_time
from cron.job_run_details
where jobid = (
  select jobid
  from cron.job
  where jobname = 'stanparty-cleanup-stale-data'
)
order by start_time desc
limit 20;
```

`select * from public.cleanup_stale_stanparty_data();`は読み取り専用の確認ではありません。この関数は期限を超えたルーム、ゲームイベント、未参照の匿名ユーザーを実際に削除し、削除件数を返します。削除動作を手動で確認する場合だけ、検証用DBで実行してください。

</details>

ゲームごとの仕様とデプロイ時の注意は、[犯人は踊る](src/games/criminal-dances/README.md)、[あいうえバトル](src/games/aiue-battle/README.md)、[知ったかぶりショー](src/games/shittakaburi-show/README.md)、[スカル](src/games/skull/README.md)の各READMEにまとめています。

<details>
<summary>ピンチにひらめき！のお題更新と複数端末での確認</summary>

手札・未公開の選択順・投票内容は `private.pinch_hint_player_state` に保存し、本人向けのRPC以外では読めません。ルームの `game_state` には公開済みアイテム、投票済み人数、集計結果、得点だけを保存します。導入時は `supabase/migrations/20260907000000_add_pinch_hint.sql` を適用してください。固定のお題とアイテムは `src/games/pinch-hint/content.json` を単一の原稿として管理し、SQLのプールは生成スクリプトで更新します。

固定コンテンツの更新候補は `node scripts/generate-pinch-content.mjs` で確認できます。出力は新しいSupabaseマイグレーションとして保存し、適用済みマイグレーションを書き換えないでください。DBのルールテストは通常の `npm test` に含まれます。

手動の複数端末確認では、回答者の順番選択が他端末に出ないこと、公開タップが全端末に同じ順で表示されること、回答者以外の全員が投票するまで集計されないこと、同数が失敗になること、途中でブラウザを閉じて再接続しても手札と公開済み状態が復元されることを確認してください。

</details>

### 利用上の制約

- 匿名ユーザーの識別はブラウザのセッションに依存します。別の端末から同じ名前で入っても、元の参加者としては復帰できません。
- itoの数字は画面上で本人だけに表示しますが、参加者間でゲーム状態を共有しています。
