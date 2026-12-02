# Illustrator自動化

架空の文具15件の商品名・価格・画像をCSVで読み込み、A4縦1ページ（3列×5行）に配置します。付属の図形画像を使って配置を試せます。

## 試し方

1. デスクトップ版Illustratorで開いている文書を閉じます。
2. 「ファイル → スクリプト → その他のスクリプト」から `scripts/run-demo.jsx` を実行します。
3. 出力先フォルダーを選び、生成された `blank-template.ai`、`catalogue.ai`、`execution-report.txt` を確認します。ArialMTまたはMyriadPro-Regularが必要です。フォント自体は同梱していません。

`node tools/test-core.cjs` は、固定形式のCSV、画像寸法、配置計算、JSX構文をテストします。**Illustrator実機での実行・AIファイルの保存と再オープン・完成誌面の目視は未確認です。**
