# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

環境変数で指定されたTARGET_DIR配下のファイルおよびディレクトリ操作を可能にするサンプルMCP（Model Context Protocol）サーバー。

## アーキテクチャ

- Docker Composeで2つのコンテナを起動
  - **mcpサーバー**（コンテナ名: `mcp`）
    - Node.js 24ランタイム
    - エントリーポイント: `server.js`
    - Express + SSE (Server-Sent Events)トランスポートでHTTP通信
    - ポート3000で待ち受け
    - エンドポイント:
      - `GET /sse` - SSE接続確立
      - `POST /messages` - クライアントからのメッセージ受信
    - ファイル操作は`./data`ディレクトリ配下に限定される（コンテナ内では`/data`にマウント）
    - `TARGET_DIR`環境変数で操作対象ディレクトリを指定（デフォルト: `/data`）
    - 提供ツール: `list-files`, `read-file`
    - 依存パッケージ: `@modelcontextprotocol/sdk`, `zod`, `express`
  - **mcpクライアント**（コンテナ名: `mcp-client`）
    - Node.js 24ランタイム
    - エントリーポイント: `client.js`
    - SSEClientTransportでサーバーに接続
    - `MCP_SERVER_URL`環境変数でサーバーURLを指定（デフォルト: `http://mcp:3000/sse`）
    - 依存パッケージ: `@modelcontextprotocol/sdk`
- 両コンテナは`mcp-network`で接続
- ES Modules使用（package.jsonに`"type": "module"`を設定）

## ディレクトリ構成

```
.
├── server/              # MCPサーバー
│   ├── server.js        # エントリーポイント
│   ├── package.json     # npm依存関係
│   ├── node_modules/    # 依存パッケージ（gitで無視）
│   ├── Dockerfile       # サーバー用Dockerfile
│   └── manifest.json    # MCP設定ファイル
├── client/              # MCPクライアント
│   ├── client.js        # エントリーポイント
│   ├── package.json     # npm依存関係
│   ├── node_modules/    # 依存パッケージ（gitで無視）
│   └── Dockerfile       # クライアント用Dockerfile
├── data/                # ファイル操作の対象ディレクトリ
│   ├── .keep            # ディレクトリ保持用
│   ├── sample1.txt      # サンプルファイル
│   └── sample2.txt      # サンプルファイル
├── docker-compose.yml
├── package.json         # ルートのnpm依存関係
├── .gitignore           # node_modules/を除外
└── CLAUDE.md
```

## 開発コマンド

```bash
# 依存関係のインストール（初回のみ）
npm install

# コンテナビルド
docker compose build

# サーバーコンテナ起動
docker compose up mcp -d

# サーバーログ確認
docker compose logs mcp --tail 20

# クライアント実行（サーバー起動後）
docker compose run --rm mcp-client

# コンテナ停止
docker compose down

# サーバーコンテナに入る
docker compose exec mcp sh

# サーバー再起動
docker compose restart mcp
```

## MCPツール

### list-files
指定したディレクトリ配下のファイル一覧を取得します。

**パラメータ:**
- `directory` (string): フォルダパス（相対パス）

**例:**
```json
{
  "name": "list-files",
  "arguments": {
    "directory": "."
  }
}
```

### read-file
指定したファイルの内容を読み込みます。

**パラメータ:**
- `filePath` (string): ファイルパス（相対パス）

**例:**
```json
{
  "name": "read-file",
  "arguments": {
    "filePath": "sample1.txt"
  }
}
```

## トラブルシューティング

- サーバーが起動しない場合: `docker compose logs mcp` でログを確認
- クライアントが接続できない場合: サーバーが起動しているか確認 (`docker compose ps`)
- node_modulesが見つからない場合: ローカルで `npm install` を実行
