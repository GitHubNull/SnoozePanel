<script setup lang="ts">
/**
 * 蓝针传承指针组（照片级底图配套）：烤蓝钢宝玑（pomme）时分针 + 纤细蓝钢秒针。
 * 宝玑针特征：细杆 + 针尖镂空圆环（moon tip）+ 尾端尖配重；蓝钢烤色纵向渐变 + 高光棱线 + 贴盘投影。
 * 坐标系与底图一致（1024×1024，轴心 512,505）。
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
const CY = 515;

// 针参数：杆长 / 尾长 / 圆环中心距轴距离 / 圆环半径 / 杆宽
const hour = { len: 208, tail: 58, ringAt: 168, ringR: 21, w: 11 };
const minute = { len: 338, tail: 66, ringAt: 290, ringR: 18, w: 9 };
</script>

<template>
  <g class="hands">
    <defs>
      <!-- 烤蓝钢渐变（深蓝 → 亮蓝，模拟蓝钢反光） -->
      <linearGradient :id="id('blue')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3b62b8" />
        <stop offset="45%" stop-color="#1e3f9e" />
        <stop offset="100%" stop-color="#0e2260" />
      </linearGradient>
      <!-- 指针投影 -->
      <filter :id="id('hshadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <feDropShadow dx="4" dy="7" stdDeviation="6" flood-color="#101426" flood-opacity="0.4" />
      </filter>
    </defs>

    <!-- 时针：细杆 + 镂空圆环 + 尾端尖配重 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <line :x1="CX" :y1="CY + hour.tail" :x2="CX" :y2="CY - hour.len" :stroke="`url(#${id('blue')})`" :stroke-width="hour.w" stroke-linecap="round" />
      <line :x1="CX" :y1="CY + hour.tail" :x2="CX" :y2="CY - hour.len" stroke="#8fb0ea" stroke-width="1.6" stroke-linecap="round" opacity="0.55" />
      <circle :cx="CX" :cy="CY - hour.ringAt" :r="hour.ringR" fill="none" :stroke="`url(#${id('blue')})`" stroke-width="7" />
      <circle :cx="CX" :cy="CY - hour.ringAt" :r="hour.ringR" fill="none" stroke="#8fb0ea" stroke-width="1.4" opacity="0.6" />
      <path :d="`M${CX},${CY - hour.len} L${CX + 4},${CY - hour.ringAt - hour.ringR} L${CX},${CY - hour.ringAt - hour.ringR + 7} L${CX - 4},${CY - hour.ringAt - hour.ringR} Z`" :fill="`url(#${id('blue')})`" />
      <path :d="`M${CX},${CY + hour.tail} L${CX + 5},${CY + hour.tail - 18} L${CX},${CY + hour.tail - 26} L${CX - 5},${CY + hour.tail - 18} Z`" :fill="`url(#${id('blue')})`" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <line :x1="CX" :y1="CY + minute.tail" :x2="CX" :y2="CY - minute.len" :stroke="`url(#${id('blue')})`" :stroke-width="minute.w" stroke-linecap="round" />
      <line :x1="CX" :y1="CY + minute.tail" :x2="CX" :y2="CY - minute.len" stroke="#8fb0ea" stroke-width="1.4" stroke-linecap="round" opacity="0.5" />
      <circle :cx="CX" :cy="CY - minute.ringAt" :r="minute.ringR" fill="none" :stroke="`url(#${id('blue')})`" stroke-width="6" />
      <circle :cx="CX" :cy="CY - minute.ringAt" :r="minute.ringR" fill="none" stroke="#8fb0ea" stroke-width="1.2" opacity="0.6" />
      <path :d="`M${CX},${CY - minute.len} L${CX + 3.5},${CY - minute.ringAt - minute.ringR} L${CX},${CY - minute.ringAt - minute.ringR + 6} L${CX - 3.5},${CY - minute.ringAt - minute.ringR} Z`" :fill="`url(#${id('blue')})`" />
      <path :d="`M${CX},${CY + minute.tail} L${CX + 4.5},${CY + minute.tail - 18} L${CX},${CY + minute.tail - 26} L${CX - 4.5},${CY + minute.tail - 18} Z`" :fill="`url(#${id('blue')})`" />
    </g>
    <!-- 秒针：极细蓝钢（无尾端装饰；纯竖线 bbox 宽度为 0，不加投影滤镜否则被滤镜裁掉） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`">
      <line :x1="CX" :y1="CY + 82" :x2="CX" :y2="CY - 396" :stroke="`url(#${id('blue')})`" stroke-width="4.4" stroke-linecap="round" />
    </g>
    <!-- 中心轴（蓝钢 + 镜面点） -->
    <circle :cx="CX" :cy="CY" r="15" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="1.4" />
    <circle :cx="CX - 4" :cy="CY - 4" r="3.6" fill="#c8d8ff" opacity="0.9" />
  </g>
</template>
