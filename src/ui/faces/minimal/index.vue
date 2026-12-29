<script setup lang="ts">
/**
 * 极简正装表盘（玫瑰金蛋白石盘高定版，江诗丹顿 Patrimony / 卡地亚 Ronde Louis 气质）。
 *
 * 形状与排版保持不变：正圆轮廓（viewBox 200×200）、XII / III / VI / IX 四个罗马数字保持正立不随角度倾倒、
 * 其余 8 个点位为短棒时标、经典时分秒三针与大留白布局（不加分钟轨道与多余文字），容器尺寸比例不变。
 * 表盘显示面铺三层团花机镂底纹（参考防伪团花：外圈大花瓣互扣 + 中心放射扇面 + 花瓣波浪内框与中心小团花），
 * 淡薄荷青瓷色细线在蛋白石底上呈浅浮雕感，时标与罗马字置于其上清晰可读。
 * 工艺升级（纯 SVG 渐变与几何切面，零滤镜、无发光）：
 * - 5N 玫瑰金表圈：平滑凸面径向剖面渐变 + 斜向镜面角度反光 + 内倒角高光与外唇亮线，表盘凹入壳内；
 * - 象牙白蛋白石盘：温润乳白径向渐变 + 微暖边缘氧化晕，大留白细腻如哑光蛋壳釉；
 * - 立体玫瑰金罗马字：衬线古典字形 + 金属红金渐变填字 + 细微下沿压印阴影，模拟表盘烫金浮雕；
 * - 立体切面红金棒标：双棱面明暗 + 盘面微投影；玫瑰金太妃时分针 + 烤蓝钢细秒针（圆环尾配重）+ 红金轴帽。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { clockHands } from '@/core/clock';
import type { FaceProps } from '../types';

const props = defineProps<FaceProps>();

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

const hands = computed(() => clockHands(props.now));

function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [100 + r * Math.sin(rad), 100 - r * Math.cos(rad)];
}

// 罗马数字时标（12/3/6/9 罗马字保持正立，中心半径 73.5u，与原型 y=26 位置基本一致）
const ROMAN: Record<number, string> = { 0: 'XII', 3: 'III', 6: 'VI', 9: 'IX' };
const marks = Array.from({ length: 12 }, (_, i) => {
  const angle = i * 30;
  const label = ROMAN[i] ?? '';
  const [x, y] = polar(73.5, angle);
  return { angle, label, x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
});

// 玫瑰金表圈高光弧（左上外唇、右下内倒角）
const roseOuterGlintD = `M${polar(96.8, -58)[0].toFixed(2)},${polar(96.8, -58)[1].toFixed(2)} A96.8,96.8 0 0 1 ${polar(96.8, 28)[0].toFixed(2)},${polar(96.8, 28)[1].toFixed(2)}`;
const roseInnerGlintD = `M${polar(87.4, 112)[0].toFixed(2)},${polar(87.4, 112)[1].toFixed(2)} A87.4,87.4 0 0 1 ${polar(87.4, 168)[0].toFixed(2)},${polar(87.4, 168)[1].toFixed(2)}`;

// 纤细太妃针几何（局部原点为针轴 (0,0)）
const hourOutline = 'M0,-54 L2.0,-6 L1.2,8.5 L-1.2,8.5 L-2.0,-6 Z';
const hourLeftD = 'M0,-54 L-2.0,-6 L-1.2,8.5 L0,8.5 Z';
const hourRightD = 'M0,-54 L2.0,-6 L1.2,8.5 L0,8.5 Z';

const minuteOutline = 'M0,-71 L1.5,-6 L0.95,9.5 L-0.95,9.5 L-1.5,-6 Z';
const minuteLeftD = 'M0,-71 L-1.5,-6 L-0.95,9.5 L0,9.5 Z';
const minuteRightD = 'M0,-71 L1.5,-6 L0.95,9.5 L0,9.5 Z';

// ---- 团花机镂底纹（内摆线花瓣 + 放射交织扇面 + 波浪边内框；模块级静态计算一次，仅占 3 个 <path> 节点） ----
/** 双向量反向旋转内摆线：A、B 为两矢量半径，n 决定瓣数，rot 为整曲线相位转角（弧度） */
function spiroCurve(A: number, B: number, n: number, rot: number, samples: number): string {
  const parts: string[] = [];
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x0 = A * Math.cos(t) + B * Math.cos(n * t);
    const y0 = A * Math.sin(t) - B * Math.sin(n * t);
    const x = x0 * cr - y0 * sr;
    const y = x0 * sr + y0 * cr;
    parts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `${parts.join('')}Z`;
}

