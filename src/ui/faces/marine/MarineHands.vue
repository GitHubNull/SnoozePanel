<script setup lang="ts">
/**
 * 航海天文台指针组（照片级底图配套）：钢笔尖形（feuille/nib）金色时分针。
 * 精修工艺：细长杆身 + 宽于杆的笔尖叶片（叶尖锋利），叶中一道墨缝（细暗线）+
 * 叶片上三分之一处圆形呼吸孔；暖金渐变 + 贴盘投影，还原原表的笔形金针。
 * 中心轴帽为同心圆环（金环 + 米圈内环 + 深色轴孔）。
 * 坐标系与底图一致（1024×1024，轴心 511,510）。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{ now: Date }>();

const hands = computed(() => clockHands(props.now));

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const CX = 511;
const CY = 510;

/**
 * 钢笔尖针 path：以 (CX,CY) 为轴心向上。
 * 杆身细长，60% 处膨出叶片（最宽在 70% 处），随后收成锋利针尖，尾部小细杆。
 * @param len 针尖长度
 * @param tail 针尾长度
 * @param w 叶片最宽处半宽
 */
function nibHand(len: number, tail: number, w: number): string {
  const tipY = CY - len;
  const bladeTop = CY - len * 0.92; // 叶尖起始
  const bellyY = CY - len * 0.7;    // 叶片最宽
  const bladeBot = CY - len * 0.55; // 叶片根部
  const shaftW = w * 0.28;
  const tailY = CY + tail;
  return [
    `M${CX},${tipY}`,
    // 右侧：针尖 → 叶片最宽 → 杆身 → 针尾
    `Q${CX + w * 0.55},${bladeTop - len * 0.02} ${CX + w},${bellyY}`,
    `Q${CX + w * 0.5},${bladeBot} ${CX + shaftW},${bladeBot + 2}`,
    `L${CX + shaftW},${tailY}`,
    `L${CX - shaftW},${tailY}`,
    `L${CX - shaftW},${bladeBot + 2}`,
    `Q${CX - w * 0.5},${bladeBot} ${CX - w},${bellyY}`,
    `Q${CX - w * 0.55},${bladeTop - len * 0.02} ${CX},${tipY}`,
    'Z',
  ].join(' ');
}

const hour = { len: 318, tail: 42, w: 15 };
const minute = { len: 424, tail: 48, w: 12 };
</script>

<template>
  <g class="hands">
    <defs>
      <!-- 暖金渐变（左上高光 → 右下暗部） -->
      <linearGradient :id="id('hg')" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f2d9a8" />
        <stop offset="48%" stop-color="#d9ad72" />
        <stop offset="100%" stop-color="#a87c4a" />
      </linearGradient>
      <!-- 指针投影 -->
      <filter :id="id('hshadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
        <feDropShadow dx="5" dy="8" stdDeviation="7" flood-color="#1a0f08" flood-opacity="0.32" />
      </filter>
    </defs>

    <!-- 时针：笔形针身 + 墨缝 + 呼吸孔 -->
    <g :transform="`rotate(${hands.hour} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="nibHand(hour.len, hour.tail, hour.w)" :fill="`url(#${id('hg')})`" stroke="#8a6432" stroke-width="1.2" stroke-linejoin="round" />
      <line :x1="CX" :y1="CY - hour.len + 10" :x2="CX" :y2="CY - hour.len * 0.56" stroke="#8a6432" stroke-width="1.6" opacity="0.75" />
      <circle :cx="CX" :cy="CY - hour.len * 0.72" r="3.4" fill="#f6f2e6" stroke="#8a6432" stroke-width="1" />
    </g>
    <!-- 分针 -->
    <g :transform="`rotate(${hands.minute} ${CX} ${CY})`" :filter="`url(#${id('hshadow')})`">
      <path :d="nibHand(minute.len, minute.tail, minute.w)" :fill="`url(#${id('hg')})`" stroke="#8a6432" stroke-width="1.1" stroke-linejoin="round" />
      <line :x1="CX" :y1="CY - minute.len + 10" :x2="CX" :y2="CY - minute.len * 0.56" stroke="#8a6432" stroke-width="1.4" opacity="0.7" />
      <circle :cx="CX" :cy="CY - minute.len * 0.72" r="3" fill="#f6f2e6" stroke="#8a6432" stroke-width="0.9" />
    </g>

    <!-- 中心轴帽：同心圆环（金外环 + 米内环 + 深色轴孔） -->
    <circle :cx="CX" :cy="CY" r="15" :fill="`url(#${id('hg')})`" stroke="#8a6432" stroke-width="1.4" />
    <circle :cx="CX" :cy="CY" r="9" fill="#f3e9cf" stroke="#96603c" stroke-width="1" />
    <circle :cx="CX" :cy="CY" r="3.8" fill="#5e4426" />
  </g>
</template>
