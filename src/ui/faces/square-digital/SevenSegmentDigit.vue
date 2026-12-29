<script setup lang="ts">
/**
 * 真空荧光管（VFD）七段数码管（局部坐标 0..60 × 0..108，供外层 <g transform> 缩放摆位）。
 *
 * 实物特征：点亮的荧光粉段呈均匀青绿荧光色（无白炽内芯），熄灭段在烟色玻璃下留有暗色幽灵影。
 * 渲染精简：灭段合并为 1 个静态 path（永不变更），点亮段合并为 1 个荧光芯 path + 1 个外晕描边 path，
 * 每个数字仅 3 个 <path> 节点，零 SVG 滤镜、零 CSS 动画。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';

const props = defineProps<{ digit: string }>();

const coreId = `vfdCore-${uniqueFaceUid()}`;

/** 各数字点亮的段集合 */
const SEG_MAP: Record<string, string[]> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'c', 'd', 'g'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'g', 'e', 'c', 'd'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
};

function hSeg(xL: number, xR: number, y: number): string {
  const h = 4.5;
  const g = 1.6;
  const x1 = xL + g;
  const x2 = xR - g;
  return `M${x1},${y} L${x1 + h},${y - h} L${x2 - h},${y - h} L${x2},${y} L${x2 - h},${y + h} L${x1 + h},${y + h} Z`;
}

function vSeg(x: number, yT: number, yB: number): string {
  const h = 4.5;
  const g = 1.6;
  const y1 = yT + g;
  const y2 = yB - g;
  return `M${x},${y1} L${x + h},${y1 + h} L${x + h},${y2 - h} L${x},${y2} L${x - h},${y2 - h} L${x - h},${y1 + h} Z`;
}

const SEG_D: Record<string, string> = {
  a: hSeg(7, 53, 8),
  g: hSeg(7, 53, 54),
  d: hSeg(7, 53, 100),
  f: vSeg(7, 8, 54),
  b: vSeg(53, 8, 54),
  e: vSeg(7, 54, 100),
  c: vSeg(53, 54, 100),
};

// 灭段合并路径固定不变，每秒不触发任何属性更新
const OFF_D = Object.values(SEG_D).join('');

const litKeys = computed(() => SEG_MAP[props.digit] ?? []);
const litD = computed(() => litKeys.value.map((k) => SEG_D[k]).join(''));
</script>

<template>
  <g class="seven-seg-digit" :data-digit="digit">
    <defs>
      <linearGradient :id="coreId" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="100">
        <stop offset="0%" stop-color="#5ef7c9" />
        <stop offset="50%" stop-color="#3af2b6" />
        <stop offset="100%" stop-color="#2ae8aa" />
      </linearGradient>
    </defs>

    <!-- 熄灭段的玻璃下幽灵影（合并为单路径） -->
    <path :d="OFF_D" data-seg-off="" fill="#17362d" fill-opacity="0.62" />

    <!-- 点亮段：单层极淡磷光辉晕 + 均匀荧光体（各合并为单路径） -->
    <path :d="litD" fill="none" stroke="#2cf2b4" stroke-width="10" stroke-opacity="0.14" stroke-linejoin="round" />
    <path :d="litD" data-seg-lit="" :data-lit-segments="litKeys.join('')" :fill="`url(#${coreId})`" />
  </g>
</template>
