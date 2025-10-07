# Sample MCP Server

サンプルのMCPサーバー実装。環境変数(TARGET_DIR)で指定されたディレクトリ以下のファイル操作が可能なMCP（Model Context Protocol）サーバーとクライアントのサンプルです。

## 概要

このプロジェクトは、MCP（Model Context Protocol）の基本的な実装例です。サーバーとクライアントがSSE（Server-Sent Events）トランスポートで通信し、ファイルシステムの操作を行います。

## 機能

### MCPサーバー
- **list-files**: 指定ディレクトリ内のファイル一覧を取得
- **read-file**: 指定ファイルの内容を読み込み

### MCPクライアント
- サーバーに接続してツール一覧を取得
- ツールを実行してレスポンスを表示

## アーキテクチャ

- **サーバー**: Node.js 24 + Express + SSE
  - Docker Composeコンテナ（`mcp`）で動作
  - ポート3000で待ち受け
  - `/data`ディレクトリ配下のファイル操作に制限

- **クライアント**: Node.js 24 + MCP SDK
  - Docker Composeコンテナ（`mcp-client`）で動作
  - SSEトランスポートでサーバーに接続

- **通信方式**: SSE (Server-Sent Events)
  - `GET /sse`: SSE接続確立
  - `POST /messages`: クライアントからのメッセージ送信

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. コンテナのビルド

```bash
docker compose build
```

### 3. サーバーの起動

```bash
docker compose up mcp -d
```

### 4. サーバーログの確認

```bash
docker compose logs mcp
```

## 使い方

### クライアントの実行

サーバー起動後、クライアントを実行してツールをテストできます。

```bash
docker compose run --rm mcp-client
```

### 実行例

```
MCP Client starting...
Connecting to: http://mcp:3000/sse
Connected to MCP server
Available tools: [list-files, read-file]

=== Testing list-files tool ===
Result: [".keep", "sample1.txt", "sample2.txt"]

=== Testing read-file tool ===
Result: (sample1.txtの内容)

Client finished successfully
```

## ディレクトリ構成

```
.
├── server/              # MCPサーバー
│   ├── server.js        # サーバー実装
│   ├── package.json     # 依存関係
│   ├── Dockerfile       # サーバー用Dockerfile
│   └── manifest.json    # MCP設定
├── client/              # MCPクライアント
│   ├── client.js        # クライアント実装
│   ├── package.json     # 依存関係
│   └── Dockerfile       # クライアント用Dockerfile
├── data/                # ファイル操作対象ディレクトリ
│   ├── .keep
│   ├── sample1.txt
│   └── sample2.txt
├── docker-compose.yml   # Docker Compose設定
└── README.md
```

## 環境変数

### サーバー
- `TARGET_DIR`: ファイル操作の対象ディレクトリ（デフォルト: `/data`）
- `PORT`: サーバーポート（デフォルト: `3000`）

### クライアント
- `MCP_SERVER_URL`: サーバーURL（デフォルト: `http://mcp:3000/sse`）

## 開発

### サーバーの再起動

```bash
docker compose restart mcp
```

### コンテナに入る

```bash
# サーバー
docker compose exec mcp sh

# クライアント
docker compose run --rm mcp-client sh
```

### ログの確認

```bash
docker compose logs mcp --tail 20 -f
```

### コンテナの停止

```bash
docker compose down
```

## トラブルシューティング

- **サーバーが起動しない**: `docker compose logs mcp`でログを確認
- **クライアントが接続できない**: サーバーが起動しているか`docker compose ps`で確認
- **node_modulesが見つからない**: ローカルで`npm install`を実行

## 技術スタック

- Node.js 24
- [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/sdk) - MCP SDK
- Express - HTTPサーバー
- Zod - スキーマバリデーション
- Docker & Docker Compose

## ライセンス

ISC
