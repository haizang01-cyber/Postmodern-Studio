/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Film, 
  Layers, 
  Database, 
  Palette, 
  Play, 
  ChevronRight, 
  Search,
  Box,
  User,
  Map,
  Cpu,
  Upload,
  FileText,
  Clock,
  Trash2,
  Plus,
  Wand2,
  Check,
  Sparkles,
  Gauge
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// 五维提示词系统
import type { FiveDimensions, Platform, GeneratedPrompt } from '@/types/prompt';
import { createEmptyDimensions, extractDimensionsFromShot } from '@/constants/dimensions';
import { promptEngine } from '@/lib/prompt-engine';
import DimensionPanel from '@/lib/components/prompt-system/DimensionPanel';
import PlatformSelector from '@/lib/components/prompt-system/PlatformSelector';
import PromptPreview from '@/lib/components/prompt-system/PromptPreview';
import wkwMain from '@/assets/style-frames/wkw-main.svg';
import wkwAlt from '@/assets/style-frames/wkw-alt.svg';
import wesMain from '@/assets/style-frames/wes-main.svg';
import wesAlt from '@/assets/style-frames/wes-alt.svg';
import vnvMain from '@/assets/style-frames/vnv-main.svg';
import vnvAlt from '@/assets/style-frames/vnv-alt.svg';
import zhangMain from '@/assets/style-frames/zhang-main.svg';
import zhangAlt from '@/assets/style-frames/zhang-alt.svg';
import konMain from '@/assets/style-frames/kon-main.svg';
import konAlt from '@/assets/style-frames/kon-alt.svg';
import shinkaiMain from '@/assets/style-frames/shinkai-main.svg';
import shinkaiAlt from '@/assets/style-frames/shinkai-alt.svg';
import otomoMain from '@/assets/style-frames/otomo-main.svg';
import otomoAlt from '@/assets/style-frames/otomo-alt.svg';
import mappaMain from '@/assets/style-frames/mappa-main.svg';
import mappaAlt from '@/assets/style-frames/mappa-alt.svg';
import nolanMain from '@/assets/style-frames/nolan-main.svg';
import nolanAlt from '@/assets/style-frames/nolan-alt.svg';
import tarantinoMain from '@/assets/style-frames/tarantino-main.svg';
import tarantinoAlt from '@/assets/style-frames/tarantino-alt.svg';
import fengPortrait from '@/assets/yiren/characters/fengbaobao-portrait.png';
import fengTurnaround from '@/assets/yiren/characters/fengbaobao-turnaround.png';
import zhangPortrait from '@/assets/yiren/characters/zhangchulan-portrait.png';
import zhangTurnaround from '@/assets/yiren/characters/zhangchulan-turnaround.png';
import laoPortrait from '@/assets/yiren/characters/laomeng-portrait.png';
import laoTurnaround from '@/assets/yiren/characters/laomeng-turnaround.png';
import chenPortrait from '@/assets/yiren/characters/chenduo-portrait.png';
import chenTurnaround from '@/assets/yiren/characters/chenduo-turnaround.png';
import courtyardMaster from '@/assets/yiren/scenes/courtyard-master.png';
import courtyardClose from '@/assets/yiren/scenes/courtyard-close.png';
import courtyardMulti from '@/assets/yiren/scenes/courtyard-multi.png';
import gangbenSheet from '@/assets/yiren/props/gangben-001-sheet.png';

/// --- Types ---

type Tab = 'home' | 'project' | 'import' | 'script' | 'assets' | 'styles';

interface Script {
  id: string;
  name: string;
  uploadTime: string;
  status: 'pending' | 'splitting' | 'completed' | 'failed';
  content: string;
  acts: Act[];
  characters: string[];
  locations: string[];
  props: string[];
  processingPhase?: 'idle' | 'reading' | 'extracting_assets' | 'building_index' | 'decomposing' | 'ready';
}

type ScriptPrepPhase = 'indexing' | 'scene_linking' | 'shot_decomposing' | 'intent_mapping' | 'ready';

interface StyleTemplate {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  gallery: string[];
  palette: string[];
  mood: string[];
  lighting: string[];
  cameraLanguage: string[];
  composition: string[];
  texture: string[];
  promptSeed: string;
  aiDirection: string;
}

interface CharacterAsset {
  id: string;
  name: string;
  portrait: string;
  turnaround: string;
  project: string;
}

interface SceneAsset {
  id: string;
  name: string;
  views: string[];
  project: string;
}

interface PropAsset {
  id: string;
  name: string;
  image: string;
  project: string;
  note: string;
}

interface Shot {
  id: string;
  title: string;
  description: string;
  image: string;
  // 专业属性
  lens: string;         // 镜头型号 (如: 24mm Wide)
  shotSize: string;     // 景别 (如: 全景, 特写)
  movement: string;     // 镜头运动 (如: 持续环绕 360°)
  angle: string;        // 角度 (如: 仰, 平)
  dialogue?: string;    // 对白/台词
  sfx?: string;         // 音效
  duration: number;     // 预计时长 (s)
  fullPrompt?: string;  // 镜头完整提示词
}

interface Scene {
  id: string;
  title: string;
  location: string;
  interiorExterior: '内景' | '外景';
  act: string;
  shots: Shot[];
  narrativePrompt?: string; // 叙事化提示词
  integratedPrompt?: string; // 一场提示词
}

interface Act {
  id: string;
  title: string;
  scenes: Scene[];
}

// --- Constants ---

