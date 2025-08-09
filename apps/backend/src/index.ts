import { Hono } from 'hono'
import { cors } from '@hono/cors'
import imageRoutes from './routes/image'
import videoRoutes from './routes/video'
import imageWasmRoutes from './routes/image-wasm'

type Bindings = {
  // Cloudflare Workers環境変数
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS設定
app.use('*', cors({
  origin: ['http://localhost:3000', 'https://media-morph.pages.dev'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// ヘルスチェック
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API routes
app.route('/api/image', imageRoutes)
app.route('/api/video', videoRoutes)
app.route('/api/image-wasm', imageWasmRoutes)

// デフォルトルート
app.get('/', (c) => {
  return c.json({ 
    message: 'Media Morph API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      image: '/api/image/*',
      video: '/api/video/*',
      'image-wasm': '/api/image-wasm/*'
    },
    engines: {
      'Canvas API': '/api/image/*',
      'WebAssembly': '/api/image-wasm/*'
    }
  })
})

export default app
