/**
 * 五维维度配置常量
 * 参考: entropy 项目
 */

import type { FiveDimensions } from '@/types/prompt'

export interface DimensionConfig {
  id: keyof FiveDimensions
  name: string
  nameEn: string
  icon: string
  fields: Array<{
    key: string
    label: string
    helper: string
    placeholder: string
  }>
  description: string
  maxLength: number
  weightBase: number
  examples: string[]
}

export const DIMENSION_CONFIG: Record<keyof FiveDimensions, DimensionConfig> = {
  subject_motion: {
    id: 'subject_motion',
    name: '主体与动势',
    nameEn: 'Subject & Motion',
    icon: '👤',
    fields: [
      {
        key: 'subject',
        label: '主体对象',
        helper: '写清楚是谁、外观状态和正在被镜头关注的部分。',
        placeholder: '例如：陈朵，长发、冷静、右手抬起，三条毒蛇在身侧弹起'
      },
      {
        key: 'action',
        label: '核心动作',
        helper: '写当前这一拍真正发生的动作，不要只写情绪词。',
        placeholder: '例如：抬手放蛇、侧身闪避、单手后拉蓄力'
      },
      {
        key: 'displacement',
        label: '动线与位移',
        helper: '写角色或物体朝哪里运动、速度如何、轨迹怎么走。',
        placeholder: '例如：毒蛇自地面向上弹起，宝宝向后上方扭转闪开'
      }
    ],
    description: '回答“谁在画面里，以什么动作、沿着什么轨迹运动”。',
    maxLength: 90,
    weightBase: 30,
    examples: [
      '年轻女性，缓缓转身看向镜头',
      '机械手臂，精准抓取零件',
      '咖啡杯，热气缓缓上升'
    ]
  },

  environment_mood: {
    id: 'environment_mood',
    name: '环境与情绪',
    nameEn: 'Environment & Mood',
    icon: '🌍',
    fields: [
      {
        key: 'location',
        label: '场景地点',
        helper: '写物理空间、时代/环境属性，尽量具体。',
        placeholder: '例如：梅金凤住所的废弃院落，杂草丛生，夜间空地'
      },
      {
        key: 'weather',
        label: '环境状态',
        helper: '写天气、空气、烟雾、毒障、风感等环境条件。',
        placeholder: '例如：毒雾弥漫，空气潮湿，低风压，夜色压顶'
      },
      {
        key: 'color',
        label: '主色与气氛光',
        helper: '写主色、辅色、局部高光，不要只写“高级感”。',
        placeholder: '例如：墨绿色毒炁为主，白色冷光爆点，边缘荧光绿残影'
      },
      {
        key: 'mood',
        label: '情绪张力',
        helper: '写这一镜的情绪目标，是压抑、爆裂、停滞还是逼近。',
        placeholder: '例如：高压对峙、危险逼近、爆发前一瞬的窒息感'
      }
    ],
    description: '回答“画面处在什么环境里，空气、色彩和情绪是什么状态”。',
    maxLength: 120,
    weightBase: 20,
    examples: [
      '赛博朋克街道，雨夜，霓虹蓝紫调，紧张神秘',
      '清晨森林，阳光斑驳，温暖治愈',
      '废弃工厂，昏暗，压抑沉重'
    ]
  },

  lighting_camera: {
    id: 'lighting_camera',
    name: '光影与镜头',
    nameEn: 'Lighting & Camera',
    icon: '🎬',
    fields: [
      {
        key: 'movement',
        label: '运镜方式',
        helper: '写镜头怎么动，速度如何，是推进、甩动还是定机。',
        placeholder: '例如：24mm 广角环绕推进，后段加速切到正面'
      },
      {
        key: 'lightSource',
        label: '光线设计',
        helper: '写主光方向、光质、亮点来源，不要把镜头型号填在这里。',
        placeholder: '例如：顶光月色打底，掌心白色冷光作为爆点，边缘频闪照明'
      },
      {
        key: 'shotType',
        label: '景别与角度',
        helper: '把景别、角度、焦段感一起写完整。',
        placeholder: '例如：全景仰拍，24mm 广角近身压迫，空间畸变明显'
      }
    ],
    description: '回答“摄影机怎么拍、从哪里看、靠什么光把张力打出来”。',
    maxLength: 110,
    weightBase: 25,
    examples: [
      '缓慢推进，侧逆光，特写镜头',
      '环绕运动，顶光，中景',
      '手持晃动，暖光，大特写'
    ]
  },

  time_evolution: {
    id: 'time_evolution',
    name: '时间与演变',
    nameEn: 'Time & Evolution',
    icon: '⏱️',
    fields: [
      {
        key: 'stateChange',
        label: '动作阶段变化',
        helper: '写这一镜从开始到结束发生了什么变化。',
        placeholder: '例如：从对峙静止切到掌心爆光，再冲散蛇影进入撞击前态'
      },
      {
        key: 'effects',
        label: '节奏与特效变化',
        helper: '写升格、频闪、定格、重影、毒雾扩散等时间特征。',
        placeholder: '例如：120fps 升格，频闪照明，撞击瞬间重影，0.5 秒定格'
      }
    ],
    description: '回答“这一镜内部的节奏如何推进，状态和特效怎样变化”。',
    maxLength: 100,
    weightBase: 15,
    examples: [
      '从静止到运动，粒子飘散',
      '缓慢生长，光影变化',
      '破碎瓦解，烟雾缭绕'
    ]
  },

  aesthetics_render: {
    id: 'aesthetics_render',
    name: '美学与渲染',
    nameEn: 'Aesthetics & Render',
    icon: '🎨',
    fields: [
      {
        key: 'style',
        label: '风格参考',
        helper: '写导演/流派/类型片方向，说明视觉语言来自哪里。',
        placeholder: '例如：张艺谋式仪式感构图 + MAPPA 战斗瞬时张力'
      },
      {
        key: 'renderer',
        label: '画面工艺',
        helper: '写写实、动画、合成、颗粒、锐度等成片工艺感。',
        placeholder: '例如：电影级写实合成，边缘高锐度，局部速度残影'
      },
      {
        key: 'filmLook',
        label: '质感落点',
        helper: '写胶片、数字噪点、对比度、颗粒和材质质感。',
        placeholder: '例如：冷色数字胶片质感，高对比，细颗粒，湿冷空气感'
      }
    ],
    description: '回答“最终成片要像什么，质感落到什么审美方向”。',
    maxLength: 90,
    weightBase: 10,
    examples: [
      '电影感，Unreal Engine 5，Kodak 500T',
      '赛博朋克风格，霓虹光效',
      '日系清新，胶片质感'
    ]
  }
}

