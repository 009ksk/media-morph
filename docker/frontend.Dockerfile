# フロントエンド用Dockerfile
FROM node:20-alpine

WORKDIR /app

# デバッグツールのインストール
RUN apk add --no-cache curl git

# package.jsonとpackage-lock.jsonをコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm ci

# アプリケーションコードをコピー
COPY . .

# ポート3000（Next.js）と9229（デバッグ）を開放
EXPOSE 3000 9229

# 開発サーバーを起動
CMD ["npm", "run", "dev"]
