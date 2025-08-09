import { Hono } from 'hono'
import { WASMImageProcessor, WASMImageProcessingOptions } from '../services/image-wasm'

type Bindings = {
  MEDIA_BUCKET: R2Bucket
}

const app = new Hono<{ Bindings: Bindings }>()

// WASM画像処理エンドポイント
app.post('/process', async (c) => {
  try {
    const formData = await c.req.formData()
    
    const file = formData.get('file') as File
    if (!file) {
      return c.json({ error: 'No file provided' }, 400)
    }

    const functionType = formData.get('function') as string
    if (!functionType || !['resize', 'compress', 'convert'].includes(functionType)) {
      return c.json({ error: 'Invalid function type' }, 400)
    }

    // 画像ファイルの検証
    if (!file.type.startsWith('image/')) {
      return c.json({ error: 'File must be an image' }, 400)
    }

    // ファイルサイズの制限（100MB - WASMなら大容量対応可能）
    const maxSize = 100 * 1024 * 1024
    if (file.size > maxSize) {
      return c.json({ error: 'File size too large. Maximum 100MB allowed.' }, 400)
    }

    // WASM処理オプションの構築
    const options: WASMImageProcessingOptions = {
      function: functionType as 'resize' | 'compress' | 'convert'
    }

    if (functionType === 'resize') {
      const mode = formData.get('mode') as string
      options.mode = mode as 'scale' | 'dimension'
      
      if (mode === 'scale') {
        const scaleValue = formData.get('scale')
        if (scaleValue) {
          options.scale = parseFloat(scaleValue.toString())
        }
      } else {
        const width = formData.get('width')
        const height = formData.get('height')
        if (width) options.width = parseInt(width.toString())
        if (height) options.height = parseInt(height.toString())
        
        const maintainRatio = formData.get('maintainAspectRatio')
        options.maintainAspectRatio = maintainRatio === 'true'
      }
      
      // 高品質リサンプリング方法
      const resampleMethod = formData.get('resampleMethod') as string
      if (resampleMethod) {
        options.resampleMethod = resampleMethod as 'lanczos3' | 'mitchell' | 'catmull-rom' | 'triangle' | 'nearest'
      }
    } else if (functionType === 'compress') {
      const quality = formData.get('quality')
      if (quality) {
        options.quality = parseInt(quality.toString())
      }
      
      const effort = formData.get('effort')
      if (effort) {
        options.effort = parseInt(effort.toString())
      }
      
      const progressive = formData.get('progressive')
      options.progressive = progressive === 'true'
    } else if (functionType === 'convert') {
      const format = formData.get('format')
      if (!format) {
        return c.json({ error: 'Output format is required for conversion' }, 400)
      }
      options.format = format.toString() as 'jpeg' | 'png' | 'webp' | 'avif' | 'tiff'
      
      const lossless = formData.get('lossless')
      options.lossless = lossless === 'true'
      
      const alphaQuality = formData.get('alphaQuality')
      if (alphaQuality) {
        options.alphaQuality = parseInt(alphaQuality.toString())
      }
    }

    // WASM画像処理の実行
    const imageBuffer = await file.arrayBuffer()
    const processor = new WASMImageProcessor()
    
    const startTime = Date.now()
    const result = await processor.processImage(imageBuffer, options)
    const processingTime = Date.now() - startTime

    // レスポンスヘッダーの設定
    c.header('Content-Type', result.mimeType)
    c.header('Content-Disposition', `attachment; filename="${result.filename}"`)
    c.header('X-Filename', result.filename)
    c.header('X-Original-Size', file.size.toString())
    c.header('X-Processed-Size', result.buffer.byteLength.toString())
    c.header('X-Processing-Time', processingTime.toString())
    c.header('X-Engine', 'WebAssembly')

    return c.body(result.buffer)
    
  } catch (error) {
    console.error('WASM Image processing error:', error)
    return c.json({ 
      error: 'Internal server error', 
      message: error instanceof Error ? error.message : 'Unknown error',
      engine: 'WebAssembly'
    }, 500)
  }
})

// WASM画像メタデータの取得
app.post('/metadata', async (c) => {
  try {
    const formData = await c.req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400)
    }

    if (!file.type.startsWith('image/')) {
      return c.json({ error: 'File must be an image' }, 400)
    }

    const imageBuffer = await file.arrayBuffer()
    const processor = new WASMImageProcessor()
    const metadata = await processor.getImageMetadata(imageBuffer)

    return c.json({
      ...metadata,
      originalSize: file.size,
      originalName: file.name,
      mimeType: file.type,
      engine: 'WebAssembly'
    })
    
  } catch (error) {
    console.error('WASM Metadata extraction error:', error)
    return c.json({ 
      error: 'Failed to extract metadata',
      message: error instanceof Error ? error.message : 'Unknown error',
      engine: 'WebAssembly'
    }, 500)
  }
})

