"use client"

import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Slider } from './ui/slider'
import { Progress } from './ui/progress'
import { Download, Loader2 } from 'lucide-react'

interface VideoProcessorProps {
  selectedFile: File
  functionType: string
}

interface ProcessingResult {
  url: string
  filename: string
  originalSize: number
  processedSize: number
}

export function VideoProcessor({ selectedFile, functionType }: VideoProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ProcessingResult | null>(null)
  
  // リサイズ設定
  const [resizeMode, setResizeMode] = useState<'scale' | 'dimension'>('scale')
  const [scale, setScale] = useState([1])
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  
  // 圧縮設定
  const [quality, setQuality] = useState([23])  // FFmpegのCRF値（低いほど高品質）
  const [bitrate, setBitrate] = useState('')
  
  // フォーマット変換設定
  const [outputFormat, setOutputFormat] = useState<string>('')

  const videoFormats = [
    { value: 'mp4', label: 'MP4' },
    { value: 'webm', label: 'WebM' },
    { value: 'avi', label: 'AVI' },
    { value: 'mov', label: 'MOV' },
    { value: 'mkv', label: 'MKV' },
  ]

  const qualityPresets = [
    { value: 18, label: '最高品質 (18)' },
    { value: 23, label: '高品質 (23)' },
    { value: 28, label: '標準 (28)' },
    { value: 32, label: '低品質 (32)' },
  ]

  const handleProcess = async () => {
    setIsProcessing(true)
    setProgress(0)
    
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('function', functionType)
      
      if (functionType === 'resize') {
        formData.append('mode', resizeMode)
        if (resizeMode === 'scale') {
          formData.append('scale', scale[0].toString())
        } else {
          if (width) formData.append('width', width)
          if (height) formData.append('height', height)
        }
      } else if (functionType === 'compress') {
        formData.append('crf', quality[0].toString())
        if (bitrate) formData.append('bitrate', bitrate)
      } else if (functionType === 'convert') {
        formData.append('format', outputFormat)
      }

      // プログレス更新をシミュレート（実際のFFmpeg処理では時間がかかる）
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 5
        })
      }, 1000)

      const response = await fetch('/api/video/process', {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(100)

      if (!response.ok) {
        throw new Error('処理に失敗しました')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      
      // レスポンスヘッダーから情報を取得
      const filename = response.headers.get('X-Filename') || 'processed_video'
      const processedSize = blob.size
      
      setResult({
        url,
        filename,
        originalSize: selectedFile.size,
        processedSize,
      })
    } catch (error) {
      console.error('Processing error:', error)
      // エラーハンドリング
    } finally {
      setIsProcessing(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const compressionRatio = result 
    ? Math.round(((result.originalSize - result.processedSize) / result.originalSize) * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* 設定パネル */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">
          {functionType === 'resize' && '動画リサイズ設定'}
          {functionType === 'compress' && '動画圧縮設定'}
          {functionType === 'convert' && '動画フォーマット変換設定'}
        </h3>

        {functionType === 'resize' && (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">リサイズ方法</Label>
              <Select value={resizeMode} onValueChange={(value: 'scale' | 'dimension') => setResizeMode(value)}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scale">倍率指定</SelectItem>
                  <SelectItem value="dimension">解像度指定</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {resizeMode === 'scale' ? (
              <div>
                <Label className="text-sm font-medium">
                  倍率: {scale[0]}x
                </Label>
                <Slider
                  value={scale}
                  onValueChange={setScale}
                  min={0.1}
                  max={4}
                  step={0.1}
                  className="mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0.1x</span>
                  <span>4x</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="width" className="text-sm font-medium">幅 (px)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    placeholder="1920"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="height" className="text-sm font-medium">高さ (px)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="1080"
                    className="mt-1"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {functionType === 'compress' && (
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">
                品質設定 (CRF: {quality[0]})
              </Label>
              <Slider
                value={quality}
                onValueChange={setQuality}
                min={15}
                max={35}
                step={1}
                className="mt-2"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>15 (最高品質)</span>
                <span>35 (最低品質)</span>
              </div>
            </div>
            
            <div>
              <Label htmlFor="bitrate" className="text-sm font-medium">
                ビットレート (オプション)
              </Label>
              <Input
                id="bitrate"
                type="text"
                value={bitrate}
                onChange={(e) => setBitrate(e.target.value)}
                placeholder="例: 2M, 1000k"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                例: 2M (2Mbps), 1000k (1000kbps)
              </p>
            </div>
          </div>
        )}

        {functionType === 'convert' && (
          <div>
            <Label className="text-sm font-medium">出力フォーマット</Label>
            <Select value={outputFormat} onValueChange={setOutputFormat}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="フォーマットを選択" />
              </SelectTrigger>
              <SelectContent>
                {videoFormats.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    {format.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <Button 
          onClick={handleProcess} 
          disabled={isProcessing || (functionType === 'convert' && !outputFormat)}
          className="w-full mt-6"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              処理中...
            </>
          ) : (
            '変換を実行'
          )}
        </Button>
      </div>

      {/* プログレス */}
      {isProcessing && (
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">動画処理中</span>
            <span className="text-sm text-gray-500">{progress}%</span>
          </div>
          <Progress value={progress} className="w-full" />
          <p className="text-xs text-gray-500 mt-2">
            動画処理には時間がかかる場合があります。
          </p>
        </div>
      )}

      {/* 結果 */}
      {result && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">処理完了</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center">
              <div className="text-sm text-gray-500">元のサイズ</div>
              <div className="text-lg font-medium">{formatFileSize(result.originalSize)}</div>
            </div>
            <div className="text-center">
              <div className="text-sm text-gray-500">変換後サイズ</div>
              <div className="text-lg font-medium">{formatFileSize(result.processedSize)}</div>
            </div>
          </div>

          {functionType === 'compress' && compressionRatio > 0 && (
            <div className="text-center mb-6">
              <div className="text-sm text-gray-500">圧縮率</div>
              <div className="text-lg font-medium text-green-600">{compressionRatio}% 削減</div>
            </div>
          )}

          <Button asChild className="w-full">
            <a
              href={result.url}
              download={result.filename}
              className="flex items-center justify-center gap-2"
            >
              <Download className="h-4 w-4" />
              ダウンロード
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}
