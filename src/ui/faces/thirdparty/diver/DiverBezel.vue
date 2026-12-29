<script setup lang="ts">
/**
 * 潜水表黑陶瓷表圈刻度印刷层（叠加在底图光滑无刻字黑陶瓷圈之上）。
 *
 * 经典潜水表盘外圈布局：12 点位夜光倒三角珠 + 10/20/30/40/50 正立大字 +
 * 15/25/35/45/55 短棒刻度 + 0–15 分区间每分钟细刻度（其余区间不画细线，避免拥挤）。
 * 坐标与内外半径来自底图像素量测后由 props 传入；全部使用实心色填充/描边，零 SVG 滤镜。
 */
import { computed } from 'vue';
import type { DiverPalette } from './palette';

const props = defineProps<{
  palette: DiverPalette;
  /** 底图黑陶瓷表圈实测圆心与内外半径（1024 坐标单位） */
  cx: number;
  cy: number;
  rIn: number;
  rOut: number;
  fontFamily: string;
}>();

// 细分钟刻度（第 1–14 分钟中非 5 倍数分钟，位于内圈侧短刻度）
const minorTicks = computed(() => {
  const out: { deg: number; x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let m = 1; m < 15; m++) {
    if (m % 5 === 0) continue;
    const a = ((m * 6 - 90) * Math.PI) / 180;
    const r1 = props.rIn + (props.rOut - props.rIn) * 0.24;
    const r2 = props.rIn + (props.rOut - props.rIn) * 0.55;
    out.push({
      deg: m * 6,
      x1: props.cx + r1 * Math.cos(a),
      y1: props.cy + r1 * Math.sin(a),
      x2: props.cx + r2 * Math.cos(a),
      y2: props.cy + r2 * Math.sin(a),
    });
  }
  return out;
});

// 10/20/30/40/50 正立数字位置（环带中部偏外，字号按环宽比例自适应不越界）
const numR = computed(() => props.rIn + (props.rOut - props.rIn) * 0.56);
const nums = computed(() =>
  [10, 20, 30, 40, 50].map((n) => {
    const a = ((n * 6 - 90) * Math.PI) / 180;
    return { text: String(n), x: props.cx + numR.value * Math.cos(a), y: props.cy + numR.value * Math.sin(a) };
  }),
);

// 15/25/35/45/55 短棒刻度（极坐标局部沿 -Y 的小圆角矩形）
const bars = computed(() =>
  [15, 25, 35, 45, 55].map((m) => {
    const a = m * 6;
    const w = Math.max(3, (props.rOut - props.rIn) * 0.13);
    const h = (props.rOut - props.rIn) * 0.4;
    const rMid = props.rIn + (props.rOut - props.rIn) * 0.46;
    return { deg: a, x: props.cx - w / 2, y: props.cy - rMid - h / 2, w, h };
  }),
);

// 12 点位倒三角夜光珠尺寸（整体收在陶瓷环 rIn..rOut 之内）
const pipR = computed(() => (props.rOut - props.rIn) * 0.25);
const pipY = computed(() => props.cy - (props.rIn + (props.rOut - props.rIn) * 0.44));
const triTop = computed(() => pipR.value * 1.65);
</script>

<template>
  <g class="diver-bezel-print">
    <!-- 内外金属细压边线，增强立体层次 -->
    <circle :cx="cx" :cy="cy" :r="rIn + 0.8" fill="none" stroke="#c9d2dc" stroke-width="1" opacity="0.5" />
    <circle :cx="cx" :cy="cy" :r="rOut - 0.8" fill="none" stroke="#aeb8c4" stroke-width="0.9" opacity="0.45" />

    <!-- 前 15 分钟细刻度 -->
    <line
      v-for="t in minorTicks" :key="t.deg"
      :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
      stroke="#e6ecf2" :stroke-width="Math.max(1.3, (rOut - rIn) * 0.035)" stroke-linecap="round" opacity="0.88"
    />

    <!-- 15/25/35/45/55 短棒 -->
    <rect
      v-for="b in bars" :key="b.deg"
      :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="1.2"
      fill="#e6ecf2" opacity="0.92"
      :transform="`rotate(${b.deg} ${cx} ${cy})`"
    />

    <!-- 10/20/30/40/50 正立刻度数字 -->
    <text
      v-for="n in nums" :key="n.text"
      :x="n.x" :y="n.y"
      text-anchor="middle" dominant-baseline="central"
      :font-family="fontFamily" :font-size="(rOut - rIn) * 0.46" font-weight="700"
      fill="#eef2f6"
    >{{ n.text }}</text>

    <!-- 12 点位精钢框夜光倒三角 + 夜光圆珠 -->
    <g>
      <path
        :d="`M${cx},${pipY - triTop} L${cx - pipR * 1.35},${pipY + triTop * 0.45} L${cx + pipR * 1.35},${pipY + triTop * 0.45} Z`"
        fill="#d9e1ea" stroke="#4d5866" stroke-width="1" stroke-linejoin="round"
      />
      <circle :cx="cx" :cy="pipY - triTop * 0.05" :r="pipR * 0.78" :fill="palette.lume" stroke="#7e8b96" stroke-width="0.9" />
    </g>
  </g>
</template>
