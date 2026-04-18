/**
 * 提示词预览组件
 * 显示多平台生成的提示词
 */

import React, { useState } from 'react'
import type { Platform, GeneratedPrompt } from '@/types/prompt'
import { PLATFORM_LABELS, PLATFORM_COLORS } from '@/constants/dimensions'

interface PromptPreviewProps {
  prompts: Record<Platform, GeneratedPrompt>
  platforms: Platform[]
}

export default function PromptPreview({ prompts, platforms }: PromptPreviewProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<Platform>(platforms[0] || 'luma')

  if (platforms.length === 0 || Object.keys(prompts).length === 0) {
    return (
      <div className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4">
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#aab7cf]">
          平台输出 / Output
        </h3>
        <div className="py-6 text-center text-xs text-[#a3b0c8]">
          <p>完成镜头描述后，这里会显示各平台可直接使用的生成文本。</p>
        </div>
      </div>
    )
  }

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
      setTimeout(() => setCopied(null), 2000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  const handleCopyAll = async () => {
    const allPrompts = platforms
      .map(p => {
        const data = prompts[p]
        return `${PLATFORM_LABELS[p]}:\n${data?.prompt || ''}\n\nNegative:\n${data?.negative || ''}`
      })
      .join('\n\n---\n\n')
    
    await handleCopy(allPrompts, '全部')
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[linear-gradient(180deg,rgba(18,24,36,0.9),rgba(11,15,22,0.86))] shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
      <div className="border-b border-[rgba(255,255,255,0.08)] px-4 py-3">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#aab7cf]">平台输出 / Output</div>
            <div className="mt-1 text-sm text-[#dfe7fb]">按不同生成平台整理后的可用文本</div>
          </div>
          <button
            onClick={handleCopyAll}
            className="rounded-full border border-[rgba(133,169,255,0.2)] px-3 py-1.5 text-[11px] text-[#c6d5ff] transition-colors hover:border-[rgba(133,169,255,0.4)] hover:bg-[rgba(133,169,255,0.08)]"
          >
            {copied === '全部' ? '已复制全部' : '复制全部'}
          </button>
        </div>
        <div className="flex gap-1">
          {platforms.map(platform => (
            <button
              key={platform}
              onClick={() => setActiveTab(platform)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors relative ${
                activeTab === platform
                  ? 'bg-[rgba(133,169,255,0.14)] text-[#dce7ff]'
                  : 'text-[#a3b0c7] hover:text-[#eef4ff]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${PLATFORM_COLORS[platform]}`} />
                {PLATFORM_LABELS[platform]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 p-4">
        {prompts[activeTab] && (
          <>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#aab7cf]">
                  生成文本 / Prompt
                </label>
                <button
                  onClick={() => handleCopy(prompts[activeTab].prompt, `${activeTab}_prompt`)}
                  className="text-[10px] text-[#c6d5ff] transition-colors hover:text-white"
                >
                  {copied === `${activeTab}_prompt` ? '已复制!' : '复制'}
                </button>
              </div>
              <div className="min-h-[80px] rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[rgba(5,8,13,0.55)] p-3 font-mono text-xs leading-relaxed text-[#cfd8ec]">
                {prompts[activeTab].prompt || <span className="text-[#a3b0c8]">等待生成内容...</span>}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#aab7cf]">
                负向约束 / Guidance
              </label>
              <div className="rounded-2xl border border-[rgba(255,255,255,0.06)] bg-[rgba(5,8,13,0.42)] p-3 font-mono text-xs text-[#a7b4cb]">
                {prompts[activeTab].negative}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
