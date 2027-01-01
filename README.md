# 日吉メシ

日吉キャンパス周辺の食事処を案内する非公式の学生向けウェブアプリ。

- [公開ページ](https://phys-math-lab.github.io/hiyoshi-meshi/)
- [利用条件・プライバシー・ライセンス](https://phys-math-lab.github.io/hiyoshi-meshi/about.html)
- [掲載情報の修正・削除窓口（公開）](https://github.com/phys-math-lab/hiyoshi-meshi/issues)

## 試験公開版（2027-01-01）

- 80店舗（西口77店、日吉東急3店）。キャンパス内食堂・物販店を除外。
- 店舗情報・住所・参照先リンクの有無を構造確認。実地確認ではない。
- 24店舗の通常営業時間を個別の店舗公式ページで確認。掲載元は `shops.js` および `store-hours.js` を参照。残り56店舗の営業時間は未確認。年末年始・臨時休業を含まない。
- 店舗別混雑情報は未計測。営業状況・実際の料理画像・徒歩経路は保証しない。
- 料理画像はイメージ画像。現時点で個別の店舗・大学との公式連携を表明しない。
- PWAとしてホーム画面に追加できる。初回読み込み後に同一オリジンの地図・店舗情報をキャッシュする。

## データとライセンス

- 背景地図：OpenFreeMap / OpenMapTiles / © OpenStreetMap contributors。OSMデータは [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。
- ローカル地図タイル：`tiles/`。地図出典・ライセンス：[OpenStreetMap](https://www.openstreetmap.org/copyright)。
- ソフトウェアライセンス：`Leaflet-LICENSE.txt`、`Vector-LICENSE.txt`。
- 店舗データの利用条件と画像の権利関係は正式公開前に全件確認すること。

## 正式公開までの残タスク

- 未確認56店舗の営業時間・定休日・店舗営業状況の確認、全店舗の位置・出入口の実地確認
- 非公開の掲載修正連絡先、責任者や運営方針の確定、利用条件・プライバシー文書の最終レビュー
- 掲載データの出典・利用規約、地図配布条件、名称・画像の権利関係を最終精査
- 実機でのiOS/Androidのインストール・位置情報・タッチ・回転検証、学生試験公開
- 店舗別・時限別の混雑データ収集、集計バックエンドと投稿の検証
- ストア審査に向けたアプリ固有の機能と保守体制の準備

## クーポン・公式特典（試験公開）

- [公開特典一覧](https://phys-math-lab.github.io/hiyoshi-meshi/?view=offers)
- [特典データ作成ツール](https://phys-math-lab.github.io/hiyoshi-meshi/tools/coupon-editor.html)
- [店舗連携・掲載・公開の運用マニュアル](OPERATIONS.md)
- 8店の公式アプリ等の案内にリンク。期限付きデータを登録し、確認期限を過ぎると非表示。店舗への適用・現在の配信は未確認。
- 未契約の独自クーポンは公開しない。既存特典へのリンクのみ。管理ツールは公開データの編集用ファイルを生成するだけで、サーバーへの書き込み権限を持たない。
- 検証コマンド：`node tests/coupon-rules.test.cjs`。依存パッケージ不要。

## ラーメン店の写真

- `ramen-photos.js` に全14店の店舗別写真ページを登録。転載せずリンクで表示する。
- 自分で撮影した写真または公開掲載の許可を得た写真は `images/restaurants/` に置き、対象店舗IDのレコードに `asset`（ローカル画像パス）、`credit`（撮影者・提供元の表示名）、`rights`（own または permission）を追加する。許諾記録は公開リポジトリ外で保管する。
- 許諾済み実写がないラーメン・つけ麺14店には、料理の特徴を参考に独自生成したAIイメージを店別に表示。実店舗写真ではないことを画像と詳細画面に明記する。外部の実写写真ページへのリンクは維持する。素材は `images/restaurants/ramen-ai.webp` の4×4グリッド、対応位置は `aiIndex` で管理。
