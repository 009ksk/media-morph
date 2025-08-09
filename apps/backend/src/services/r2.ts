// Cloudflare R2ストレージサービス

export interface R2FileMetadata {
  id: string
  filename: string
  contentType: string
  size: number
  uploadedAt: string
  expiresAt?: string
}

export interface R2UploadOptions {
  filename: string
  contentType: string
  metadata?: Record<string, string>
  ttl?: number // Time to live in seconds
}

export class R2StorageService {
  private bucket: R2Bucket

  constructor(bucket: R2Bucket) {
    this.bucket = bucket
  }

  /**
   * ファイルをR2にアップロード
   */
  async uploadFile(
    file: ArrayBuffer,
    options: R2UploadOptions
  ): Promise<R2FileMetadata> {
    const fileId = this.generateFileId()
    const key = `${fileId}/${options.filename}`
    
    // メタデータの準備
    const metadata = {
      filename: options.filename,
      uploadedAt: new Date().toISOString(),
      ...options.metadata
    }

    if (options.ttl) {
      metadata.expiresAt = new Date(Date.now() + options.ttl * 1000).toISOString()
    }

    try {
      // R2にファイルをアップロード
      await this.bucket.put(key, file, {
        httpMetadata: {
          contentType: options.contentType,
          cacheControl: 'public, max-age=31536000', // 1年間キャッシュ
        },
        customMetadata: metadata
      })

      return {
        id: fileId,
        filename: options.filename,
        contentType: options.contentType,
        size: file.byteLength,
        uploadedAt: metadata.uploadedAt,
        expiresAt: metadata.expiresAt
      }
    } catch (error) {
      console.error('R2 upload error:', error)
      throw new Error('Failed to upload file to R2')
    }
  }

  /**
   * ファイルをR2から取得
   */
  async getFile(fileId: string, filename: string): Promise<{
    data: ArrayBuffer
    metadata: R2FileMetadata
  } | null> {
    const key = `${fileId}/${filename}`

    try {
      const object = await this.bucket.get(key)
      
      if (!object) {
        return null
      }

      const data = await object.arrayBuffer()
      const customMetadata = object.customMetadata || {}

      const metadata: R2FileMetadata = {
        id: fileId,
        filename: customMetadata.filename || filename,
        contentType: object.httpMetadata?.contentType || 'application/octet-stream',
        size: data.byteLength,
        uploadedAt: customMetadata.uploadedAt || new Date().toISOString(),
        expiresAt: customMetadata.expiresAt
      }

      // 有効期限チェック
      if (metadata.expiresAt && new Date(metadata.expiresAt) < new Date()) {
        // ファイルが有効期限切れの場合は削除
        await this.deleteFile(fileId, filename)
        return null
      }

      return { data, metadata }
    } catch (error) {
      console.error('R2 get error:', error)
      throw new Error('Failed to get file from R2')
    }
  }

  /**
   * ファイルをR2から削除
   */
  async deleteFile(fileId: string, filename: string): Promise<boolean> {
    const key = `${fileId}/${filename}`

    try {
      await this.bucket.delete(key)
      return true
    } catch (error) {
      console.error('R2 delete error:', error)
      return false
    }
  }

  /**
   * ファイル存在チェック
   */
  async fileExists(fileId: string, filename: string): Promise<boolean> {
    const key = `${fileId}/${filename}`

    try {
      const object = await this.bucket.head(key)
      return object !== null
    } catch (error) {
      return false
    }
  }

  /**
   * 署名付きURLの生成（プリサインドURL）
   */
  async generatePresignedUrl(
    fileId: string, 
    filename: string, 
    expiresIn: number = 3600 // 1時間
  ): Promise<string> {
    const key = `${fileId}/${filename}`
    
    try {
      // Cloudflare R2のプリサインドURL生成
      // 注意: Workers環境では直接的なプリサインドURL生成が制限される場合があります
      // その場合は、カスタムトークンベースのアクセス制御を実装
      
      // この実装はプレースホルダーです。実際の実装では以下を考慮：
      // 1. Workers環境でのR2プリサインドURLサポート状況
      // 2. カスタムJWTトークンベースのアクセス制御
      // 3. 時間制限付きアクセストークン
      
      return `https://your-r2-domain.com/${key}?token=${this.generateAccessToken(fileId, filename, expiresIn)}`
    } catch (error) {
      console.error('Presigned URL generation error:', error)
      throw new Error('Failed to generate presigned URL')
    }
  }

  /**
   * ファイル一覧取得（管理用）
   */
  async listFiles(prefix?: string, limit: number = 100): Promise<R2FileMetadata[]> {
    try {
      const options: R2ListOptions = {
        limit,
        prefix
      }

      const listing = await this.bucket.list(options)
      
      return listing.objects.map(obj => ({
        id: obj.key.split('/')[0],
        filename: obj.key.split('/').slice(1).join('/'),
        contentType: obj.httpMetadata?.contentType || 'application/octet-stream',
        size: obj.size,
        uploadedAt: obj.uploaded.toISOString(),
        expiresAt: obj.customMetadata?.expiresAt
      }))
    } catch (error) {
      console.error('R2 list error:', error)
      throw new Error('Failed to list files from R2')
    }
  }

  /**
   * 期限切れファイルのクリーンアップ
   */
  async cleanupExpiredFiles(): Promise<number> {
    try {
      const files = await this.listFiles()
      const now = new Date()
      let deletedCount = 0

      for (const file of files) {
        if (file.expiresAt && new Date(file.expiresAt) < now) {
          const deleted = await this.deleteFile(file.id, file.filename)
          if (deleted) deletedCount++
        }
      }

      return deletedCount
    } catch (error) {
      console.error('Cleanup error:', error)
      return 0
    }
  }

  /**
   * ユニークなファイルIDを生成
   */
  private generateFileId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * アクセストークンを生成（プリサインドURLの代替）
   */
  private generateAccessToken(fileId: string, filename: string, expiresIn: number): string {
    // 実際の実装では、JWTトークンやHMACベースの署名を使用
    const payload = {
      fileId,
      filename,
      exp: Math.floor(Date.now() / 1000) + expiresIn
    }
    
    // プレースホルダー実装
    return btoa(JSON.stringify(payload))
  }
}