const MOCK_SCRIPTS: Script[] = [
  {
    id: 'script-1',
    name: '异人之下：刃斩碧蛊',
    uploadTime: '2026-03-12 14:30',
    status: 'completed',
    content: '车厢内的空气仿佛凝固了。冯宝宝根本没有理会一旁压低嗓音的张楚岚，她那双标志性的、清澈却空洞的眸子，犹如两口不见底的古井，直勾勾地穿透车窗，死死锁定在杂草丛生的破败院落深处。突然，她挺翘的鼻尖微微翕动了两下，仿佛捕捉到了空气中某种极其细微的危险气味。话音刚落，院落深处异变陡生，一股浓烈到令人作呕的墨绿色炁流轰然冲天而起，蛊毒风暴席卷而出。冯宝宝提刀切入战场，陈朵自阴影深处现身，整场对峙在废弃院落中迅速升级。',
    characters: ['冯宝宝', '陈朵', '张楚岚', '老孟'],
    locations: ['梅金凤住所 · 废弃院落'],
    props: ['冈本零零一'],
    processingPhase: 'ready',
    acts: [
      {
        id: 'act-3',
        title: '第三幕：强强碰撞',
        scenes: [
          {
            id: 'sce-7',
            title: '场景7',
            location: '梅金凤住所 废弃的院落',
            interiorExterior: '外景',
            act: '第三幕：强强碰撞',
            shots: [
              { 
                id: 'SH-1', 
                title: '镜头1：环绕起步', 
                description: '陈朵右手虚抬，三条散发荧光绿边光的毒蛇从地面猛然弹起。形成包围圈的起始点。', 
                image: courtyardMaster,
                lens: '24mm Wide',
                shotSize: '全景',
                movement: '环绕起步',
                angle: '平',
                sfx: '毒蛇跃起的空气摩擦声（低沉）',
                duration: 1.5
              },
              { 
                id: 'SH-2', 
                title: '镜头2：持续环绕', 
                description: '【120fps 升格】三条毒蛇在空中划出弧线绞杀。宝宝双脚离地，身体如游鱼般诡异扭转，蛇头擦着她的腰线掠过，形成动态三角构图。', 
                image: courtyardMaster,
                lens: '24mm Wide',
                shotSize: '全景',
                movement: '持续环绕 (360°轨迹)',
                angle: '仰',
                dialogue: '冯宝宝：（慢速低语）张楚岚说了……',
                sfx: '咚——咚——（重低音心跳声）',
                duration: 3
              },
              { 
                id: 'SH-3', 
                title: '镜头3：环绕侧方', 
                description: '宝宝在空中扭转后的半身特写。由于广角近距离，背景流线感极强。她单手开始向后蓄力。', 
                image: courtyardClose,
                lens: '24mm Wide',
                shotSize: '中景',
                movement: '环绕至侧方 (加速)',
                angle: '平',
                dialogue: '冯宝宝：……要把你逮回去。',
                sfx: '气流极低频的轰鸣声 (Sub-bass)',
                duration: 2
              },
              { 
                id: 'SH-4', 
                title: '镜头4：环绕正面', 
                description: '宝宝手掌中心爆发出刺眼白色冷光。炁体将周围的荧光绿蛇影冲散，画面张力达到顶峰。', 
                image: courtyardMaster,
                lens: '24mm Wide',
                shotSize: '全景',
                movement: '环绕至正面',
                angle: '仰',
                dialogue: '冯宝宝：阿威十八式——',
                sfx: '炁团凝聚的电流激荡声',
                duration: 2.5
              },
              { 
                id: 'SH-5', 
                title: '镜头5：俯冲撞击', 
                description: '宝宝一掌直接对着镜头轰出。白光瞬间占满全屏，产生冲击波转场效果，画面由于震动产生重影。', 
                image: courtyardClose,
                lens: '24mm Wide',
                shotSize: '特写',
                movement: '俯冲/直撞镜头',
                angle: '仰',
                dialogue: '冯宝宝：中出！',
                sfx: '砰！（音量峰值，随后瞬静）',
                duration: 1
              }
            ]
          },
          {
            id: 'sce-8',
            title: '场景8',
            location: '梅金凤住所 废弃的院落',
            interiorExterior: '外景',
            act: '第三幕：强强碰撞',
            shots: [
              { 
                id: 'SH-6', 
                title: '镜头6：炁盾碰撞', 
                description: '【碰撞中心】宝宝的掌风撞击在陈朵的墨绿色炁盾上。画面边缘被虚化的毒障包裹，交界处迸发强烈的电火花（频闪照明）。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '剧烈抖动',
                angle: '平',
                dialogue: '老孟(OS)：（焦急）别打了！',
                sfx: '玻璃震碎的轰鸣声',
                duration: 1
              },
              { 
                id: 'SH-7', 
                title: '镜头7：刀尖划面', 
                description: '【局部逻辑】炁盾碎裂的一瞬，冯宝宝手中的菜刀寒光一闪。刀尖从陈朵鼻尖 1cm 处划过，带出一串破碎的绿色残影。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '甩动(Whip)',
                angle: '平',
                sfx: '铿！金属划过空气的锐利声',
                duration: 1.2
              },
              { 
                id: 'SH-8', 
                title: '镜头8：后仰避刀', 
                description: '【身体反应】陈朵大幅度后仰成桥形，墨绿色长发随风向后拉扯。85mm 的浅景深让她的面部在一片朦胧中瞬间清晰。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '中景',
                movement: '极速拉进',
                angle: '平',
                dialogue: '老孟(OS)：那蛊毒碰不得啊！',
                sfx: '沉重的衣服摩擦声',
                duration: 1.5
              },
              { 
                id: 'SH-9', 
                title: '镜头9：腿部交锋', 
                description: '【腿部交锋】陈朵单手撑地，一记鞭腿从斜下方抽出。画面对准她的脚背与宝宝的小臂格挡瞬间，肌肉碰撞产生剧烈颤动。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '手持跟踪',
                angle: '平',
                sfx: '砰！（沉闷的肉体撞击声）',
                duration: 1.5
              },
              { 
                id: 'SH-10', 
                title: '镜头10：裤腿划破', 
                description: '【细节损毁】宝宝的刀刃反手一旋，划破了陈朵的裤腿。布料撕裂，内部散出的黑色蛊毒雾气瞬间遮挡镜头。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '乱序抖动',
                angle: '平',
                sfx: '嘶啦——（布料撕裂声）',
                duration: 1.8
              },
              { 
                id: 'SH-11', 
                title: '镜头11：浓雾对峙', 
                description: '【压抑对峙】浓雾中只看见两人频繁出招的虚影。每一次碰撞都伴随一次频闪冷光，照亮宝宝毫无波澜的双眼。', 
                image: courtyardMulti,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '变焦拉伸',
                angle: '平',
                sfx: '密集的金石交接声（类似机枪射击节奏）',
                duration: 2
              },
              { 
                id: 'SH-12', 
                title: '镜头12：毒障爆开', 
                description: '【环境爆发】中心处由于两人交手气劲太大，墨绿色毒障呈环形向四周疯狂爆开。', 
                image: courtyardMaster,
                lens: '85mm Prime',
                shotSize: '全景',
                movement: '定镜头',
                angle: '平',
                sfx: '轰——（BGM推向最高潮）',
                duration: 1.5
              },
              { 
                id: 'SH-13', 
                title: '镜头13：终结瞬间', 
                description: '【终结瞬间】宝宝的手指尖距离陈朵的眼球仅毫厘。画面在极度的抖动中突然定格 0.5s。', 
                image: courtyardClose,
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '震动后静止',
                angle: '平',
                sfx: 'BGM骤停',
                duration: 1.5
              }
            ]
          },
          {
            id: 'sce-9',
            title: '场景9：毒雾散尽',
            location: '梅金凤住所 废弃的院落',
            interiorExterior: '外景',
            act: '第四幕：尘埃落定',
            shots: [
              { 
                id: 'SH-14', 
                title: '镜头14：毒雾散尽', 
                description: '画面中心，墨绿毒雾被膝撞的余威震开，呈环形向四周溃散。中心处露出两个对峙的身影。', 
                image: courtyardMaster,
                lens: '24mm Wide',
                shotSize: '全景',
                movement: '定镜头',
                angle: '平',
                sfx: '呼——轰！（低频爆炸残响）',
                duration: 3
              },
              { 
                id: 'SH-15', 
                title: '镜头15：居中压制', 
                description: '【居中对称】顶光（月光）落下。冯宝宝左手反锁陈朵，右手菜刀斜架其颈部。画面极度静止。', 
                image: courtyardMaster,
                lens: '24mm Wide',
                shotSize: '全景',
                movement: '定镜头',
                angle: '平',
                dialogue: '【冯宝宝】（四川口音，冷淡平稳）：搞定。',
                sfx: '万籁俱寂，只有风声',
                duration: 5
              }
            ]
          },
          {
            id: 'sce-10',
            title: '场景10：近身对峙',
            location: '梅金凤住所 废弃的院落',
            interiorExterior: '外景',
            act: '第四幕：尘埃落定',
            shots: [
              { 
                id: 'SH-16', 
                title: '镜头16：刀锋贴颈', 
                description: '焦点锁定宝宝。她脑袋微微歪向一侧，头发凌乱，眼神空洞得理直气壮。刀刃贴在陈朵苍白的脖子上。', 
                image: courtyardClose,
                lens: '50mm Prime',
                shotSize: '近景',
                movement: '剧烈抖动',
                angle: '平',
                dialogue: '【冯宝宝】（四川口音，嫌弃地）：你弄出来滴这些虫子，好烦人。',
                sfx: '金属贴合皮肤的细微摩擦声',
                duration: 4
              },
              { 
                id: 'SH-17', 
                title: '镜头17：困惑抬眼', 
                description: '焦点略微后移至陈朵。她眼神死寂，像一具没有灵魂的木偶，微微抬头看向宝宝，充满困惑。', 
                image: courtyardClose,
                lens: '50mm Prime',
                shotSize: '近景',
                movement: '剧烈抖动',
                angle: '平',
                dialogue: '【冯宝宝】（四川口音，肯定句）：现在，你被我逮到咯。',
                sfx: '',
                duration: 4
              },
              { 
                id: 'SH-18', 
                title: '镜头18：迷惘发问', 
                description: '焦点转移。陈朵看着刀刃反射的月光，视线缓缓上移，对准宝宝那双没有波澜的眼睛。远景处张楚岚身影逐渐清晰。', 
                image: courtyardClose,
                lens: '50mm Prime',
                shotSize: '近景',
                movement: '定镜头',
                angle: '平',
                dialogue: '【陈朵】（普通话，轻声迷茫）：……你吸了我的毒，为什么没事？',
                sfx: '极其轻微的喘息声',
                duration: 4
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'script-2',
    name: '潮汐尽头·第一稿.pdf',
    uploadTime: '2026-03-10 09:15',
    status: 'completed',
    content: '近未来沿海城市，海平面在十年内持续上涨。退役声呐工程师梁朔在一座即将被废弃的潮汐发电站里，意外接收到一组来自海底断层深处的重复脉冲信号。市政当局准备关闭发电站并整体撤离居民，而梁朔坚信这组信号与二十年前失踪的深潜实验有关。随着调查深入，发电站、海底观测井和整座城市的防潮系统之间逐渐暴露出一条被长期隐瞒的工程链路。',
    characters: ['梁朔', '周遥', '顾闻山', '沈玥'],
    locations: ['潮汐发电站主控室', '海堤步道', '海底观测井'],
    props: ['便携声呐终端', '防潮闸门钥匙', '潜水头盔'],
    processingPhase: 'ready',
    acts: [
      {
        id: 'act-1-tide',
        title: '第一幕：异常回波',
        scenes: [
          {
            id: 'scene-tide-1',
            title: '场景1：潮汐发电站 主控室',
            location: '潮汐发电站主控室',
            interiorExterior: '内景',
            act: '第一幕：异常回波',
            shots: [
              {
                id: 'TD-1',
                title: '镜头1：控制台苏醒',
                description: '凌晨四点，封存状态的控制台在无人值守时自行亮起，一排老旧示波器缓慢跳动出异常脉冲。',
                image: 'https://picsum.photos/seed/tide1/600/400',
                lens: '35mm Prime',
                shotSize: '中景',
                movement: '缓慢推进',
                angle: '平',
                sfx: '低频电流嗡鸣与海水拍击混响',
                duration: 2.4
              },
              {
                id: 'TD-2',
                title: '镜头2：回波映脸',
                description: '梁朔靠近示波器，蓝绿色光线在他脸上快速闪动，像海面反光一样不稳定。',
                image: 'https://picsum.photos/seed/tide2/600/400',
                lens: '85mm Prime',
                shotSize: '特写',
                movement: '轻微前探',
                angle: '平',
                dialogue: '梁朔：这个频率，不可能还在。',
                sfx: '示波器脉冲声与潮汐泵远处共振',
                duration: 1.8
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'script-3',
    name: '白鹭旅馆·人物小传整编.docx',
    uploadTime: '2026-03-08 16:45',
    status: 'pending',
    content: '南方旧城改造前夜，一家即将停业的老旅馆在连续暴雨中重新迎来几位彼此并不陌生的住客：一名回乡处理遗产的纪录片导演、一位多年未露面的失踪案证人、一名正在调查土地收购链条的记者，以及一位始终不肯离开的前台阿姨。旅馆墙体里隐藏的旧录音、停摆多年的电梯和一封被反复转寄的信件，逐步把所有人重新拉回十七年前的白鹭失踪案。',
    characters: ['纪录片导演', '失踪案证人', '调查记者', '前台阿姨'],
    locations: ['白鹭旅馆前台', '旧式电梯间', '顶层走廊'],
    props: ['旧录音带', '信件', '房卡', '楼层总钥匙'],
    processingPhase: 'idle',
    acts: []
  }
];

const STYLES: StyleTemplate[] = [
  {
    id: 'zhang',
    name: '张艺谋',
    subtitle: '仪式性色彩与东方构图',
    description: '参考张艺谋经典剧照中的仪式感：大片留白、单色冲击、人物与空间形成书法般的关系。红、黑、白之间的强烈秩序让画面具有典礼般的庄重。',
    image: zhangMain,
    gallery: [zhangMain, zhangAlt],
    palette: ['#C73225', '#F6ECDC', '#1A1A1A', '#8F2118'],
    mood: ['仪式感', '肃穆', '东方诗性', '压抑张力'],
    lighting: ['高反差平面光', '单色强调', '低环境杂讯', '留白中的局部高亮'],
    cameraLanguage: ['静态凝视', '缓慢横移', '大场面定镜', '人物嵌入几何空间'],
    composition: ['留白压缩', '水平展开', '单色块主导', '人物像书法点睛'],
    texture: ['丝绸般平整表面', '宣纸式留白', '低噪纯净色面', '强对比边界'],
    promptSeed: 'ceremonial red and black composition, vast negative space, solitary figure embedded in structured eastern geometry, disciplined color blocking, zhang yimou inspired abstract cinematic still',
    aiDirection: '参考张艺谋剧照里的仪式性与色块控制，不要变成普通国风插画；避免廉价水墨滤镜和花哨装饰。'
  },
  {
    id: 'wkw',
    name: '王家卫',
    subtitle: '都市霓虹情绪电影',
    description: '参考王家卫经典室内夜景剧照的状态：狭长走廊、门框切割、玻璃反射、红绿混色与钨丝灯并置。人物常被压缩在局促空间里，情绪像空气中的湿气一样悬而未落。',
    image: wkwMain,
    gallery: [wkwMain, wkwAlt],
    palette: ['#D94E36', '#2CB08F', '#F0D4A2', '#0C171D'],
    mood: ['暧昧拉扯', '都市迟滞', '潮湿夜色', '欲言又止'],
    lighting: ['红绿混色霓虹', '钨丝灯暖斑', '潮湿地面反光', '低照度室内边光'],
    cameraLanguage: ['贴面近景', '缓慢横移', '压缩中景', '走廊尽头凝视'],
    composition: ['门框切割', '玻璃反射', '狭窄走廊纵深', '人物被空间夹住'],
    texture: ['胶片颗粒', '轻微拖影', '雨痕玻璃', '低照度色彩污染'],
    promptSeed: 'narrow corridor at night, red and green mixed neon with tungsten practical light, reflective glass, humid atmosphere, isolated figure in a cramped frame, intimate melancholy, wong kar-wai inspired abstract cinematic still',
    aiDirection: '高度参考经典夜景剧照语法，但不要直接复刻具体演员或具体镜头；避免商业广告感、避免过干净 CG、避免过度锐化皮肤。'
  },
  {
    id: 'kon',
    name: '今敏',
    subtitle: '梦境与现实交错的切片',
    description: '参考今敏作品中最有辨识度的剧照状态：空间突然接缝、现实与舞台、房间与城市在同一画面里互相穿插，像意识被切成并列的图层。',
    image: konMain,
    gallery: [konMain, konAlt],
    palette: ['#2F69D8', '#FF7C57', '#F5BF6D', '#112034'],
    mood: ['不安', '错位感', '梦境穿插', '意识分层'],
    lighting: ['舞台式高亮', '非自然色块照明', '梦境切换高对比', '空间间断光'],
    cameraLanguage: ['硬切感视角', '并置空间观看', '突然的近景侵入', '画面层叠'],
    composition: ['多空间拼接', '现实与幻觉并置', '平面与纵深冲突', '视觉断层'],
    texture: ['动画平面色块', '清晰边界', '不真实空间衔接', '梦境式过渡'],
    promptSeed: 'layered dream spaces colliding with reality, abrupt architectural transitions, bold animation color blocks, psychological instability, satoshi kon inspired abstract cinematic still',
    aiDirection: '重点参考今敏剧照里的空间错接和意识断裂，不要做成普通日漫海报；避免可爱化和安全的青春动画语法。'
  },
  {
    id: 'wes',
    name: '韦斯安德森',
    subtitle: '对称构图的复古童话',
    description: '参考韦斯安德森经典剧照的静态陈列感：绝对中心轴、平视舞台空间、糖果色背景、被精确摆放的道具和角色。画面不是“好看”，而是像被设计过的故事剖面图。',
    image: wesMain,
    gallery: [wesMain, wesAlt],
    palette: ['#D7745B', '#F4DFBF', '#9AB1A1', '#E8C49C'],
    mood: ['冷面幽默', '秩序感', '复古童话', '被控制的浪漫'],
    lighting: ['均匀正面柔光', '低反差布景光', '高完整度色彩照明', '展陈式空间亮度'],
    cameraLanguage: ['平视定镜', '水平推拉', '章回式切换', '像舞台剖面一样观看'],
    composition: ['绝对中心轴', '严格对称', '重复矩形结构', '人物像被摆放进去'],
    texture: ['粉蜡笔色块', '纸本布景感', '干净细颗粒', '平整而设计感强的表面'],
    promptSeed: 'perfectly symmetrical storybook interior, centered figure, pastel architectural planes, prop arrangement with deadpan humor, flat theatrical perspective, wes anderson inspired abstract cinematic still',
    aiDirection: '高度参考经典剧照的对称与平视结构，不要变成普通插画海报；避免手持混乱、避免写实脏乱、避免强烈霓虹污染。'
  },
  {
    id: 'shinkai',
    name: '新海诚',
    subtitle: '清透天空与青春距离感',
    description: '参考新海诚剧照最典型的状态：巨大的天空、清透空气、逆光云层和人物之间的遥远距离。画面常在温柔明亮里藏着时间和错过。',
    image: shinkaiMain,
    gallery: [shinkaiMain, shinkaiAlt],
    palette: ['#79BFFF', '#9FD9FF', '#F7D7AB', '#325078'],
    mood: ['清澈', '青春悸动', '距离感', '温柔失落'],
    lighting: ['高空散射光', '日落边缘暖光', '清透逆光云层', '低污染空气感'],
    cameraLanguage: ['远景凝视', '抬头看天', '环境比人物更大', '慢速情绪镜头'],
    composition: ['天空占主导', '人物在边缘', '斜线云轨', '遥远地平线'],
    texture: ['清透色彩层次', '发光云边', '干净空气颗粒', '轻柔动画高光'],
    promptSeed: 'vast luminous sky, tiny human figures under clean clouds, sunset rim light, transparent atmosphere, adolescent longing, makoto shinkai inspired abstract cinematic still',
    aiDirection: '参考新海诚剧照里的空气感和天空体量，不要变成普通动漫壁纸；避免过多元素堆叠和俗艳滤镜。'
  },
  {
    id: 'otomo',
    name: '大友克洋',
    subtitle: '工业赛博与城市警报感',
    description: '参考大友克洋剧照里的城市压迫：机械线缆、警示红、蓝色工业光与混乱的都市能量。画面像随时会失控，带着硬金属的粗暴质感。',
    image: otomoMain,
    gallery: [otomoMain, otomoAlt],
    palette: ['#E03A32', '#22B8D5', '#1B2229', '#0F1317'],
    mood: ['警报感', '工业压迫', '暴走边缘', '城市失控'],
    lighting: ['工业冷光', '警报红频闪', '霓虹线路光', '低环境自然光'],
    cameraLanguage: ['高速平移感', '城市观察视角', '机械细部切入', '失控前夜的凝视'],
    composition: ['线缆横穿', '城市层叠', '红蓝冲突', '机械体量压住人物'],
    texture: ['金属粗粝感', '脏污工业表面', '赛博警示线', '高能量噪声'],
    promptSeed: 'industrial cyberpunk city under alert lights, red warning glow against cyan machinery, dense wires and urban pressure, katsuhiro otomo inspired abstract cinematic still',
    aiDirection: '参考大友克洋剧照里的工业失控感，不要做成现代游戏 UI 风赛博朋克；避免过于光滑的未来城市。'
  },
  {
    id: 'mappa',
    name: 'MAPPA',
    subtitle: '高张力战斗切面',
    description: '参考 MAPPA 战斗剧照里的瞬间张力：斜线冲击、速度线、对撞前后的静止一帧。画面像是爆发中的关键帧，被强行冻结在最高张力点。',
    image: mappaMain,
    gallery: [mappaMain, mappaAlt],
    palette: ['#FFFFFF', '#FF9A30', '#FF4D42', '#11161B'],
    mood: ['高张力', '紧绷', '冲突瞬间', '爆发前夜'],
    lighting: ['硬边高光', '冲击火花光', '战斗逆光', '局部爆点照明'],
    cameraLanguage: ['斜线构图', '瞬时冻结', '高速切入', '动作峰值帧'],
    composition: ['对角线主导', '冲击点集中', '速度线穿画面', '人物被力线牵引'],
    texture: ['动画关键帧感', '硬朗边缘', '火花粒子', '高反差阴影'],
    promptSeed: 'high tension combat still, diagonal force lines, explosive impact frame frozen at peak movement, bright slash highlights, MAPPA inspired abstract battle still',
    aiDirection: '参考 MAPPA 战斗剧照的斜线和冲击点，不要做成普通热血海报；避免平庸站姿和无张力动作。'
  },
  {
    id: 'villeneuve',
    name: '维伦纽瓦',
    subtitle: '宏大孤寂的未来史诗',
    description: '参考维伦纽瓦剧照里最重要的状态：巨物、空旷、逆光、静默。无论是沙漠、飞行器还是冷灰建筑，人物都被压缩成尺度参照物，画面本身就带有命运感和沉默的重量。',
    image: vnvMain,
    gallery: [vnvMain, vnvAlt],
    palette: ['#C79F67', '#9D7445', '#2D2018', '#D9D3C5'],
    mood: ['宏大压迫', '冷峻', '宿命感', '宇宙孤独'],
    lighting: ['逆光剪影', '尘埃中的体积光', '低饱和自然漫反射', '极简冷白高光'],
    cameraLanguage: ['稳重推进', '超大远景', '极慢移动', '让空间自己说话'],
    composition: ['巨物压顶', '地平线切割', '单体几何体主宰画面', '人物只是尺度标尺'],
    texture: ['风沙颗粒', '金属与岩石的粗粝面', '低饱和胶片质感', '空气厚度'],
    promptSeed: 'colossal sci-fi monolith, lone human as scale reference, backlit dust atmosphere, low-saturation epic silence, monumental horizon, denis villeneuve inspired abstract cinematic still',
    aiDirection: '高度参考剧照里的尺度与静默，不要变成花哨科幻海报；避免霓虹赛博味、避免漫画化夸张、避免轻飘的商业视觉。'
  },
  {
    id: 'nolan',
    name: '诺兰',
    subtitle: '钢灰现实主义与时间压力',
    description: '参考诺兰剧照里的现实尺度感：钢灰色、金属中性色、建筑秩序与人物决断感。画面总带着“正在倒计时”的紧迫与空间逻辑的重量。',
    image: nolanMain,
    gallery: [nolanMain, nolanAlt],
    palette: ['#D7D0C5', '#8C755C', '#1A2029', '#10141A'],
    mood: ['紧迫', '冷静', '现实主义', '时间压力'],
    lighting: ['自然高反差', '中性色金属反光', '低饱和天空光', '局部冷白高光'],
    cameraLanguage: ['稳重推进', '现实空间跟随', '大体量镜头', '逻辑清晰的观看方式'],
    composition: ['垂直建筑秩序', '人物居中或单体突出', '金属灰层次', '空间逻辑严整'],
    texture: ['IMAX式清晰度', '金属表面', '低饱和胶片颗粒', '现实城市质感'],
    promptSeed: 'realist monumental architecture, steel-gray palette, large-scale practical space, human under time pressure, christopher nolan inspired abstract cinematic still',
    aiDirection: '参考诺兰剧照的现实尺度与时间压力，不要做成科幻概念海报；避免花哨霓虹和过度幻想感。'
  },
  {
    id: 'tarantino',
    name: '昆汀',
    subtitle: '复古张力与暴力前夜',
    description: '参考昆汀剧照最有魅力的状态：高饱和复古色、对峙前的空间静止感、像空气已经烧起来但动作还没发生。画面总是在“马上要出事”的边缘。',
    image: tarantinoMain,
    gallery: [tarantinoMain, tarantinoAlt],
    palette: ['#E38B3C', '#B62F25', '#432820', '#17110F'],
    mood: ['对峙', '复古热度', '危险幽默', '暴力前夜'],
    lighting: ['暖色实景光', '高饱和复古打光', '酒吧式局部高亮', '低照度环境底色'],
    cameraLanguage: ['对峙式中景', '拉长的等待', '低机位威压', '突然切进动作'],
    composition: ['空间对峙', '色块对撞', '人物像在舞台中央', '高张力静止'],
    texture: ['grindhouse 颗粒', '复古暖色污染', '旧胶片脏感', '热空气般的色彩振动'],
    promptSeed: 'retro saturated standoff interior, warm grindhouse palette, tension before violence, theatrical blocking, quentin tarantino inspired abstract cinematic still',
    aiDirection: '参考昆汀剧照里的“暴力发生前的停顿”，不要做成普通复古海报；避免轻飘装饰感，强调空间对峙。'
  }
];

const YIREN_CHARACTERS: CharacterAsset[] = [
  { id: 'fengbaobao', name: '冯宝宝', portrait: fengPortrait, turnaround: fengTurnaround, project: '异人之下：刃斩碧蛊' },
  { id: 'zhangchulan', name: '张楚岚', portrait: zhangPortrait, turnaround: zhangTurnaround, project: '异人之下：刃斩碧蛊' },
  { id: 'laomeng', name: '老孟', portrait: laoPortrait, turnaround: laoTurnaround, project: '异人之下：刃斩碧蛊' },
  { id: 'chenduo', name: '陈朵', portrait: chenPortrait, turnaround: chenTurnaround, project: '异人之下：刃斩碧蛊' }
];

const YIREN_SCENES: SceneAsset[] = [
  {
    id: 'courtyard',
    name: '梅金凤住所 · 废弃院落',
    views: [courtyardMaster, courtyardClose, courtyardMulti],
    project: '异人之下：刃斩碧蛊'
  }
];

const YIREN_PROPS: PropAsset[] = [
  {
    id: 'gangben-001',
    name: '冈本零零一',
    image: gangbenSheet,
    project: '异人之下：刃斩碧蛊',
    note: '拼合三视图'
  }
];

const YIREN_SCRIPT_TEXT = '车厢内的空气仿佛凝固了。冯宝宝根本没有理会一旁压低嗓音的张楚岚，她那双标志性的、清澈却空洞的眸子，犹如两口不见底的古井，直勾勾地穿透车窗，死死锁定在杂草丛生的破败院落深处。突然，她挺翘的鼻尖微微翕动了两下，仿佛捕捉到了空气中某种极其细微的危险气味。话音刚落，院落深处异变陡生，一股浓烈到令人作呕的墨绿色炁流轰然冲天而起，蛊毒风暴席卷而出。冯宝宝提刀切入战场，陈朵自阴影深处现身，整场对峙在废弃院落中迅速升级。';

const ASSETS = Array.from({ length: 12 }, (_, i) => ({
  id: `ASSET_00${i + 1}`,
  image: `https://picsum.photos/seed/as${i + 1}/200/150`
}));

const TAB_META = [
  { id: 'home', label: '首页', sub: 'Home', icon: Film },
  { id: 'project', label: '项目', sub: 'Project Overview', icon: FileText },
  { id: 'script', label: '镜头工作台', sub: 'Scene Lab', icon: Layers },
  { id: 'assets', label: '资产', sub: 'Production Assets', icon: Database },
  { id: 'styles', label: '风格', sub: 'Visual Language', icon: Palette },
] as const;

// --- Components ---

const Panel = ({ title, children, className = "", headerAction }: { title: string, children: React.ReactNode, className?: string, headerAction?: React.ReactNode }) => (
  <div className={`glass-panel flex flex-col overflow-hidden rounded-[24px] ${className}`}>
    <div className="flex items-center justify-between border-b border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] px-5 py-4">
      <h3 className="panel-title text-[10px] font-semibold uppercase text-[#a7b4cd]">{title}</h3>
      {headerAction}
    </div>
    <div className="flex-1 overflow-auto">
      {children}
    </div>
  </div>
);

const PropertyTag = ({ label, value, color = "bg-[rgba(133,169,255,0.14)] text-[#d9e5ff]" }: { label?: string, value: string, color?: string }) => (
  <div className="flex items-center gap-2">
    {label && <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8f9db7]">{label}</span>}
    <span className={`rounded-full border border-current/20 px-2.5 py-1 text-[10px] font-medium ${color}`}>
      {value}
    </span>
  </div>
);

const applyStyleToDimensions = (base: FiveDimensions, style: StyleTemplate): FiveDimensions => ({
  ...base,
  environment_mood: {
    ...base.environment_mood,
    color: style.palette.slice(0, 3).join(' / '),
    mood: style.mood.slice(0, 3).join('，')
  },
  lighting_camera: {
    ...base.lighting_camera,
    lightSource: style.lighting.slice(0, 2).join('，')
  },
  aesthetics_render: {
    ...base.aesthetics_render,
    style: `${style.name} / ${style.subtitle}`,
    renderer: style.cameraLanguage.slice(0, 2).join('，'),
    filmLook: style.texture.slice(0, 2).join('，')
  }
});

let stageAudioContext: AudioContext | null = null;

const playStageChime = (variant: 'stage' | 'detail' = 'stage') => {
  if (typeof window === 'undefined') return;

  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    if (!stageAudioContext) {
      stageAudioContext = new AudioCtx();
    }

    const ctx = stageAudioContext;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.connect(ctx.destination);

    const baseVolume = variant === 'stage' ? 0.024 : 0.014;
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(baseVolume, now + 0.01);
    master.gain.exponentialRampToValueAtTime(0.0001, now + (variant === 'stage' ? 0.42 : 0.28));

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const delay = ctx.createDelay();
    const feedback = ctx.createGain();
    const wet = ctx.createGain();

    oscA.type = 'triangle';
    oscB.type = 'sine';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(variant === 'stage' ? 1200 : 1450, now);
    filter.Q.setValueAtTime(0.4, now);

    delay.delayTime.setValueAtTime(variant === 'stage' ? 0.09 : 0.07, now);
    feedback.gain.setValueAtTime(variant === 'stage' ? 0.22 : 0.16, now);
    wet.gain.setValueAtTime(variant === 'stage' ? 0.18 : 0.12, now);

    const startFreq = variant === 'stage' ? 420 : 560;
    const endFreq = variant === 'stage' ? 760 : 920;

    oscA.frequency.setValueAtTime(startFreq, now);
    oscA.frequency.exponentialRampToValueAtTime(endFreq, now + (variant === 'stage' ? 0.14 : 0.1));
    oscB.frequency.setValueAtTime(startFreq * 1.5, now);
    oscB.frequency.exponentialRampToValueAtTime(endFreq * 1.12, now + (variant === 'stage' ? 0.16 : 0.12));

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(master);
    filter.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(master);

    oscA.start(now);
    oscB.start(now + 0.008);
    oscA.stop(now + (variant === 'stage' ? 0.34 : 0.2));
    oscB.stop(now + (variant === 'stage' ? 0.3 : 0.18));
  } catch {
    // Ignore audio failures quietly; visual flow remains primary.
  }
};

const IMPORT_STAGES = [
  {
    id: 'reading',
    title: '读取剧本内容',
    description: '正在整理文本结构与叙事语义。'
  },
  {
    id: 'extracting_assets',
    title: '识别角色、场景与道具',
    description: '提取后续拆解所需的基础资产信息。'
  },
  {
    id: 'building_index',
    title: '建立项目资产索引',
    description: '组织角色、场景与关键道具的项目关联。'
  },
  {
    id: 'decomposing',
    title: '拆解幕、场与镜头结构',
    description: '根据叙事推进生成可继续编辑的镜头骨架。'
  },
  {
    id: 'ready',
    title: '准备进入项目概览',
    description: '项目基础结构已建立。'
  }
] as const;

const SCRIPT_PREP_STAGES: Array<{ id: ScriptPrepPhase; title: string; description: string }> = [
  {
    id: 'indexing',
    title: '重读当前项目剧本',
    description: '重新校对项目文本、角色索引与已有场景资产。'
  },
  {
    id: 'scene_linking',
    title: '关联场景与角色连续性',
    description: '将同场景上下镜头、出场人物与动作段落重新串联。'
  },
  {
    id: 'shot_decomposing',
    title: '拆解镜头骨架',
    description: '把叙事段落压缩成镜头级结构，准备进入镜头工作台。'
  },
  {
    id: 'intent_mapping',
    title: '建立镜头意图映射',
    description: '同步镜头属性、五维意图与平台输出上下文。'
  },
  {
    id: 'ready',
    title: '镜头工作台已就绪',
    description: '镜头数据已完成整理，准备进入工作台继续操作。'
  }
];

export default function App() {
  const getTabFromPath = (): Tab => {
    const path = window.location.pathname;
    if (path === '/project/import') return 'import';
    if (path === '/project') return 'project';
    if (path === '/script') return 'script';
    if (path === '/assets') return 'assets';
    if (path === '/styles') return 'styles';
    return 'home';
  };

  const [activeTab, setActiveTab] = useState<Tab>(getTabFromPath());
  const [activeStyle, setActiveStyle] = useState<string>('zhang');
  const [selectedShot, setSelectedShot] = useState<Shot | null>(null);
  const [appliedStyleId, setAppliedStyleId] = useState<string | null>(null);
  const [hasActiveProject, setHasActiveProject] = useState(false);
  const [showProjectList, setShowProjectList] = useState(false);
  const [scripts, setScripts] = useState<Script[]>(MOCK_SCRIPTS);
  const [currentScript, setCurrentScript] = useState<Script>(MOCK_SCRIPTS[0]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 五维提示词系统状态
  const [dimensions, setDimensions] = useState<FiveDimensions>(createEmptyDimensions());
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['luma', 'kling']);
  const [generatedPrompts, setGeneratedPrompts] = useState<Record<Platform, GeneratedPrompt>>({} as Record<Platform, GeneratedPrompt>);
  const [autoFilled, setAutoFilled] = useState<Partial<Record<keyof FiveDimensions, boolean>>>({});
  const [dimensionSources, setDimensionSources] = useState<Partial<Record<keyof FiveDimensions, Array<'script' | 'style'>>>>({});
  const [importProjectId, setImportProjectId] = useState<string | null>(null);
  const [scriptPrepVisible, setScriptPrepVisible] = useState(false);
  const [scriptPrepPhase, setScriptPrepPhase] = useState<ScriptPrepPhase>('indexing');
  const [preparedWorkspaceProjects, setPreparedWorkspaceProjects] = useState<string[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);
  const assetsScrollRef = useRef<HTMLDivElement>(null);
  const characterSectionRef = useRef<HTMLDivElement>(null);
  const sceneSectionRef = useRef<HTMLDivElement>(null);
  const propSectionRef = useRef<HTMLDivElement>(null);
  const scriptPrepSectionRef = useRef<HTMLElement>(null);

  const buildShotBaseState = (shot: Shot | null) => {
    if (!shot) {
      return {
        dimensions: createEmptyDimensions(),
        autoFilled: {},
        sources: {}
      };
    }

    const extracted = extractDimensionsFromShot({
      lens: shot.lens,
      shotSize: shot.shotSize,
      angle: shot.angle,
      movement: shot.movement,
      description: shot.description
    });

    const baseDimensions = createEmptyDimensions();

    if (extracted.subject_motion) {
      baseDimensions.subject_motion = { ...baseDimensions.subject_motion, ...extracted.subject_motion };
    }
    if (extracted.environment_mood) {
      baseDimensions.environment_mood = { ...baseDimensions.environment_mood, ...extracted.environment_mood };
    }
    if (extracted.lighting_camera) {
      baseDimensions.lighting_camera = { ...baseDimensions.lighting_camera, ...extracted.lighting_camera };
    }
    if (extracted.time_evolution) {
      baseDimensions.time_evolution = { ...baseDimensions.time_evolution, ...extracted.time_evolution };
    }

    return {
      dimensions: baseDimensions,
      autoFilled: {
        lighting_camera: true,
        subject_motion: Boolean(shot.description),
        environment_mood: Boolean(extracted.environment_mood?.color),
        time_evolution: Boolean(extracted.time_evolution?.stateChange)
      } as Partial<Record<keyof FiveDimensions, boolean>>,
      sources: {
        subject_motion: extracted.subject_motion ? ['script'] : [],
        environment_mood: extracted.environment_mood ? ['script'] : [],
        lighting_camera: extracted.lighting_camera ? ['script'] : [],
        time_evolution: extracted.time_evolution ? ['script'] : []
      } as Partial<Record<keyof FiveDimensions, Array<'script' | 'style'>>>
    };
  };

  const navigateTo = (tab: Tab) => {
    const pathMap: Record<Tab, string> = {
      home: '/',
      import: '/project/import',
      project: '/project',
      script: '/script',
      assets: '/assets',
      styles: '/styles'
    };
    window.history.pushState({}, '', pathMap[tab]);
    setActiveTab(tab);
  };

  useEffect(() => {
    const onPopState = () => setActiveTab(getTabFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // 监听镜头选择，自动填充五维数据
  useEffect(() => {
    if (selectedShot) {
      const baseState = buildShotBaseState(selectedShot);
      setDimensions(baseState.dimensions);
      setAutoFilled(baseState.autoFilled);
      setDimensionSources(baseState.sources);
      setAppliedStyleId(null);
    } else {
      setDimensions(createEmptyDimensions());
      setAutoFilled({});
      setDimensionSources({});
      setGeneratedPrompts({} as Record<Platform, GeneratedPrompt>);
      setAppliedStyleId(null);
    }
  }, [selectedShot]);

  // 生成提示词
  const handleGeneratePrompts = () => {
    if (selectedPlatforms.length === 0) return;
    const prompts = promptEngine.generate(dimensions, selectedPlatforms);
    setGeneratedPrompts(prompts);
  };

  // 更新维度字段
  const handleDimensionChange = (key: keyof FiveDimensions, fieldKey: string, value: string) => {
    setDimensions(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [fieldKey]: value
      }
    }));
  };

  const handleApplyStyleToShot = (style: StyleTemplate) => {
    if (appliedStyleId === style.id) {
      const baseState = buildShotBaseState(selectedShot);
      setAppliedStyleId(null);
      setDimensions(baseState.dimensions);
      setAutoFilled(baseState.autoFilled);
      setDimensionSources(baseState.sources);
      const prompts = promptEngine.generate(baseState.dimensions, selectedPlatforms);
      setGeneratedPrompts(prompts);
      return;
    }

    setAppliedStyleId(style.id);
    const nextDimensions = applyStyleToDimensions(dimensions, style);
    setDimensions(nextDimensions);
    setDimensionSources(prev => ({
      ...prev,
      environment_mood: Array.from(new Set([...(prev.environment_mood ?? []), 'style'])),
      lighting_camera: Array.from(new Set([...(prev.lighting_camera ?? []), 'style'])),
      aesthetics_render: ['style']
    }));
    const prompts = promptEngine.generate(nextDimensions, selectedPlatforms);
    setGeneratedPrompts(prompts);
  };

  // 模拟生成完整提示词
  const generateFullPrompt = (shot: Shot) => {
    return `【镜号】：${shot.id}\n【参数】：${shot.lens} | ${shot.shotSize} | ${shot.angle} | ${shot.duration}s\n【运镜】：${shot.movement}\n【画面描述】：${shot.description}\n${shot.dialogue ? `【台词/对白】：${shot.dialogue}\n` : ''}【音效】：${shot.sfx}`;
  };

  // 剧本上传处理
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    const baseName = file.name.replace(/\.[^.]+$/, '');

    const newScript: Script = {
      id: `script-${Date.now()}`,
      name: baseName,
      uploadTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'pending',
      content: YIREN_SCRIPT_TEXT,
      acts: [],
      characters: [],
      locations: [],
      props: [],
      processingPhase: 'reading'
    };

    setScripts(prev => [newScript, ...prev]);
    setCurrentScript(newScript);
    setImportProjectId(newScript.id);
    setHasActiveProject(true);
    setIsUploading(false);
    navigateTo('import');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // 拆分幕场镜头
  const handleSplitScript = (scriptId: string) => {
    setScripts(prev => prev.map(s => 
      s.id === scriptId ? { ...s, status: 'splitting' } : s
    ));

    // 模拟AI拆分过程
    setTimeout(() => {
      setScripts(prev => prev.map(s => 
        s.id === scriptId ? { 
          ...s, 
          status: 'completed',
          acts: MOCK_SCRIPTS[0].acts // 复用示例数据
        } : s
      ));
    }, 3000);
  };

  // 生成镜头画面
  const handleGenerateShotImage = (shotId: string) => {
    if (!currentScript) return;
    
    setCurrentScript(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        acts: prev.acts.map(act => ({
          ...act,
          scenes: act.scenes.map(scene => ({
            ...scene,
            shots: scene.shots.map(shot => 
              shot.id === shotId 
                ? { ...shot, image: `https://picsum.photos/seed/${Date.now()}/600/400` }
                : shot
            )
          }))
        }))
      };
    });
  };

  const handleOpenProject = (script: Script) => {
    setCurrentScript(script);
    setHasActiveProject(true);
    setShowProjectList(false);
    navigateTo('project');
  };

  const handleOpenProjectList = () => {
    setHasActiveProject(true);
    setShowProjectList(true);
    navigateTo('project');
  };

  const handleEnterScriptWorkspace = () => {
    if (preparedWorkspaceProjects.includes(currentScript.id)) {
      navigateTo('script');
      return;
    }

    setScriptPrepVisible(true);
    setScriptPrepPhase('indexing');
  };

  const handleCreateProject = () => {
    const newProject: Script = {
      id: `script-${Date.now()}`,
      name: '未命名项目',
      uploadTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
      status: 'pending',
      content: '',
      acts: [],
      characters: [],
      locations: [],
      props: [],
      processingPhase: 'idle'
    };
    setScripts(prev => [newProject, ...prev]);
    setCurrentScript(newProject);
    setHasActiveProject(true);
    setShowProjectList(false);
    navigateTo('project');
  };

  useEffect(() => {
    if (!importProjectId || activeTab !== 'import') return;

    const stageTimers = [
      {
        delay: 1200,
        run: () => {
          playStageChime('stage');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            processingPhase: 'extracting_assets'
          } : script));
        }
      },
      {
        delay: 2400,
        run: () => {
          playStageChime('stage');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            characters: ['冯宝宝'],
            processingPhase: 'building_index'
          } : script));
        }
      },
      {
        delay: 3200,
        run: () => {
          playStageChime('detail');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            locations: ['梅金凤住所 · 废弃院落']
          } : script));
        }
      },
      {
        delay: 4050,
        run: () => {
          playStageChime('detail');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            props: ['冈本零零一']
          } : script));
        }
      },
      {
        delay: 5050,
        run: () => {
          playStageChime('detail');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            characters: ['冯宝宝', '张楚岚']
          } : script));
        }
      },
      {
        delay: 5950,
        run: () => {
          playStageChime('detail');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            locations: ['梅金凤住所 · 废弃院落']
          } : script));
        }
      },
      {
        delay: 6900,
        run: () => {
          playStageChime('detail');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            props: ['冈本零零一']
          } : script));
        }
      },
      {
        delay: 8050,
        run: () => {
          playStageChime('stage');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            characters: ['冯宝宝', '张楚岚', '老孟', '陈朵'],
            locations: ['梅金凤住所 · 废弃院落'],
            props: ['冈本零零一'],
            processingPhase: 'decomposing'
          } : script));
        }
      },
      {
        delay: 10500,
        run: () => {
          playStageChime('stage');
          setScripts(prev => prev.map(script => script.id === importProjectId ? {
            ...script,
            status: 'completed',
            acts: MOCK_SCRIPTS[0].acts,
            processingPhase: 'ready'
          } : script));
          setCurrentScript(prev => ({
            ...prev,
            status: 'completed',
            acts: MOCK_SCRIPTS[0].acts,
            characters: ['冯宝宝', '张楚岚', '老孟', '陈朵'],
            locations: ['梅金凤住所 · 废弃院落'],
            props: ['冈本零零一'],
            processingPhase: 'ready'
          }));
        }
      },
      {
        delay: 12200,
        run: () => {
          setImportProjectId(null);
          navigateTo('project');
        }
      }
    ];

    const timers = stageTimers.map(({ delay, run }) => window.setTimeout(run, delay));
    return () => timers.forEach(window.clearTimeout);
  }, [importProjectId, activeTab]);

  useEffect(() => {
    if (!scriptPrepVisible) return;

    const prepTimers = [
      window.setTimeout(() => setScriptPrepPhase('scene_linking'), 1800),
      window.setTimeout(() => setScriptPrepPhase('shot_decomposing'), 3900),
      window.setTimeout(() => setScriptPrepPhase('intent_mapping'), 6100),
      window.setTimeout(() => setScriptPrepPhase('ready'), 7900),
      window.setTimeout(() => {
        setPreparedWorkspaceProjects(prev => prev.includes(currentScript.id) ? prev : [...prev, currentScript.id]);
        setScriptPrepVisible(false);
        navigateTo('script');
      }, 9100)
    ];

    return () => prepTimers.forEach(window.clearTimeout);
  }, [scriptPrepVisible, currentScript.id]);

  useEffect(() => {
    if (!scriptPrepVisible || activeTab !== 'project') return;

    const scrollTimer = window.setTimeout(() => {
      scriptPrepSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }, 120);

    return () => window.clearTimeout(scrollTimer);
  }, [scriptPrepVisible, activeTab]);

  const allScenes = currentScript.acts.flatMap(act => act.scenes);
  const selectedScene = selectedShot
    ? allScenes.find(scene => scene.shots.some(shot => shot.id === selectedShot.id)) ?? null
    : null;
  const selectedActIndex = selectedScene
    ? currentScript.acts.findIndex(act => act.scenes.some(scene => scene.id === selectedScene.id))
    : -1;
  const selectedSceneIndex = selectedScene
    ? allScenes.findIndex(scene => scene.id === selectedScene.id)
    : -1;

  const characterPortraitMap: Record<string, string> = {
    '冯宝宝': fengPortrait,
    '张楚岚': zhangPortrait,
    '老孟': laoPortrait,
    '陈朵': chenPortrait
  };

  const characterRingMap: Record<string, string> = {
    '冯宝宝': 'border-[rgba(123,178,255,0.75)] shadow-[0_0_0_2px_rgba(123,178,255,0.18),0_10px_24px_rgba(0,0,0,0.28)]',
    '张楚岚': 'border-[rgba(255,206,107,0.78)] shadow-[0_0_0_2px_rgba(255,206,107,0.18),0_10px_24px_rgba(0,0,0,0.28)]',
    '老孟': 'border-[rgba(129,231,184,0.75)] shadow-[0_0_0_2px_rgba(129,231,184,0.18),0_10px_24px_rgba(0,0,0,0.28)]',
    '陈朵': 'border-[rgba(163,126,255,0.78)] shadow-[0_0_0_2px_rgba(163,126,255,0.2),0_10px_24px_rgba(0,0,0,0.28)]'
  };

  const detectCharacterNames = (text: string) => ((text.includes('陈朵') ? ['陈朵'] : [])
    .concat(text.includes('冯宝宝') || text.includes('宝宝') ? ['冯宝宝'] : [])
    .concat(text.includes('张楚岚') ? ['张楚岚'] : [])
    .concat(text.includes('老孟') ? ['老孟'] : []))
    .filter((value, index, array) => array.indexOf(value) === index);

  const detectVisualCharactersFromShot = (shot: Shot) => {
    const visualText = [shot.title, shot.description].join(' ');
    return detectCharacterNames(visualText);
  };

  const detectAudioCharactersFromShot = (shot: Shot) => {
    const audioText = [shot.dialogue || '', shot.sfx || ''].join(' ');
    return detectCharacterNames(audioText);
  };

  const inferSceneAwareCharacters = (scene: Act['scenes'][number] | null, shot: Shot | null) => {
    if (!scene || !shot) {
      return {
        visual: [] as string[],
        audio: [] as string[]
      };
    }

    const shotIndex = scene.shots.findIndex(item => item.id === shot.id);
    if (shotIndex === -1) {
      return {
        visual: detectVisualCharactersFromShot(shot),
        audio: detectAudioCharactersFromShot(shot)
      };
    }

    const explicitCurrent = detectVisualCharactersFromShot(shot);
    const audioCurrent = detectAudioCharactersFromShot(shot);
    const previousShot = shotIndex > 0 ? scene.shots[shotIndex - 1] : null;
    const nextShot = shotIndex < scene.shots.length - 1 ? scene.shots[shotIndex + 1] : null;
    const previousCharacters = previousShot ? detectVisualCharactersFromShot(previousShot) : [];
    const nextCharacters = nextShot ? detectVisualCharactersFromShot(nextShot) : [];

    const inferred = [...explicitCurrent];

    previousCharacters.forEach(name => {
      if (!inferred.includes(name)) inferred.push(name);
    });

    if (explicitCurrent.length <= 1) {
      nextCharacters.forEach(name => {
        if (!inferred.includes(name)) inferred.push(name);
      });
    }

    return {
      visual: inferred.slice(0, 4),
      audio: audioCurrent.filter(name => !inferred.includes(name)).slice(0, 4)
    };
  };

  const selectedShotCharacterGroups = inferSceneAwareCharacters(selectedScene, selectedShot);
  const selectedShotCharacters = selectedShotCharacterGroups.visual;

  const interventionSummary = useMemo(() => {
    const modelBias: Record<Platform, number> = {
      luma: 0.18,
      kling: 0.28,
      seedance: 0.22
    };

    const selectedModelBias = selectedPlatforms.length > 0
      ? selectedPlatforms.reduce((sum, platform) => sum + modelBias[platform], 0) / selectedPlatforms.length
      : 0.16;

    const completionScores = (Object.entries(dimensions) as [keyof FiveDimensions, Record<string, string>][]) .map(([key, value]) => {
      const fields = Object.values(value);
      const filledCount = fields.filter(field => field.trim().length > 0).length;
      const completion = fields.length > 0 ? filledCount / fields.length : 0;
      const scriptBoost = (dimensionSources[key] ?? []).includes('script') ? 0.12 : 0;
      const styleBoost = (dimensionSources[key] ?? []).includes('style') ? 0.18 : 0;
      const densityBoost = Math.min(fields.join('').length / 120, 0.2);
      const score = Math.min(1, completion * 0.55 + scriptBoost + styleBoost + densityBoost);

      return { key, score };
    });

    const averageCoverage = completionScores.reduce((sum, item) => sum + item.score, 0) / completionScores.length;
    const interventionNeed = Math.max(0.12, Math.min(0.92, 0.72 - averageCoverage * 0.42 + selectedModelBias));
    const interventionPercent = Math.round(interventionNeed * 100);

    const sortedPriorities = [...completionScores]
      .map(item => ({ ...item, gap: 1 - item.score }))
      .sort((a, b) => b.gap - a.gap);

    const topTargets = sortedPriorities.slice(0, 3).map(item => {
      const map: Record<keyof FiveDimensions, string> = {
        subject_motion: '主体动线',
        environment_mood: '环境情绪',
        lighting_camera: '光影镜头',
        time_evolution: '时间节奏',
        aesthetics_render: '美学风格'
      };
      return map[item.key];
    });

    const level = interventionPercent < 38 ? '低干预' : interventionPercent < 64 ? '中等干预' : '高干预';
    const rationale = interventionPercent < 38
      ? '镜头原始信息已经比较完整，五维只需要轻微校准模型理解。'
      : interventionPercent < 64
        ? '镜头基础信息够用，但仍建议补足容易被模型忽略的环境、节奏或审美方向。'
        : '当前镜头对模型来说仍偏抽象，建议明确补充镜头语言与氛围控制，避免输出漂移。';

    return {
      interventionPercent,
      axisPosition: interventionPercent,
      level,
      rationale,
      topTargets,
      selectedModelLabel: selectedPlatforms.length > 0
        ? selectedPlatforms.map(platform => platform === 'luma' ? 'Luma' : platform === 'kling' ? 'Kling' : 'Seedance').join(' / ')
        : '未选择模型'
    };
  }, [dimensions, dimensionSources, selectedPlatforms]);

  return (
    <div className="app-shell flex min-h-screen flex-col text-[#eef3ff]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(133,169,255,0.12),transparent_26%),radial-gradient(circle_at_80%_12%,rgba(243,181,107,0.12),transparent_22%)]" />
      <nav className="relative z-10 border-b border-[rgba(255,255,255,0.1)] bg-[rgba(7,10,16,0.72)] px-8 py-5 backdrop-blur-xl shadow-[0_10px_40px_rgba(255,255,255,0.03)]">
        <div className="mx-auto flex max-w-[1680px] items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(255,109,109,0.28)] bg-[linear-gradient(180deg,rgba(255,109,109,0.3),rgba(120,18,32,0.18))] shadow-[0_12px_34px_rgba(120,18,32,0.34)]">
              <Film className="h-5 w-5 text-[#fff1f1]" />
            </div>
            <div className="leading-none">
              <div className="brand-cn text-[19px] text-[#f6f1eb]">后现代制片</div>
              <div className="brand-en mt-1 text-[10px] uppercase tracking-[0.34em] text-[#d4a7ac]">Postmodern Studio</div>
            </div>
          </div>

          <div className="flex flex-1 items-center gap-2">
            {TAB_META.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  navigateTo(tab.id as Tab);
                  setSelectedShot(null);
                }}
                className={`group flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all ${
                  activeTab === tab.id
                    ? 'border-[rgba(133,169,255,0.3)] bg-[rgba(133,169,255,0.12)] shadow-[0_0_0_1px_rgba(133,169,255,0.06)]'
                    : 'border-transparent bg-transparent hover:border-[rgba(255,255,255,0.06)] hover:bg-[rgba(255,255,255,0.03)]'
                }`}
              >
                <tab.icon className={`h-4 w-4 ${activeTab === tab.id ? 'text-[#d9e5ff]' : 'text-[#6b7a99] group-hover:text-[#bfd0ff]'}`} />
                <div>
                  <div className={`text-xs font-medium ${activeTab === tab.id ? 'text-[#eef3ff]' : 'text-[#9aa7c3]'}`}>{tab.label}</div>
                  <div className="text-[10px] uppercase tracking-[0.16em] text-[#8d9bb5]">{tab.sub}</div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {hasActiveProject ? (
              <>
                <div className="hidden rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-3 py-2 text-[11px] text-[#bcc8dd] lg:block">
                  项目 · {currentScript.name} · v0.4.2
                </div>
                <button className="rounded-full border border-[rgba(243,181,107,0.26)] bg-[rgba(243,181,107,0.14)] px-4 py-2 text-xs font-medium text-[#ffe0b8] transition-colors hover:bg-[rgba(243,181,107,0.2)]">
                  导出生产包
                </button>
              </>
            ) : (
              <div className="hidden rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-3 py-2 text-[11px] text-[#bcc8dd] lg:block">
                项目空间
              </div>
            )}
          </div>
        </div>
      </nav>

      <main className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-1 flex-col overflow-hidden px-6 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div 
              key="library"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex h-full w-full flex-col items-center justify-center"
            >
              <section className="glass-panel relative w-full max-w-[980px] overflow-hidden rounded-[32px] px-10 py-12">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(133,169,255,0.16),transparent_28%),radial-gradient(circle_at_20%_80%,rgba(243,181,107,0.1),transparent_22%)]" />
                  <div className="relative text-center">
                    <div className="text-[11px] uppercase tracking-[0.26em] text-[#a8b4cb]">Project Space</div>
                    <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-semibold leading-tight text-[#f1f5ff]">从剧本开始，进入可执行的影视制片流程。</h1>
                    <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#c3cee2]">在项目、镜头、风格与资产之间保持连续的创作上下文，让前期构思自然进入后续制作。</p>

                    <div className="mt-10 grid gap-4 md:grid-cols-3">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="soft-glow-card rounded-[24px] border border-[rgba(133,169,255,0.2)] bg-[rgba(133,169,255,0.08)] p-6 text-left transition-all hover:border-[rgba(133,169,255,0.36)] hover:bg-[rgba(133,169,255,0.12)]"
                      >
                        <Upload className="h-6 w-6 text-[#dce7ff]" />
                        <div className="mt-5 text-lg font-semibold text-[#eef3ff]">导入剧本</div>
                        <div className="mt-2 text-sm leading-6 text-[#c5d0e4]">从已有文本开始，进入拆解、镜头设计与后续制片流程。</div>
                      </button>

                      <button
                        onClick={handleCreateProject}
                        className="soft-glow-card rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-6 text-left transition-all hover:border-[rgba(255,255,255,0.18)] hover:bg-[rgba(255,255,255,0.07)]"
                      >
                        <Plus className="h-6 w-6 text-[#eef3ff]" />
                        <div className="mt-5 text-lg font-semibold text-[#eef3ff]">新建项目</div>
                        <div className="mt-2 text-sm leading-6 text-[#c5d0e4]">从空白项目开始建立剧本、镜头、风格与资产结构。</div>
                      </button>

                      <button
                        onClick={handleOpenProjectList}
                        className="soft-glow-card rounded-[24px] border border-[rgba(243,181,107,0.18)] bg-[rgba(243,181,107,0.08)] p-6 text-left transition-all hover:border-[rgba(243,181,107,0.34)] hover:bg-[rgba(243,181,107,0.12)]"
                      >
                        <Play className="h-6 w-6 text-[#ffe0b8]" />
                        <div className="mt-5 text-lg font-semibold text-[#eef3ff]">浏览项目列表</div>
                        <div className="mt-2 text-sm leading-6 text-[#f2dbc1]">查看已有项目与示例项目，选择一个继续进入后续制片流程。</div>
                      </button>
                    </div>

                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".txt,.docx,.pdf"
                      className="hidden"
                    />

                    <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-2 text-xs text-[#b8c4d8]">
                      最近项目
                      <span className="text-white">{scripts[0]?.name}</span>
                    </div>

                    <div className="mx-auto mt-12 max-w-3xl rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.02))] px-6 py-5 text-left">
                      <div className="text-[10px] uppercase tracking-[0.28em] text-[#b8a39c]">Postmodern Motto</div>
                      <p className="mt-3 text-lg leading-8 text-[#f2e8df]">
                        “对我来说，风格只是内容的外部，而内容是风格的内部；就像人体的外部与内部，它们不可分割。”
                      </p>
                      <div className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[#8f97ad]">Jean-Luc Godard · Quoted in Richard Roud, Godard</div>
                    </div>
                  </div>
                </section>
            </motion.div>
          )}

          {activeTab === 'project' && (
            <motion.div 
              key="project"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex h-full w-full flex-col"
            >
              {showProjectList ? (
                <section className="glass-panel relative overflow-hidden rounded-[28px] px-8 py-8">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(133,169,255,0.18),transparent_28%),radial-gradient(circle_at_20%_80%,rgba(243,181,107,0.12),transparent_22%)]" />
                  <div className="relative">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.26em] text-[#a8b4cb]">Project Library</div>
                        <h1 className="mt-3 text-3xl font-semibold text-[#f1f5ff]">选择一个项目继续推进制作。</h1>
                      </div>
                      <button
                        onClick={() => setShowProjectList(false)}
                        className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-xs text-[#dce6f6] hover:bg-[rgba(255,255,255,0.08)]"
                      >
                        返回当前项目
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {scripts.map(script => (
                        <button
                          key={script.id}
                          onClick={() => handleOpenProject(script)}
                          className="text-left rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[linear-gradient(180deg,rgba(16,22,34,0.86),rgba(10,14,22,0.82))] p-5 transition-all hover:-translate-y-0.5 hover:border-[rgba(133,169,255,0.24)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.22)]"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <div className="text-sm font-semibold text-white">{script.name}</div>
                              <div className="mt-2 text-xs text-[#a2afc8]">{script.uploadTime}</div>
                            </div>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                              script.status === 'completed' ? 'bg-[rgba(125,226,184,0.12)] text-[#9ef0cb]' :
                              script.status === 'splitting' ? 'bg-[rgba(243,181,107,0.14)] text-[#ffd8aa]' :
                              'bg-[rgba(133,169,255,0.14)] text-[#d8e3ff]'
                            }`}>
                              {script.status === 'completed' ? '已就绪' : script.status === 'splitting' ? '处理中' : '待整理'}
                            </span>
                          </div>
                          <div className="text-xs leading-6 text-[#c3cee2] line-clamp-4">{script.content}</div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <span className="rounded-full border border-[rgba(255,255,255,0.08)] px-2.5 py-1 text-[10px] text-[#dce6f6]">角色 {script.characters.length}</span>
                            <span className="rounded-full border border-[rgba(255,255,255,0.08)] px-2.5 py-1 text-[10px] text-[#dce6f6]">场景 {script.locations.length}</span>
                            <span className="rounded-full border border-[rgba(255,255,255,0.08)] px-2.5 py-1 text-[10px] text-[#dce6f6]">道具 {script.props.length}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              ) : (
              <>
              <section className="glass-panel relative overflow-hidden rounded-[28px] px-8 py-8">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(133,169,255,0.18),transparent_28%),radial-gradient(circle_at_20%_80%,rgba(243,181,107,0.12),transparent_22%)]" />
                <div className="relative grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.26em] text-[#a8b4cb]">Project Overview</div>
                    <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight text-[#f1f5ff]">{currentScript.name}</h1>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c3cee2]">从项目概览进入镜头、风格与资产工作区，保持同一项目上下文中的创作连续性。</p>
                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                      <div className="soft-glow-card rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-4">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-[#94a1bb]">剧本</div>
                        <div className="mt-3 text-3xl font-semibold text-[#eef3ff]">1</div>
                        <div className="mt-1 text-xs text-[#bcc7db]">当前项目剧本数量</div>
                      </div>
                      <div className="soft-glow-card rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-4">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-[#94a1bb]">场景</div>
                        <div className="mt-3 text-3xl font-semibold text-[#eef3ff]">{currentScript.acts.reduce((sum, act) => sum + act.scenes.length, 0)}</div>
                        <div className="mt-1 text-xs text-[#bcc7db]">当前项目已拆解场景</div>
                      </div>
                      <div className="soft-glow-card rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-4">
                        <div className="text-[10px] uppercase tracking-[0.22em] text-[#94a1bb]">镜头</div>
                        <div className="mt-3 text-3xl font-semibold text-[#eef3ff]">{currentScript.acts.reduce((sum, act) => sum + act.scenes.reduce((sceneSum, scene) => sceneSum + scene.shots.length, 0), 0)}</div>
                        <div className="mt-1 text-xs text-[#bcc7db]">当前项目镜头总量</div>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2">
                      <span className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dce6f6]">角色 {currentScript.characters.length}</span>
                      <span className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dce6f6]">场景资产 {currentScript.locations.length}</span>
                      <span className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dce6f6]">关键道具 {currentScript.props.length}</span>
                    </div>
                  </div>

                  <div className="grid gap-4 content-start">
                    <button
                      onClick={handleEnterScriptWorkspace}
                      className="soft-glow-card rounded-[24px] border border-[rgba(133,169,255,0.2)] bg-[rgba(133,169,255,0.08)] p-6 text-left transition-all hover:border-[rgba(133,169,255,0.36)] hover:bg-[rgba(133,169,255,0.12)]"
                    >
                      <Layers className="h-6 w-6 text-[#dce7ff]" />
                      <div className="mt-5 text-lg font-semibold text-[#eef3ff]">进入镜头工作台</div>
                      <div className="mt-2 text-sm leading-6 text-[#c5d0e4]">继续场景拆解、镜头设计与提示词整理。</div>
                    </button>

                    <div className="grid grid-cols-2 gap-4">
                      <button
                        onClick={() => navigateTo('styles')}
                        className="rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-5 text-left transition-all hover:border-[rgba(255,255,255,0.18)]"
                      >
                        <Palette className="h-5 w-5 text-[#eef3ff]" />
                        <div className="mt-4 text-sm font-semibold text-white">查看风格</div>
                      </button>
                      <button
                        onClick={() => navigateTo('assets')}
                        className="rounded-[22px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] p-5 text-left transition-all hover:border-[rgba(255,255,255,0.18)]"
                      >
                        <Database className="h-5 w-5 text-[#eef3ff]" />
                        <div className="mt-4 text-sm font-semibold text-white">查看资产</div>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {scriptPrepVisible && (
                <section ref={scriptPrepSectionRef} className="glass-panel relative mt-6 overflow-hidden rounded-[28px] px-8 py-8">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(133,169,255,0.22),transparent_26%),radial-gradient(circle_at_16%_82%,rgba(243,181,107,0.14),transparent_18%)]" />
                  <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1.5 text-[11px] text-[#dbe6ff]">
                        <Layers className="h-3.5 w-3.5" />
                        镜头工作台准备中
                      </div>
                      <h2 className="mt-5 text-4xl font-semibold leading-tight text-[#f1f5ff]">正在将《{currentScript.name}》拆解成可进入工作台的镜头结构。</h2>
                      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c5d0e4]">系统会重新串联角色连续性、场景段落与镜头骨架，再把结果送进镜头工作台。这样进入工作区时，不会像数据瞬间凭空出现。</p>

                      <div className="mt-8 space-y-4">
                        {SCRIPT_PREP_STAGES.map((stage, index) => {
                          const stageIndex = SCRIPT_PREP_STAGES.findIndex((item) => item.id === scriptPrepPhase);
                          const isDone = index < stageIndex;
                          const isActive = index === stageIndex;

                          return (
                            <div
                              key={stage.id}
                              className={`rounded-[22px] border px-5 py-4 transition-all ${
                                isActive
                                  ? 'border-[rgba(133,169,255,0.32)] bg-[rgba(133,169,255,0.1)] shadow-[0_0_0_1px_rgba(133,169,255,0.06)] animate-pulse'
                                  : isDone
                                    ? 'border-[rgba(125,226,184,0.18)] bg-[rgba(125,226,184,0.06)]'
                                    : 'border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)]'
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                <div className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full border ${
                                  isActive
                                    ? 'border-[rgba(133,169,255,0.4)] text-[#eef4ff]'
                                    : isDone
                                      ? 'border-[rgba(125,226,184,0.26)] text-[#b9ebd6]'
                                      : 'border-[rgba(255,255,255,0.08)] text-[#94a1bb]'
                                }`}>
                                  {isDone ? <Check className="h-4 w-4" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                                </div>
                                <div>
                                  <div className={`text-sm font-semibold ${isActive ? 'text-[#eef4ff]' : isDone ? 'text-[#d9f4e7]' : 'text-[#d6deee]'}`}>{stage.title}</div>
                                  <div className="mt-1 text-sm text-[#b7c3d8]">{stage.description}</div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-6">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#a7b4cc]">当前拆解摘要</div>
                        <div className="mt-2 text-sm text-[#c6d1e5]">工作台入口会先完成镜头层的结构化整理，再进入可编辑状态。</div>
                        <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">角色连续性</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{currentScript.characters.length || 4}</div>
                            <div className="mt-2 text-xs text-[#c2cde0]">重新对齐同场景人物出场与画外音信息。</div>
                          </div>
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">场景关联</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{currentScript.acts.reduce((sum, act) => sum + act.scenes.length, 0)}</div>
                            <div className="mt-2 text-xs text-[#c2cde0]">串联上下镜头，恢复连续动作与空间关系。</div>
                          </div>
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">镜头骨架</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{currentScript.acts.reduce((sum, act) => sum + act.scenes.reduce((sceneSum, scene) => sceneSum + scene.shots.length, 0), 0)}</div>
                            <div className="mt-2 text-xs text-[#c2cde0]">镜头参数、意图维度与输出上下文同步刷新。</div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[24px] border border-[rgba(243,181,107,0.18)] bg-[rgba(243,181,107,0.08)] p-6">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#ffd9ae]">当前阶段</div>
                        <div className="mt-3 text-lg font-semibold text-[#fff1d9]">{SCRIPT_PREP_STAGES[Math.max(SCRIPT_PREP_STAGES.findIndex((item) => item.id === scriptPrepPhase), 0)]?.title}</div>
                        <div className="mt-2 text-sm leading-6 text-[#ffe4be]">完成这一轮结构化准备后，将自动进入镜头工作台。</div>
                        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
                          <div
                            className="h-full rounded-full bg-[linear-gradient(90deg,rgba(133,169,255,0.9),rgba(243,181,107,0.9))] transition-all duration-700"
                            style={{ width: `${((SCRIPT_PREP_STAGES.findIndex((item) => item.id === scriptPrepPhase) + 1) / SCRIPT_PREP_STAGES.length) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              )}
              </>
              )}
            </motion.div>
          )}

          {activeTab === 'import' && (() => {
            const importingScript = scripts.find((script) => script.id === importProjectId) ?? currentScript;
            const stageIndex = IMPORT_STAGES.findIndex((stage) => stage.id === (importingScript.processingPhase ?? 'reading'));

            return (
              <motion.div
                key="import"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full w-full items-center justify-center"
              >
                <section className="glass-panel relative w-full max-w-[1100px] overflow-hidden rounded-[32px] px-10 py-10">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(133,169,255,0.18),transparent_26%),radial-gradient(circle_at_18%_82%,rgba(243,181,107,0.12),transparent_20%)]" />
                  <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1.5 text-[11px] text-[#dbe6ff]">
                        <Sparkles className="h-3.5 w-3.5" />
                        项目初始化
                      </div>
                      <h1 className="mt-5 text-4xl font-semibold leading-tight text-[#f1f5ff]">正在为《{importingScript.name}》建立制片基础结构。</h1>
                      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#c5d0e4]">系统会先识别角色、场景与关键道具，建立项目资产索引，再继续拆解叙事结构与镜头骨架。</p>

                      <div className="mt-8 space-y-4">
                        {IMPORT_STAGES.map((stage, index) => {
                          const isDone = index < stageIndex;
                          const isActive = index === stageIndex;

                          return (
                            <div
                              key={stage.id}
                              className={`rounded-[22px] border px-5 py-4 transition-all ${
                                isActive
                                  ? 'border-[rgba(133,169,255,0.32)] bg-[rgba(133,169,255,0.1)] shadow-[0_0_0_1px_rgba(133,169,255,0.06)] animate-pulse'
                                  : isDone
                                    ? 'border-[rgba(125,226,184,0.18)] bg-[rgba(125,226,184,0.06)]'
                                    : 'border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)]'
                              }`}
                            >
                              <div className="flex items-start gap-4">
                                <div className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full border ${
                                  isActive
                                    ? 'border-[rgba(133,169,255,0.4)] text-[#eef4ff]'
                                    : isDone
                                      ? 'border-[rgba(125,226,184,0.26)] text-[#b9ebd6]'
                                      : 'border-[rgba(255,255,255,0.08)] text-[#94a1bb]'
                                }`}>
                                  {isDone ? <Check className="h-4 w-4" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                                </div>
                                <div>
                                  <div className={`text-sm font-semibold ${isActive ? 'text-[#eef4ff]' : isDone ? 'text-[#d9f4e7]' : 'text-[#d6deee]'}`}>{stage.title}</div>
                                  <div className="mt-1 text-sm text-[#b7c3d8]">{stage.description}</div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-6">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#a7b4cc]">资产识别摘要</div>
                        <div className="mt-2 text-sm text-[#c6d1e5]">正在逐步建立角色、场景与道具名称索引。</div>
                        <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">角色</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{importingScript.characters.length}</div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#c2cde0]">
                              {importingScript.characters.length > 0 ? importingScript.characters.map((item) => (
                                <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(133,169,255,0.08)] px-2.5 py-1 text-[11px] text-[#eef4ff] animate-fade-in">{item}</span>
                              )) : '正在识别中'}
                            </div>
                          </div>
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">场景</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{importingScript.locations.length}</div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#c2cde0]">
                              {importingScript.locations.length > 0 ? importingScript.locations.map((item) => (
                                <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(133,169,255,0.08)] px-2.5 py-1 text-[11px] text-[#eef4ff] animate-fade-in">{item}</span>
                              )) : '正在识别中'}
                            </div>
                          </div>
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#95a3bc]">道具</div>
                            <div className="mt-2 text-2xl font-semibold text-[#eef3ff]">{importingScript.props.length}</div>
                            <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#c2cde0]">
                              {importingScript.props.length > 0 ? importingScript.props.map((item) => (
                                <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(133,169,255,0.08)] px-2.5 py-1 text-[11px] text-[#eef4ff] animate-fade-in">{item}</span>
                              )) : '正在识别中'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[24px] border border-[rgba(243,181,107,0.18)] bg-[rgba(243,181,107,0.08)] p-6">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#ffd9ae]">当前阶段</div>
                        <div className="mt-3 text-lg font-semibold text-[#fff1d9]">{IMPORT_STAGES[Math.max(stageIndex, 0)]?.title}</div>
                        <div className="mt-2 text-sm leading-6 text-[#ffe4be]">完成初始化后，将自动进入项目概览。</div>
                        <div className="mt-3 text-[11px] text-[#f7d8b0]/80">若浏览器已允许声音，节点点亮时会伴随轻微电子提示音。</div>
                      </div>
                    </div>
                  </div>
                </section>
              </motion.div>
            );
          })()}

          {activeTab === 'script' && (
            <div className="flex flex-1 overflow-hidden gap-3">
                <Panel title="场景导航 / Navigator" className="w-[236px] shrink-0">
                  <div className="h-full overflow-auto px-2 py-2">
                    {currentScript.acts.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="mb-4 text-sm text-[#a4b1cb]">当前剧本尚未拆分</div>
                        <button 
                          onClick={() => handleSplitScript(currentScript.id)}
                          className="rounded-full border border-[rgba(133,169,255,0.24)] bg-[rgba(133,169,255,0.12)] px-6 py-2 text-xs font-medium text-[#dce6ff]"
                        >
                          开始拆分幕-场-镜头
                        </button>
                      </div>
                    ) : (
                      currentScript.acts.map(act => (
                        <div key={act.id} className="mb-3 overflow-hidden rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)]">
                          <div className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#d6e2ff] bg-[rgba(133,169,255,0.08)]">
                            {act.title}
                          </div>
                          {act.scenes.map(scene => (
                            <div key={scene.id} className="border-t border-[rgba(255,255,255,0.04)]">
                              <div className="px-4 py-3 text-[11px] font-semibold text-[#d3dcf1]">
                                <div className="flex items-center justify-between gap-3">
                                  <span>{scene.title}</span>
                                  <span className="text-[10px] text-[#94a1bb]">{scene.shots.length} 镜头</span>
                                </div>
                                <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#99a6c0] line-clamp-2">{scene.location} · {scene.interiorExterior}</div>
                              </div>
                              {scene.shots.map(shot => (
                                <div 
                                  key={shot.id} 
                                  onClick={() => setSelectedShot(shot)}
                                  className={`mx-2 mb-2 cursor-pointer rounded-xl px-3 py-2 text-[11px] transition-colors ${
                                    selectedShot?.id === shot.id ? 'bg-[rgba(133,169,255,0.12)] text-[#eef3ff]' : 'text-[#73819f] hover:bg-[rgba(255,255,255,0.04)] hover:text-[#d4dff7]'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="font-medium">{shot.id}</div>
                                    <div className="text-[10px] text-inherit/70">{shot.duration}s</div>
                                  </div>
                                  <div className="mt-0.5 truncate text-[10px] text-inherit/80">{shot.title}</div>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      ))
                    )}
                  </div>
                </Panel>

                <div className="flex-1 flex flex-col gap-3 overflow-hidden">
                  <Panel title={selectedShot ? `镜头监看 / ${selectedShot.id}` : '镜头监看 / Monitor'} className="shrink-0">
                    {selectedShot ? (
                      <div className="p-3">
                        <div className="relative aspect-video overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(7,10,16,0.86)] group">
                          <img src={selectedShot.image} className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-40" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_55%),linear-gradient(180deg,rgba(6,8,12,0.08),rgba(4,6,10,0.76))]" />
                          <div className="absolute inset-0 flex items-center justify-center p-4">
                            <img src={selectedShot.image} className="max-h-full max-w-full rounded-[18px] object-contain shadow-[0_20px_60px_rgba(0,0,0,0.38)]" referrerPolicy="no-referrer" />
                          </div>
                          <div className="absolute bottom-6 left-6 max-w-xl">
                            <h2 className="mb-2 text-3xl font-semibold text-white">{selectedShot.title}</h2>
                            <p className="text-sm leading-6 text-white/72 line-clamp-3">{selectedShot.description}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <PropertyTag label="镜头" value={selectedShot.lens} color="bg-[rgba(133,169,255,0.14)] text-[#d9e5ff]" />
                              <PropertyTag label="景别" value={selectedShot.shotSize} color="bg-[rgba(198,145,255,0.16)] text-[#e6d2ff]" />
                              <PropertyTag label="运动" value={selectedShot.movement} color="bg-[rgba(125,226,184,0.14)] text-[#c9f6e2]" />
                            </div>
                          </div>
                          <div className="absolute top-4 right-4">
                            <button 
                              onClick={() => handleGenerateShotImage(selectedShot.id)}
                              className="flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.14)] bg-[rgba(7,10,16,0.46)] px-4 py-2 text-sm font-medium text-white backdrop-blur hover:bg-[rgba(18,24,36,0.72)]"
                            >
                              <Play className="w-4 h-4" />
                              生成画面
                            </button>
                          </div>
                          {selectedShotCharacters.length > 0 && (
                            <div className="absolute bottom-5 right-5 flex items-end gap-2">
                              {selectedShotCharacters.map(name => (
                                <div key={name} className="group relative">
                                  <img
                                    src={characterPortraitMap[name]}
                                    alt={name}
                                    className={`h-14 w-14 rounded-[16px] border object-cover backdrop-blur ${characterRingMap[name] ?? 'border-[rgba(255,255,255,0.18)] shadow-[0_10px_24px_rgba(0,0,0,0.28)]'}`}
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="pointer-events-none absolute bottom-full right-0 mb-2 rounded-full border border-[rgba(255,255,255,0.1)] bg-[rgba(8,12,18,0.9)] px-2 py-1 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
                                    {name}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                         <div className="text-[#93a0bb] text-sm">选择左侧镜头查看预览</div>
                      </div>
                    )}
                  </Panel>

                  <Panel title="镜头意图 / Direction" className="min-h-0 flex-1">
                    {selectedShot ? (
                      <div className="p-4 h-full flex flex-col">
                        <div className="mb-3 rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-3.5 shrink-0">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                              <div className="text-[10px] uppercase tracking-[0.2em] text-[#a5b2cb]">Style Direction</div>
                              <div className="mt-1 text-sm text-[#dfe7fb]">先确认导演风格参考，再继续细化镜头意图。</div>
                            </div>
                            <div className="flex items-center gap-2">
                              {appliedStyleId && (
                                <span className="rounded-full border border-[rgba(243,181,107,0.22)] bg-[rgba(243,181,107,0.12)] px-2.5 py-1 text-[10px] text-[#ffe0b8]">
                                  {STYLES.find((style) => style.id === appliedStyleId)?.name}
                                </span>
                              )}
                              <span className="rounded-full border border-[rgba(133,169,255,0.2)] px-2.5 py-1 text-[10px] text-[#dbe6ff]">{selectedShot.id}</span>
                            </div>
                          </div>
                          <div className="mb-3 flex flex-wrap gap-2">
                            {STYLES.map((style) => (
                              <button
                                key={style.id}
                                onClick={() => {
                                  setActiveStyle(style.id);
                                  handleApplyStyleToShot(style);
                                }}
                                className={`relative overflow-hidden rounded-[14px] border px-3.5 py-2 text-xs font-semibold transition-all ${
                                  appliedStyleId === style.id
                                    ? 'border-[rgba(133,169,255,0.38)] bg-[linear-gradient(180deg,rgba(133,169,255,0.24),rgba(94,126,212,0.16))] text-[#eef4ff] shadow-[0_12px_30px_rgba(58,86,156,0.24)]'
                                    : 'border-[rgba(255,255,255,0.1)] bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] text-[#d2dbed] hover:border-[rgba(133,169,255,0.22)] hover:bg-[rgba(133,169,255,0.08)] hover:text-white'
                                }`}
                              >
                                <span className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)]" />
                                {style.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex-1 overflow-auto mb-4 min-h-0">
                          <DimensionPanel
                            dimensions={dimensions}
                            onChange={handleDimensionChange}
                            autoFilled={autoFilled}
                            dimensionSources={dimensionSources}
                            summaryCard={(
                              <div className="relative overflow-hidden rounded-[18px] border border-[rgba(190,166,255,0.34)] bg-[linear-gradient(180deg,rgba(74,52,124,0.92),rgba(38,28,70,0.9))] p-3.5 shadow-[0_24px_60px_rgba(74,52,124,0.34)] before:pointer-events-none before:absolute before:inset-x-0 before:bottom-0 before:h-28 before:bg-[radial-gradient(circle_at_bottom,rgba(190,166,255,0.34),transparent_72%)] after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:h-14 after:bg-[linear-gradient(180deg,rgba(255,255,255,0.12),transparent)]">
                                <div className="relative z-10 mb-2.5 flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(216,199,255,0.36)] bg-[rgba(255,255,255,0.12)] text-[#fff8ff]">
                                      <Gauge className="h-4 w-4" />
                                    </span>
                                    <div>
                                      <h4 className="text-sm font-semibold text-[#fbf8ff]">提示词干预</h4>
                                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#e0d5ff]">Prompt Intervention</p>
                                    </div>
                                  </div>
                                  <div className="rounded-full border border-[rgba(216,199,255,0.3)] bg-[rgba(255,255,255,0.12)] px-2.5 py-1 text-[10px] text-[#fff4ff]">
                                    {interventionSummary.selectedModelLabel}
                                  </div>
                                </div>

                                <div className="relative z-10 text-[11px] leading-5 text-[#e2d8ff]">
                                  判断当前镜头是否还需要额外补充提示词干预。
                                </div>

                                <div className="relative z-10 mt-3">
                                  <div className="flex items-center justify-between text-[11px] text-[#ede5ff]">
                                    <span>信息足够</span>
                                    <span>需要补充</span>
                                  </div>
                                  <div className="relative mt-2 h-3 rounded-full bg-[linear-gradient(90deg,rgba(157,241,213,0.34),rgba(214,176,255,0.38),rgba(255,156,198,0.42))]">
                                    <div className="absolute inset-y-[2px] left-[2px] right-[2px] rounded-full bg-[linear-gradient(90deg,rgba(48,56,76,0.42),rgba(82,58,124,0.36))]" />
                                    <div
                                      className="absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border border-[rgba(255,255,255,0.56)] bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(224,206,255,0.82))] shadow-[0_12px_28px_rgba(170,130,255,0.56)]"
                                      style={{ left: `calc(${interventionSummary.axisPosition}% - 10px)` }}
                                    />
                                  </div>
                                </div>

                                <div className="relative z-10 mt-3 flex items-end justify-between gap-3">
                                  <div>
                                    <div className="text-[28px] font-semibold leading-none text-[#fffaff]">{interventionSummary.interventionPercent}%</div>
                                    <div className="mt-1 text-xs text-[#e0d5ff]">建议干预强度</div>
                                  </div>
                                  <div className="rounded-full border border-[rgba(216,199,255,0.32)] bg-[rgba(255,255,255,0.12)] px-3 py-1 text-xs font-medium text-[#fff0ff]">
                                    {interventionSummary.level}
                                  </div>
                                </div>

                                <div className="relative z-10 mt-3 rounded-[16px] border border-[rgba(216,199,255,0.24)] bg-[rgba(255,255,255,0.1)] px-3 py-3">
                                  <div className="text-[10px] uppercase tracking-[0.18em] text-[#f0e6ff]">优先补充维度</div>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {interventionSummary.topTargets.map(target => (
                                      <span key={target} className="rounded-full border border-[rgba(255,255,255,0.22)] bg-[rgba(255,255,255,0.12)] px-2.5 py-1 text-[11px] text-[#fff7ff]">
                                        {target}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                <div className="relative z-10 mt-3 text-sm leading-6 text-[#f1eaff]">
                                  {interventionSummary.rationale}
                                </div>
                              </div>
                            )}
                          />
                        </div>

                        <div className="shrink-0">
                          <div className="mb-3 rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-3.5">
                            <div className="mb-3">
                              <div className="text-[10px] uppercase tracking-[0.2em] text-[#a5b2cb]">Video Models</div>
                              <div className="mt-1 text-sm text-[#dfe7fb]">选择要输出到哪些视频生成模型，切换模型会影响生成提示词。</div>
                            </div>
                            <PlatformSelector
                              platforms={['luma', 'kling', 'seedance']}
                              selectedPlatforms={selectedPlatforms}
                              onChange={setSelectedPlatforms}
                            />
                          </div>

                          <div className="mb-3 flex items-center justify-between rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] px-4 py-3">
                            <div>
                              <div className="text-[10px] uppercase tracking-[0.2em] text-[#a5b2cb]">Output Status</div>
                              <div className="mt-1 text-sm text-[#dce6ff]">确认镜头意图后，更新各平台可直接使用的输出文本。</div>
                            </div>
                            <div className="text-xs text-[#b3bfd5]">Available</div>
                          </div>
                          <button
                            onClick={handleGeneratePrompts}
                            disabled={selectedPlatforms.length === 0}
                            className="mb-3 flex w-full items-center justify-center gap-2 rounded-full border border-[rgba(133,169,255,0.28)] bg-[linear-gradient(180deg,rgba(133,169,255,0.24),rgba(94,126,212,0.18))] py-3 text-xs font-semibold text-[#eef3ff] transition-colors hover:bg-[linear-gradient(180deg,rgba(133,169,255,0.3),rgba(94,126,212,0.24))] disabled:opacity-40"
                          >
                            <Wand2 className="w-4 h-4" />
                            更新平台输出
                          </button>
                          
                          <PromptPreview
                            prompts={generatedPrompts}
                            platforms={selectedPlatforms}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-[#9ca8c2] text-sm space-y-3 text-center">
                          <div className="text-lg font-bold text-[#87a8ff]">镜头意图编辑器</div>
                          <div>选择左侧镜头后开始建立创作方向</div>
                          <div className="text-xs text-[#b0bcd2]">
                            将摄影、氛围和风格转换成更柔和的前端工作流
                            <br />
                            光影与镜头维度自动从镜头数据提取
                          </div>
                        </div>
                      </div>
                    )}
                  </Panel>
                </div>

                <div className="w-[380px] shrink-0 flex flex-col gap-3">
                  <Panel title="场记板 / Slate" className="shrink-0">
                    {selectedShot ? (
                      <div className="p-4 pt-3">
                        <div className="flex items-center justify-between gap-3 border-b border-[rgba(255,255,255,0.08)] pb-3">
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a1aec7]">Shot Slate</div>
                            <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#7f8ca7]">
                              Act {selectedActIndex >= 0 ? String(selectedActIndex + 1).padStart(2, '0') : '--'} / Scene {selectedSceneIndex >= 0 ? String(selectedSceneIndex + 1).padStart(2, '0') : '--'}
                            </div>
                          </div>
                          <div className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-[#d8e1f4]">
                            {selectedScene?.interiorExterior ?? '外景'}
                          </div>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[30px] font-semibold leading-none tracking-[0.04em] text-[#f3f6ff]">{selectedShot.id}</div>
                            <div className="mt-2 text-sm font-medium text-[#dce5f7]">{selectedScene?.title ?? '当前场景'}</div>
                            <div className="mt-1 text-sm leading-6 text-[#afbbd3]">{selectedScene?.location ?? '当前场景'}</div>
                          </div>
                          <div className="shrink-0 rounded-[16px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-2 text-right">
                            <div className="text-[9px] uppercase tracking-[0.18em] text-[#8b98b2]">时长</div>
                            <div className="mt-1 flex items-center justify-end gap-1.5 text-sm font-semibold text-[#ffdcb3]">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{selectedShot.duration}s</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2">
                          <div className="rounded-[14px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-2">
                            <div className="text-[9px] uppercase tracking-[0.18em] text-[#8b98b2]">景别</div>
                            <div className="mt-1 text-sm font-semibold text-[#f2f6ff]">{selectedShot.shotSize}</div>
                          </div>
                          <div className="rounded-[14px] border border-[rgba(133,169,255,0.16)] bg-[rgba(133,169,255,0.08)] px-3 py-2">
                            <div className="text-[9px] uppercase tracking-[0.18em] text-[#8fa5d6]">镜头</div>
                            <div className="mt-1 text-sm font-medium text-[#e3ecff] line-clamp-1">{selectedShot.lens}</div>
                          </div>
                          <div className="rounded-[14px] border border-[rgba(125,226,184,0.16)] bg-[rgba(125,226,184,0.08)] px-3 py-2">
                            <div className="text-[9px] uppercase tracking-[0.18em] text-[#93cfb6]">运动</div>
                            <div className="mt-1 text-sm font-medium text-[#d7f4e8] line-clamp-1">{selectedShot.movement}</div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center p-8 text-sm text-[#93a0bb]">选择左侧镜头查看场记板</div>
                    )}
                  </Panel>

                  <Panel title="镜头笔记 / Notes" className="min-h-0 flex-1">
                    {selectedShot ? (
                      <div className="p-4 h-full overflow-auto space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <PropertyTag label="镜头型号" value={selectedShot.lens} color="bg-[rgba(133,169,255,0.14)] text-[#d9e5ff]" />
                          <PropertyTag label="景别" value={selectedShot.shotSize} color="bg-[rgba(198,145,255,0.16)] text-[#e6d2ff]" />
                          <PropertyTag label="角度" value={selectedShot.angle} color="bg-[rgba(255,176,122,0.16)] text-[#ffd9bb]" />
                          <PropertyTag label="镜头运动" value={selectedShot.movement} color="bg-[rgba(125,226,184,0.14)] text-[#c9f6e2]" />
                          <PropertyTag label="时长" value={`${selectedShot.duration}s`} color="bg-[rgba(255,124,178,0.14)] text-[#ffd0e4]" />
                          <PropertyTag label="场景" value={selectedScene?.title || '当前场景'} color="bg-[rgba(255,255,255,0.06)] text-[#d9e1f6]" />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a2afc8]">画面描述</label>
                          <p className="rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4 text-sm leading-7 text-white/82">
                            {selectedShot.description}
                          </p>
                        </div>

                        {selectedShot.sfx && (
                          <div className="space-y-2">
                            <label className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a2afc8]">音效设计</label>
                            <div className="rounded-[18px] border border-[rgba(125,226,184,0.14)] bg-[rgba(125,226,184,0.06)] p-4 text-sm font-mono text-[#b9ebd6]">
                              {selectedShot.sfx}
                            </div>
                          </div>
                        )}

                        <div className="grid gap-3">
                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#a2afc8]">出场人物</div>
                            <div className="mt-3 space-y-3">
                              <div>
                                <div className="mb-2 text-[10px] uppercase tracking-[0.14em] text-[#8fa0bf]">画面人物</div>
                                <div className="flex flex-wrap gap-2">
                                  {selectedShotCharacterGroups.visual.length > 0 ? selectedShotCharacterGroups.visual.map(name => (
                                    <span key={name} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{name}</span>
                                  )) : (
                                    <span className="text-xs text-[#8f9db7]">当前镜头未识别到明确画面人物</span>
                                  )}
                                </div>
                              </div>

                              {selectedShotCharacterGroups.audio.length > 0 && (
                                <div>
                                  <div className="mb-2 text-[10px] uppercase tracking-[0.14em] text-[#8fa0bf]">对白 / OS 人物</div>
                                  <div className="flex flex-wrap gap-2">
                                    {selectedShotCharacterGroups.audio.map(name => (
                                      <span key={name} className="rounded-full border border-[rgba(243,181,107,0.16)] bg-[rgba(243,181,107,0.08)] px-3 py-1 text-[11px] text-[#ffe0b8]">{name}</span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4">
                            <div className="text-[10px] uppercase tracking-[0.16em] text-[#a2afc8]">台词 / 旁白</div>
                            <div className="mt-3 text-sm leading-6 text-[#dbe3f6]">
                              {selectedShot.dialogue ? selectedShot.dialogue : '当前镜头无台词或旁白'}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#87a8ff]">镜头摘要</label>
                              <button className="text-xs text-[#b5c1d8] hover:text-white uppercase">复制</button>
                            </div>
                            <div className="rounded-[20px] border border-[rgba(255,255,255,0.06)] bg-[rgba(5,8,13,0.42)] p-4">
                              <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed text-[#cad4e6]">
                                {generateFullPrompt(selectedShot)}
                              </pre>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center p-8 text-center">
                        <div className="text-[#93a0bb] text-sm">选择左侧镜头查看详情</div>
                      </div>
                    )}
                  </Panel>
                </div>
            </div>
          )}

          {activeTab === 'assets' && (
            <motion.div 
              key="assets"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full"
            >
              <div className="flex h-full gap-6">
                <Panel title="资产分类 / Categories" className="w-64">
                  <div className="p-6 space-y-6">
                    <div>
                      <div className="text-[#00ffcc] text-xs font-bold mb-4 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#00ffcc]" />
                        当前项目
                      </div>
                      <ul className="space-y-3 pl-4">
                        {[
                          { icon: User, label: '角色库', count: YIREN_CHARACTERS.length, ref: characterSectionRef },
                          { icon: Map, label: '场景库', count: YIREN_SCENES.length, ref: sceneSectionRef },
                          { icon: Box, label: '道具库', count: YIREN_PROPS.length, ref: propSectionRef },
                        ].map((item) => (
                          <li key={item.label} onClick={() => item.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="flex items-center justify-between group cursor-pointer rounded-lg px-2 py-1.5 hover:bg-[rgba(255,255,255,0.04)] transition-colors">
                            <div className="flex items-center gap-2 text-[#888] text-xs group-hover:text-white transition-colors">
                              <item.icon className="w-3.5 h-3.5" />
                              {item.label}
                            </div>
                            <span className="text-[10px] font-mono text-[#444] group-hover:text-[#00ffcc]">{item.count}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-[18px] border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] p-4 text-xs text-[#b8c4d8] leading-6">
                      当前接入：<span className="text-white">异人之下：刃斩碧蛊</span>
                      <br />
                      包含角色正面肖像、三视图，场景多角度，以及道具三视图图板。
                    </div>
                  </div>
                </Panel>

                <Panel title="资产总览 / Asset Views" className="flex-1">
                  <div ref={assetsScrollRef} className="p-5 space-y-6 overflow-auto h-full">
                    <div ref={characterSectionRef}>
                      <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9fb0cd]">角色资产</div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                        {YIREN_CHARACTERS.map((character) => (
                          <div key={character.id} className="rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-3.5">
                            <div className="mb-3 flex items-center justify-between">
                              <div className="text-sm font-semibold text-white">{character.name}</div>
                              <div className="text-[10px] text-[#aebad0]">角色设定资产</div>
                            </div>
                            <div className="space-y-3">
                              <div>
                                <button onClick={() => setLightboxImage({ src: character.portrait, title: `${character.name} · 正面肖像` })} className="block w-full overflow-hidden rounded-xl bg-[#111] border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.16)] transition-colors">
                                  <img src={character.portrait} alt={`${character.name}-portrait`} className="aspect-[3/4] w-full object-contain" referrerPolicy="no-referrer" />
                                </button>
                                <div className="mt-2 text-[10px] text-[#aebad0]">正面肖像 / 3:4</div>
                              </div>
                              <div>
                                  <button onClick={() => setLightboxImage({ src: character.turnaround, title: `${character.name} · 三视图` })} className="block w-full overflow-hidden rounded-xl bg-[#111] border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.16)] transition-colors">
                                  <img src={character.turnaround} alt={`${character.name}-turnaround`} className="aspect-[21/9] w-full object-contain" referrerPolicy="no-referrer" />
                                </button>
                                  <div className="mt-2 text-[10px] text-[#aebad0]">三视图 / 21:9 图板</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div ref={sceneSectionRef}>
                      <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9fb0cd]">场景资产</div>
                      {YIREN_SCENES.map((scene) => (
                        <div key={scene.id} className="rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-3.5">
                          <div className="mb-3 text-sm font-semibold text-white">{scene.name}</div>
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                            {scene.views.map((view, index) => (
                              <div key={view}>
                                <button onClick={() => setLightboxImage({ src: view, title: `${scene.name} · ${index === 0 ? '主视角' : index === 1 ? '近景参考' : '多角度图板'}` })} className="block w-full overflow-hidden rounded-xl bg-[#111] border border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.16)] transition-colors">
                                  <img src={view} alt={`${scene.name}-${index + 1}`} className={`w-full bg-[#111] ${index === 1 ? 'aspect-[4/3] object-contain' : index === 2 ? 'aspect-[16/9] object-contain' : 'aspect-video object-cover'}`} referrerPolicy="no-referrer" />
                                </button>
                                <div className="mt-2 text-[10px] text-[#aebad0]">{index === 0 ? '主视角' : index === 1 ? '近景参考' : '多角度图板'}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div ref={propSectionRef}>
                      <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-[#9fb0cd]">道具资产</div>
                      {YIREN_PROPS.map((prop) => (
                        <div key={prop.id} className="rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-3.5">
                          <div className="mb-3 flex items-center justify-between">
                            <div className="text-sm font-semibold text-white">{prop.name}</div>
                            <div className="text-[10px] text-[#aebad0]">{prop.note}</div>
                          </div>
                          <button onClick={() => setLightboxImage({ src: prop.image, title: `${prop.name} · 三视图图板` })} className="block w-full overflow-hidden rounded-xl border border-[rgba(255,255,255,0.06)] bg-[#111] px-4 py-4 hover:border-[rgba(255,255,255,0.16)] transition-colors">
                            <img src={prop.image} alt={prop.name} className="aspect-[18/8] w-full object-contain" referrerPolicy="no-referrer" />
                          </button>
                          <div className="mt-2 text-[11px] leading-6 text-[#c4cede]">单张拼合三视图图板，适合作为道具设定参考。</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Panel>
              </div>
            </motion.div>
          )}

          {lightboxImage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 px-6 py-8" onClick={() => setLightboxImage(null)}>
              <div className="relative w-full max-w-[1400px]" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => setLightboxImage(null)}
                  className="absolute -top-12 right-0 rounded-full border border-[rgba(255,255,255,0.12)] bg-[rgba(255,255,255,0.06)] px-4 py-2 text-xs text-white hover:bg-[rgba(255,255,255,0.12)]"
                >
                  关闭
                </button>
                <div className="mb-3 text-sm text-[#dce6f6]">{lightboxImage.title}</div>
                <div className="overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[#0b0f15] p-4 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                  <img src={lightboxImage.src} alt={lightboxImage.title} className="max-h-[78vh] w-full object-contain" referrerPolicy="no-referrer" />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'styles' && (() => {
            const selectedStyle = STYLES.find((style) => style.id === activeStyle) ?? STYLES[0];

            return (
              <motion.div 
                key="styles"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full"
              >
                <div className="flex h-full gap-6">
                  <Panel title="导演索引 / Directors" className="w-80 shrink-0">
                    <div className="p-4 space-y-3">
                      {STYLES.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => setActiveStyle(style.id)}
                          className={`w-full rounded-[20px] border p-3 text-left transition-all ${
                            activeStyle === style.id
                              ? 'border-[rgba(133,169,255,0.34)] bg-[rgba(133,169,255,0.1)] shadow-[0_0_0_1px_rgba(133,169,255,0.06)]'
                              : 'border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(255,255,255,0.12)]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={style.image}
                              alt={style.name}
                              className="h-16 w-24 rounded-xl object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <div className={`text-sm font-semibold ${activeStyle === style.id ? 'text-[#eef3ff]' : 'text-[#d3dceb]'}`}>{style.name}</div>
                              <div className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#95a3bc]">{style.subtitle}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </Panel>

                  <Panel title="风格预览 / Preview" className="flex-[1.1]">
                    <div className="p-6 h-full flex flex-col gap-5">
                      <div className="relative overflow-hidden rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)]">
                        <img
                          src={selectedStyle.image}
                          alt={selectedStyle.name}
                          className="aspect-video w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,8,12,0.08),rgba(4,6,10,0.6))]" />
                        <div className="absolute left-6 bottom-6 max-w-xl">
                          <div className="text-[11px] uppercase tracking-[0.24em] text-[#c7d3e6]">Director Study</div>
                          <h2 className="mt-2 text-3xl font-semibold text-white">{selectedStyle.name}</h2>
                          <p className="mt-2 text-sm text-[#dde5f6]">{selectedStyle.subtitle}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {selectedStyle.gallery.map((image, index) => (
                          <div key={image} className="overflow-hidden rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)]">
                            <img
                              src={image}
                              alt={`${selectedStyle.name}-${index + 1}`}
                              className="aspect-video w-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </Panel>

                  <Panel title="风格档案 / Dossier" className="w-[29rem] shrink-0">
                    <div className="p-6 space-y-5 overflow-auto">
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.2em] text-[#a8b4cb]">Style Description</div>
                        <p className="mt-3 text-sm leading-7 text-[#d6deee]">{selectedStyle.description}</p>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {selectedStyle.palette.map((color) => (
                          <div key={color} className="space-y-2">
                            <div className="h-12 rounded-xl border border-[rgba(255,255,255,0.08)]" style={{ backgroundColor: color }} />
                            <div className="text-[10px] font-mono text-[#aebad0]">{color}</div>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-4">
                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Mood</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedStyle.mood.map((item) => (
                              <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{item}</span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Lighting</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedStyle.lighting.map((item) => (
                              <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{item}</span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Camera Language</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedStyle.cameraLanguage.map((item) => (
                              <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{item}</span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Composition</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedStyle.composition.map((item) => (
                              <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{item}</span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Texture</div>
                          <div className="flex flex-wrap gap-2">
                            {selectedStyle.texture.map((item) => (
                              <span key={item} className="rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] px-3 py-1 text-[11px] text-[#dde6f7]">{item}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-[20px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#a2afc8] mb-2">Prompt Seed</div>
                        <div className="text-xs font-mono leading-6 text-[#dbe4f5]">{selectedStyle.promptSeed}</div>
                      </div>

                      <div className="rounded-[20px] border border-[rgba(243,181,107,0.18)] bg-[rgba(243,181,107,0.08)] p-4">
                        <div className="text-[10px] uppercase tracking-[0.18em] text-[#ffd8aa] mb-2">AI Direction</div>
                        <div className="text-sm leading-6 text-[#ffe6c4]">{selectedStyle.aiDirection}</div>
                      </div>

                      <button
                        onClick={() => {
                          setAppliedStyleId(selectedStyle.id);
                          handleApplyStyleToShot(selectedStyle);
                          navigateTo('script');
                        }}
                        className="w-full rounded-full border border-[rgba(133,169,255,0.28)] bg-[linear-gradient(180deg,rgba(133,169,255,0.24),rgba(94,126,212,0.18))] px-4 py-3 text-sm font-semibold text-[#eef3ff] transition-colors hover:bg-[linear-gradient(180deg,rgba(133,169,255,0.3),rgba(94,126,212,0.24))]"
                      >
                        应用于当前镜头
                      </button>
                    </div>
                  </Panel>
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 border-t border-[rgba(255,255,255,0.08)] bg-[rgba(7,10,16,0.64)] px-8 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#97a4bd]">
          <div className="flex gap-6">
            <span className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-[#7de2b8]" />
              Prompt Engine Stable
            </span>
            <span className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-[#85a9ff]" />
              Postmodern Studio UI Pass
            </span>
          </div>
          <div>v0.5.0</div>
        </div>
      </footer>

      <div className="pointer-events-none fixed bottom-5 right-7 z-20 text-right">
        <div className="atticus-signature text-[22px] text-[rgba(255,236,228,0.5)]">Atticus·Xu</div>
      </div>
    </div>
  );
}
