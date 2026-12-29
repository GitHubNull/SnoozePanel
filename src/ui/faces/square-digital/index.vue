<script setup lang="ts">
/**
 * 方形数字表盘（100% 实物真空荧光管电子钟版）：拉丝不锈钢外壳（带岁月痕迹）+ 烟色玻璃盖板 + 青绿 VFD 荧光屏。
 *
 * 发光元件仅两类，其余一概不发光：
 * - 真空荧光管（VFD）：HH:MM 大号七段荧光笔段（均匀青绿磷光色、暗色幽灵灭段），开启秒时右侧小号荧光 SS，
 *   底部同屏荧光字符日期与星期；12 小时制时右上小荧光字 AM/PM。
 * - LED 灯珠：冒号为两颗圆形透镜灯珠嵌在暗色灯座里，以 CSS steps 动画每秒亮灭（不触发 Vue 重渲染）。
 *
 * 外壳为拉丝不锈钢（静态金属材质，靠环境反射而非自发光）：
 * - 金属光泽：多波段高反差 steelBody 渐变 + 与外壳反向的 steelBezel 内倒角圈渐变（相邻斜面反射方向相反是不锈钢的关键），
 *   上铺两组细发丝拉丝合并 path（2 个节点画出约 180 道平行拉丝纹理）。
 * - 岁月痕迹：四角与边框凹槽处的氧化包浆暗斑（径向渐变自然衰减，零滤镜）、边角手摸磨损的断续亮痕、
 *   落在顶/底/左/右四条外露金属边带上的细微划痕与深色摩擦痕（合并为少数几个 path，不跨到玻璃上）。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { formatDate, formatClock } from '@/core/clock';
import type { FaceProps } from '../types';
import SevenSegmentDigit from './SevenSegmentDigit.vue';

const props = defineProps<FaceProps>();

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

// 大时分（无秒），小秒组与 AM/PM 独立取值
const hm = computed(() => formatClock(props.now, props.hour24, false).main.split(':'));
const hh = computed(() => hm.value[0] ?? '00');
const mm = computed(() => hm.value[1] ?? '00');
const ss = computed(() => String(props.now.getSeconds()).padStart(2, '0'));
const period = computed(() => formatClock(props.now, props.hour24, false).period);

// 日期与星期（保留原有信息，荧光屏同屏字符显示）
const dateText = computed(() => `${formatDate(props.now, 'YYYY-MM-DD')} 周${formatDate(props.now, 'ddd')}`);

// 大屏 H:MM 定位（开启秒时左移给右侧小秒组让位；关秒时整体右移 31.3u 居中）
const BIG_S = 0.84;
const BIG_H = 108 * BIG_S;        // 90.72
const BIG_TOP = 126;
const SM_S = 0.4;
const SM_H = 108 * SM_S;          // 43.2
const SM_TOP = BIG_TOP + BIG_H - SM_H; // 底对齐大号时分

const mainShift = computed(() => (props.seconds ? 0 : 31.3));
const bigX = computed(() => [
  50 + mainShift.value,
  106 + mainShift.value,
  181 + mainShift.value,
  237 + mainShift.value,
]);
const colonX = computed(() => 169 + mainShift.value);
const colonYs = [BIG_TOP + 29, BIG_TOP + 61.7];

// ---- 拉丝与磨损静态纹理数据（模块加载期生成一次，永不随时间重算） ----
// 两组斜向平行发丝线（间距 6.4u、相位错开 3.2u）：一亮一暗叠加出拉丝钢细腻纹路
const buildBrush = (phase: number): string => {
  const out: string[] = [];
  for (let t = -170 + phase; t <= 430; t += 6.4) {
    out.push(`M${t.toFixed(1)},404L${(t + 540).toFixed(1)},${(404 - 172.8).toFixed(1)}`);
  }
  return out.join('');
};
const BRUSH_LIGHT = buildBrush(0);
const BRUSH_DARK = buildBrush(3.2);

// 外露金属边带（避开玻璃与内框区域）上的细划痕：细亮划痕 + 深色摩擦痕两组多子路径
const scratchLight = [
  // 顶边带 y∈[25,39]（短促细碎、融入拉丝方向）
  'M52,30.5 L64,29.8', 'M96,35 L108,35.6', 'M146,28.5 L153,27.9', 'M248,32 L264,31.2',
  'M292,36.5 L301,35.8', 'M326,28.5 L338,29.6',
  // 底边带 y∈[361,379]
  'M66,366.5 L78,365.8', 'M112,373.5 L126,374', 'M196,364.2 L208,363.5', 'M252,371.5 L263,370.8',
  'M310,366.2 L320,367',
  // 左边带 x∈[17,28] 与右边带 x∈[372,383]
  'M21,86 L22.2,98', 'M20,154 L21.6,166', 'M23.5,240 L22,254', 'M20.5,302 L22,312',
  'M376,98 L377.2,110', 'M377.5,182 L376,194', 'M375.5,264 L377,276', 'M377,322 L378.2,332',
  // 打盹键上表面浅划痕
  'M104,20 L116,19.5', 'M214,22.5 L226,22',
].join('');
const scratchDark = [
  'M78,38 L88,37.4', 'M176,30 L186,30.6', 'M268,37.5 L277,37',
  'M88,377.5 L100,376.8', 'M232,377 L242,377.6', 'M298,363.4 L308,364',
  'M26,120 L25.2,130', 'M25,282 L26,292', 'M373,140 L374,150', 'M372,302 L373,311',
  'M168,25.4 L176,26',
].join('');
// 边角手摸包浆磨损出的极断续亮痕（短、弱，融入金属倒角）
const edgeWear = 'M28.5,58 L28.5,68 M16.2,126 L16.2,138 M16.2,250 L16.2,260 M92,24.2 L108,24.2 M218,24.2 L230,24.2 M322,24.2 L336,24.2';

// ---- 局部锈迹（固定种子伪随机一次性生成：不规则晕染斑 + 点蚀坑 + 划痕沁锈，静态不闪烁） ----
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 用中点二次贝塞尔平滑闭合多边形，生成边缘圆润但不规则的有机斑块轮廓 */
function organicBlob(cx: number, cy: number, r: number, rng: () => number, n = 14): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const rr = r * (0.62 + rng() * 0.62);
    pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
  }
  const mid = (a: [number, number], b: [number, number]) => `${((a[0] + b[0]) / 2).toFixed(2)},${((a[1] + b[1]) / 2).toFixed(2)}`;
  let d = `M${mid(pts[n - 1], pts[0])}`;
  for (let i = 0; i < n; i++) {
    d += `Q${pts[i][0].toFixed(2)},${pts[i][1].toFixed(2)} ${mid(pts[i], pts[(i + 1) % n])}`;
  }
  return `${d}Z`;
}

