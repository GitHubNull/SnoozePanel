<script setup lang="ts">
/**
 * 经典模拟表盘（百达翡丽 Calatrava 级铂金正装大三针版）。
 *
 * 形状与布局保持不变：正圆轮廓（viewBox 200×200、外圈半径约 98）、12 点位时标环、时分秒大三针、原尺寸比例。
 * 工艺升级（纯 SVG 渐变与几何切面，零滤镜、无霓虹发光、静态层不随秒重算）：
 * - 铂金表圈：径向多波段镜面抛光剖面渐变 + 斜向角度反光层 + 外唇与内倒角高光弧线 + 表盘内凹暗缝，有真实金属厚度；
 * - 银日芒盘：径向银灰底 + 斜向日芒明暗反光 + 两组细放射拉丝线，外圈 60 颗印刷级分钟珍珠点；
 * - 立体棒状时标：多面棱柱结构（盘面微投影 + 左明右暗双棱面），12 点位经典双棒时标；
 * - 太妃针：时分针左右棱面一亮一暗 + 细轮廓线 + 柔和针影；秒针为烤蓝钢细针（带圆环尾配重），中心铂金轴帽。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { clockHands } from '@/core/clock';
import type { FaceProps } from '../types';

const props = defineProps<FaceProps>();

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

const hands = computed(() => clockHands(props.now));
const ticks = Array.from({ length: 12 }, (_, i) => i * 30);

// ---- 静态盘面几何数据（模块加载期算一次） ----
/** 圆周上一点（角度自 12 点顺时针） */
function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [100 + r * Math.sin(rad), 100 - r * Math.cos(rad)];
}

function circleSubpath(cx: number, cy: number, r: number): string {
  return `M${(cx - r).toFixed(2)},${cy.toFixed(2)}a${r},${r} 0 1,0 ${(2 * r).toFixed(2)},0a${r},${r} 0 1,0 ${(-2 * r).toFixed(2)},0Z`;
}

// 外圈 60 颗印刷级分钟珍珠点（合并为 1 个 path，半径 80.6u）
const minutePearlsD = Array.from({ length: 60 }, (_, i) => {
  const [x, y] = polar(80.6, i * 6);
  return circleSubpath(x, y, i % 5 === 0 ? 0.52 : 0.42);
}).join('');

// 日芒细拉丝放射线（亮丝与暗丝各合并为 1 个 path，共 240 道细线只占 2 个节点）
const buildSunburst = (phase: number): string => {
  const parts: string[] = [];
  for (let a = phase; a < 360; a += 3) {
    const [x1, y1] = polar(22, a);
    const [x2, y2] = polar(82, a);
    parts.push(`M${x1.toFixed(2)},${y1.toFixed(2)}L${x2.toFixed(2)},${y2.toFixed(2)}`);
  }
  return parts.join('');
};
const sunburstLightD = buildSunburst(0);
const sunburstDarkD = buildSunburst(1.5);

// 连续日芒光瓣采用原生 CSS conic-gradient（角度连续无扇形硬边，GPU 单图层合成），叠在 SVG 表盘层上
const conicBg = 'conic-gradient(from 28deg at 50% 50%, rgba(255,255,255,0.95) 0deg, rgba(110,122,138,0.85) 90deg, rgba(255,255,255,0.95) 180deg, rgba(110,122,138,0.85) 270deg, rgba(255,255,255,0.95) 360deg)';

// 表圈局部镜面高光弧（左上外唇高光、右下内倒角反光）
const outerGlintD = `M${polar(97.3, -58)[0].toFixed(2)},${polar(97.3, -58)[1].toFixed(2)} A97.3,97.3 0 0 1 ${polar(97.3, 28)[0].toFixed(2)},${polar(97.3, 28)[1].toFixed(2)}`;
const innerGlintD = `M${polar(85.6, 112)[0].toFixed(2)},${polar(85.6, 112)[1].toFixed(2)} A85.6,85.6 0 0 1 ${polar(85.6, 168)[0].toFixed(2)},${polar(85.6, 168)[1].toFixed(2)}`;

// 太妃针几何（局部原点为针轴 (0,0)，朝 12 点方向为 -y）
const hourOutline = 'M0,-59 L2.5,-7 L1.4,10 L-1.4,10 L-2.5,-7 Z';
const hourLeftD = 'M0,-59 L-2.5,-7 L-1.4,10 L0,10 Z';
const hourRightD = 'M0,-59 L2.5,-7 L1.4,10 L0,10 Z';

const minuteOutline = 'M0,-74.5 L1.95,-7 L1.05,11 L-1.05,11 L-1.95,-7 Z';
const minuteLeftD = 'M0,-74.5 L-1.95,-7 L-1.05,11 L0,11 Z';
const minuteRightD = 'M0,-74.5 L1.95,-7 L1.05,11 L0,11 Z';
</script>

