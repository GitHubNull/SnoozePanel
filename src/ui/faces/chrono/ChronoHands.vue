<script setup lang="ts">
/**
 * 照片级拟物指针组（适配玫瑰金计时码表底图）：
 * - 时/分针：立体玫瑰金剑形棱面针（亮暗双棱面抛光渐变 + 奶油色夜光内嵌 + 中脊刻线 + 实心针尖），
 *   针身宽度饱满易读，用非零宽 path 承载渐变；投影用偏移实色剪影（不用 feDropShadow，杜绝离屏缓存残影）。
 * - 秒针：烤蓝钢细长针（实心深蓝 + 亮蓝高光棱线 + 尾部圆环配重），角度与真实秒数一致。
 * - 中心轴：抛光玫瑰金轴盘 + 深色轴孔 + 镜面高光点，固定不动。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{
  now: Date;
  seconds: boolean;
  /** 底图实测主表盘中心轴 x / y 与针长参数（1024 坐标单位） */
  cx: number;
  cy: number;
  hourLen: number;
  minuteLen: number;
  secondLen: number;
}>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const hands = computed(() => clockHands(props.now));

/** 剑形外轮廓（局部以轴心 (cx,cy) 为原点）：针尖细长收束 + 中段棱面宽肩 + 短尾 */
function swordOutline(len: number, tail: number, w: number): string {
  const { cx, cy } = props;
  return [
    `M${cx},${cy - len}`,
    `L${cx + w * 0.55},${cy - len * 0.78}`,
    `L${cx + w},${cy - len * 0.28}`,
    `L${cx + w * 0.62},${cy + tail}`,
    `L${cx - w * 0.62},${cy + tail}`,
    `L${cx - w},${cy - len * 0.28}`,
    `L${cx - w * 0.55},${cy - len * 0.78}`,
    'Z',
  ].join(' ');
}

/** 单半棱面（中线一侧，用于亮/暗双棱面立体抛光） */
function facetHalf(len: number, tail: number, w: number, side: 1 | -1): string {
  const { cx, cy } = props;
  const s = side;
  return [
    `M${cx},${cy - len}`,
    `L${cx + s * w * 0.55},${cy - len * 0.78}`,
    `L${cx + s * w},${cy - len * 0.28}`,
    `L${cx + s * w * 0.62},${cy + tail}`,
    `L${cx},${cy + tail}`,
    'Z',
  ].join(' ');
}

/** 夜光内嵌芯（从针身中上段延伸至 72% 长度处收尖） */
function lumeD(len: number, w: number): string {
  const { cx, cy } = props;
  const baseY = cy - len * 0.22;
  const tipY = cy - len * 0.72;
  return `M${cx},${tipY} L${cx + w * 0.46},${baseY} L${cx + w * 0.36},${cy + 6} L${cx - w * 0.36},${cy + 6} L${cx - w * 0.46},${baseY} Z`;
}

const hour = computed(() => ({ len: props.hourLen, tail: props.hourLen * 0.24, w: props.hourLen * 0.075 }));
const minute = computed(() => ({ len: props.minuteLen, tail: props.minuteLen * 0.2, w: props.minuteLen * 0.058 }));
</script>

