<script setup lang="ts">
/**
 * 左右小表盘重制层（对应用户批注 o1/o2：原底图小盘指针焊死不动、AI 刻度数字错乱无意义）。
 *
 * 保留原底图金属外圈（遮盖半径 r=130.5 落在原钢圈唇边内侧），内部全部重绘：
 * - 左盘 = 60 秒小秒盘（SECONDS）：60 格秒刻度 + 正立清晰数字 60/10/20/30/40/50，
 *   金色小秒针角度取 clockHands(now).second，与主秒针严格同步每秒跳动。
 * - 右盘 = 60 分钟分针盘（MINUTES）：1 小时 60 分钟制，60 格分钟刻度 + 数字 60/10/20/30/40/50，
 *   银色分针 60 分钟一圈，与主分针严格同步。
 * 取代原图「左盘两个 50 没有 60」「右盘顶 30 底 15 右排 10/20 混排」的错乱 AI 数字。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{ now: Date }>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const SUB_L = { x: 314.5, y: 494.4, label: 'SECONDS' };
const SUB_R = { x: 698, y: 496.8, label: 'MINUTES' };
// 与齿轮派生底图的小盘保护圆严格同半径：内部全遮盖旧刻度/旧针，外圈钢环完整保留
const COVER_R = 132;

interface DialSpec {
  x: number;
  y: number;
  label: string;
  nums: { text: string; x: number; y: number }[];
  ticks: { deg: number; major: boolean }[];
  isSec: boolean;
}

function buildSpec(cfg: typeof SUB_L, isSec: boolean, labels: string[], majorEvery: number, count: number): DialSpec {
  const nums = labels.map((text, i) => {
    const a = ((i * 360) / labels.length - 90) * (Math.PI / 180);
    return { text, x: cfg.x + 91 * Math.cos(a), y: cfg.y + 91 * Math.sin(a) };
  });
  const ticks = Array.from({ length: count }, (_, i) => ({
    deg: (i * 360) / count,
    major: i % majorEvery === 0,
  }));
  return { x: cfg.x, y: cfg.y, label: cfg.label, nums, ticks, isSec };
}

const left = buildSpec(SUB_L, true, ['60', '10', '20', '30', '40', '50'], 5, 60);
const right = buildSpec(SUB_R, false, ['60', '10', '20', '30', '40', '50'], 5, 60);

/** 小秒针角度：与主秒针一致（每秒走 6°） */
const secAngle = computed(() => clockHands(props.now).second);
/** 60 分钟分针盘针角：1 小时一圈，与主分针严格一致（每分 6°，随秒平滑推进） */
const minAngle = computed(() => clockHands(props.now).minute);

/** 细长指针（局部沿 -Y，len 针长、tail 针尾、w 根部半宽） */
function needlePath(len: number, tail: number, w: number): string {
  return `M0,${-len} L${w},-14 L${w * 0.85},${tail} L${-w * 0.85},${tail} L${-w},-14 Z`;
}
</script>

