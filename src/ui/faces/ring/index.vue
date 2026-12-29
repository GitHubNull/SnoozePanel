<script setup lang="ts">
/**
 * 数字环（翡翠清水墨滴槽 + 宣纸时/分独立水墨字版）。
 *
 * 外圈：白底透绿翡翠玉环与内凹滚槽，槽内换为清亮微青的水液断面（水与玉槽壁交界 meniscus 亮边与淡青水光），
 *       走秒指示为一颗「动态水墨滴」：浓墨不规则水形墨核（缓慢有机形变呼吸）+ 水墨晕染边 + 沿圆槽曲线
 *       拖在身后的渐淡清水墨尾迹与细小残墨点。游动采用 60s linear infinite CSS 旋转 + 初始化一次性负
 *       animation-delay 对齐真实秒相位（非每秒 tick 跳格，GPU 连续平滑，整 60 秒游满一圈；style 不随 now 每秒更新）。
 * 中心：内嵌宣纸纹理。时组 HH 与分 MM 拆成两个互相独立的 InkTimeText 实例并钉在各自固定 x 坐标上（原地锚定），
 *       中间冒号固定不动——翻分钟只分钟组原地水墨晕变、时组纹丝不动；翻小时只时组变，定格均呈水墨侵染毛边。
 */
import { computed, useId } from 'vue';
import { formatClock } from '@/core/clock';
import type { FaceProps } from '../types';
import InkTimeText from './InkTimeText.vue';
import jadeUrl from '../../../../assets/faces/ring-jade.webp';
import xuanUrl from '../../../../assets/faces/ring-xuan.webp';

const props = defineProps<FaceProps>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const time = computed(() => formatClock(props.now, props.hour24, false));
const hourText = computed(() => time.value.main.split(':')[0] ?? '00');
const minuteText = computed(() => time.value.main.split(':')[1] ?? '00');

// 时/分两组固定锚点 x（各自原地变化，冒号固定在 500 不动；数字整体放大约 22%，两侧锚点同步外移保持组内与冒号留白）
const CY = 514;
const HH_X = 350;
const MM_X = 650;
const DIGIT_FS = 226;

const C = 500;
const R_TRACK = 440;

// 非响应式初始秒相位（只在 setup 取一次，之后靠 60s CSS 周期自走，绝不每秒重置动画）
const initSec = props.now.getSeconds() + props.now.getMilliseconds() / 1000;
const orbitDelay = `-${initSec.toFixed(3)}s`;

// 槽外宣纸边上的 60 根深茶墨刻度（实线 <line>，r=378..400 独立刻度带）
const ticks = Array.from({ length: 60 }, (_, i) => {
  const deg = i * 6;
  const a = ((deg - 90) * Math.PI) / 180;
  const major = i % 5 === 0;
  const r1 = major ? 378 : 383;
  const r2 = 400;
  return {
    deg,
    major,
    x1: C + r1 * Math.cos(a),
    y1: C + r1 * Math.sin(a),
    x2: C + r2 * Math.cos(a),
    y2: C + r2 * Math.sin(a),
  };
});

/**
 * 蝌蚪式正弦行波尾巴：固定步数折线闭环（各相位点/指令数完全一致供 SMIL d 插值）。
 * 侧向摆幅 = amp * t^1.45 * sin(freq*t - phase)：根部 t=0 摆幅为 0 钉在头心，越往尾尖摆幅越大，形成行波传向尾尖。
 */
function tadpoleTailD(wMax: number, spanDeg: number, amp: number, freq: number, phase: number): string {
  const steps = 28;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const deg = -0.6 - t * spanDeg;
    const w = wMax * Math.pow(1 - t, 1.45);
    const lateral = amp * Math.pow(t, 1.45) * Math.sin(freq * t - phase);
    const rCenter = R_TRACK + lateral;
    const rad = (deg * Math.PI) / 180;
    const rx = Math.sin(rad);
    const ry = -Math.cos(rad);
    const cx = C + rCenter * rx;
    const cy = C + rCenter * ry;
    if (i === steps) {
      outer.push(`${cx.toFixed(2)},${cy.toFixed(2)}`);
      inner.push(`${cx.toFixed(2)},${cy.toFixed(2)}`);
    } else {
      outer.push(`${(cx + rx * w).toFixed(2)},${(cy + ry * w).toFixed(2)}`);
      inner.push(`${(cx - rx * w).toFixed(2)},${(cy - ry * w).toFixed(2)}`);
    }
  }
  return `M${outer.join('L')} L${inner.reverse().join('L')} Z`;
}

