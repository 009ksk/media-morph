"use client"

import { useState } from 'react'
import { Menu, X, Image, Video, FileImage, Resize, Zap, RotateCw } from 'lucide-react'
import { Button } from './ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion'
import { cn } from '@/lib/utils'

interface SidebarProps {
  onFunctionSelect: (type: 'image' | 'video', func: string) => void
  selectedFunction: { type: 'image' | 'video', func: string } | null
}

export function Sidebar({ onFunctionSelect, selectedFunction }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)

  const imageFunctions = [
    { id: 'resize', label: 'リサイズ', icon: Resize, description: '画像のサイズを変更' },
    { id: 'compress', label: '圧縮', icon: Zap, description: 'ファイルサイズを削減' },
    { id: 'convert', label: 'フォーマット変換', icon: RotateCw, description: 'ファイル形式を変更' },
  ]

  const videoFunctions = [
    { id: 'resize', label: 'リサイズ', icon: Resize, description: '動画のサイズを変更' },
    { id: 'compress', label: '圧縮', icon: Zap, description: 'ファイルサイズを削減' },
    { id: 'convert', label: 'フォーマット変換', icon: RotateCw, description: 'ファイル形式を変更' },
  ]

  return (
    <>
      {/* ハンバーガーメニューボタン */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* オーバーレイ */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* サイドバー */}
      <div
        className={cn(
          "fixed left-0 top-0 h-full w-80 bg-white border-r z-40 transform transition-transform duration-300 ease-in-out",
          "md:translate-x-0 md:static md:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <FileImage className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-xl font-bold">Media Morph</h1>
          </div>

          <Accordion type="multiple" className="w-full">
            {/* 画像機能 */}
            <AccordionItem value="image">
              <AccordionTrigger className="text-base font-semibold">
                <div className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  画像変換
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-1 pl-7">
                  {imageFunctions.map((func) => {
                    const Icon = func.icon
                    const isSelected = selectedFunction?.type === 'image' && selectedFunction?.func === func.id
                    return (
                      <button
                        key={func.id}
                        onClick={() => {
                          onFunctionSelect('image', func.id)
                          setIsOpen(false)
                        }}
                        className={cn(
                          "w-full text-left p-3 rounded-lg transition-colors hover:bg-gray-100",
                          isSelected && "bg-blue-50 border border-blue-200"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <Icon className="h-4 w-4 mt-1 text-gray-600" />
                          <div>
                            <div className="font-medium text-sm">{func.label}</div>
                            <div className="text-xs text-gray-500">{func.description}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 動画機能 */}
            <AccordionItem value="video">
              <AccordionTrigger className="text-base font-semibold">
                <div className="flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  動画変換
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-1 pl-7">
                  {videoFunctions.map((func) => {
                    const Icon = func.icon
                    const isSelected = selectedFunction?.type === 'video' && selectedFunction?.func === func.id
                    return (
                      <button
                        key={func.id}
                        onClick={() => {
                          onFunctionSelect('video', func.id)
                          setIsOpen(false)
                        }}
                        className={cn(
                          "w-full text-left p-3 rounded-lg transition-colors hover:bg-gray-100",
                          isSelected && "bg-blue-50 border border-blue-200"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <Icon className="h-4 w-4 mt-1 text-gray-600" />
                          <div>
                            <div className="font-medium text-sm">{func.label}</div>
                            <div className="text-xs text-gray-500">{func.description}</div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </>
  )
}