/** 花瓣波浪闭合线（半径 r0 叠加 lobes 瓣余弦起伏） */
function scallopWave(r0: number, amp: number, lobes: number, rot: number, samples: number): string {
  const parts: string[] = [];
  for (let i = 0; i <= samples; i++) {
    const a = (i / samples) * Math.PI * 2 + rot;
    const r = r0 + amp * Math.cos(lobes * a);
    parts.push(`${i === 0 ? 'M' : 'L'}${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`);
  }
  return `${parts.join('')}Z`;
}

// 外圈：12 份 n=8 大花瓣曲线以 2.6° 微差互扣叠出外圈花瓣冠（外径 79u，留在表盘 86.2u 内）
const guillocheOuterD = Array.from({ length: 12 }, (_, j) =>
  spiroCurve(49, 30, 8, (j * 2.6 * Math.PI) / 180, 1100),
).join('');
// 内圈：8 份 n=11 曲线以 4.4° 微差旋转，形成自中心星环向外扇形展开并与外花瓣交叠的细放射纹
const guillocheFanD = Array.from({ length: 8 }, (_, j) =>
  spiroCurve(38, 27, 11, (j * 4.4 * Math.PI) / 180, 1100),
).join('');
// 骨架圈：r40.5 主波浪内框 + 中心 r11.5 与 r8.2 双层星形小团花环
const guillocheRingD =
  scallopWave(40.5, 1.7, 18, 0, 900) +
  scallopWave(11.5, 1.3, 12, 0, 600) +
  scallopWave(8.2, 0.8, 10, 0.3, 400);
</script>

