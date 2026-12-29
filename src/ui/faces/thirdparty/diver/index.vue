<script setup lang="ts">
/**
 * 第三方潜水表（照片级拟物版：AI 照片底图 + SVG 动态层，工艺对齐开心机械 openheart）。
 *
 * 底图：assets/faces/diver.webp（Kling v4 图生图生成并裁外圆去角标水印：抛光拉丝精钢圆壳 +
 *       光滑无字黑陶瓷表圈 + 深海蓝黑太阳纹日芒盘 + 精钢框淡青夜光时标（12 倒三角/6·9 棒/其余圆点）
 *       + 3 点位钢框空白日历窗；原图无指针、无数字、无文字）。
 * SVG 动态层：黑陶瓷表圈刻度印刷（DiverBezel：夜光倒三角珠 + 10..50 数字 + 短棒 + 前 15 分细刻度）、
 *             3 点位奶白日历底与真实日期数字、盘面深度/品牌铭文（ink 油墨渗化）、
 *             盘面光照叠加 dialLight、阔剑夜光时分针 + 橙色棒棒糖秒针（DiverHands，零滤镜偏移实色影）。
 * 实测几何（1024 坐标系）：表壳外圆中心 (511.2, 509.8)、外半径 443；
 * 黑陶瓷环 r=330..379；日历内白盘中心 (726.5, 507.0)（实测白框 x=683..770、y=473..541）；
 * 夜光时标环内径约 r≈195、外径约 r≈280，因此铭文置于 r≈118..122 的内净空区。
 */
import { computed, useId } from 'vue';
import type { FaceProps } from '../../types';
import { diverPalette } from './palette';
import DiverBezel from './DiverBezel.vue';
import DiverHands from './DiverHands.vue';
import dialUrl from '../../../../../assets/faces/diver.webp';

const props = defineProps<FaceProps>();

const uid = useId();
const id = (n: string) => `${n}-${uid}`;

const palette = computed(() => diverPalette(props.theme.key));
const dayText = computed(() => String(props.now.getDate()));

// 主表盘轴心与表壳外圆（像素实测）
const CX = 511.2;
const CY = 509.8;
const CASE_R = 444;
// 黑陶瓷圈实测内外半径
const BZ = { cx: CX, cy: CY, rIn: 331, rOut: 378.5 };
// 日历内白盘实测中心与内嵌奶白底板尺寸（略小于内白盘，保留底图自然内框边）
const DATE_WIN = { x: 726.5, y: 507.0, w: 81, h: 62 };
</script>

<template>
  <div class="face-diver">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="CASE_R" />
        </clipPath>
        <!-- 静态铭文油墨渗化（仅包静态文字组，不含运动指针） -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
        <!-- 盘面光照叠加（统一印刷层与底图 Z 平面光影） -->
        <radialGradient :id="id('dialLight')" cx="0.48" cy="0.38" r="0.65">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#00060e" stop-opacity="0.14" />
        </radialGradient>
      </defs>

      <!-- 1. 照片级潜水表底图 -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 2. 黑陶瓷表圈刻度印刷（无滤镜锐利银白印刷） -->
      <DiverBezel :palette="palette" :cx="BZ.cx" :cy="BZ.cy" :r-in="BZ.rIn" :r-out="BZ.rOut" :font-family="theme.fontFamily" />

      <!-- 3. 3 点位日历窗：奶白内底 + 真实日期（居中于实测白盘） -->
      <rect
        :x="DATE_WIN.x - DATE_WIN.w / 2" :y="DATE_WIN.y - DATE_WIN.h / 2"
        :width="DATE_WIN.w" :height="DATE_WIN.h" rx="3"
        fill="#f3f1ec" stroke="#d8d3c8" stroke-width="0.8"
      />
      <text
        :x="DATE_WIN.x" :y="DATE_WIN.y" class="date-num" fill="#14171b"
        text-anchor="middle" dominant-baseline="central"
      >{{ dayText }}</text>

      <!-- 4. 盘面铭文（油墨渗化，避开夜光时标与日历窗的 r≈118..122 内净空区） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.95">
        <text :x="CX" :y="CY - 122" class="depth-text" :fill="palette.textDim" text-anchor="middle" dominant-baseline="central">200m / 660ft</text>
        <text :x="CX" :y="CY + 120" class="brand-text" :fill="palette.text" text-anchor="middle" dominant-baseline="central">SNOOZE</text>
        <text :x="CX" :y="CY + 148" class="auto-text" :fill="palette.textDim" text-anchor="middle" dominant-baseline="central">AUTOMATIC</text>
      </g>

      <!-- 5. 盘面光照叠加（内盘面范围内） -->
      <circle :cx="CX" :cy="CY" r="326" :fill="`url(#${id('dialLight')})`" pointer-events="none" />

      <!-- 6. 主指针（最上层：阔剑夜光时分针 + 橙色棒棒糖秒针，零滤镜偏移实色投影） -->
      <DiverHands
        :now="now" :seconds="seconds" :palette="palette"
        :cx="CX" :cy="CY"
        :hour-len="192" :minute-len="286" :second-len="316"
      />
    </svg>
  </div>
</template>

<style scoped>
.face-diver {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.depth-text {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 21px;
  font-weight: 600;
  letter-spacing: 1.5px;
}
.brand-text {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 31px;
  font-weight: 700;
  letter-spacing: 5px;
}
.auto-text {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 3px;
}
.date-num {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-size: 38px;
  font-weight: 700;
}
</style>
