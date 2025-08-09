// ローカル開発・デバッグ用サーバー
import { serve } from '@hono/node-server'
import app from './index'

console.log('🚀 Starting Media Morph API Server (Local Debug Mode)')
console.log('📍 Server: http://localhost:8787')
console.log('🔍 Debug: Use Chrome DevTools or VS Code')
console.log('📁 WASM: /app/wasm-src for WebAssembly debugging')

const port = parseInt(process.env.PORT || '8787')

// デバッグ情報
console.log('🛠️  Debug Configuration:')
console.log(`   - Port: ${port}`)
console.log(`   - Node Debug: 0.0.0.0:9230`)
console.log(`   - Environment: ${process.env.NODE_ENV}`)

serve({
  fetch: app.fetch,
  port,
  hostname: '0.0.0.0'
})

console.log(`🎯 Media Morph API Server running on port ${port}`)
console.log('💡 Available endpoints:')
console.log('   - GET  /health               - Health check')
console.log('   - POST /api/image/process    - Canvas API image processing')
console.log('   - POST /api/image-wasm/process - WebAssembly image processing')
console.log('   - GET  /api/image-wasm/capabilities - WASM capabilities')
console.log('   - GET  /api/image-wasm/algorithms/compare - Algorithm comparison')
console.log('')
console.log('🔧 For debugging:')
console.log('   1. Open Chrome DevTools → More tools → Node.js DevTools')
console.log('   2. Or use VS Code debugger with "Attach to Node.js"')
console.log('   3. Set breakpoints in TypeScript source files')

