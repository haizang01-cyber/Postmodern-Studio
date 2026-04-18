/**
 * 平台选择器组件
 */

import React from 'react'
import type { Platform } from '@/types/prompt'
import { PLATFORM_LABELS, PLATFORM_COLORS } from '@/constants/dimensions'

interface PlatformSelectorProps {
  platforms: Platform[]
  selectedPlatforms: Platform[]
  onChange: (platforms: Platform[]) => void
}

export default function PlatformSelector({ 
  platforms, 
  selectedPlatforms, 
  onChange 
}: PlatformSelectorProps) {
  const togglePlatform = (platform: Platform) => {
    if (selectedPlatforms.includes(platform)) {
      onChange(selectedPlatforms.filter(p => p !== platform))
    } else {
      onChange([...selectedPlatforms, platform])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {platforms.map(platform => {
        const isSelected = selectedPlatforms.includes(platform)
        return (
          <button
            key={platform}
            onClick={() => togglePlatform(platform)}
            className={`flex items-center gap-2 rounded-[14px] border px-3.5 py-2 text-[11px] font-semibold transition-all ${
              isSelected 
                ? 'border-[rgba(133,169,255,0.45)] bg-[linear-gradient(180deg,rgba(133,169,255,0.18),rgba(94,126,212,0.14))] text-[#dbe6ff] shadow-[0_10px_24px_rgba(58,86,156,0.18)]' 
                : 'border-[rgba(255,255,255,0.1)] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] text-[#b9c5da] hover:border-[rgba(133,169,255,0.2)] hover:text-[#eef4ff]'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${PLATFORM_COLORS[platform]}`} />
            {PLATFORM_LABELS[platform]}
          </button>
        )
      })}
    </div>
  )
}
