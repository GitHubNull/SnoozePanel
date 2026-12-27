<script setup lang="ts">
/**
 * 镂空陀飞轮指针组（照片级底图配套）：金色教堂（cathedral）时分针 + 纤细秒针。
 * 教堂针特征：宽针身 + 腰部收窄 + 菱形针尖；双色金棱面 + 中脊刻线 + 贴盘投影，
 * 在繁忙机芯底上保持清晰可读。
 * 坐标系与底图一致（1024×1024，轴心 509,511）。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{
  now: Date;
  seconds: boolean;
}>();

const hands = computed(() => clockHands(props.now));

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const CX = 505;
const CY = 510;

/**
 * 教堂针半面 path：以 (CX,CY) 为轴心向上，中线一侧棱面。
 * @param len 针尖长度
 * @param tail 针尾长度
 * @param w 针身最宽处半宽
 * @param side 1=右半面 -1=左半面
 */
function cathedralHalf(len: number, tail: number, w: number, side: 1 | -1): string {
  const tipY = CY - len;
  const waistY = CY - len * 0.45;
  const waistW = w * 0.42;
  const tailY = CY + tail;
  const s = side;
  return [
    `M${CX},${tipY}`,
    `L${CX + s * waistW},${waistY - len * 0.1}`,
    `L${CX + s * w},${waistY + len * 0.08}`,
    `L${CX + s * w * 0.55},${tailY}`,
    `L${CX},${tailY}`,
    'Z',
  ].join(' ');
}

const hour = { len: 200, tail: 56, w: 27 };
const minute = { len: 310, tail: 64, w: 22 };
</script>

<template>
  <g class="hands">
    <defs>
      <!-- 亮棱面（抛光黄金） -->
      <linearGradient :id="id('hl')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f6e2b8" />
        <stop offset="55%" stop-color="#dcba6a" />
        <stop offset="100%" stop-color="#b08d3a" />
      </linearGradient>
      <!-- 暗棱面 -->
      <linearGradient :id="id('hd')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#c09b45" />
        <stop offset="100%" stop-color="#7c5e1c" />
      </linearGradient>
      <!-- 指针投影 -->
      <filter :id="id('hshadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <feDropShadow dx="4" dy="7" stdDeviation="6" flood-color="#000000" flood-opacity="0.55" />
      </filter>
    </defs>

    <!-- 时针：左右棱面 + 中脊刻线 + 深色描边（机芯底上保可读） -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="cathedralHalf(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('hl')})`" stroke="#3a2a08" stroke-width="1.6" />
      <path :d="cathedralHalf(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('hd')})`" stroke="#3a2a08" stroke-width="1.6" />
      <line :x1="CX" :y1="CY - hour.len * 0.82" :x2="CX" :y2="CY + hour.tail * 0.6" stroke="#4a3410" stroke-width="4" stroke-linecap="round" opacity="0.55" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="cathedralHalf(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('hl')})`" stroke="#3a2a08" stroke-width="1.5" />
      <path :d="cathedralHalf(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('hd')})`" stroke="#3a2a08" stroke-width="1.5" />
      <line :x1="CX" :y1="CY - minute.len * 0.82" :x2="CX" :y2="CY + minute.tail * 0.6" stroke="#4a3410" stroke-width="3.4" stroke-linecap="round" opacity="0.5" />
    </g>
    <!-- 秒针（纤细金针 + 镂空圆环配重） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <line :x1="CX" :y1="CY + 72" :x2="CX" :y2="CY - 372" stroke="#e8c87a" stroke-width="4" stroke-linecap="round" />
      <circle :cx="CX" :cy="CY + 58" r="10" fill="none" stroke="#e8c87a" stroke-width="4" />
    </g>
    <!-- 中心轴 -->
    <circle :cx="CX" :cy="CY" r="17" :fill="`url(#${id('hl')})`" stroke="#3a2a08" stroke-width="1.8" />
    <circle :cx="CX" :cy="CY" r="6.5" fill="#3a2a0c" />
    <circle :cx="CX - 4" :cy="CY - 4" r="3.4" fill="#f6e2b8" opacity="0.9" />
  </g>
</template>