function dotSubpath(x: number, y: number, r: number): string {
  return `M${(x - r).toFixed(2)},${y.toFixed(2)}a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(2 * r).toFixed(2)},0a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(-2 * r).toFixed(2)},0Z`;
}

const rustRng = mulberry32(20261229);
// 锈斑中心只落在四条外露金属边带与四角（底部水汽重，锈斑略多偏大）
const rustAnchors: [number, number, number][] = [
  // [cx, cy, 基准半径]
  [42, 368, 12.5], [74, 375, 8], [138, 366, 7.5], [186, 377, 6], [232, 365, 6.5],
  [292, 371, 10.5], [354, 365, 13], [374, 344, 7], [376, 232, 6.5], [374, 112, 8.5],
  [348, 32, 9.5], [256, 31, 6], [118, 33, 8], [36, 34, 10], [24, 96, 7.5], [25, 214, 6], [22, 312, 8.5],
];
const rustCoreParts: string[] = [];
const rustSpeckParts: string[] = [];
const rustPitParts: string[] = [];
const rustHaloD = rustAnchors.map(([cx, cy, r]) => {
  const blob = organicBlob(cx, cy, r, rustRng);
  const core = organicBlob(cx + (rustRng() - 0.5) * 3, cy + (rustRng() - 0.5) * 3, r * 0.48, rustRng, 11);
  rustCoreParts.push(core);
  // 围绕锈斑中心高斯式衰减散布锈点与点蚀坑（中心密、边缘疏）
  const count = Math.round(r * 5.5);
  for (let i = 0; i < count; i++) {
    const ang = rustRng() * Math.PI * 2;
    const dist = (rustRng() + rustRng()) * 0.62 * r * 1.9;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist * 0.85;
    if (rustRng() > 0.38) rustSpeckParts.push(dotSubpath(px, py, 0.5 + rustRng() * 1.05));
    else rustPitParts.push(dotSubpath(px, py, 0.28 + rustRng() * 0.55));
  }
  return blob;
});
const rustCoreD = rustCoreParts.join('');
const rustSpeckD = rustSpeckParts.join('');
const rustPitD = rustPitParts.join('');
</script>

