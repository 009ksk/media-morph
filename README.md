# Media Morph

画像と動画のリサイズ、フォーマット変換、容量圧縮ができるWebアプリケーション

## 🚀 機能

### 画像処理
- **リサイズ**: 倍率指定（0.1x〜10x）または寸法指定でのサイズ変更
- **容量圧縮**: 品質調整による画像ファイルサイズの削減
- **フォーマット変換**: JPEG、PNG、WebP、GIF、BMP間での変換

### 動画処理
- **リサイズ**: 倍率指定（0.1x〜4x）または解像度指定でのサイズ変更
- **容量圧縮**: CRFとビットレート調整による動画ファイルサイズの削減
- **フォーマット変換**: MP4、WebM、AVI、MOV、MKV間での変換

### UI/UX
- レスポンシブデザイン
- ハンバーガーメニューでのナビゲーション
- アコーディオンメニューでの機能選択
- ドラッグ&ドロップファイルアップロード
- リアルタイム処理進捗表示
- ワンクリックダウンロード

## 🏗️ アーキテクチャ

```
Frontend (Next.js)           Backend (Hono)
Cloudflare Pages       →     Cloudflare Workers
     ↓                              ↓
モダンReactUI           →     高速API処理
```

## 📁 プロジェクト構造

```
media-morph/
├── apps/
│   ├── frontend/          # Next.js フロントエンド
│   │   ├── src/
│   │   │   ├── app/       # App Router
│   │   │   ├── components/ # UIコンポーネント
│   │   │   └── lib/       # ユーティリティ
│   │   └── package.json
│   └── backend/           # Hono バックエンド
│       ├── src/
│       │   ├── routes/    # APIルート
│       │   ├── services/  # 処理ロジック
│       │   └── utils/     # ヘルパー関数
│       └── package.json
├── docker/                # Docker設定
│   ├── docker-compose.yml
│   ├── frontend.Dockerfile
│   └── backend.Dockerfile
├── .github/workflows/     # CI/CD設定
└── packages/shared/       # 共通型定義・ユーティリティ
```

## 🛠️ 開発環境のセットアップ

### 前提条件
- Node.js 20+
- Docker & Docker Compose
- Git

### ローカル開発（Docker使用）

1. **リポジトリのクローン**
   ```bash
   git clone <repository-url>
   cd media-morph
   ```

2. **依存関係のインストール**
   ```bash
   npm install
   ```

3. **Docker環境の起動**
   ```bash
   npm run docker:dev
   ```

4. **アクセス**
   - フロントエンド: http://localhost:3000
   - バックエンドAPI: http://localhost:8787

### ローカル開発（ネイティブ）

1. **フロントエンド**
   ```bash
   cd apps/frontend
   npm install
   npm run dev
   ```

2. **バックエンド**
   ```bash
   cd apps/backend
   npm install
   npm run dev
   ```

## 🚀 デプロイ

### Cloudflare設定

1. **Cloudflareアカウント作成**
   - [Cloudflare](https://cloudflare.com)でアカウント作成
   - Workers & Pagesダッシュボードにアクセス

2. **環境変数の設定**
   GitHub Secretsに以下を設定：
   ```
   CLOUDFLARE_API_TOKEN=your_api_token
   CLOUDFLARE_ACCOUNT_ID=your_account_id
   ```

3. **自動デプロイ**
   - `main`ブランチへのpushで自動デプロイ実行
   - フロントエンド: Cloudflare Pages
   - バックエンド: Cloudflare Workers

### 手動デプロイ

**フロントエンド（Cloudflare Pages）**
```bash
cd apps/frontend
npm run build
npx wrangler pages deploy dist --project-name=media-morph-frontend
```

**バックエンド（Cloudflare Workers）**
```bash
cd apps/backend
npm run deploy
```

## 📚 API仕様

### 画像処理API

**POST** `/api/image/process`
- Content-Type: `multipart/form-data`
- パラメータ:
  - `file`: 画像ファイル
  - `function`: `resize|compress|convert`
  - `scale`: 倍率（resize時）
  - `width`, `height`: 寸法（resize時）
  - `quality`: 品質1-100（compress時）
  - `format`: 出力フォーマット（convert時）

### 動画処理API

**POST** `/api/video/process`
- Content-Type: `multipart/form-data`
- パラメータ:
  - `file`: 動画ファイル
  - `function`: `resize|compress|convert`
  - `scale`: 倍率（resize時）
  - `width`, `height`: 解像度（resize時）
  - `crf`: 品質15-35（compress時）
  - `bitrate`: ビットレート（compress時）
  - `format`: 出力フォーマット（convert時）

## 🧪 テスト

```bash
# 全体テスト
npm run test

# フロントエンドのみ
cd apps/frontend
npm run lint

# バックエンドのみ
cd apps/backend
npm run lint
```

## 🔧 技術スタック

### フロントエンド
- **Next.js 14**: React フレームワーク
- **TypeScript**: 型安全な開発
- **Tailwind CSS**: ユーティリティファーストCSS
- **Radix UI**: アクセシブルUIコンポーネント
- **Lucide React**: アイコンライブラリ

### バックエンド
- **Hono**: 高速Webフレームワーク
- **TypeScript**: 型安全な開発
- **Cloudflare Workers**: サーバーレス実行環境

### インフラ
- **Cloudflare Pages**: フロントエンドホスティング
- **Cloudflare Workers**: バックエンドAPI
- **GitHub Actions**: CI/CD
- **Docker**: 開発環境

## 📝 実装上の注意事項

### 画像・動画処理について

現在の実装は基本的なフレームワークです。実際の画像・動画処理には以下が必要：

1. **画像処理**
   - WebAssembly版ImageMagickまたはsharp
   - Canvas APIによる基本的な処理
   - Cloudflare Imagesサービスの活用

2. **動画処理**
   - FFmpeg.wasm（大容量ファイルに注意）
   - Cloudflare Streamサービスの活用
   - 進捗表示用WebSocket/SSE実装

### ファイルサイズ制限

- 画像: 50MB
- 動画: 200MB（Cloudflare Workers制限により）

大容量ファイル処理には以下を検討：
- Cloudflare R2ストレージの活用
- チャンク分割アップロード
- 非同期処理キューの実装

## 🤝 コントリビューション

1. フォークを作成
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📄 ライセンス

MIT License - 詳細は [LICENSE](LICENSE) ファイルを参照

## 🆘 サポート

- 🐛 バグ報告: [Issues](https://github.com/your-username/media-morph/issues)
- 💡 機能リクエスト: [Discussions](https://github.com/your-username/media-morph/discussions)
- 📧 お問い合わせ: your-email@example.com

---

**Media Morph** - 次世代の画像・動画変換ツール 🚀