// WASM機能とパフォーマンス情報
app.get('/capabilities', (c) => {
  return c.json({
    engine: 'WebAssembly',
    version: '1.0.0',
    capabilities: {
      resize: {
        algorithms: [
          { name: 'nearest', description: '最高速度、ピクセルアート向け', speed: 5, quality: 1 },
          { name: 'triangle', description: '高速、標準品質', speed: 4, quality: 2 },
          { name: 'catmull-rom', description: '高品質、シャープ', speed: 3, quality: 4 },
          { name: 'mitchell', description: '高品質、バランス良好', speed: 3, quality: 4 },
          { name: 'lanczos3', description: '最高品質、最も計算集約的', speed: 2, quality: 5 }
        ],
        maxScale: 10.0,
        minScale: 0.01,
        maxDimensions: { width: 16384, height: 16384 }
      },
      compress: {
        formats: ['jpeg', 'webp'],
        qualityRange: { min: 1, max: 100 },
        progressiveJPEG: true,
        webpLossless: true
      },
      convert: {
        inputFormats: ['jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff'],
        outputFormats: ['jpeg', 'png', 'webp', 'avif', 'tiff'],
        preserveTransparency: true,
        metadataPreservation: true
      }
    },
    performance: {
      memoryUsage: '4MB buffer pool',
      parallelProcessing: false,
      typicalSpeed: {
        'resize_1920x1080_lanczos3': '~200ms',
        'compress_jpeg_q80': '~50ms',
        'convert_png_to_webp': '~100ms'
      }
    },
    limitations: {
      maxFileSize: '100MB',
      concurrentProcessing: 1,
      memoryLimit: '4MB working memory'
    }
  })
})

// リサンプリングアルゴリズムの比較
app.get('/algorithms/compare', (c) => {
  return c.json({
    algorithms: [
      {
        name: 'Nearest Neighbor',
        code: 'nearest',
        description: 'ピクセルをそのまま複製。ピクセルアート、ドット絵に最適',
        useCase: 'ピクセルアート、アイコン、小さなUI要素',
        pros: ['最高速度', 'シャープなエッジ保持', 'メモリ効率良好'],
        cons: ['拡大時にピクセル化', '写真には不適切'],
        complexity: 'O(1)',
        quality: 1,
        speed: 5
      },
      {
        name: 'Bilinear (Triangle)',
        code: 'triangle',
        description: '線形補間による標準的なリサンプリング',
        useCase: '一般的な用途、軽量な画像処理',
        pros: ['高速', '標準的な品質', '広く対応'],
        cons: ['若干のぼけ', 'エイリアシングの可能性'],
        complexity: 'O(4)',
        quality: 2,
        speed: 4
      },
      {
        name: 'Catmull-Rom',
        code: 'catmull-rom',
        description: 'キュービック補間、シャープな結果',
        useCase: 'テキスト、図形、シャープな画像',
        pros: ['高品質', 'シャープなエッジ', '良いコントラスト'],
        cons: ['若干のオーバーシュート', '計算コスト中程度'],
        complexity: 'O(16)',
        quality: 4,
        speed: 3
      },
      {
        name: 'Mitchell',
        code: 'mitchell',
        description: 'Mitchell-Netravali filter、バランス重視',
        useCase: '写真、一般的な画像、バランス重視',
        pros: ['優秀なバランス', 'アーティファクト少', '自然な見た目'],
        cons: ['計算コスト中程度'],
        complexity: 'O(16)',
        quality: 4,
        speed: 3
      },
      {
        name: 'Lanczos3',
        code: 'lanczos3',
        description: '最高品質のsinc補間、プロ仕様',
        useCase: '高品質な写真処理、印刷用途',
        pros: ['最高品質', '優秀な周波数特性', 'プロレベル'],
        cons: ['最も重い', 'リンギング可能性'],
        complexity: 'O(36)',
        quality: 5,
        speed: 2
      }
    ],
    recommendations: {
      'pixel_art': 'nearest',
      'photos_web': 'mitchell',
      'photos_print': 'lanczos3',
      'ui_elements': 'triangle',
      'fast_preview': 'triangle',
      'highest_quality': 'lanczos3'
    }
  })
})

export default app
