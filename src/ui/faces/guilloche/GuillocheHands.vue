<script setup lang="ts">
/**
 * 玑镂金勋指针组（照片级底图配套）：黑色太妃（dauphine）时分针 + 红尖纤细秒针。
 * 太妃针双面棱线：左暗右亮双色棱面 + 中脊高光 + 贴盘投影；秒针黑杆红尖。
 * 坐标系与底图一致（1024×1024，轴心 511,510）。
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

const CX = 511;
const CY = 510;

/**
 * 太妃针半面 path：以 (CX,CY) 为轴心向上，沿中线的左/右半棱面。
 * @param len 针尖长度
 * @param tail 针尾长度
 * @param w 针身最宽处半宽
 * @param side 1=右半面 -1=左半面
 */
function dauphineHalf(len: number, tail: number, w: number, side: 1 | -1): string {
  const tipY = CY - len;
  const tailY = CY + tail;
  return [
    `M${CX},${tipY}`,
    `L${CX + side * w},${CY - len * 0.3}`,
    `L${CX + side * w * 0.32},${tailY}`,
    `L${CX},${tailY}`,
    'Z',
  ].join(' ');
}

/** 针尾菱形配重 */
function tailCap(tail: number, w: number): string {
  const y0 = CY + tail * 0.4;
  const y1 = CY + tail;
  return `M${CX},${y0} L${CX + w * 0.5},${(y0 + y1) / 2} L${CX},${y1} L${CX - w * 0.5},${(y0 + y1) / 2} Z`;
}

const hour = { len: 250, tail: 60, w: 26 };
const minute = { len: 358, tail: 70, w: 21 };
</script>

<template>
  <g class="hands">
    <defs>
      <!-- 亮棱面（抛光钢黑） -->
      <linearGradient :id="id('hl')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6a6250" />
        <stop offset="55%" stop-color="#453e2e" />
        <stop offset="100%" stop-color="#2c2718" />
      </linearGradient>
      <!-- 暗棱面 -->
      <linearGradient :id="id('hd')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#332d1e" />
        <stop offset="100%" stop-color="#14110a" />
      </linearGradient>
      <!-- 指针投影 -->
      <filter :id="id('hshadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <feDropShadow dx="5" dy="8" stdDeviation="7" flood-color="#241a08" flood-opacity="0.4" />
      </filter>
    </defs>

    <!-- 时针：左右棱面 + 中脊高光 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="dauphineHalf(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="dauphineHalf(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="tailCap(hour.tail, hour.w)" :fill="`url(#${id('hd')})`" />
      <line :x1="CX" :y1="CY - hour.len + 8" :x2="CX" :y2="CY + hour.tail * 0.5" stroke="#d8cbaa" stroke-width="1.2" opacity="0.5" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="dauphineHalf(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="dauphineHalf(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="tailCap(minute.tail, minute.w)" :fill="`url(#${id('hd')})`" />
      <line :x1="CX" :y1="CY - minute.len + 8" :x2="CX" :y2="CY + minute.tail * 0.5" stroke="#d8cbaa" stroke-width="1.1" opacity="0.45" />
    </g>
    <!-- 秒针：纤细黑杆 + 红色针尖段 + 尾端菱形配重 -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <line :x1="CX" :y1="CY + 72" :x2="CX" :y2="CY - 350" stroke="#241f14" stroke-width="4.2" stroke-linecap="round" />
      <line :x1="CX" :y1="CY - 282" :x2="CX" :y2="CY - 350" stroke="#c23838" stroke-width="5" stroke-linecap="round" />
      <path :d="`M${CX},${CY + 30} L${CX + 11},${CY + 52} L${CX},${CY + 72} L${CX - 11},${CY + 52} Z`" fill="#241f14" />
    </g>
    <!-- 中心轴 -->
    <circle :cx="CX" :cy="CY" r="17" :fill="`url(#${id('hd')})`" stroke="#6a6250" stroke-width="1.6" />
    <circle :cx="CX" :cy="CY" r="6" fill="#c23838" />
    <circle :cx="CX - 2" :cy="CY - 2" r="2" fill="#f0a0a0" opacity="0.9" />
  </g>
</template>
