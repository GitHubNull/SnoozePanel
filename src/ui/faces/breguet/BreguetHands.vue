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

// 针参数：杆长 / 尾长 / 圆环中心距轴距离 / 圆环半径 / 杆宽（用户批注原杆宽太细且不可见，整体加粗）
const hour = { len: 212, tail: 58, ringAt: 168, ringR: 23, w: 17 };
const minute = { len: 338, tail: 66, ringAt: 290, ringR: 19, w: 14 };

/**
 * 锥形针杆 path（有非零宽度包围盒，渐变 fill 稳定绘制）。
 * 注意：不要用带 objectBoundingBox 渐变的 <line> 画针杆——竖线 bbox 宽为 0，渐变描边不绘制导致针杆隐形。
 */
function shaftPath(len: number, tail: number, w: number): string {
  const hw = w / 2;
  return [
    `M${CX},${CY - len}`,
    `L${CX + hw * 0.78},${CY - len * 0.5}`,
    `L${CX + hw},${CY + tail - 10}`,
    `L${CX},${CY + tail}`,
    `L${CX - hw},${CY + tail - 10}`,
    `L${CX - hw * 0.78},${CY - len * 0.5}`,
    'Z',
  ].join(' ');
}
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

    <!-- 时针：加粗锥形杆 + 镂空宝玑圆环 + 尾端尖配重 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="shaftPath(hour.len, hour.tail, hour.w)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" stroke-linejoin="round" />
      <line :x1="CX - 2" :y1="CY + hour.tail - 16" :x2="CX - 2" :y2="CY - hour.ringAt + 10" stroke="#8fb0ea" stroke-width="2" stroke-linecap="round" opacity="0.55" />
      <circle :cx="CX" :cy="CY - hour.ringAt" :r="hour.ringR" fill="none" :stroke="`url(#${id('blue')})`" stroke-width="9.5" />
      <circle :cx="CX" :cy="CY - hour.ringAt" :r="hour.ringR" fill="none" stroke="#8fb0ea" stroke-width="1.5" opacity="0.6" />
      <path :d="`M${CX},${CY + hour.tail} L${CX + 5},${CY + hour.tail - 18} L${CX},${CY + hour.tail - 26} L${CX - 5},${CY + hour.tail - 18} Z`" :fill="`url(#${id('blue')})`" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="shaftPath(minute.len, minute.tail, minute.w)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" stroke-linejoin="round" />
      <line :x1="CX - 1.8" :y1="CY + minute.tail - 16" :x2="CX - 1.8" :y2="CY - minute.ringAt + 10" stroke="#8fb0ea" stroke-width="1.8" stroke-linecap="round" opacity="0.5" />
      <circle :cx="CX" :cy="CY - minute.ringAt" :r="minute.ringR" fill="none" :stroke="`url(#${id('blue')})`" stroke-width="8.5" />
      <circle :cx="CX" :cy="CY - minute.ringAt" :r="minute.ringR" fill="none" stroke="#8fb0ea" stroke-width="1.3" opacity="0.6" />
      <path :d="`M${CX},${CY + minute.tail} L${CX + 4.5},${CY + minute.tail - 18} L${CX},${CY + minute.tail - 26} L${CX - 4.5},${CY + minute.tail - 18} Z`" :fill="`url(#${id('blue')})`" />
    </g>
    <!-- 秒针：实心烤蓝钢（避免渐变描边作用在零宽 bbox 竖线上不绘制；无投影滤镜防裁切） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${CX} ${CY})`">
      <line :x1="CX" :y1="CY + 82" :x2="CX" :y2="CY - 396" stroke="#1e3f9e" stroke-width="5.5" stroke-linecap="round" />
      <circle :cx="CX" :cy="CY + 64" r="6" fill="#1e3f9e" />
    </g>
    <!-- 中心轴（蓝钢 + 镜面点） -->
    <circle :cx="CX" :cy="CY" r="15" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="1.4" />
    <circle :cx="CX - 4" :cy="CY - 4" r="3.6" fill="#c8d8ff" opacity="0.9" />
  </g>
</template>