<template>
  <div class="face-minimal">
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <!-- 5N 玫瑰金表圈径向剖面（凸面平滑过渡 + 外唇细亮线 + 外缘深铜色暗边） -->
        <radialGradient :id="id('roseCase')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#cd8b62" />
          <stop offset="87.5%" stop-color="#9c5530" />
          <stop offset="90.5%" stop-color="#f2c6a5" />
          <stop offset="93%" stop-color="#ffe1cb" />
          <stop offset="96.5%" stop-color="#b97047" />
          <stop offset="98.8%" stop-color="#f5cdaF" />
          <stop offset="100%" stop-color="#46210e" />
        </radialGradient>
        <!-- 玫瑰金表圈镜面角度反光 -->
        <linearGradient :id="id('roseAngle')" x1="0.05" y1="0.05" x2="0.95" y2="0.95">
          <stop offset="0%" stop-color="#fff4ea" stop-opacity="0.85" />
          <stop offset="24%" stop-color="#ffe3cc" stop-opacity="0.28" />
          <stop offset="46%" stop-color="#4a2311" stop-opacity="0.34" />
          <stop offset="68%" stop-color="#ffdfc6" stop-opacity="0.55" />
          <stop offset="86%" stop-color="#ffd9bd" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#33180a" stop-opacity="0.4" />
        </linearGradient>
        <!-- 暖象牙白蛋白石盘面（细腻蛋壳釉光泽） -->
        <radialGradient :id="id('opaline')" cx="46%" cy="40%" r="66%">
          <stop offset="0%" stop-color="#fdfaf3" />
          <stop offset="55%" stop-color="#f6efe2" />
          <stop offset="88%" stop-color="#ede3d1" />
          <stop offset="100%" stop-color="#e0d2ba" />
        </radialGradient>
        <!-- 烫金罗马字金属红金渐变 -->
        <linearGradient :id="id('roseInk')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#e8b28d" />
          <stop offset="45%" stop-color="#b96f45" />
          <stop offset="100%" stop-color="#854622" />
        </linearGradient>
        <!-- 棒标与太妃针红金棱面明暗 -->
        <linearGradient :id="id('barL')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#fff0e3" />
          <stop offset="100%" stop-color="#f2c9a9" />
        </linearGradient>
        <linearGradient :id="id('barR')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#c8835a" />
          <stop offset="100%" stop-color="#96522d" />
        </linearGradient>
        <linearGradient :id="id('roseHandL')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffe9d6" />
          <stop offset="100%" stop-color="#f4caa7" />
        </linearGradient>
        <linearGradient :id="id('roseHandR')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c47e55" />
          <stop offset="100%" stop-color="#8e4d29" />
        </linearGradient>
        <!-- 烤蓝钢秒针 -->
        <linearGradient :id="id('bluedNeedle')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0f3578" />
          <stop offset="45%" stop-color="#3b7de0" />
          <stop offset="100%" stop-color="#123f8c" />
        </linearGradient>
        <radialGradient :id="id('rosePin')" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#fff2e6" />
          <stop offset="50%" stop-color="#e0a582" />
          <stop offset="100%" stop-color="#864828" />
        </radialGradient>
      </defs>

      <!-- 1. 表壳贴影 -->
      <circle cx="100" cy="102.4" r="96.2" fill="#000000" opacity="0.14" />
      <circle cx="100" cy="101" r="97" fill="#000000" opacity="0.14" />

      <!-- 2. 玫瑰金表圈与下凹表盘 -->
      <circle cx="100" cy="100" r="97.5" :fill="`url(#${id('roseCase')})`" stroke="#4a2513" stroke-width="0.45" />
      <circle cx="100" cy="100" r="97.5" :fill="`url(#${id('roseAngle')})`" />
      <path :d="roseOuterGlintD" fill="none" stroke="#fff5ec" stroke-width="0.7" stroke-linecap="round" opacity="0.85" />
      <path :d="roseInnerGlintD" fill="none" stroke="#ffe8d4" stroke-width="0.6" stroke-linecap="round" opacity="0.65" />

      <circle cx="100" cy="100" r="86.2" :fill="`url(#${id('opaline')})`" stroke="#5a2e17" stroke-width="1.1" stroke-opacity="0.42" />
      <circle cx="100" cy="100" r="85.3" fill="none" stroke="#ffffff" stroke-width="0.4" stroke-opacity="0.75" />

      <!-- 2.5 团花机镂底纹（画在蛋白石盘之上、时标与指针之下；淡薄荷青瓷色低透明细线，不抢读数） -->
      <g transform="translate(100 100)" fill="none" stroke-linejoin="round" pointer-events="none" class="guilloche-layer">
        <path :d="guillocheOuterD" data-guilloche="outer" stroke="#3c9882" stroke-width="0.27" stroke-opacity="0.34" />
        <path :d="guillocheFanD" data-guilloche="fan" stroke="#3c9882" stroke-width="0.24" stroke-opacity="0.27" />
        <path :d="guillocheRingD" data-guilloche="ring" stroke="#2f8a74" stroke-width="0.34" stroke-opacity="0.32" />
      </g>

      <!-- 3. 8 根立体切面玫瑰金短棒时标（避开 12/3/6/9 罗马位） -->
      <g v-for="m in marks" :key="`bar-${m.angle}`">
        <g v-if="!m.label" :transform="`translate(100 100) rotate(${m.angle})`" :data-baton="m.angle">
          <path d="M-0.8,-84 L0.8,-84 L0.8,-77 L-0.8,-77 Z" transform="translate(0.55 0.75)" fill="#4a2c18" opacity="0.16" />
          <path d="M0,-84 L-0.8,-83.4 L-0.8,-77 L0,-77 Z" :fill="`url(#${id('barL')})`" />
          <path d="M0,-84 L0.8,-83.4 L0.8,-77 L0,-77 Z" :fill="`url(#${id('barR')})`" />
          <path d="M0,-84 L0.8,-83.4 L0.8,-77 L-0.8,-77 L-0.8,-83.4 Z" fill="none" stroke="#7a4426" stroke-width="0.14" />
        </g>
      </g>

      <!-- 4. 四个正立烫金罗马数字（直接以绝对坐标摆位，不做旋转保持正立；下沿浮雕暗影 + 红金字面） -->
      <g v-for="m in marks" :key="`rom-${m.angle}`">
        <template v-if="m.label">
          <text
            :x="m.x" :y="m.y + 0.5" class="roman roman-shadow"
            text-anchor="middle" dominant-baseline="central"
          >{{ m.label }}</text>
          <text
            :x="m.x" :y="m.y" class="roman" :data-roman="m.label"
            :fill="`url(#${id('roseInk')})`"
            text-anchor="middle" dominant-baseline="central"
          >{{ m.label }}</text>
        </template>
      </g>

      <!-- 5. 玫瑰金纤细太妃时分针 -->
      <g :transform="`translate(100 100) rotate(${hands.hour})`">
        <path :d="hourOutline" transform="translate(1.1 1.5)" fill="#3b2312" opacity="0.16" />
        <path :d="hourLeftD" :fill="`url(#${id('roseHandL')})`" />
        <path :d="hourRightD" :fill="`url(#${id('roseHandR')})`" />
        <path :d="hourOutline" fill="none" stroke="#68391d" stroke-width="0.24" stroke-linejoin="round" />
      </g>
      <g :transform="`translate(100 100) rotate(${hands.minute})`">
        <path :d="minuteOutline" transform="translate(1 1.4)" fill="#3b2312" opacity="0.15" />
        <path :d="minuteLeftD" :fill="`url(#${id('roseHandL')})`" />
        <path :d="minuteRightD" :fill="`url(#${id('roseHandR')})`" />
        <path :d="minuteOutline" fill="none" stroke="#68391d" stroke-width="0.22" stroke-linejoin="round" />
      </g>

      <!-- 6. 烤蓝钢细秒针（带圆环尾配重） -->
      <g v-if="seconds" class="second-hand" :transform="`translate(100 100) rotate(${hands.second})`">
        <path d="M0,-82 L0.4,-5 L0.35,16 L-0.35,16 L-0.4,-5 Z" transform="translate(0.75 1)" fill="#3b2312" opacity="0.14" />
        <circle cx="0" cy="14" r="2.3" fill="none" stroke="#1750a6" stroke-width="0.8" />
        <path d="M0,-82 L0.4,-5 L0.35,16 L-0.35,16 L-0.4,-5 Z" :fill="`url(#${id('bluedNeedle')})`" />
        <line x1="-0.1" y1="-78" x2="-0.1" y2="10" stroke="#7db2ff" stroke-width="0.14" opacity="0.8" />
      </g>

      <!-- 7. 玫瑰金轴帽 -->
      <circle cx="100" cy="100.4" r="2.5" fill="#3b2312" opacity="0.2" />
      <circle cx="100" cy="100" r="2.1" :fill="`url(#${id('rosePin')})`" stroke="#6b381c" stroke-width="0.22" />
      <circle cx="100" cy="100" r="0.85" :fill="`url(#${id('rosePin')})`" stroke="#8a4b29" stroke-width="0.18" />
    </svg>
  </div>
</template>

<style scoped>
.face-minimal {
  width: clamp(180px, 36cqmin, 360px);
  height: clamp(180px, 36cqmin, 360px);
}
svg { width: 100%; height: 100%; display: block; }
.roman {
  font-family: Georgia, 'Times New Roman', 'Liberation Serif', serif;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.roman-shadow { fill: #6e3b1e; opacity: 0.22; }
</style>