// 镜头运动选项
export const CAMERA_MOVEMENTS = [
  '缓慢推进',
  '缓慢拉远',
  '左摇',
  '右摇',
  '上摇',
  '下摇',
  '环绕运动',
  '手持晃动',
  '跟随运动',
  '平移跟拍',
  '升降镜头',
  '变焦推进',
  '持续环绕',
  '俯冲',
  '甩动(Whip)',
  '极速拉进',
  '剧烈抖动',
  '乱序抖动',
  '变焦拉伸',
  '震动后静止',
  '定镜头'
]

// 景别选项
export const SHOT_TYPES = [
  '大特写',
  '特写',
  '中景',
  '中全景',
  '全景',
  '大全景',
  '定场镜头',
  '过肩镜头',
  '主观视角'
]

// 光源选项
export const LIGHT_SOURCES = [
  '自然光',
  '侧光',
  '逆光',
  '侧逆光',
  '顶光',
  '底光',
  '柔光',
  '硬光',
  '霓虹光',
  '烛光',
  '冷光',
  '暖光'
]

// 艺术风格选项
export const ART_STYLES = [
  '电影感',
  '赛博朋克',
  '日系清新',
  '复古怀旧',
  '极简主义',
  '超现实主义',
  '黑色电影',
  '纪录片风格',
  '实验艺术',
  '写实主义',
  '水墨风格',
  '油画质感',
  'CG渲染',
  '胶片质感'
]

// 平台显示名称
export const PLATFORM_LABELS: Record<string, string> = {
  luma: 'Luma',
  kling: 'Kling',
  seedance: 'Seedance'
}

// 平台主题色
export const PLATFORM_COLORS: Record<string, string> = {
  luma: 'bg-blue-500',
  kling: 'bg-purple-500',
  seedance: 'bg-green-500'
}

// 创建空的五维数据
export function createEmptyDimensions(): FiveDimensions {
  return {
    subject_motion: { subject: '', action: '', displacement: '' },
    environment_mood: { location: '', weather: '', color: '', mood: '' },
    lighting_camera: { movement: '', lightSource: '', shotType: '' },
    time_evolution: { stateChange: '', effects: '' },
    aesthetics_render: { style: '', renderer: '', filmLook: '' }
  }
}

