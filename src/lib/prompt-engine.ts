/**
 * 提示词引擎
 * 参考: entropy 项目的 PromptEngine
 * 支持 T2V 模式，适配 Luma/Kling/Seedance 三平台
 */

import type { FiveDimensions, Platform, GeneratedPrompt, AttentionResult } from '@/types/prompt'
import { DIMENSION_CONFIG } from '@/constants/dimensions'

// 将维度数据转换为字符串
function dimensionToString(dimension: Record<string, string>): string {
  return Object.values(dimension)
    .filter(v => v && v.trim())
    .join('，')
}

// 抽象适配器基类
abstract class PromptAdapter {
  abstract platform: Platform
  abstract format(dimensions: FiveDimensions): string
  abstract getNegatives(): string
  
  protected filterEmpty(fields: string[]): string[] {
    return fields.filter(f => f && f.trim().length > 0)
  }
  
  protected joinWithComma(fields: string[]): string {
    return this.filterEmpty(fields).join(', ')
  }
  
  protected joinWithChineseComma(fields: string[]): string {
    return this.filterEmpty(fields).join('，')
  }
}

// Luma 平台适配器
class LumaAdapter extends PromptAdapter {
  platform: Platform = 'luma'
  
  format(dimensions: FiveDimensions): string {
    const parts = [
      dimensionToString(dimensions.subject_motion as unknown as Record<string, string>),
      dimensionToString(dimensions.environment_mood as unknown as Record<string, string>),
      dimensionToString(dimensions.lighting_camera as unknown as Record<string, string>),
      dimensionToString(dimensions.time_evolution as unknown as Record<string, string>)
    ]
    
    return this.joinWithComma(parts)
  }
  
  getNegatives(): string {
    return 'melting, morphing, distortion, blurry, low quality, bad anatomy, deformed hands, flickering, jittery motion'
  }
}

// Kling 平台适配器
class KlingAdapter extends PromptAdapter {
  platform: Platform = 'kling'
  
  format(dimensions: FiveDimensions): string {
    const parts = [
      dimensionToString(dimensions.subject_motion as unknown as Record<string, string>),
      dimensionToString(dimensions.environment_mood as unknown as Record<string, string>),
      dimensionToString(dimensions.lighting_camera as unknown as Record<string, string>),
      dimensionToString(dimensions.time_evolution as unknown as Record<string, string>),
      dimensionToString(dimensions.aesthetics_render as unknown as Record<string, string>)
    ]
    
    return this.joinWithChineseComma(parts)
  }
  
  getNegatives(): string {
    return '模糊, 变形, 畸形, 低质量, 融化, 抖动, 闪烁, 不自然的运动'
  }
}

// Seedance 平台适配器
class SeedanceAdapter extends PromptAdapter {
  platform: Platform = 'seedance'
  
  format(dimensions: FiveDimensions): string {
    const order: (keyof FiveDimensions)[] = [
      'subject_motion',
      'environment_mood',
      'lighting_camera',
      'time_evolution',
      'aesthetics_render'
    ]
    
    const parts = order
      .map(key => dimensionToString(dimensions[key] as unknown as Record<string, string>))
      .filter(Boolean)
    
    return this.joinWithComma(parts)
  }
  
  getNegatives(): string {
    return 'blurry, low quality, distorted, deformed, melting, jittery, flickering'
  }
}

// 提示词引擎主类
export class PromptEngine {
  private adapters: Map<Platform, PromptAdapter>
  
  constructor() {
    this.adapters = new Map([
      ['luma', new LumaAdapter()],
      ['kling', new KlingAdapter()],
      ['seedance', new SeedanceAdapter()]
    ])
  }
  
  /**
   * 生成多平台提示词
   */
  generate(
    dimensions: FiveDimensions,
    platforms: Platform[]
  ): Record<Platform, GeneratedPrompt> {
    const results: Record<string, GeneratedPrompt> = {}
    
    platforms.forEach(platform => {
      const adapter = this.adapters.get(platform)
      if (adapter) {
        results[platform] = {
          prompt: adapter.format(dimensions),
          negative: adapter.getNegatives()
        }
      }
    })
    
    return results as Record<Platform, GeneratedPrompt>
  }
  
  /**
   * 计算注意力权重
   */
  calculateAttention(dimensions: FiveDimensions): AttentionResult {
    const entries = Object.entries(dimensions) as [keyof FiveDimensions, Record<string, string>][]
    const totalLength = entries
      .reduce((sum, [, d]) => sum + dimensionToString(d).length, 0)
    
    const weights: Record<keyof FiveDimensions, number> = {
      subject_motion: 0,
      environment_mood: 0,
      lighting_camera: 0,
      time_evolution: 0,
      aesthetics_render: 0
    }
    
    entries.forEach(([key, dim]) => {
      const config = DIMENSION_CONFIG[key]
      const baseWeight = config?.weightBase || 20
      const dimLength = dimensionToString(dim).length
      const lengthFactor = totalLength > 0 ? dimLength / totalLength : 0
      weights[key] = Math.round(baseWeight * (1 + lengthFactor * 2))
    })
    
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW'
    if (totalLength > 200) {
      riskLevel = 'HIGH'
    } else if (totalLength > 100) {
      riskLevel = 'MEDIUM'
    }
    
    return {
      weights,
      totalLength,
      riskLevel
    }
  }
  
  /**
   * 获取单个平台的提示词
   */
  generateForPlatform(
    dimensions: FiveDimensions,
    platform: Platform
  ): GeneratedPrompt | null {
    const adapter = this.adapters.get(platform)
    if (!adapter) return null
    
    return {
      prompt: adapter.format(dimensions),
      negative: adapter.getNegatives()
    }
  }
}

// 导出单例实例
export const promptEngine = new PromptEngine()
