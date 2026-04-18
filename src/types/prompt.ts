/**
 * 五维提示词系统类型定义
 * 参考: entropy 项目
 */

export type Mode = 'T2V'

export type Platform = 'luma' | 'kling' | 'seedance'

// 每个维度包含多个子字段
export interface DimensionData {
  subject: string      // 主体名称
  action: string       // 核心动作
  displacement: string // 物理位移
}

export interface EnvironmentData {
  location: string     // 地点
  weather: string      // 天气
  color: string        // 色彩氛围
  mood: string         // 情绪基调
}

export interface LightingData {
  movement: string     // 镜头运动
  lightSource: string  // 光源方向
  shotType: string     // 景别
}

export interface TimeData {
  stateChange: string  // 状态切换
  effects: string      // 特效动势
}

export interface AestheticsData {
  style: string        // 艺术风格
  renderer: string     // 渲染器
  filmLook: string     // 胶片质感
}

// 统一的 FiveDimensions 类型
export interface FiveDimensions {
  subject_motion: DimensionData
  environment_mood: EnvironmentData
  lighting_camera: LightingData
  time_evolution: TimeData
  aesthetics_render: AestheticsData
}

// 用于生成提示词的字段接口
export interface DimensionField {
  content: string
}

export interface GeneratedPrompt {
  prompt: string
  negative: string
}

export interface AttentionResult {
  weights: Record<keyof FiveDimensions, number>
  totalLength: number
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH'
}

// Shot 数据用于自动填充
export interface ShotData {
  lens: string
  shotSize: string
  angle: string
  movement: string
  description: string
}
