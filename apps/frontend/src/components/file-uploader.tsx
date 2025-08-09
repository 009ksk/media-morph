"use client"

import { useCallback, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileUploaderProps {
  accept: string
  maxFileSize?: number
  onFileSelect: (file: File) => void
  selectedFile: File | null
  onClearFile: () => void
}

export function FileUploader({ 
  accept, 
  maxFileSize = 50 * 1024 * 1024, // 50MB
  onFileSelect,
  selectedFile,
  onClearFile
}: FileUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string>('')

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    setError('')
    
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      const file = files[0]
      if (file.size > maxFileSize) {
        setError(`ファイルサイズが大きすぎます。${Math.round(maxFileSize / (1024 * 1024))}MB以下にしてください。`)
        return
      }
      onFileSelect(file)
    }
  }, [maxFileSize, onFileSelect])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setError('')
    const files = e.target.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.size > maxFileSize) {
        setError(`ファイルサイズが大きすぎます。${Math.round(maxFileSize / (1024 * 1024))}MB以下にしてください。`)
        return
      }
      onFileSelect(file)
    }
  }, [maxFileSize, onFileSelect])

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        <div
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
            isDragOver ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <div className="text-lg font-medium text-gray-900 mb-2">
            ファイルをドラッグ&ドロップ
          </div>
          <div className="text-sm text-gray-500 mb-4">
            または
          </div>
          <label className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 cursor-pointer">
            ファイルを選択
            <input
              type="file"
              className="hidden"
              accept={accept}
              onChange={handleFileChange}
            />
          </label>
          <div className="mt-4 text-xs text-gray-500">
            最大ファイルサイズ: {Math.round(maxFileSize / (1024 * 1024))}MB
          </div>
        </div>
      ) : (
        <div className="border rounded-lg p-4 bg-gray-50">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">{selectedFile.name}</div>
              <div className="text-sm text-gray-500">
                {formatFileSize(selectedFile.size)}
              </div>
            </div>
            <button
              onClick={onClearFile}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      
      {error && (
        <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded p-3">
          {error}
        </div>
      )}
    </div>
  )
}
