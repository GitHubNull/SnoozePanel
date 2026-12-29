<script setup lang="ts">
/**
 * 方形经典太妃针（dauphine）指针组：立体玫瑰金左右棱面抛光针身 + 中央奶油色夜光细芯 + 固定玫瑰金轴帽。
 * 小秒显示由 6 点位小秒盘承担（经典小三针正装表布局），主盘无中央秒针更贴近实物正装表。
 * 渐变只作用于非零宽 path；投影用偏移实色剪影（零滤镜防残影）；轴心/针长由实测传入。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{ now: Date; cx: number; cy: number; hourLen: number; minuteLen: number }>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;
const hands = computed(() => clockHands(props.now));

/** 太妃针轮廓：针尖长锋 → 1/3 处宽肩 → 直收针尾（局部沿 -Y） */
function dauphine(len: number, tail: number, w: number): string {
  const { cx, cy } = props;
  const shY = cy - len * 0.3;
  return `M${cx},${cy - len} L${cx + w},${shY} L${cx + w * 0.52},${cy + tail} L${cx - w * 0.52},${cy + tail} L${cx - w},${shY} Z`;
}

function halfD(len: number, tail: number, w: number, side: 1 | -1): string {
  const { cx, cy } = props;
  const s = side;
  const shY = cy - len * 0.3;
  return `M${cx},${cy - len} L${cx + s * w},${shY} L${cx + s * w * 0.52},${cy + tail} L${cx},${cy + tail} Z`;
}

function lumeD(len: number, w: number): string {
  const { cx, cy } = props;
  return `M${cx},${cy - len * 0.88} L${cx + w * 0.4},${cy - len * 0.31} L${cx - w * 0.4},${cy - len * 0.31} Z`;
}

const hour = computed(() => ({ len: props.hourLen, tail: props.hourLen * 0.24, w: props.hourLen * 0.095 }));
const minute = computed(() => ({ len: props.minuteLen, tail: props.minuteLen * 0.22, w: props.minuteLen * 0.072 }));
</script>

<template>
  <g class="square-hands">
    <defs>
      <linearGradient :id="id('hl')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fce3cb" />
        <stop offset="50%" stop-color="#e9b38d" />
        <stop offset="100%" stop-color="#bd7550" />
      </linearGradient>
      <linearGradient :id="id('hd')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#c9835f" />
        <stop offset="60%" stop-color="#9e5538" />
        <stop offset="100%" stop-color="#632c19" />
      </linearGradient>
      <linearGradient :id="id('lume')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffdf4" />
        <stop offset="100%" stop-color="#f2e6cc" />
      </linearGradient>
    </defs>

    <!-- 时针 -->
    <g :transform="`rotate(${hands.hour} ${cx} ${cy})`">
      <path :d="dauphine(hour.len, hour.tail, hour.w)" fill="#1a0d05" opacity="0.26" transform="translate(3 4.5)" />
      <path :d="halfD(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="halfD(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="dauphine(hour.len, hour.tail, hour.w)" fill="none" stroke="#552817" stroke-width="1.2" stroke-linejoin="round" />
      <path :d="lumeD(hour.len, hour.w)" :fill="`url(#${id('lume')})`" opacity="0.95" />
    </g>

    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${cx} ${cy})`">
      <path :d="dauphine(minute.len, minute.tail, minute.w)" fill="#1a0d05" opacity="0.26" transform="translate(3.5 5)" />
      <path :d="halfD(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('hd')})`" />
      <path :d="halfD(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('hl')})`" />
      <path :d="dauphine(minute.len, minute.tail, minute.w)" fill="none" stroke="#552817" stroke-width="1.2" stroke-linejoin="round" />
      <path :d="lumeD(minute.len, minute.w)" :fill="`url(#${id('lume')})`" opacity="0.95" />
    </g>

    <!-- 固定中心轴帽 -->
    <circle :cx="cx" :cy="cy" :r="hourLen * 0.058" :fill="`url(#${id('hl')})`" stroke="#552817" stroke-width="1.4" />
    <circle :cx="cx" :cy="cy" :r="hourLen * 0.026" fill="#2a160c" />
    <circle :cx="cx - hourLen * 0.018" :cy="cy - hourLen * 0.018" :r="hourLen * 0.011" fill="#fff1de" opacity="0.85" />
  </g>
</template>
