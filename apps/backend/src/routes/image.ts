import { Hono } from 'hono'
import { ImageProcessor, ImageProcessingOptions } from '../services/image'

const app = new Hono()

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

    // ファイルサイズの制限（50MB）
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      return c.json({ error: 'File size too large. Maximum 50MB allowed.' }, 400)
    }

    // 処理オプションの構築
    const options: ImageProcessingOptions = {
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
    } else if (functionType === 'compress') {
      const quality = formData.get('quality')
      if (quality) {
        options.quality = parseInt(quality.toString())
      }
    } else if (functionType === 'convert') {
      const format = formData.get('format')
      if (!format) {
        return c.json({ error: 'Output format is required for conversion' }, 400)
      }
      options.format = format.toString() as 'jpeg' | 'png' | 'webp' | 'gif' | 'bmp'
    }

    // 画像処理の実行
    const imageBuffer = await file.arrayBuffer()
    const processor = new ImageProcessor()
    
    const result = await processor.processImage(imageBuffer, options)

    // レスポンスヘッダーの設定
    c.header('Content-Type', result.mimeType)
    c.header('Content-Disposition', `attachment; filename="${result.filename}"`)
    c.header('X-Filename', result.filename)
    c.header('X-Original-Size', file.size.toString())
    c.header('X-Processed-Size', result.buffer.byteLength.toString())

    return c.body(result.buffer)
    
  } catch (error) {
    console.error('Image processing error:', error)
    return c.json({ 
      error: 'Internal server error', 
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

// 画像メタデータの取得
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
    const processor = new ImageProcessor()
    const metadata = await processor.getImageMetadata(imageBuffer)

    return c.json({
      ...metadata,
      originalSize: file.size,
      originalName: file.name,
      mimeType: file.type
    })
    
  } catch (error) {
    console.error('Metadata extraction error:', error)
    return c.json({ 
      error: 'Failed to extract metadata',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

// サポートされている画像フォーマット一覧
app.get('/formats', (c) => {
  return c.json({
    input: ['jpeg', 'jpg', 'png', 'gif', 'bmp', 'webp'],
    output: ['jpeg', 'png', 'webp', 'gif', 'bmp'],
    functions: ['resize', 'compress', 'convert']
  })
})

export default app