<template>
  <g class="skeleton-subdials">
    <defs>
      <radialGradient :id="id('subFace')" cx="0.45" cy="0.4" r="0.62">
        <stop offset="0%" stop-color="#2b2a27" />
        <stop offset="68%" stop-color="#22211f" />
        <stop offset="92%" stop-color="#1c1b19" />
        <stop offset="100%" stop-color="#181715" />
      </radialGradient>
      <linearGradient :id="id('goldNeedle')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8d6a2c" />
        <stop offset="45%" stop-color="#f2d48d" />
        <stop offset="100%" stop-color="#a37d38" />
      </linearGradient>
      <linearGradient :id="id('silverNeedle')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#5d6167" />
        <stop offset="45%" stop-color="#e4e7ec" />
        <stop offset="100%" stop-color="#7c8189" />
      </linearGradient>
      <radialGradient :id="id('subHub')" cx="0.36" cy="0.3" r="0.72">
        <stop offset="0%" stop-color="#f3e0b0" />
        <stop offset="55%" stop-color="#b89148" />
        <stop offset="100%" stop-color="#4d3713" />
      </radialGradient>
    </defs>

    <g v-for="d in [left, right]" :key="d.label">
      <!-- 不透明盘面遮盖：盖掉原图错乱数字、旧刻度与画死的指针 -->
      <circle :cx="d.x" :cy="d.y" :r="COVER_R" :fill="`url(#${id('subFace')})`" />
      <!-- 外圈刻度环（深灰底 + 细白内外框线，呼应原盘印刷刻度带） -->
      <circle :cx="d.x" :cy="d.y" r="117.5" fill="none" stroke="#2e2d2b" stroke-width="19" />
      <circle :cx="d.x" :cy="d.y" r="127" fill="none" stroke="#ddd9d0" stroke-width="1.3" opacity="0.88" />
      <circle :cx="d.x" :cy="d.y" r="108" fill="none" stroke="#ddd9d0" stroke-width="1.3" opacity="0.88" />
      <circle :cx="d.x" :cy="d.y" r="103.5" fill="none" stroke="#4c4944" stroke-width="0.8" />

      <!-- 刻度线（60 秒盘 60 格逢 5 加粗；30 分钟盘 30 格逢 5 加粗） -->
      <line
        v-for="t in d.ticks" :key="t.deg"
        :x1="d.x" :y1="d.y - (t.major ? 109 : 113.5)"
        :x2="d.x" :y2="d.y - 126"
        :stroke="t.major ? '#f0ede6' : '#b9b5ad'"
        :stroke-width="t.major ? 2.5 : 1.15"
        opacity="0.95"
        :transform="`rotate(${t.deg} ${d.x} ${d.y})`"
      />

      <!-- 正立易读数字 + 功能铭文 -->
      <text
        v-for="n in d.nums" :key="n.text"
        :x="n.x" :y="n.y"
        class="sub-num" text-anchor="middle" dominant-baseline="central"
      >{{ n.text }}</text>
      <text :x="d.x" :y="d.y + 52" class="sub-label" text-anchor="middle" dominant-baseline="central">{{ d.label }}</text>
    </g>

    <!-- 左盘金色小秒针（与主秒针同步每秒走动） -->
    <g :transform="`rotate(${secAngle} ${left.x} ${left.y})`">
      <g :transform="`translate(${left.x} ${left.y})`">
        <path :d="needlePath(114, 24, 3.1)" :fill="`url(#${id('goldNeedle')})`" stroke="#2b1e08" stroke-width="0.9" stroke-linejoin="round" />
        <circle cx="0" cy="21" r="4.5" fill="none" stroke="#e6c67c" stroke-width="2" />
      </g>
    </g>
    <circle :cx="left.x" :cy="left.y" r="8.5" :fill="`url(#${id('subHub')})`" stroke="#2b1e08" stroke-width="1.1" />
    <circle :cx="left.x" :cy="left.y" r="3.1" fill="#5a0d38" />

    <!-- 右盘银色分针（60 分钟一圈 = 1 小时，与主分针同步） -->
    <g :transform="`rotate(${minAngle} ${right.x} ${right.y})`">
      <g :transform="`translate(${right.x} ${right.y})`">
        <path :d="needlePath(108, 24, 4.4)" :fill="`url(#${id('silverNeedle')})`" stroke="#1d2024" stroke-width="1" stroke-linejoin="round" />
        <line x1="0" y1="-98" x2="0" y2="-24" stroke="#3d4148" stroke-width="1" opacity="0.6" />
      </g>
    </g>
    <circle :cx="right.x" :cy="right.y" r="8.5" :fill="`url(#${id('subHub')})`" stroke="#2b1e08" stroke-width="1.1" />
    <circle :cx="right.x" :cy="right.y" r="3.1" fill="#5a0d38" />
  </g>
</template>

<style scoped>
.sub-num {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 24px;
  font-weight: 700;
  fill: #efece5;
  letter-spacing: 0.02em;
}
.sub-label {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 2.6px;
  fill: #b3ada2;
}
</style>
