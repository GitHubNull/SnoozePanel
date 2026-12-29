<script setup lang="ts">
/**
 * 星期日志表盘（照片级底图 + SVG 动态层）。
 *
 * 底图：assets/faces/daydate.webp（AI 生成的墨绿太阳纹盘 + 黄金狗牙圈 +
 *       立体金条钉 + 12 点位弧形星期空窗 + 3 点位日历凸透镜空窗）。
 * SVG 覆盖：星期窗真实星期 / 日历窗真实日期 / 皇冠徽标与品牌铭文 /
 *           金色棒形夜光针（DayDateHands）。
 * 印刷件统一油墨渗化 + 盘面光照叠加（Z 平面融合，工艺标准同航海天文台）。
 * 坐标系与底图一致（1024×1024），几何来自对底图的像素级量测。
 */
import { computed, useId } from 'vue';
import type { FaceProps } from '../types';
import DayDateHands from './DayDateHands.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/daydate.webp';

const props = defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系）——
const CX = 511;
const CY = 513;
const DIAL_R = 412;
/** 星期窗弧线半径（底图白窗实测纵向 y=201..235 中心 218 → 513-218=295，字高居中不碰上下窗框） */
const DAY_ARC_R = 295;
/** 日历窗中心（3 点位凸透镜窗，网格实测） */
const DATE_WIN = { x: 760, y: 512 };

// 星期窗文案（索引对齐 Date.getDay()：0=周日）
const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const weekdayText = computed(() => WEEKDAYS[props.now.getDay()]);
const dateText = computed(() => String(props.now.getDate()));

/** 星期窗弧形排字：逐字沿表盘同心弧切向排布（弧距 40px > 28px 字号字宽，字间留 ≥9px 净距） */
const dayChars = computed(() => {
  const chars = [...weekdayText.value];
  const stepDeg = (40 / DAY_ARC_R) * (180 / Math.PI);
  return chars.map((ch, i) => {
    const a = (i - (chars.length - 1) / 2) * stepDeg;
    const rad = (a * Math.PI) / 180;
    return {
      ch,
      angle: a,
      x: CX + DAY_ARC_R * Math.sin(rad),
      y: CY - DAY_ARC_R * Math.cos(rad),
    };
  });
});
</script>

<template>
  <div class="face-daydate">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 盘面印刷油墨渗化 -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 盘面光照叠加（Z 平面融合） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#04220f" stop-opacity="0.16" />
        </radialGradient>
      </defs>

      <!-- 照片级底图 -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 印刷件：星期 / 日期 / 皇冠徽标 / 品牌（油墨渗化） -->
      <g :filter="`url(#${id('ink')})`">
        <!-- 星期窗（绿字逐字沿圆弧切向排布，居窗中心，与原表一致） -->
        <text
          v-for="c in dayChars" :key="c.ch + c.angle"
          :x="c.x" :y="c.y"
          class="day-text" fill="#0b3d26"
          text-anchor="middle" dominant-baseline="central"
          :transform="`rotate(${c.angle} ${c.x} ${c.y})`"
        >{{ c.ch }}</text>
        <!-- 日历窗（黑字放大，模拟凸透镜） -->
        <text
          :x="DATE_WIN.x" :y="DATE_WIN.y"
          class="date-text" fill="#1d1d1f"
          text-anchor="middle" dominant-baseline="central"
        >{{ dateText }}</text>
        <!-- 皇冠徽标 + 品牌铭文（金色） -->
        <path
          d="M493,318 L499,296 L507,310 L511,296 L515,296 L519,310 L527,296 L533,318 Q511,328 493,318 Z"
          fill="#d4af37" stroke="#f0dcae" stroke-width="1"
        />
        <text :x="CX" y="356" class="brand" fill="#d4af37" text-anchor="middle">SNOOZEPANEL</text>
        <text :x="CX" y="392" class="sub-brand" fill="#d4af37" opacity="0.85" text-anchor="middle">星期日历型</text>
        <text :x="CX" y="668" class="sub-brand" fill="#d4af37" opacity="0.7" text-anchor="middle">SUPERLATIVE CHRONOMETER</text>
      </g>

      <!-- 盘面光照叠加 -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 金色棒形针（最上层） -->
      <DayDateHands :now="now" :seconds="seconds" />
    </svg>
  </div>
</template>

<style scoped>
.face-daydate {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.day-text {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.date-text {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 66px;
  font-weight: 700;
}
.brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.sub-brand {
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 18px;
  letter-spacing: 0.12em;
}
</style>
