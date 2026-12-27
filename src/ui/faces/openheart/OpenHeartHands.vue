<script setup lang="ts">
/**
 * 开心机械指针组（参考图 100% 复刻）：
 *  - 时针/分针：细长蓝钢风筝形针身（近轴最宽、向针尖收尖），两侧蓝色边框内嵌淡蓝白夜光芯
 *    （芯止于约 60%–72% 长度处收尖，外段为实心蓝针尖）；针尾为实心蓝三角配重。
 *  - 秒针：细长蓝钢针（近轴略粗、向针尖收细），无尾端装饰（尾段藏于中心轴盘下）。
 *  - 中心轴：蓝色圆盘（r=33）+ 银色销钉环 + 深色轴孔（参考图样式）。
 * 坐标与底图一致（1024×1024，轴心 512,512）。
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

const CX = 512;
const CY = 512;

/** 风筝形针身 path：针尖 (0,-len) → 右肩 (+w,0) → 针尾尖 (0,+tail) → 左肩 (-w,0) */
function kiteHand(len: number, tail: number, w: number): string {
  return `M${CX},${CY - len} L${CX + w},${CY} L${CX},${CY + tail} L${CX - w},${CY} Z`;
}

/** 夜光芯（淡蓝白细长三角）：从 17% 长度的宽端收尖到 tipAt 处 */
function lumeInlay(len: number, baseW: number, tipAt: number): string {
  const tipY = CY - len * tipAt;
  const baseY = CY - len * 0.17;
  return `M${CX},${tipY} L${CX + baseW},${baseY} L${CX - baseW},${baseY} Z`;
}

/** 秒针细长针形：近轴半宽 hw，向针尖收尖；尾部藏于中心轴盘下 */
function secondNeedle(len: number, tail: number, hw: number): string {
  const tipY = CY - len;
  const tailY = CY + tail;
  return (
    `M${CX},${tipY} L${CX + hw},${CY} L${CX + 1.6},${tailY} ` +
    `L${CX - 1.6},${tailY} L${CX - hw},${CY} Z`
  );
}

// 参考图量测换算（参考表壳半径 322px → 本盘 497u，比例 1.544）：
// 时针 173px→267u（半宽 17.3px→27u，尾 43px→66u，夜光芯止于 72%）；
// 分针 234px→361u（半宽 16px→25u，尾 43px→66u，夜光芯止于 63%）；
// 秒针 242px→374u；中心轴盘半径 21px→33u。
const hour = { len: 267, tail: 66, w: 27, lumeW: 14, lumeTip: 0.72 };
const minute = { len: 361, tail: 66, w: 25, lumeW: 10.5, lumeTip: 0.63 };
const second = { len: 374, tail: 28, hw: 4.6 };
</script>

<template>
  <g class="hands">
    <defs>
      <!-- 针身蓝钢多面棱面渐变（横跨针身：暗边→亮棱→中蓝→暗边，模拟抛光斜面反光） -->
      <linearGradient :id="id('blueL')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#152c7c" />
        <stop offset="20%" stop-color="#4472e2" />
        <stop offset="45%" stop-color="#2a4cbc" />
        <stop offset="78%" stop-color="#1b359a" />
        <stop offset="100%" stop-color="#0f2160" />
      </linearGradient>
      <!-- 夜光芯（淡蓝白） -->
      <linearGradient :id="id('lume')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#f4f8ff" />
        <stop offset="100%" stop-color="#dde7fa" />
      </linearGradient>
      <!-- 中心轴盘蓝色球面渐变 -->
      <radialGradient :id="id('hubBlue')" cx="0.36" cy="0.3" r="0.8">
        <stop offset="0%" stop-color="#5c86ea" />
        <stop offset="38%" stop-color="#2c50c0" />
        <stop offset="74%" stop-color="#1c3798" />
        <stop offset="100%" stop-color="#0e1f5e" />
      </radialGradient>
      <!-- 银色销钉渐变 -->
      <linearGradient :id="id('pinSilver')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f2f4f8" />
        <stop offset="45%" stop-color="#c3c9d3" />
        <stop offset="100%" stop-color="#7e8696" />
      </linearGradient>
      <!-- 指针投影（userSpaceOnUse，避免零宽 bbox 被裁切） -->
      <filter :id="id('hshadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <feDropShadow dx="4" dy="7" stdDeviation="6" flood-color="#0a1026" flood-opacity="0.42" />
      </filter>
    </defs>

    <!-- 时针：蓝边三角 + 夜光芯 + 实心蓝尾 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="kiteHand(hour.len, hour.tail, hour.w)" :fill="`url(#${id('blueL')})`" stroke="#0f2160" stroke-width="1.6" stroke-linejoin="round" />
      <path :d="lumeInlay(hour.len, hour.lumeW, hour.lumeTip)" :fill="`url(#${id('lume')})`" stroke="#223a8c" stroke-width="0.9" opacity="0.97" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="kiteHand(minute.len, minute.tail, minute.w)" :fill="`url(#${id('blueL')})`" stroke="#0f2160" stroke-width="1.5" stroke-linejoin="round" />
      <path :d="lumeInlay(minute.len, minute.lumeW, minute.lumeTip)" :fill="`url(#${id('lume')})`" stroke="#223a8c" stroke-width="0.9" opacity="0.97" />
    </g>
    <!-- 秒针：细实心蓝钢针（无尾端装饰） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`">
      <path :d="secondNeedle(second.len, second.tail, second.hw)" fill="#1c3c9e" stroke="#12276c" stroke-width="0.8" stroke-linejoin="round" />
    </g>
    <!-- 中心轴：蓝色圆盘 + 银色销钉 + 深色轴孔 -->
    <circle :cx="CX" :cy="CY" r="33" :fill="`url(#${id('hubBlue')})`" stroke="#0c1c55" stroke-width="1.8" />
    <ellipse :cx="CX - 11" :cy="CY - 12" rx="10" ry="6" fill="#ffffff" opacity="0.16" />
    <circle :cx="CX" :cy="CY" r="11" :fill="`url(#${id('pinSilver')})`" stroke="#596173" stroke-width="1" />
    <circle :cx="CX" :cy="CY" r="4.8" fill="#1e222c" />
    <circle :cx="CX - 1.5" :cy="CY - 1.6" r="1.3" fill="#8f97a8" opacity="0.85" />
  </g>
</template>