/** 生成 7 帧循环相位 values（首尾相位相同，SMIL 循环无缝衔接） */
function tailPhaseValues(wMax: number, spanDeg: number, amp: number, freq: number, phaseOffset = 0): string {
  const phases = [0, 1, 2, 3, 4, 5, 6].map((i) => (i / 6) * Math.PI * 2 + phaseOffset);
  return phases.map((p) => tadpoleTailD(wMax, spanDeg, amp, freq, p)).join(';');
}

// 蝌蚪比例：头径 25u（小圆头），细尾约头径 3.5 倍长（弧长≈100u），外层水墨晕尾 + 内层浓墨细丝芯双层同频摆尾
const TAIL_SPAN = 13.5;
const washValues = tailPhaseValues(7.6, TAIL_SPAN, 7.8, Math.PI * 3.1, 0.45);
const coreValues = tailPhaseValues(4.8, TAIL_SPAN - 0.8, 7.2, Math.PI * 3.1, 0);
// 尾流渐变终点精确落在尾尖坐标，使墨色一路连续淡到 0 于尾尖（不再半截突然断色）
const TIP_X = C + R_TRACK * Math.sin((-TAIL_SPAN * Math.PI) / 180);
const TIP_Y = C - R_TRACK * Math.cos((-TAIL_SPAN * Math.PI) / 180);
</script>

