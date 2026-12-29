<script setup lang="ts">
/**
 * 照片级潜水表指针组（适配精钢黑陶瓷深海蓝潜水底图）：
 * - 时/分针：经典潜水表阔剑/奔驰风宽杆抛光精钢针（银钢双棱面渐变 + 冷白夜光大内嵌），
 *   指针用非零宽 <path> 渐变填充（禁 <line> 渐变描边零宽 bbox 不绘制坑），偏移实色投影零滤镜残影。
 * - 秒针：标志性橙色棒棒糖秒针（实心橙针杆 + 橙色圆头内嵌夜光点 + 尾部圆锤），清晰醒目。
 * - 中心帽：抛光精钢圆帽 + 橙色轴心点。所有针长与轴心由底图像素实测后通过 props 传入。
 */
import { computed } from 'vue';
import { clockHands } from '@/core/clock';
import type { DiverPalette } from './palette';
import { useId } from 'vue';

const props = defineProps<{
  now: Date;
  seconds: boolean;
  palette: DiverPalette;
  /** 底图实测主针轴心 x / y 与针长（1024 坐标单位） */
  cx: number;
  cy: number;
  hourLen: number;
  minuteLen: number;
  secondLen: number;
}>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const hands = computed(() => clockHands(props.now));

/** 宽剑形外轮廓（近肩宽厚、向针尖斜收，经典潜水表比例） */
function diveOutline(len: number, tail: number, w: number): string {
  const { cx, cy } = props;
  return [
    `M${cx},${cy - len}`,
    `L${cx + w},${cy - len * 0.68}`,
    `L${cx + w * 0.86},${cy - len * 0.12}`,
    `L${cx + w * 0.5},${cy + tail}`,
    `L${cx - w * 0.5},${cy + tail}`,
    `L${cx - w * 0.86},${cy - len * 0.12}`,
    `L${cx - w},${cy - len * 0.68}`,
    'Z',
  ].join(' ');
}

function facetD(len: number, tail: number, w: number, side: 1 | -1): string {
  const { cx, cy } = props;
  const s = side;
  return [
    `M${cx},${cy - len}`,
    `L${cx + s * w},${cy - len * 0.68}`,
    `L${cx + s * w * 0.86},${cy - len * 0.12}`,
    `L${cx + s * w * 0.5},${cy + tail}`,
    `L${cx},${cy + tail}`,
    'Z',
  ].join(' ');
}

/** 夜光大内嵌（充满针身中部，边缘留亮钢框） */
function lumeD(len: number, w: number): string {
  const { cx, cy } = props;
  const tipY = cy - len * 0.9;
  const topY = cy - len * 0.64;
  const botY = cy - len * 0.15;
  return `M${cx},${tipY} L${cx + w * 0.56},${topY} L${cx + w * 0.52},${botY} L${cx - w * 0.52},${botY} L${cx - w * 0.56},${topY} Z`;
}

const hour = computed(() => ({ len: props.hourLen, tail: props.hourLen * 0.3, w: props.hourLen * 0.15 }));
const minute = computed(() => ({ len: props.minuteLen, tail: props.minuteLen * 0.26, w: props.minuteLen * 0.105 }));
</script>

<template>
  <g class="diver-photo-hands">
    <defs>
      <linearGradient :id="id('steelL')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f4f7fa" />
        <stop offset="50%" stop-color="#cdd5de" />
        <stop offset="100%" stop-color="#9ba5b1" />
      </linearGradient>
      <linearGradient :id="id('steelD')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#b8c2cc" />
        <stop offset="55%" stop-color="#84909c" />
        <stop offset="100%" stop-color="#4f5964" />
      </linearGradient>
      <linearGradient :id="id('lumeCore')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f2fff9" />
        <stop offset="100%" stop-color="#d5f4ea" />
      </linearGradient>
    </defs>

    <!-- 时针 -->
    <g :transform="`rotate(${hands.hour} ${cx} ${cy})`">
      <path :d="diveOutline(hour.len, hour.tail, hour.w)" fill="#02060c" opacity="0.4" transform="translate(3 5)" />
      <path :d="facetD(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('steelD')})`" />
      <path :d="facetD(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('steelL')})`" />
      <path :d="diveOutline(hour.len, hour.tail, hour.w)" fill="none" stroke="#2b333c" stroke-width="1.2" stroke-linejoin="round" />
      <path :d="lumeD(hour.len, hour.w)" :fill="`url(#${id('lumeCore')})`" stroke="#8b989e" stroke-width="0.7" />
    </g>

    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${cx} ${cy})`">
      <path :d="diveOutline(minute.len, minute.tail, minute.w)" fill="#02060c" opacity="0.4" transform="translate(3.5 5.5)" />
      <path :d="facetD(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('steelD')})`" />
      <path :d="facetD(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('steelL')})`" />
      <path :d="diveOutline(minute.len, minute.tail, minute.w)" fill="none" stroke="#2b333c" stroke-width="1.2" stroke-linejoin="round" />
      <path :d="lumeD(minute.len, minute.w)" :fill="`url(#${id('lumeCore')})`" stroke="#8b989e" stroke-width="0.7" />
    </g>

    <!-- 橙色棒棒糖秒针（非零宽 path 实心针杆 + 圆头夜光点） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${cx} ${cy})`">
      <path
        :d="`M${cx},${cy - secondLen} L${cx + 2.4},${cy} L${cx + 1.8},${cy + secondLen * 0.22} L${cx - 1.8},${cy + secondLen * 0.22} L${cx - 2.4},${cy} Z`"
        fill="#000000" opacity="0.32" transform="translate(2.5 4)"
      />
      <path
        :d="`M${cx},${cy - secondLen} L${cx + 2.4},${cy} L${cx + 1.8},${cy + secondLen * 0.22} L${cx - 1.8},${cy + secondLen * 0.22} L${cx - 2.4},${cy} Z`"
        :fill="palette.accent"
      />
      <circle :cx="cx" :cy="cy - secondLen * 0.78" :r="secondLen * 0.036" fill="#000000" opacity="0.3" transform="translate(2 3)" />
      <circle :cx="cx" :cy="cy - secondLen * 0.78" :r="secondLen * 0.036" :fill="palette.accent" stroke="#7c2510" stroke-width="0.8" />
      <circle :cx="cx" :cy="cy - secondLen * 0.78" :r="secondLen * 0.017" fill="#eafbf5" />
      <circle :cx="cx" :cy="cy + secondLen * 0.2" r="4.5" :fill="palette.accent" stroke="#7c2510" stroke-width="0.7" />
    </g>

    <!-- 精钢中心帽 -->
    <circle :cx="cx" :cy="cy" :r="hour.w * 0.42" :fill="`url(#${id('steelL')})`" stroke="#39424c" stroke-width="1.2" />
    <circle :cx="cx" :cy="cy" :r="hour.w * 0.2" :fill="palette.accent" />
    <circle :cx="cx - hour.w * 0.12" :cy="cy - hour.w * 0.12" :r="hour.w * 0.07" fill="#ffffff" opacity="0.85" />
  </g>
</template>
