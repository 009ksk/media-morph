# バックエンド用Dockerfile
FROM node:20-alpine

WORKDIR /app

# デバッグツールのインストール
RUN apk add --no-cache \
    curl \
    git \
    build-base \
    python3

# package.jsonとpackage-lock.jsonをコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm ci

# Wranglerとデバッグツールをグローバルにインストール
RUN npm install -g wrangler tsx nodemon

# アプリケーションコードをコピー
COPY . .

# ポート8787（API）と9230（デバッグ）を開放
EXPOSE 8787 9230

# 開発サーバーを起動（デバッグモード）
CMD ["npm", "run", "dev:debug"]
