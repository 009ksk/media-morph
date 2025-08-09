import { Hono } from 'hono'
import { VideoProcessor, VideoProcessingOptions } from '../services/video'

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

    // 動画ファイルの検証
    if (!file.type.startsWith('video/')) {
      return c.json({ error: 'File must be a video' }, 400)
    }

    // ファイルサイズの制限（200MB）
    const maxSize = 200 * 1024 * 1024
    if (file.size > maxSize) {
      return c.json({ error: 'File size too large. Maximum 200MB allowed.' }, 400)
    }

    // 処理オプションの構築
    const options: VideoProcessingOptions = {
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
      }
    } else if (functionType === 'compress') {
      const crf = formData.get('crf')
      if (crf) {
        options.crf = parseInt(crf.toString())
      }
      
      const bitrate = formData.get('bitrate')
      if (bitrate) {
        options.bitrate = bitrate.toString()
      }
    } else if (functionType === 'convert') {
      const format = formData.get('format')
      if (!format) {
        return c.json({ error: 'Output format is required for conversion' }, 400)
      }
      options.format = format.toString() as 'mp4' | 'webm' | 'avi' | 'mov' | 'mkv'
    }

    // 動画処理の実行
    const videoBuffer = await file.arrayBuffer()
    const processor = new VideoProcessor()
    
    // 進捗コールバックの設定（WebSocketやSSEで実装可能）
    processor.onProgress = (progress: number) => {
      // 進捗の処理（実際の実装では、WebSocketやSSEを使用）
      console.log(`Processing progress: ${progress}%`)
    }
    
    const result = await processor.processVideo(videoBuffer, options)

    // レスポンスヘッダーの設定
    c.header('Content-Type', result.mimeType)
    c.header('Content-Disposition', `attachment; filename="${result.filename}"`)
    c.header('X-Filename', result.filename)
    c.header('X-Original-Size', file.size.toString())
    c.header('X-Processed-Size', result.buffer.byteLength.toString())

    return c.body(result.buffer)
    
  } catch (error) {
    console.error('Video processing error:', error)
    return c.json({ 
      error: 'Internal server error', 
      message: error instanceof Error ? error.message : 'Unknown error'
    }, 500)
  }
})

// 動画メタデータの取得
app.post('/metadata', async (c) => {
  try {
    const formData = await c.req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400)
    }

    if (!file.type.startsWith('video/')) {
      return c.json({ error: 'File must be a video' }, 400)
    }

    const videoBuffer = await file.arrayBuffer()
    const processor = new VideoProcessor()
    const metadata = await processor.getVideoMetadata(videoBuffer)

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

// 進捗状況の取得（WebSocketやSSE実装用）
app.get('/progress/:jobId', (c) => {
  const jobId = c.req.param('jobId')
  
  // 実際の実装では、Redis等を使用してジョブの進捗を管理
  return c.json({
    jobId,
    progress: 0,
    status: 'pending',
    message: 'Job queued for processing'
  })
})

// サポートされている動画フォーマット一覧
app.get('/formats', (c) => {
  return c.json({
    input: ['mp4', 'webm', 'avi', 'mov', 'mkv', 'flv', '3gp'],
    output: ['mp4', 'webm', 'avi', 'mov', 'mkv'],
    functions: ['resize', 'compress', 'convert'],
    codecs: {
      video: ['h264', 'h265', 'vp8', 'vp9', 'av1'],
      audio: ['aac', 'mp3', 'opus', 'vorbis']
    }
  })
})

export default app