<template>
  <div class="clock-analog">
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <!-- 铂金表圈径向剖面渐变（内斜面→亮平台→外唇亮线→外缘暗边） -->
        <radialGradient :id="id('platinumCase')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#c2cad3" />
          <stop offset="84.5%" stop-color="#8d97a4" />
          <stop offset="89%" stop-color="#eef2f6" />
          <stop offset="94%" stop-color="#c6ced8" />
          <stop offset="98%" stop-color="#f2f5f9" />
          <stop offset="100%" stop-color="#454d58" />
        </radialGradient>
        <!-- 表圈角度反光（镜面金属反射环境窗光：左上强高光、右下次高光、反射暗带形成金属对比） -->
        <linearGradient :id="id('bezelAngle')" x1="0.05" y1="0.05" x2="0.95" y2="0.95">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.88" />
          <stop offset="24%" stop-color="#ffffff" stop-opacity="0.3" />
          <stop offset="45%" stop-color="#141b24" stop-opacity="0.34" />
          <stop offset="67%" stop-color="#ffffff" stop-opacity="0.62" />
          <stop offset="86%" stop-color="#ffffff" stop-opacity="0.06" />
          <stop offset="100%" stop-color="#0e141c" stop-opacity="0.44" />
        </linearGradient>
        <!-- 银日芒盘面基底 -->
        <radialGradient :id="id('dialBase')" cx="45%" cy="38%" r="66%">
          <stop offset="0%" stop-color="#f5f7fa" />
          <stop offset="46%" stop-color="#e7ebf0" />
          <stop offset="80%" stop-color="#d5dbe3" />
          <stop offset="100%" stop-color="#bec7d2" />
        </radialGradient>
        <!-- 日芒盘各向异性明暗（左上迎光、右下绸缎暗部） -->
        <linearGradient :id="id('sunburstSheen')" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.5" />
          <stop offset="44%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="100%" stop-color="#5d6978" stop-opacity="0.16" />
        </linearGradient>
        <!-- 棒状时标棱面：左明右暗 -->
        <linearGradient :id="id('batonL')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#eef2f6" />
        </linearGradient>
        <linearGradient :id="id('batonR')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#b5bfcb" />
          <stop offset="100%" stop-color="#8e99a6" />
        </linearGradient>
        <!-- 太妃针左右棱面明暗 -->
        <linearGradient :id="id('handL')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#e6ecf2" />
        </linearGradient>
        <linearGradient :id="id('handR')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#aeb8c4" />
          <stop offset="100%" stop-color="#7e8a98" />
        </linearGradient>
        <!-- 烤蓝钢秒针渐变 -->
        <linearGradient :id="id('bluedSteel')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0f3578" />
          <stop offset="45%" stop-color="#3b7de0" />
          <stop offset="100%" stop-color="#123f8c" />
        </linearGradient>
        <!-- 中心铂金轴帽球面高光 -->
        <radialGradient :id="id('pinCap')" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="48%" stop-color="#d5dce4" />
          <stop offset="100%" stop-color="#7c8693" />
        </radialGradient>
      </defs>

      <!-- 1. 表壳贴影（无滤镜，叠两层低透明偏移圆） -->
      <circle cx="100" cy="103" r="97.2" fill="#000000" opacity="0.14" />
      <circle cx="100" cy="101.4" r="98" fill="#000000" opacity="0.14" />

      <!-- 2. 铂金表壳与镜面表圈 -->
      <circle cx="100" cy="100" r="98.2" :fill="`url(#${id('platinumCase')})`" stroke="#454d58" stroke-width="0.5" />
      <circle cx="100" cy="100" r="98.2" :fill="`url(#${id('bezelAngle')})`" />
      <path :d="outerGlintD" fill="none" stroke="#ffffff" stroke-width="0.75" stroke-linecap="round" opacity="0.9" />
      <path :d="innerGlintD" fill="none" stroke="#ffffff" stroke-width="0.65" stroke-linecap="round" opacity="0.65" />

      <!-- 3. 银日芒盘面（凹在表圈内，外圈 1.2u 接缝阴影表现表镜下陷） -->
      <circle cx="100" cy="100" r="83.5" :fill="`url(#${id('dialBase')})`" stroke="#2c333d" stroke-width="1.3" stroke-opacity="0.5" />
      <circle cx="100" cy="100" r="82.5" fill="none" stroke="#ffffff" stroke-width="0.4" stroke-opacity="0.8" />
      <circle cx="100" cy="100" r="82.4" :fill="`url(#${id('sunburstSheen')})`" />
      <path :d="sunburstLightD" fill="none" stroke="#ffffff" stroke-width="0.22" stroke-opacity="0.24" />
      <path :d="sunburstDarkD" fill="none" stroke="#7d8896" stroke-width="0.2" stroke-opacity="0.09" />

      <!-- 4. 60 颗分钟珍珠刻度点 -->
      <path :d="minutePearlsD" fill="#4a525d" opacity="0.82" />

      <!-- 5. 立体切面白金棒状时标（12 点为双棒，其余单棒；棱面 + 盘面微投影） -->
      <g v-for="t in ticks" :key="t" :transform="`translate(100 100) rotate(${t})`" :data-baton="t">
        <template v-if="t === 0">
          <g v-for="ox in [-1.95, 1.95]" :key="ox">
            <path d="M-0.72,-79 L0.72,-79 L0.72,-65 L-0.72,-65 Z" :transform="`translate(${ox + 0.65} 0.85)`" fill="#1e252e" opacity="0.18" />
            <path :d="`M${ox},-79 L${ox - 0.72},-78.2 L${ox - 0.72},-65 L${ox},-65 Z`" :fill="`url(#${id('batonL')})`" />
            <path :d="`M${ox},-79 L${ox + 0.72},-78.2 L${ox + 0.72},-65 L${ox},-65 Z`" :fill="`url(#${id('batonR')})`" />
            <path :d="`M${ox},-79 L${ox + 0.72},-78.2 L${ox + 0.72},-65 L${ox - 0.72},-65 L${ox - 0.72},-78.2 Z`" fill="none" stroke="#6c7784" stroke-width="0.16" />
          </g>
        </template>
        <template v-else>
          <path d="M-1.05,-77.8 L1.05,-77.8 L1.05,-65 L-1.05,-65 Z" transform="translate(0.65 0.85)" fill="#1e252e" opacity="0.18" />
          <path d="M0,-77.8 L-1.05,-76.8 L-1.05,-65 L0,-65 Z" :fill="`url(#${id('batonL')})`" />
          <path d="M0,-77.8 L1.05,-76.8 L1.05,-65 L0,-65 Z" :fill="`url(#${id('batonR')})`" />
          <path d="M0,-77.8 L1.05,-76.8 L1.05,-65 L-1.05,-65 L-1.05,-76.8 Z" fill="none" stroke="#6c7784" stroke-width="0.16" />
        </template>
      </g>

      <!-- 6. 太妃时分针（针影 + 左右棱面 + 细轮廓线） -->
      <g :transform="`translate(100 100) rotate(${hands.hour})`">
        <path :d="hourOutline" transform="translate(1.2 1.7)" fill="#141a22" opacity="0.17" />
        <path :d="hourLeftD" :fill="`url(#${id('handL')})`" />
        <path :d="hourRightD" :fill="`url(#${id('handR')})`" />
        <path :d="hourOutline" fill="none" stroke="#596370" stroke-width="0.26" stroke-linejoin="round" />
      </g>
      <g :transform="`translate(100 100) rotate(${hands.minute})`">
        <path :d="minuteOutline" transform="translate(1.15 1.6)" fill="#141a22" opacity="0.16" />
        <path :d="minuteLeftD" :fill="`url(#${id('handL')})`" />
        <path :d="minuteRightD" :fill="`url(#${id('handR')})`" />
        <path :d="minuteOutline" fill="none" stroke="#596370" stroke-width="0.24" stroke-linejoin="round" />
      </g>

      <!-- 7. 烤蓝钢细秒针（带圆环尾配重） -->
      <g v-if="seconds" class="second-hand" :transform="`translate(100 100) rotate(${hands.second})`">
        <path d="M0,-80.5 L0.46,-6 L0.4,17.5 L-0.4,17.5 L-0.46,-6 Z" transform="translate(0.8 1.1)" fill="#141a22" opacity="0.15" />
        <circle cx="0" cy="15.2" r="2.55" fill="none" stroke="#1750a6" stroke-width="0.85" />
        <path d="M0,-80.5 L0.46,-6 L0.4,17.5 L-0.4,17.5 L-0.46,-6 Z" :fill="`url(#${id('bluedSteel')})`" />
        <line x1="-0.12" y1="-77" x2="-0.12" y2="12" stroke="#7db2ff" stroke-width="0.16" opacity="0.8" />
      </g>

      <!-- 8. 中心铂金轴帽 -->
      <circle cx="100" cy="100.4" r="3" fill="#141a22" opacity="0.2" />
      <circle cx="100" cy="100" r="2.5" :fill="`url(#${id('pinCap')})`" stroke="#545e6b" stroke-width="0.25" />
      <circle cx="100" cy="100" r="1.05" :fill="`url(#${id('pinCap')})`" stroke="#6e7987" stroke-width="0.2" />
    </svg>
    <div class="sunburst-conic" :style="{ background: conicBg }" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.clock-analog {
  position: relative;
  width: clamp(160px, 32cqmin, 320px);
  height: clamp(160px, 32cqmin, 320px);
}
/* 日芒光瓣层：严格对齐表盘圆（viewBox 200、半径 83.5 → 直径 83.5%、边距 8.25%） */
.sunburst-conic {
  position: absolute;
  left: 8.25%;
  top: 8.25%;
  width: 83.5%;
  height: 83.5%;
  border-radius: 50%;
  pointer-events: none;
  mix-blend-mode: soft-light;
  opacity: 0.85;
}
svg {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