<template>
  <div class="face-vfd-clock">
    <svg viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <!-- 不锈钢主壳多波段反射渐变（环境亮暗条纹交替是金属光泽的核心） -->
        <linearGradient :id="id('steelBody')" x1="0.08" y1="0" x2="0.88" y2="1">
          <stop offset="0%" stop-color="#e8ecef" />
          <stop offset="12%" stop-color="#a3abb4" />
          <stop offset="24%" stop-color="#eef1f4" />
          <stop offset="38%" stop-color="#767f89" />
          <stop offset="50%" stop-color="#bcc3ca" />
          <stop offset="63%" stop-color="#58606a" />
          <stop offset="76%" stop-color="#d2d8de" />
          <stop offset="90%" stop-color="#858d96" />
          <stop offset="100%" stop-color="#b6bec6" />
        </linearGradient>
        <!-- 内倒角金属圈反向渐变（相邻斜面反射方向相反） -->
        <linearGradient :id="id('steelBezel')" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#dfe4e8" />
          <stop offset="30%" stop-color="#7a828b" />
          <stop offset="52%" stop-color="#eef2f5" />
          <stop offset="78%" stop-color="#555d66" />
          <stop offset="100%" stop-color="#b4bcc4" />
        </linearGradient>
        <!-- 氧化包浆与油污暗沉：暖褐灰径向衰减（无硬边） -->
        <radialGradient :id="id('patina')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#3c3426" stop-opacity="0.46" />
          <stop offset="55%" stop-color="#4a4132" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#4a4132" stop-opacity="0" />
        </radialGradient>
        <!-- 锈斑晕染渐变：外圈浅褐氧化晕、中段铁锈棕、中心深褐（默认 objectBoundingBox 各自映射到每块锈斑） -->
        <radialGradient :id="id('rustStain')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#6a3216" stop-opacity="0.68" />
          <stop offset="38%" stop-color="#8e461f" stop-opacity="0.46" />
          <stop offset="72%" stop-color="#7c4b2b" stop-opacity="0.2" />
          <stop offset="100%" stop-color="#7c4b2b" stop-opacity="0" />
        </radialGradient>
        <!-- 打盹键拉丝金属渐变 -->
        <linearGradient :id="id('snooze')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d9dfe5" />
          <stop offset="35%" stop-color="#9aa2ab" />
          <stop offset="70%" stop-color="#6c747d" />
          <stop offset="100%" stop-color="#aab2ba" />
        </linearGradient>
        <!-- 烟色亚克力玻璃底 -->
        <radialGradient :id="id('glass')" cx="50%" cy="44%" r="72%">
          <stop offset="0%" stop-color="#0d1d18" />
          <stop offset="68%" stop-color="#08130f" />
          <stop offset="100%" stop-color="#040907" />
        </radialGradient>
        <!-- 玻璃盖板斜向环境反光（静态） -->
        <linearGradient :id="id('sheen')" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.075" />
          <stop offset="55%" stop-color="#ffffff" stop-opacity="0.025" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
        <!-- LED 灯珠透镜球面高光 -->
        <radialGradient :id="id('ledOn')" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stop-color="#b8ffe2" />
          <stop offset="42%" stop-color="#3cf5b8" />
          <stop offset="100%" stop-color="#14b884" />
        </radialGradient>
        <radialGradient :id="id('ledOff')" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stop-color="#265247" />
          <stop offset="100%" stop-color="#122921" />
        </radialGradient>
        <clipPath :id="id('shellClip')">
          <rect x="14" y="22" width="372" height="362" rx="44" />
        </clipPath>
        <clipPath :id="id('glassClip')">
          <rect x="40" y="52" width="320" height="296" rx="20" />
        </clipPath>
      </defs>

      <!-- 1. 桌面接触阴影 -->
      <rect x="14" y="28" width="372" height="362" rx="44" fill="#000000" opacity="0.16" />
      <rect x="16" y="25" width="368" height="362" rx="44" fill="#000000" opacity="0.24" />

      <!-- 2. 顶部不锈钢打盹按键（拉丝金属面 + 根部接缝暗线） -->
      <rect x="66" y="11" width="268" height="22" rx="7" :fill="`url(#${id('snooze')})`" stroke="#2b3036" stroke-width="1.2" />
      <path d="M74,14.5 L326,14.5" stroke="#f4f7fa" stroke-width="1.2" stroke-linecap="round" opacity="0.65" />
      <rect x="62" y="28" width="276" height="4" rx="2" fill="#000000" opacity="0.34" />

      <!-- 3. 不锈钢外壳主体 -->
      <rect x="14" y="22" width="372" height="362" rx="44" :fill="`url(#${id('steelBody')})`" stroke="#252a30" stroke-width="1.5" />
      <g :clip-path="`url(#${id('shellClip')})`" pointer-events="none">
        <!-- 发丝拉丝纹理（2 个合并 path） -->
        <path :d="BRUSH_LIGHT" fill="none" stroke="#ffffff" stroke-width="0.65" stroke-opacity="0.11" />
        <path :d="BRUSH_DARK" fill="none" stroke="#1d232a" stroke-width="0.6" stroke-opacity="0.1" />
        <!-- 角落与边框凹槽氧化包浆（暖暗色沉淀，避开中央屏幕读数区视觉焦点） -->
        <ellipse cx="38" cy="366" rx="96" ry="78" :fill="`url(#${id('patina')})`" />
        <ellipse cx="366" cy="360" rx="100" ry="84" :fill="`url(#${id('patina')})`" />
        <ellipse cx="358" cy="44" rx="70" ry="50" :fill="`url(#${id('patina')})`" opacity="0.9" />
        <ellipse cx="52" cy="42" rx="62" ry="46" :fill="`url(#${id('patina')})`" opacity="0.8" />
        <!-- 极淡的旧水渍印与氧化圈（不完整细弧，像擦干后留下的水痕） -->
        <path
          d="M356,369 A9,7 0 0 1 369,362 M42,372 A11,8 0 0 1 58,366 M352,34 A7,5 0 0 1 363,31"
          fill="none" stroke="#3d3425" stroke-width="0.85" stroke-opacity="0.24" stroke-linecap="round"
        />
        <!-- 局部金属锈迹（画在边框与玻璃下层，溢出部分自然被内框与玻璃盖住，绝不污染荧光屏） -->
        <path v-for="(d, i) in rustHaloD" :key="`rust-${i}`" :d="d" :fill="`url(#${id('rustStain')})`" />
        <path :d="rustCoreD" fill="#4c2412" opacity="0.24" />
        <path :d="rustSpeckD" fill="#8d451f" fill-opacity="0.44" />
        <path :d="rustPitD" fill="#33180b" fill-opacity="0.5" />

        <!-- 细划痕与深色摩擦痕（只在四条外露金属边带内，低透明细线） -->
        <path :d="scratchLight" fill="none" stroke="#f7fafc" stroke-width="0.5" stroke-linecap="round" stroke-opacity="0.26" />
        <path :d="scratchDark" fill="none" stroke="#22272e" stroke-width="0.7" stroke-linecap="round" stroke-opacity="0.28" />
      </g>
      <!-- 边角手摸磨损亮痕 + 贴形倒角高光/暗边 -->
      <path :d="edgeWear" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.5" />
      <path
        d="M16.5,96 L16.5,66 A41.5,41.5 0 0 1 58,24.5 L342,24.5 A41.5,41.5 0 0 1 383.5,66 L383.5,96"
        fill="none" stroke="#f7fafc" stroke-width="1.4" stroke-linecap="round" opacity="0.8"
      />
      <path
        d="M15.5,300 L15.5,340 A42.5,42.5 0 0 0 58,382.5 L342,382.5"
        fill="none" stroke="#1e2329" stroke-width="1.6" stroke-linecap="round" opacity="0.85"
      />

      <!-- 4. 机加工不锈钢内倒角圈（反向金属反射）+ 玻璃与金属间黑色橡胶密封圈 -->
      <rect x="31" y="43" width="338" height="314" rx="27" :fill="`url(#${id('steelBezel')})`" stroke="#20252b" stroke-width="1.2" />
      <rect x="39" y="51" width="322" height="298" rx="21" fill="#0b100e" />
      <rect x="40" y="52" width="320" height="296" rx="20" :fill="`url(#${id('glass')})`" />
      <!-- 玻璃内上沿遮挡阴影 -->
      <rect x="41" y="53" width="318" height="12" rx="10" fill="#000000" opacity="0.35" />
      <rect x="41" y="53" width="318" height="5" rx="2.5" fill="#000000" opacity="0.35" />

      <!-- 5. VFD 荧光内容（仅荧光字符与数码管发光） -->
      <text v-if="!hour24" x="344" y="88" class="vfd-ampm" text-anchor="end" dominant-baseline="central">{{ period }}</text>

      <!-- 大号 HH:MM 荧光数码管 -->
      <g :transform="`translate(${bigX[0]} ${BIG_TOP}) scale(${BIG_S})`"><SevenSegmentDigit :digit="hh[0] ?? '0'" /></g>
      <g :transform="`translate(${bigX[1]} ${BIG_TOP}) scale(${BIG_S})`"><SevenSegmentDigit :digit="hh[1] ?? '0'" /></g>
      <g :transform="`translate(${bigX[2]} ${BIG_TOP}) scale(${BIG_S})`"><SevenSegmentDigit :digit="mm[0] ?? '0'" /></g>
      <g :transform="`translate(${bigX[3]} ${BIG_TOP}) scale(${BIG_S})`"><SevenSegmentDigit :digit="mm[1] ?? '0'" /></g>

      <!-- 两颗 LED 灯珠冒号 -->
      <g v-for="(cy, i) in colonYs" :key="i">
        <circle :cx="colonX" :cy="cy" r="5.4" fill="#040806" stroke="#1b2d27" stroke-width="0.9" />
        <circle :cx="colonX" :cy="cy" r="3.6" :fill="`url(#${id('ledOff')})`" />
      </g>
      <g class="led-colon-lit">
        <g v-for="(cy, i) in colonYs" :key="i">
          <circle :cx="colonX" :cy="cy" r="6.5" fill="#2cf2b4" opacity="0.14" />
          <circle :cx="colonX" :cy="cy" r="3.6" :fill="`url(#${id('ledOn')})`" />
        </g>
      </g>

      <!-- 开启秒时右侧小号荧光秒位 -->
      <template v-if="seconds">
        <g :transform="`translate(297 ${SM_TOP}) scale(${SM_S})`"><SevenSegmentDigit :digit="ss[0] ?? '0'" /></g>
        <g :transform="`translate(323 ${SM_TOP}) scale(${SM_S})`"><SevenSegmentDigit :digit="ss[1] ?? '0'" /></g>
      </template>

      <line x1="64" y1="238" x2="336" y2="238" stroke="#132b23" stroke-width="1" />
      <text x="200" y="275" class="vfd-date" text-anchor="middle" dominant-baseline="central">{{ dateText }}</text>

      <!-- 6. 亚克力玻璃盖板斜向静态反光 -->
      <g :clip-path="`url(#${id('glassClip')})`" pointer-events="none">
        <polygon points="20,40 180,40 70,350 -30,350" :fill="`url(#${id('sheen')})`" />
        <polygon points="200,40 232,40 122,350 90,350" :fill="`url(#${id('sheen')})`" opacity="0.7" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.face-vfd-clock {
  width: clamp(240px, 48cqmin, 500px);
  height: clamp(240px, 48cqmin, 500px);
}
svg { width: 100%; height: 100%; display: block; }

.vfd-ampm,
.vfd-date {
  font-family: 'Liberation Sans', 'DejaVu Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  fill: #3ef2b7;
  text-shadow: 0 0 5px rgba(46, 242, 180, 0.38);
}
.vfd-ampm {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 1.5px;
}
.vfd-date {
  font-family: 'Liberation Mono', 'Noto Sans Mono', 'DejaVu Sans Mono', 'PingFang SC', 'Microsoft YaHei', monospace;
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: 1.2px;
}

/* 灯珠每秒亮/灭切换（steps 离散跳变，不触发 Vue 重渲染） */
.led-colon-lit {
  animation: vfdColonTick 2s steps(1, end) infinite;
}
@keyframes vfdColonTick {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .led-colon-lit { animation: none; }
}
</style>
