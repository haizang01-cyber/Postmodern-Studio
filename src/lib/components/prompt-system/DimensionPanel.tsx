/**
 * 五维输入面板组件
 * 替代原有的滑块系统，提供结构化输入
 */

import React from 'react'
import type { ReactNode } from 'react'
import type { FiveDimensions } from '@/types/prompt'
import { 
  DIMENSION_CONFIG, 
  CAMERA_MOVEMENTS, 
  ART_STYLES 
} from '@/constants/dimensions'

interface DimensionPanelProps {
  dimensions: FiveDimensions
  onChange: (key: keyof FiveDimensions, fieldKey: string, value: string) => void
  autoFilled?: Partial<Record<keyof FiveDimensions, boolean>>
  dimensionSources?: Partial<Record<keyof FiveDimensions, Array<'script' | 'style'>>>
  summaryCard?: ReactNode
}

export default function DimensionPanel({ 
  dimensions, 
  onChange,
  autoFilled = {},
  dimensionSources = {},
  summaryCard
}: DimensionPanelProps) {
  const dimensionToneMap: Record<keyof FiveDimensions, string> = {
    subject_motion: 'before:bg-[radial-gradient(circle_at_bottom,rgba(133,169,255,0.16),transparent_68%)]',
    environment_mood: 'before:bg-[radial-gradient(circle_at_bottom,rgba(125,226,184,0.14),transparent_68%)]',
    lighting_camera: 'before:bg-[radial-gradient(circle_at_bottom,rgba(255,176,122,0.14),transparent_68%)]',
    time_evolution: 'before:bg-[radial-gradient(circle_at_bottom,rgba(255,124,178,0.14),transparent_68%)]',
    aesthetics_render: 'before:bg-[radial-gradient(circle_at_bottom,rgba(243,181,107,0.16),transparent_68%)]'
  }

  
  const getFieldValue = (dimensionKey: keyof FiveDimensions, fieldKey: string): string => {
    const dimension = dimensions[dimensionKey] as unknown as Record<string, string>
    return dimension[fieldKey] || ''
  }

  const renderSuggestions = (key: keyof FiveDimensions) => {
    if (key === 'lighting_camera') {
      return (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {CAMERA_MOVEMENTS.slice(0, 6).map(movement => (
            <button
              key={movement}
              onClick={() => {
                const current = getFieldValue('lighting_camera', 'movement')
                onChange('lighting_camera', 'movement', current ? `${current}，${movement}` : movement)
              }}
              className="text-[10px] px-2 py-1 bg-white/5 hover:bg-[#00ffcc]/10 hover:text-[#00ffcc] text-[#a4b1c8] rounded transition-colors"
            >
              {movement}
            </button>
          ))}
        </div>
      )
    }
    
    if (key === 'aesthetics_render') {
      return (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {ART_STYLES.slice(0, 6).map(style => (
            <button
              key={style}
              onClick={() => {
                const current = getFieldValue('aesthetics_render', 'style')
                onChange('aesthetics_render', 'style', current ? `${current}，${style}` : style)
              }}
              className="text-[10px] px-2 py-1 bg-white/5 hover:bg-[#00ffcc]/10 hover:text-[#00ffcc] text-[#a4b1c8] rounded transition-colors"
            >
              {style}
            </button>
          ))}
        </div>
      )
    }

    return null
  }

  // 计算维度的总字符数
  const getDimensionLength = (key: keyof FiveDimensions): number => {
    const dimension = dimensions[key]
    return Object.values(dimension).join('').length
  }

  return (
    <div className="grid h-full grid-cols-1 gap-3 overflow-auto pr-1 xl:grid-cols-2">
      {(Object.keys(dimensions) as (keyof FiveDimensions)[]).map(key => {
        const config = DIMENSION_CONFIG[key]
        const isAutoFilled = autoFilled[key]
        const dimensionLength = getDimensionLength(key)
        const sources = dimensionSources[key] ?? []

        return (
          <div
            key={key}
            className={`relative overflow-visible rounded-[18px] border p-3.5 transition-all before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-24 before:rounded-b-[18px] before:opacity-100 ${dimensionToneMap[key]} ${
              isAutoFilled
                ? 'border-[rgba(133,169,255,0.3)] bg-[linear-gradient(180deg,rgba(18,25,38,0.9),rgba(11,16,26,0.86))] shadow-[0_0_0_1px_rgba(133,169,255,0.06)]'
                : 'border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)]'
            }`}
          >
            <div className="relative z-10 mb-2.5 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(255,255,255,0.04)] text-lg">{config.icon}</span>
                <div>
                  <h4 className="text-sm font-semibold text-[#eef3ff]">
                    {config.name}
                  </h4>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#a1aec7]">
                    {config.nameEn}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-wrap justify-end gap-1.5">
                {sources.includes('script') && (
                  <span className="rounded-full border border-[rgba(133,169,255,0.26)] bg-[rgba(133,169,255,0.12)] px-2.5 py-1 text-[10px] text-[#dbe6ff]">
                    剧本镜头解析
                  </span>
                )}
                {sources.includes('style') && (
                  <span className="rounded-full border border-[rgba(243,181,107,0.22)] bg-[rgba(243,181,107,0.12)] px-2.5 py-1 text-[10px] text-[#ffe0b8]">
                    美学风格
                  </span>
                )}
                {!sources.length && isAutoFilled && (
                  <span className="rounded-full border border-[rgba(133,169,255,0.26)] bg-[rgba(133,169,255,0.12)] px-2.5 py-1 text-[10px] text-[#dbe6ff]">
                    剧本镜头解析
                  </span>
                )}
              </div>
            </div>

            <div className="relative z-10 space-y-2">
              {config.fields.map(field => (
                <div key={field.key} className="group relative">
                  <label className="mb-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#a4b1c8]">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={getFieldValue(key, field.key)}
                    onChange={(e) => onChange(key, field.key, e.target.value)}
                    className="w-full rounded-xl border border-[rgba(255,255,255,0.08)] bg-[rgba(6,10,16,0.58)] px-3 py-2 text-xs text-[#d6def2] placeholder-[#485470] transition-colors focus:border-[rgba(133,169,255,0.42)] focus:outline-none"
                  />
                  <div className="pointer-events-none absolute left-0 right-0 top-[calc(100%+6px)] z-20 rounded-[14px] border border-[rgba(255,255,255,0.08)] bg-[rgba(8,12,19,0.96)] px-3 py-2 text-[11px] leading-5 text-[#aebad2] opacity-0 shadow-[0_18px_40px_rgba(0,0,0,0.28)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                    {field.helper}
                  </div>
                </div>
              ))}
            </div>

            <div className="relative z-10">
              {renderSuggestions(key)}
            </div>

            <div className="relative z-10 mt-3 text-[10px] text-[#98a5be]">
              {dimensionLength}/{config.maxLength} 字符
            </div>
          </div>
        )
      })}

      {summaryCard}
    </div>
  )
}
