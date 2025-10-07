FROM node:24

WORKDIR /app

# package.jsonとpackage-lock.jsonをコピー（存在する場合）
COPY package*.json ./

# 依存関係をインストール
RUN if [ -f package.json ]; then npm install; fi

# アプリケーションのソースコードをコピー
COPY . .

# デフォルトの環境変数
ENV MCP_SERVER_URL=http://mcp:3000

CMD ["node", "client.js"]
