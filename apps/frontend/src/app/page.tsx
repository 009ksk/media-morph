"use client"

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { FileUploader } from '@/components/file-uploader'
import { ImageProcessor } from '@/components/image-processor'
import { VideoProcessor } from '@/components/video-processor'

export default function Home() {
  const [selectedFunction, setSelectedFunction] = useState<{ type: 'image' | 'video', func: string } | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleFunctionSelect = (type: 'image' | 'video', func: string) => {
    setSelectedFunction({ type, func })
    setSelectedFile(null) // 機能が変わったらファイルをリセット
  }

  const handleFileSelect = (file: File) => {
    setSelectedFile(file)
  }

  const handleClearFile = () => {
    setSelectedFile(null)
  }

  const getAcceptTypes = () => {
    if (!selectedFunction) return ''
    
    if (selectedFunction.type === 'image') {
      return 'image/jpeg,image/png,image/gif,image/bmp,image/webp'
    } else {
      return 'video/mp4,video/webm,video/avi,video/mov,video/mkv'
    }
  }

  const getFunctionTitle = () => {
    if (!selectedFunction) return ''
    
    const typeLabel = selectedFunction.type === 'image' ? '画像' : '動画'
    const funcLabels = {
      resize: 'リサイズ',
      compress: '圧縮',
      convert: 'フォーマット変換'
    }
    
    return `${typeLabel}${funcLabels[selectedFunction.func as keyof typeof funcLabels]}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar 
        onFunctionSelect={handleFunctionSelect}
        selectedFunction={selectedFunction}
      />
      
      {/* メインコンテンツ */}
      <div className="md:ml-80 p-6">
        <div className="max-w-4xl mx-auto">
          {!selectedFunction ? (
            // 初期状態：機能を選択してもらう
            <div className="text-center py-16">
              <div className="max-w-md mx-auto">
                <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-6">
                  <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Media Morph
                </h1>
                <p className="text-lg text-gray-600 mb-8">
                  画像と動画の変換ツール
                </p>
                <p className="text-gray-500">
                  左のメニューから変換したい機能を選択してください
                </p>
              </div>
            </div>
          ) : (
            // 機能が選択された状態
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {getFunctionTitle()}
                </h1>
                <p className="text-gray-600">
                  {selectedFunction.type === 'image' ? '画像' : '動画'}ファイルをアップロードして変換を開始してください
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* ファイルアップロード */}
                <div>
                  <h2 className="text-lg font-semibold mb-4">ファイル選択</h2>
                  <FileUploader
                    accept={getAcceptTypes()}
                    maxFileSize={selectedFunction.type === 'image' ? 50 * 1024 * 1024 : 200 * 1024 * 1024}
                    onFileSelect={handleFileSelect}
                    selectedFile={selectedFile}
                    onClearFile={handleClearFile}
                  />
                </div>

                {/* 処理設定と実行 */}
                {selectedFile && (
                  <div>
                    <h2 className="text-lg font-semibold mb-4">変換設定</h2>
                    {selectedFunction.type === 'image' ? (
                      <ImageProcessor
                        selectedFile={selectedFile}
                        functionType={selectedFunction.func}
                      />
                    ) : (
                      <VideoProcessor
                        selectedFile={selectedFile}
                        functionType={selectedFunction.func}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