<template>
  <div class="face-ring-jade">
    <svg viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <clipPath :id="id('jadeClip')">
          <circle :cx="C" :cy="C" r="474" />
        </clipPath>
        <clipPath :id="id('paperClip')">
          <circle :cx="C" :cy="C" r="404" />
        </clipPath>
        <linearGradient :id="id('goldRim')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a37d32" />
          <stop offset="24%" stop-color="#f5df9c" />
          <stop offset="48%" stop-color="#d1a84c" />
          <stop offset="74%" stop-color="#f2d685" />
          <stop offset="100%" stop-color="#8c6824" />
        </linearGradient>
        <!-- 清水槽横断面渐变：清亮微青水面 + 内外液面弯月面（meniscus）明暗 -->
        <radialGradient :id="id('waterCross')" gradientUnits="userSpaceOnUse" :cx="C" :cy="C" r="474">
          <stop :offset="402 / 474" stop-color="#f6fcfc" />
          <stop :offset="412 / 474" stop-color="#ffffff" />
          <stop :offset="416 / 474" stop-color="#9cc9c8" />
          <stop :offset="423 / 474" stop-color="#d7f0ef" />
          <stop :offset="440 / 474" stop-color="#effaf9" />
          <stop :offset="455 / 474" stop-color="#d4efee" />
          <stop :offset="462 / 474" stop-color="#9bc7c6" />
          <stop :offset="466 / 474" stop-color="#ffffff" />
          <stop :offset="472 / 474" stop-color="#e3f4f3" />
        </radialGradient>
        <!-- 蝌蚪细尾连续渐隐渐变（终点精确到尾尖 TIP_X/TIP_Y，墨色一路淡到尾尖归零） -->
        <linearGradient :id="id('coreTailGrad')" gradientUnits="userSpaceOnUse" x1="496" y1="60" :x2="TIP_X" :y2="TIP_Y">
          <stop offset="0%" stop-color="#0f1d15" stop-opacity="0.92" />
          <stop offset="40%" stop-color="#1c3527" stop-opacity="0.62" />
          <stop offset="78%" stop-color="#3b6350" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#5d8a72" stop-opacity="0" />
        </linearGradient>
        <linearGradient :id="id('washTailGrad')" gradientUnits="userSpaceOnUse" x1="497" y1="60" :x2="TIP_X" :y2="TIP_Y">
          <stop offset="0%" stop-color="#244937" stop-opacity="0.38" />
          <stop offset="50%" stop-color="#4a7b63" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#6b9a82" stop-opacity="0" />
        </linearGradient>
        <!-- 小墨头球面浓墨渐变 -->
        <radialGradient :id="id('tadHeadGrad')" cx="0.36" cy="0.3" r="0.76">
          <stop offset="0%" stop-color="#2c4d3a" />
          <stop offset="45%" stop-color="#162a1f" />
          <stop offset="100%" stop-color="#0b140e" />
        </radialGradient>
        <!-- 墨滴外围水墨洇散晕圈渐变 -->
        <radialGradient :id="id('inkHalo')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#13251b" stop-opacity="0.58" />
          <stop offset="40%" stop-color="#1e3a2b" stop-opacity="0.3" />
          <stop offset="72%" stop-color="#345a45" stop-opacity="0.09" />
          <stop offset="100%" stop-color="#345a45" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="id('jadeSheen')" cx="0.34" cy="0.28" r="0.78">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.3" />
          <stop offset="50%" stop-color="#ffffff" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#6fa386" stop-opacity="0.2" />
        </radialGradient>
      </defs>

      <!-- 1. 玉璧落影与外圈白底透绿翡翠环（中心留内槽空间） -->
      <circle :cx="C" :cy="C + 13" r="480" fill="#000000" opacity="0.16" />
      <circle :cx="C" :cy="C + 6" r="480" fill="#000000" opacity="0.08" />
      <circle :cx="C" :cy="C" r="481" :fill="`url(#${id('goldRim')})`" />
      <g :clip-path="`url(#${id('jadeClip')})`">
        <image :href="jadeUrl" x="26" y="26" width="948" height="948" preserveAspectRatio="xMidYMid slice" />
      </g>
      <circle :cx="C" :cy="C" r="474" :fill="`url(#${id('jadeSheen')})`" />

      <!-- 2. 中心内嵌宣纸圆盘（r<404 内槽壁内侧） -->
      <g :clip-path="`url(#${id('paperClip')})`">
        <image :href="xuanUrl" x="96" y="96" width="808" height="808" preserveAspectRatio="xMidYMid slice" />
      </g>

      <!-- 3. 滚槽换为清水断面（清亮微青水液 + 液面弯月高光与淡水光波纹） -->
      <circle :cx="C" :cy="C" r="437" fill="none" :stroke="`url(#${id('waterCross')})`" stroke-width="70" />
      <circle :cx="C" :cy="C" r="432" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.65" />
      <circle :cx="C" :cy="C" r="449" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.5" />

      <!-- 宣纸边细茶墨刻度 -->
      <circle :cx="C" :cy="C" r="402" fill="none" stroke="#8b724e" stroke-width="1" opacity="0.45" />
      <line
        v-for="t in ticks" :key="t.deg"
        :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
        stroke="#5d4a30" :stroke-width="t.major ? 2.4 : 1.2"
        :opacity="t.major ? 0.88 : 0.6"
      />

      <!-- 4. 清水游墨滴（60s 连续 CSS 平滑游动；尾迹朝逆时针后向沿槽曲线拖尾） -->
      <g
        v-if="seconds"
        class="ink-water-drop ink-orbit"
        :style="{ animationDelay: orbitDelay }"
      >
        <!-- 蝌蚪正弦行波细尾（画在小圆头下方层，根部藏于头心，SMIL d 插值驱动行波向尾尖传递） -->
        <g class="tad-tail">
          <path :fill="`url(#${id('washTailGrad')})`">
            <animate attributeName="d" :values="washValues" dur="0.96s" repeatCount="indefinite" calcMode="linear" />
          </path>
          <path :fill="`url(#${id('coreTailGrad')})`">
            <animate attributeName="d" :values="coreValues" dur="0.96s" repeatCount="indefinite" calcMode="linear" />
          </path>
        </g>

        <!-- 小巧圆润蝌蚪墨头（半径 12.5u、直径 25u，不再塞满槽宽；带细小水面湿润高光） -->
        <g :transform="`translate(${C} ${C - R_TRACK})`">
          <circle r="21" :fill="`url(#${id('inkHalo')})`" class="tad-halo" />
          <g class="tad-head-bob">
            <circle class="tad-head-circle" r="12.5" :fill="`url(#${id('tadHeadGrad')})`" stroke="#274536" stroke-width="0.7" stroke-opacity="0.5" />
            <ellipse cx="-3.8" cy="-4.2" rx="2.6" ry="1.7" fill="#d8f3ea" opacity="0.36" transform="rotate(-26 -3.8 -4.2)" />
          </g>
        </g>
      </g>

      <!-- 内外凸起玉槽壁遮挡层（压在墨滴外沿，让墨滴在水槽内游而非浮在面上） -->
      <circle :cx="C" :cy="C" r="410.5" fill="none" stroke="#eef8f1" stroke-width="13" opacity="0.94" />
      <circle :cx="C" :cy="C" r="417" fill="none" stroke="#3d6e52" stroke-width="2" opacity="0.26" />
      <circle :cx="C" :cy="C" r="404.5" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.85" />
      <circle :cx="C" :cy="C" r="467" fill="none" stroke="#e4f3e9" stroke-width="10" opacity="0.94" />
      <circle :cx="C" :cy="C" r="462.5" fill="none" stroke="#3d6e52" stroke-width="2" opacity="0.24" />
      <circle :cx="C" :cy="C" r="471.5" fill="none" stroke="#b9954c" stroke-width="1.4" opacity="0.8" />

      <!-- 5. 宣纸边细线与翡翠青墨铭文 -->
      <circle :cx="C" :cy="C" r="368" fill="none" stroke="#bfa475" stroke-width="1.2" opacity="0.65" />
      <line x1="338" y1="316" x2="404" y2="316" stroke="#9c845c" stroke-width="1" opacity="0.7" />
      <line x1="596" y1="316" x2="662" y2="316" stroke="#9c845c" stroke-width="1" opacity="0.7" />
      <text x="500" y="317" class="brand-line" text-anchor="middle" dominant-baseline="central" fill="#47584b">SNOOZEPANEL</text>

      <!-- 6. 时组与分 MM 两个完全独立的 InkTimeText 实例（各自钉死固定 x，原地独自水墨变化） + 固定冒号 -->
      <InkTimeText :text="hourText" :cx="HH_X" :cy="CY" :font-size="DIGIT_FS" />
      <text
        :x="C" :y="CY" :font-size="DIGIT_FS"
        text-anchor="middle" dominant-baseline="central"
        class="colon-ink" fill="#16211a"
      >:</text>
      <InkTimeText :text="minuteText" :cx="MM_X" :cy="CY" :font-size="DIGIT_FS" />

      <text
        v-if="time.period"
        x="500" y="656" class="period-line"
        text-anchor="middle" dominant-baseline="central" fill="#47584b"
      >{{ time.period }}</text>
      <g v-else>
        <line x1="430" y1="660" x2="482" y2="660" stroke="#9c845c" stroke-width="1" opacity="0.65" />
        <line x1="518" y1="660" x2="570" y2="660" stroke="#9c845c" stroke-width="1" opacity="0.65" />
        <circle cx="500" cy="660" r="4" fill="#c2ab7c" stroke="#8f774d" stroke-width="1" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.face-ring-jade {
  width: clamp(220px, 46cqmin, 500px);
  height: clamp(220px, 46cqmin, 500px);
}
svg { width: 100%; height: 100%; display: block; }
.brand-line {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 4px;
}
.colon-ink {
  font-family: 'Noto Serif Display', 'Didot', 'Bodoni MT', 'Liberation Serif', 'Times New Roman', serif;
  font-weight: 600;
}
.period-line {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 23px;
  font-weight: 700;
  letter-spacing: 5px;
}

