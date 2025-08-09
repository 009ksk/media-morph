"use client"

import { useState } from 'react'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

export interface ProcessingEngine {
  id: 'canvas' | 'wasm'
  name: string
  description: string
  performance: string
  quality: string
  fileSize: string
}

interface EngineSelectorProps {
  selectedEngine: ProcessingEngine['id']
  onEngineChange: (engine: ProcessingEngine['id']) => void
  className?: string
}

const ENGINES: ProcessingEngine[] = [
  {
    id: 'canvas',
    name: 'Canvas API',
    description: 'ブラウザネイティブ、軽量で高速',
    performance: '高速',
    quality: '標準',
    fileSize: '50MB'
  },
  {
    id: 'wasm',
    name: 'WebAssembly',
    description: '高性能処理、プロ品質',
    performance: '最高速',
    quality: '最高',
    fileSize: '100MB'
  }
]

export function EngineSelector({ selectedEngine, onEngineChange, className }: EngineSelectorProps) {
  const currentEngine = ENGINES.find(engine => engine.id === selectedEngine) || ENGINES[0]

  return (
    <div className={`space-y-3 ${className}`}>
      <div>
        <Label className="text-sm font-medium">処理エンジン</Label>
        <Select value={selectedEngine} onValueChange={onEngineChange}>
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ENGINES.map((engine) => (
              <SelectItem key={engine.id} value={engine.id}>
                <div className="flex flex-col">
                  <span className="font-medium">{engine.name}</span>
                  <span className="text-xs text-gray-500">{engine.description}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* エンジン詳細情報 */}
      <div className="bg-gray-50 rounded-lg p-3 text-xs">
        <div className="grid grid-cols-3 gap-2">
          <div>
            <span className="text-gray-500">パフォーマンス:</span>
            <div className="font-medium">{currentEngine.performance}</div>
          </div>
          <div>
            <span className="text-gray-500">品質:</span>
            <div className="font-medium">{currentEngine.quality}</div>
          </div>
          <div>
            <span className="text-gray-500">最大ファイル:</span>
            <div className="font-medium">{currentEngine.fileSize}</div>
          </div>
        </div>
        <div className="mt-2 text-gray-600">
          {currentEngine.description}
        </div>
      </div>

      {/* WebAssembly特有の設定 */}
      {selectedEngine === 'wasm' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full flex-shrink-0 mt-0.5"></div>
            <div className="text-xs">
              <div className="font-medium text-blue-900 mb-1">
                WebAssembly高品質処理
              </div>
              <ul className="text-blue-700 space-y-1">
                <li>• Lanczos3/Mitchell高品質リサンプリング</li>
                <li>• プログレッシブJPEG対応</li>
                <li>• WebP/AVIF最新フォーマット</li>
                <li>• 大容量ファイル対応（100MB）</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// WebAssembly用の追加オプション
export function WASMAdvancedOptions({ 
  functionType, 
  resampleMethod, 
  onResampleMethodChange,
  effort,
  onEffortChange,
  progressive,
  onProgressiveChange 
}: {
  functionType: string
  resampleMethod?: string
  onResampleMethodChange?: (method: string) => void
  effort?: number
  onEffortChange?: (effort: number) => void
  progressive?: boolean
  onProgressiveChange?: (progressive: boolean) => void
}) {
  const resampleMethods = [
    { value: 'lanczos3', label: 'Lanczos3 (最高品質)', description: 'プロ仕様、最高品質' },
    { value: 'mitchell', label: 'Mitchell (バランス)', description: '品質と速度のバランス' },
    { value: 'catmull-rom', label: 'Catmull-Rom (シャープ)', description: 'シャープな結果' },
    { value: 'triangle', label: 'Triangle (標準)', description: '標準的な品質' },
    { value: 'nearest', label: 'Nearest (高速)', description: 'ピクセルアート向け' }
  ]

  return (
    <div className="space-y-4 bg-gray-50 rounded-lg p-4 border">
      <h4 className="text-sm font-medium text-gray-900">WebAssembly 高度な設定</h4>
      
      {functionType === 'resize' && onResampleMethodChange && (
        <div>
          <Label className="text-sm font-medium">リサンプリング方法</Label>
          <Select value={resampleMethod || 'lanczos3'} onValueChange={onResampleMethodChange}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {resampleMethods.map((method) => (
                <SelectItem key={method.value} value={method.value}>
                  <div className="flex flex-col">
                    <span className="font-medium">{method.label}</span>
                    <span className="text-xs text-gray-500">{method.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {functionType === 'compress' && (
        <div className="grid grid-cols-2 gap-4">
          {onEffortChange && (
            <div>
              <Label className="text-sm font-medium">
                エンコード品質: {effort || 4}
              </Label>
              <input
                type="range"
                min="0"
                max="6"
                value={effort || 4}
                onChange={(e) => onEffortChange(parseInt(e.target.value))}
                className="w-full mt-1"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>高速</span>
                <span>高品質</span>
              </div>
            </div>
          )}
          
          {onProgressiveChange && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="progressive"
                checked={progressive || false}
                onChange={(e) => onProgressiveChange(e.target.checked)}
                className="rounded border-gray-300"
              />
              <Label htmlFor="progressive" className="text-sm">
                プログレッシブJPEG
              </Label>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