// 从 Shot 数据提取并填充五维
export function extractDimensionsFromShot(
  shot: {
    lens: string
    shotSize: string
    angle: string
    movement: string
    description: string
  }
): Partial<FiveDimensions> {
  const desc = shot.description || ''

  const cleanedDesc = desc.replace(/【[^】]+】/g, '').trim()
  const segments = cleanedDesc.split(/[。！？]/).map(item => item.trim()).filter(Boolean)
  const primary = segments[0] || cleanedDesc

  const subjectKeywords = ['陈朵', '冯宝宝', '宝宝', '张楚岚', '老孟', '毒蛇', '毒障', '炁盾', '菜刀', '刀刃', '白光', '毒雾']
  const actionKeywords = ['虚抬', '弹起', '绞杀', '扭转', '蓄力', '爆发', '冲散', '轰出', '撞击', '划过', '后仰', '抽出', '划破', '爆开', '定格', '反锁', '贴在', '抬头', '上移']
  const displacementKeywords = ['从地面猛然弹起', '在空中划出弧线', '向后蓄力', '对着镜头轰出', '呈环形向四周爆开', '向四周溃散', '从斜下方抽出', '后仰成桥形', '视线缓缓上移']

  const extractPhrase = (keywords: string[]) => {
    for (const keyword of keywords) {
      if (cleanedDesc.includes(keyword)) {
        const match = cleanedDesc.match(new RegExp(`[^，。]*${keyword}[^，。]*`))
        if (match) return match[0].trim()
      }
    }
    return ''
  }

  const subjectList = subjectKeywords.filter(keyword => cleanedDesc.includes(keyword))
  const subject = subjectList.length > 0 ? subjectList.join(' / ') : primary.split('，')[0]
  const action = extractPhrase(actionKeywords) || primary
  const displacement = extractPhrase(displacementKeywords)

  let location = '未知空间'
  if (cleanedDesc.includes('院落') || cleanedDesc.includes('毒雾') || cleanedDesc.includes('毒障')) {
    location = '废弃院落战场中心'
  } else if (cleanedDesc.includes('空中')) {
    location = '院落上方近身空域'
  } else if (cleanedDesc.includes('地面')) {
    location = '院落地面近战范围'
  }

  let weather = '夜色压低，空气里有毒障与湿气'
  if (cleanedDesc.includes('毒雾') || cleanedDesc.includes('毒障')) {
    weather = '墨绿色毒雾弥漫，空气有腐蚀感与压迫感'
  } else if (cleanedDesc.includes('频闪')) {
    weather = '空气被频闪冷光切碎，战斗能量持续震荡'
  } else if (cleanedDesc.includes('白光')) {
    weather = '局部强光爆开，空气被冲击波推开'
  }

  let color = '冷月色基底，墨绿毒炁与白色冷光对撞'
  if (cleanedDesc.includes('荧光绿') || cleanedDesc.includes('绿色')) {
    color = '墨绿色毒炁主导，荧光绿边缘发光，局部白色冷光爆点'
  } else if (cleanedDesc.includes('白光')) {
    color = '刺眼白色冷光占主导，背景残留荧光绿毒影'
  }

  let mood = '高压、危险、近身搏杀'
  if (cleanedDesc.includes('定格')) {
    mood = '极限紧绷后突然冻结，制造终结前的窒息感'
  } else if (cleanedDesc.includes('爆开') || cleanedDesc.includes('轰出')) {
    mood = '爆裂失控，冲击力瞬间顶到峰值'
  } else if (cleanedDesc.includes('后仰') || cleanedDesc.includes('划过')) {
    mood = '险象环生，躲闪只差毫厘'
  }

  const lightSource = (() => {
    if (cleanedDesc.includes('顶光') || cleanedDesc.includes('月光')) {
      return '顶光月色打底，人物边缘被冷色轮廓光切出'
    }
    if (cleanedDesc.includes('白色冷光') || cleanedDesc.includes('白光')) {
      return '角色动作触发白色冷光爆点，形成正面高反差照明'
    }
    if (cleanedDesc.includes('频闪')) {
      return '碰撞处频闪冷光间歇照亮主体，边缘毒障保持暗绿氛围'
    }
    return '环境冷色底光为主，角色动作带出局部高光'
  })()

  const shotType = `${shot.shotSize}${shot.angle ? `，${shot.angle}角度` : ''}${shot.lens ? `，${shot.lens}` : ''}`

  let stateChange = '从蓄势进入动作爆发，在镜头尾部形成新的对峙状态'
  if (cleanedDesc.includes('定格')) {
    stateChange = '高强度碰撞后骤然静止，在最危险的一刻被强行冻结'
  } else if (cleanedDesc.includes('爆开') || cleanedDesc.includes('溃散')) {
    stateChange = '能量从中心向外扩散，遮挡物被冲开，空间关系重新显露'
  } else if (cleanedDesc.includes('后仰') || cleanedDesc.includes('划过')) {
    stateChange = '攻击贴身掠过，防守方身体极限后撤，瞬时关系被拉满'
  }

  let effects = '保留动作残影、速度拖尾与空气震动'
  if (cleanedDesc.includes('120fps')) {
    effects = '120fps 升格强化动作分解，速度线与残影更清晰'
  } else if (cleanedDesc.includes('频闪')) {
    effects = '频闪照明配合电火花，画面节奏被切成断续爆点'
  } else if (cleanedDesc.includes('重影')) {
    effects = '撞击瞬间出现重影与镜头震动，制造强烈转场感'
  } else if (cleanedDesc.includes('定格')) {
    effects = '极度抖动后突然定格 0.5 秒，形成终结帧冲击'
  }

  return {
    subject_motion: {
      subject: subject || '角色主体',
      action: action || primary,
      displacement: displacement || '围绕主体进行近身攻防位移'
    },
    environment_mood: {
      location,
      weather,
      color,
      mood
    },
    lighting_camera: {
      movement: shot.movement ? `${shot.movement}，保持战斗贴身压迫感` : '',
      lightSource,
      shotType
    },
    time_evolution: {
      stateChange,
      effects
    }
  }
}

// 将五维数据转换为生成提示词的字符串
export function dimensionToString(dimension: Record<string, string>): string {
  return Object.values(dimension)
    .filter(v => v && v.trim())
    .join('，')
}
