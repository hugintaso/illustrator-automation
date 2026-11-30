# Illustrator自動化

架空の文具15件の商品名・価格・画像をCSVで読み込み、A4縦1ページ（3列×5行）に配置します。架空の商品データと自作の図形で構成しており、業務用のコード・素材は含みません。

## 試し方

1. デスクトップ版Illustratorで開いている文書を閉じます。
2. 「ファイル → スクリプト → その他のスクリプト」から `scripts/run-demo.jsx` を実行します。
3. 個人用の出力先を選び、生成された `blank-template.ai`、`catalogue.ai`、`actual-report.txt` を確認します。ArialMTまたはMyriadPro-Regularが必要です。フォント自体は同梱していません。

`node tools/test-core.cjs` は、固定形式のCSV、画像寸法、配置計算、JSX構文をテストします。**Illustrator実機での実行・AIファイルの保存と再オープン・完成誌面の目視は未確認です。**
