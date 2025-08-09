# 🐛 Media Morph ローカルデバッグガイド

Media MorphをローカルでDockerを使ってデバッグする完全ガイドです。

## 🚀 クイックスタート

### 1. 自動起動（推奨）
```bash
./debug.sh
```

### 2. 手動起動
```bash
# 環境設定
cp env.example .env

# Docker起動
docker-compose -f docker/docker-compose.yml up --build
```

## 🔧 デバッグ環境

### アクセスURL
- **フロントエンド**: http://localhost:3000
- **バックエンドAPI**: http://localhost:8787
- **ヘルスチェック**: http://localhost:8787/health

### デバッグポート
- **フロントエンド**: localhost:9229
- **バックエンド**: localhost:9230

## 🛠️ VS Code デバッグ設定

### 1. デバッガー接続
1. VS Codeで`F5`キーまたは「実行とデバッグ」を開く
2. 以下の設定から選択：
   - 🚀 **Debug Media Morph Backend (Docker)**
   - 🎨 **Debug Media Morph Frontend (Docker)**
   - 🔄 **Debug Full Stack (Frontend + Backend)**

### 2. ブレークポイント設定
```typescript
// apps/backend/src/routes/image-wasm.ts
app.post('/process', async (c) => {
  debugger; // ← ここにブレークポイント
  const formData = await c.req.formData()
  // ...
})
```

### 3. VS Code タスク
- `Ctrl+Shift+P` → "Tasks: Run Task"
- 🐳 **Docker: Start Media Morph**
- 🛑 **Docker: Stop Media Morph** 
- 🔄 **Docker: Restart Media Morph**

## 🔍 Chrome DevTools デバッグ

### 1. Node.js デバッグ
1. Chromeで `chrome://inspect` を開く
2. "Remote Target" で localhost:9230 (backend) を選択
3. "inspect" をクリック

### 2. WebAssembly デバッグ
1. ブラウザで http://localhost:3000 を開く
2. `F12` で開発者ツールを開く
3. Sources タブで WASM モジュールを確認

## 🧪 API テスト

### 基本テスト
```bash
# ヘルスチェック
curl http://localhost:8787/health

# WASM機能確認
curl http://localhost:8787/api/image-wasm/capabilities

# アルゴリズム比較
curl http://localhost:8787/api/image-wasm/algorithms/compare
```

### 画像処理テスト
```bash
# Canvas API (軽量)
curl -X POST http://localhost:8787/api/image/process \
  -F "file=@test-image.jpg" \
  -F "function=resize" \
  -F "scale=0.5"

# WebAssembly (高品質)
curl -X POST http://localhost:8787/api/image-wasm/process \
  -F "file=@test-image.jpg" \
  -F "function=resize" \
  -F "scale=0.5" \
  -F "resampleMethod=lanczos3"
```

## 🐳 Docker デバッグ

### コンテナ状態確認
```bash
# コンテナ状態
docker-compose -f docker/docker-compose.yml ps

# ログ確認
docker-compose -f docker/docker-compose.yml logs -f

# 特定サービスのログ
docker-compose -f docker/docker-compose.yml logs backend
docker-compose -f docker/docker-compose.yml logs frontend
```

### コンテナ内部アクセス
```bash
# バックエンドコンテナにアクセス
docker-compose -f docker/docker-compose.yml exec backend sh

# フロントエンドコンテナにアクセス  
docker-compose -f docker/docker-compose.yml exec frontend sh
```

### デバッグ情報
```bash
# バックエンドコンテナ内で
cd /app
ls -la src/
node --version
npm list
```

## 🔧 WASM デバッグ

### WASMモジュールビルド
```bash
# バックエンドコンテナ内で
cd /app/wasm-src
./build.sh

# または、ホストから
docker-compose -f docker/docker-compose.yml exec backend npm run build:wasm
```

### WASM デバッグ情報
```bash
# WASMファイル確認
ls -la apps/backend/src/wasm/

# Base64エンコード確認
cat apps/backend/src/wasm/resize.wasm.js
```

## 🚨 トラブルシューティング

### よくある問題

#### 1. ポートが使用中
```bash
# ポート確認
lsof -i :3000
lsof -i :8787

# プロセス終了
kill -9 <PID>
```

#### 2. Docker ビルドエラー
```bash
# キャッシュクリア
docker system prune -a

# 再ビルド
docker-compose -f docker/docker-compose.yml build --no-cache
```

#### 3. Node.js デバッガー接続失敗
```bash
# コンテナ再起動
docker-compose -f docker/docker-compose.yml restart backend

# ログ確認
docker-compose -f docker/docker-compose.yml logs backend
```

#### 4. WASM モジュール読み込みエラー
```bash
# WASMファイル存在確認
docker-compose -f docker/docker-compose.yml exec backend ls -la /app/src/wasm/

# 権限確認
docker-compose -f docker/docker-compose.yml exec backend chmod +x /app/wasm-src/build.sh
```

### デバッグログレベル
```bash
# 詳細ログ表示
DEBUG=* docker-compose -f docker/docker-compose.yml up

# 特定モジュールのみ
DEBUG=hono:* docker-compose -f docker/docker-compose.yml up
```

## 📊 パフォーマンス分析

### メモリ使用量確認
```bash
# Docker統計
docker stats

# コンテナ内メモリ
docker-compose -f docker/docker-compose.yml exec backend free -h
```

### API レスポンス時間
```bash
# 詳細タイミング
curl -w "@curl-format.txt" -o /dev/null -s http://localhost:8787/health

# curl-format.txt:
# time_namelookup:  %{time_namelookup}\n
# time_connect:     %{time_connect}\n
# time_total:       %{time_total}\n
```

## 🎯 デバッグのベストプラクティス

### 1. ログ活用
```typescript
// バックエンド
console.log('🔍 Debug:', { variable, timestamp: new Date() })

// フロントエンド  
console.log('🎨 Frontend Debug:', data)
```

### 2. エラーハンドリング
```typescript
try {
  // 処理
} catch (error) {
  console.error('❌ Error:', error)
  console.trace() // スタックトレース
  throw error
}
```

### 3. 段階的デバッグ
1. **ヘルスチェック** → サーバー起動確認
2. **基本API** → 通信確認  
3. **画像処理** → 機能確認
4. **WASM** → 高度な機能確認

Happy Debugging! 🐛✨

