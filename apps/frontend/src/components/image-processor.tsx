"use client"

import { useState } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Slider } from './ui/slider'
import { Progress } from './ui/progress'
import { Download, Loader2 } from 'lucide-react'

interface ImageProcessorProps {
  selectedFile: File
  functionType: string
}

interface ProcessingResult {
  url: string
  filename: string
  originalSize: number
  processedSize: number
}

export function ImageProcessor({ selectedFile, functionType }: ImageProcessorProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState<ProcessingResult | null>(null)
  
  // リサイズ設定
  const [resizeMode, setResizeMode] = useState<'scale' | 'dimension'>('scale')
  const [scale, setScale] = useState([1])
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true)
  
  // 圧縮設定
  const [quality, setQuality] = useState([80])
  
  // フォーマット変換設定
  const [outputFormat, setOutputFormat] = useState<string>('')

  const imageFormats = [
    { value: 'jpeg', label: 'JPEG' },
    { value: 'png', label: 'PNG' },
    { value: 'webp', label: 'WebP' },
    { value: 'gif', label: 'GIF' },
    { value: 'bmp', label: 'BMP' },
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
          formData.append('maintainAspectRatio', maintainAspectRatio.toString())
        }
      } else if (functionType === 'compress') {
        formData.append('quality', quality[0].toString())
      } else if (functionType === 'convert') {
        formData.append('format', outputFormat)
      }

      // プログレス更新をシミュレート
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return prev
          }
          return prev + 10
        })
      }, 200)

      const response = await fetch('/api/image/process', {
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
      const filename = response.headers.get('X-Filename') || 'processed_image'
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
          {functionType === 'resize' && 'リサイズ設定'}
          {functionType === 'compress' && '圧縮設定'}
          {functionType === 'convert' && 'フォーマット変換設定'}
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
                  <SelectItem value="dimension">サイズ指定</SelectItem>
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
                  max={10}
                  step={0.1}
                  className="mt-2"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0.1x</span>
                  <span>10x</span>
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
                    placeholder="auto"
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
                    placeholder="auto"
                    className="mt-1"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {functionType === 'compress' && (
          <div>
            <Label className="text-sm font-medium">
              画質: {quality[0]}%
            </Label>
            <Slider
              value={quality}
              onValueChange={setQuality}
              min={1}
              max={100}
              step={1}
              className="mt-2"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1% (最小)</span>
              <span>100% (最高)</span>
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
                {imageFormats.map((format) => (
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
            <span className="text-sm font-medium">処理中</span>
            <span className="text-sm text-gray-500">{progress}%</span>
          </div>
          <Progress value={progress} className="w-full" />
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
