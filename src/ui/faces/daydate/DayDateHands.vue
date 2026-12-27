<script setup lang="ts">
/**
 * 星期日志指针组（照片级底图配套）：金色棒形时分针（带夜光嵌条）+ 纤细金秒针。
 * 棒形针为长方针身 + 斜切针尖，双色金棱面 + 中央夜光槽 + 贴盘投影。
 * 坐标系与底图一致（1024×1024，轴心 511,505）。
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
const CY = 512;

/**
 * 棒形针半面 path：以 (CX,CY) 为轴心向上，长方针身 + 斜切尖 + 方尾，取中线一侧。
 * @param len 针尖长度
 * @param tail 针尾长度
 * @param w 针身半宽
 * @param side 1=右半面 -1=左半面
 */
function batonHalf(len: number, tail: number, w: number, side: 1 | -1): string {
  const tipY = CY - len;
  const shoulderY = tipY + len * 0.12;
  const tailY = CY + tail;
  return [
    `M${CX},${tipY}`,
    `L${CX + side * w},${shoulderY}`,
    `L${CX + side * w},${tailY}`,
    `L${CX},${tailY}`,
    'Z',
  ].join(' ');
}

/** 夜光嵌条：针身中线浅条（短于针尖） */
function lumeStrip(len: number, tail: number): string {
  return `M${CX},${CY - len * 0.78} L${CX},${CY + tail * 0.5}`;
}

const hour = { len: 220, tail: 56, w: 15 };
const minute = { len: 330, tail: 64, w: 12.5 };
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
        <feDropShadow dx="4" dy="7" stdDeviation="6" flood-color="#04220f" flood-opacity="0.5" />
      </filter>
    </defs>

    <!-- 时针：左右棱面 + 夜光嵌条 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="batonHalf(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="batonHalf(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="lumeStrip(hour.len, hour.tail)" stroke="#f5efdc" stroke-width="6" stroke-linecap="round" opacity="0.85" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="batonHalf(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="batonHalf(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="lumeStrip(minute.len, minute.tail)" stroke="#f5efdc" stroke-width="5.4" stroke-linecap="round" opacity="0.85" />
    </g>
    <!-- 秒针（纤细金针 + 长配重；纯竖线 bbox 宽度为 0，不加投影滤镜否则被滤镜裁掉） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`">
      <line :x1="CX" :y1="CY + 78" :x2="CX" :y2="CY - 392" stroke="#dcba6a" stroke-width="4" stroke-linecap="round" />
      <line :x1="CX" :y1="CY + 78" :x2="CX" :y2="CY + 20" stroke="#dcba6a" stroke-width="9" stroke-linecap="round" />
    </g>
    <!-- 中心轴 -->
    <circle :cx="CX" :cy="CY" r="17" :fill="`url(#${id('hl')})`" stroke="#7c5e1c" stroke-width="1.6" />
    <circle :cx="CX" :cy="CY" r="6" fill="#0b3d26" />
    <circle :cx="CX - 4" :cy="CY - 4" r="3.2" fill="#f6e2b8" opacity="0.9" />
  </g>
</template>