<template>
  <g class="chrono-photo-hands">
    <defs>
      <linearGradient :id="id('rgLight')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fce3cb" />
        <stop offset="45%" stop-color="#eeb892" />
        <stop offset="100%" stop-color="#c47c54" />
      </linearGradient>
      <linearGradient :id="id('rgDark')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#d4936d" />
        <stop offset="55%" stop-color="#a95d3b" />
        <stop offset="100%" stop-color="#6e3520" />
      </linearGradient>
      <linearGradient :id="id('lume')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffdf4" />
        <stop offset="100%" stop-color="#efe3c8" />
      </linearGradient>
      <linearGradient :id="id('capBlue')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#3f66bd" />
        <stop offset="50%" stop-color="#1d3e96" />
        <stop offset="100%" stop-color="#0d1f52" />
      </linearGradient>
    </defs>

    <!-- 时针（亮/暗双棱面 + 夜光芯 + 偏移实色投影） -->
    <g :transform="`rotate(${hands.hour} ${cx} ${cy})`">
      <path :d="swordOutline(hour.len, hour.tail, hour.w)" fill="#140a06" opacity="0.28" transform="translate(3 5)" />
      <path :d="facetHalf(hour.len, hour.tail, hour.w, -1)" :fill="`url(#${id('rgDark')})`" :stroke="`url(#${id('rgDark')})`" stroke-width="0.6" stroke-linejoin="round" />
      <path :d="facetHalf(hour.len, hour.tail, hour.w, 1)" :fill="`url(#${id('rgLight')})`" :stroke="`url(#${id('rgDark')})`" stroke-width="0.6" stroke-linejoin="round" />
      <path :d="swordOutline(hour.len, hour.tail, hour.w)" fill="none" stroke="#5a2c1a" stroke-width="1.3" stroke-linejoin="round" />
      <path :d="lumeD(hour.len, hour.w)" :fill="`url(#${id('lume')})`" stroke="#b87b58" stroke-width="0.6" />
    </g>

    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${cx} ${cy})`">
      <path :d="swordOutline(minute.len, minute.tail, minute.w)" fill="#140a06" opacity="0.28" transform="translate(3.5 5.5)" />
      <path :d="facetHalf(minute.len, minute.tail, minute.w, -1)" :fill="`url(#${id('rgDark')})`" :stroke="`url(#${id('rgDark')})`" stroke-width="0.6" stroke-linejoin="round" />
      <path :d="facetHalf(minute.len, minute.tail, minute.w, 1)" :fill="`url(#${id('rgLight')})`" :stroke="`url(#${id('rgDark')})`" stroke-width="0.6" stroke-linejoin="round" />
      <path :d="swordOutline(minute.len, minute.tail, minute.w)" fill="none" stroke="#5a2c1a" stroke-width="1.3" stroke-linejoin="round" />
      <path :d="lumeD(minute.len, minute.w)" :fill="`url(#${id('lume')})`" stroke="#b87b58" stroke-width="0.6" />
    </g>

    <!-- 中央秒针（烤蓝钢，非零宽 path + 尾部圆环配重） -->
    <g v-if="seconds" :transform="`rotate(${hands.second} ${cx} ${cy})`">
      <path
        :d="`M${cx},${cy - secondLen} L${cx + 2.8},${cy} L${cx + 1.6},${cy + secondLen * 0.2} L${cx - 1.6},${cy + secondLen * 0.2} L${cx - 2.8},${cy} Z`"
        fill="#0d1f52" opacity="0.35" transform="translate(2.5 4)"
      />
      <path
        :d="`M${cx},${cy - secondLen} L${cx + 2.8},${cy} L${cx + 1.6},${cy + secondLen * 0.2} L${cx - 1.6},${cy + secondLen * 0.2} L${cx - 2.8},${cy} Z`"
        :fill="`url(#${id('capBlue')})`" stroke="#0b1a48" stroke-width="0.5"
      />
      <circle :cx="cx" :cy="cy + secondLen * 0.18" :r="secondLen * 0.014" fill="none" stroke="#234ea8" :stroke-width="secondLen * 0.006" />
    </g>

    <!-- 固定中心轴帽 -->
    <circle :cx="cx" :cy="cy" :r="hourLen * 0.042" :fill="`url(#${id('rgLight')})`" stroke="#5a2c1a" stroke-width="1.4" />
    <circle :cx="cx" :cy="cy" :r="hourLen * 0.02" fill="#1e1410" />
    <circle :cx="cx - hourLen * 0.012" :cy="cy - hourLen * 0.012" :r="hourLen * 0.009" fill="#fff1de" opacity="0.85" />
  </g>
</template>