/*
 * 清水游墨滴：60 秒整一圈 CSS 线性无限旋转，animation-delay 负值在 setup 一次性算定（非每秒更新）。
 * transform-origin 固定盘心 (500,500)，GPU 合成层平滑旋转，不受每秒 now tick 影响，绝不一顿一顿。
 */
.ink-orbit {
  transform-box: view-box;
  transform-origin: 500px 500px;
  animation: inkOrbitSpin 60s linear infinite;
}
@keyframes inkOrbitSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 蝌蚪小墨头外水墨微晕与头部轻微灵动吞吐（幅度小，不掩盖细尾摆波） */
.tad-halo {
  transform-box: fill-box;
  transform-origin: center;
  animation: tadHaloPulse 1.8s ease-in-out infinite alternate;
}
@keyframes tadHaloPulse {
  from { transform: scale(0.88); opacity: 0.7; }
  to { transform: scale(1.1); opacity: 1; }
}
.tad-head-bob {
  transform-box: fill-box;
  transform-origin: center;
  animation: tadHeadBob 0.96s ease-in-out infinite alternate;
}
@keyframes tadHeadBob {
  from { transform: scale(0.96, 1.05); }
  to { transform: scale(1.06, 0.97); }
}

@media (prefers-reduced-motion: reduce) {
  .ink-orbit,
  .tad-halo,
  .tad-head-bob {
    animation: none;
  }
}
</style>
