# Markdown Cleaner Web（静的版）

ネットからコピーしたテキストを高品質なMarkdownに一括整形するWebアプリです。
FastAPI + Docker版を、ブラウザだけで動く静的サイトに移植しました。サーバー不要で、テキストは外部に送信されません。

## 構成

- `index.html` — UI（元のデザインを維持）
- `cleaner.js` — 整形ロジック（ESモジュール）
- `test.mjs` — Nodeでのロジックテスト（`node test.mjs`）

## 処理フロー

Paste → コードブロック退避 → 軽い整形 → Prettier → コードブロック復元 → 日本語クリーンアップ

- PrettierはCDN（esm.sh）からstandalone版＋markdownプラグインを読み込みます。読み込めない場合はその工程をスキップして他は通常通り動きます。
- 元の markdownlint-cli2 --fix と mdformat の工程はPrettierに一本化しました。

## GitHub Pagesへのデプロイ

1. GitHubに新しいリポジトリを作る（例: `markdown-cleaner`）
2. このフォルダの中身（`index.html`, `cleaner.js`, `README.md`）をリポジトリのルートにpushする
3. リポジトリの Settings → Pages → Source を「Deploy from a branch」、Branch を `main` / `(root)` にして保存
4. 数分後 `https://<ユーザー名>.github.io/markdown-cleaner/` で公開されます

ローカルで試す場合は、ESモジュールの制約で `file://` では動かないため、簡易サーバー経由で開いてください。

```bash
python3 -m http.server 8000
# http://localhost:8000 を開く
```

## 元版との違い

- markdownlint / mdformat 固有の整形（順序リスト番号の統一など）はPrettierの挙動に置き換わります。
- HTMLエンティティのデコードはブラウザ標準機能を使います。
- ダウンロードはサーバー経由ではなくBlobで生成します。
