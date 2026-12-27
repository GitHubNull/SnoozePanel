<script setup lang="ts">
/**
 * 蓝针传承表盘（照片级底图 + SVG 动态层）。
 *
 * 底图：assets/faces/breguet.webp（AI 生成的银白盘 + 抛光钢圈 + 左右内凹空子盘）。
 * SVG 覆盖：外圈测速刻度 / 轨道式分钟刻度 / 花体阿拉伯时标（径向直立）/
 *           左小秒·右日期子盘（真实数据）/ 品牌铭文 / 烤蓝宝玑针（BreguetHands）。
 * 印刷件统一油墨渗化 + 盘面光照叠加（Z 平面融合，工艺标准同航海天文台）。
 * 坐标系与底图一致（1024×1024），几何来自对底图的像素级量测。
 */
import { computed, useId } from 'vue';
import { clockHands, dateSubDialAngle } from '@/core/clock';
import type { FaceProps } from '../types';
import BreguetHands from './BreguetHands.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/breguet.webp';

const props = defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系）——
const CX = 512;
const CY = 512;
const DIAL_R = 455;
/** 子盘（左小秒 / 右日期，以底图轴孔暗斑中心为轴，连通域定位；柔边遮罩消除孔影） */
const SUB_L = { x: 304, y: 514, r: 110 };
const SUB_R = { x: 718, y: 514, r: 108 };

// 外圈测速刻度（Tachymètre）：值 v 对应秒针走完 3600/v 秒的角度，装饰性印刷刻度
const TACHY_VALUES = [500, 400, 300, 240, 200, 160, 140, 120, 100, 90, 80, 75, 70, 65, 60];
const tachyMarks = TACHY_VALUES.map((v) => {
  const angle = (6 * (3600 / v)) % 360;
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    text: String(v),
    angle,
    x: CX + 428 * Math.cos(rad),
    y: CY + 428 * Math.sin(rad),
  };
});

// 轨道式分钟刻度（双线夹格）
const minuteTicks = Array.from({ length: 60 }, (_, i) => ({ angle: i * 6, major: i % 5 === 0 }));

// 花体阿拉伯数字时标（3 / 9 位子表盘占据，跳过；直立排布）
const arabicMarks = Array.from({ length: 12 }, (_, i) => i + 1)
  .filter((h) => h !== 3 && h !== 9)
  .map((h) => {
    const rad = ((h * 30 - 90) * Math.PI) / 180;
    return { text: String(h), x: CX + 336 * Math.cos(rad), y: CY + 336 * Math.sin(rad) };
  });

// 子盘刻度：左小秒（12 格，60/15/30/45）/ 右日期（31 格逢 5）
const secLabels = ['60', '', '', '15', '', '', '30', '', '', '45', '', ''];
const dateLabels = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  return day % 5 === 0 ? String(day) : '';
});

const secAngle = computed(() => clockHands(props.now).second);
const dateAngle = computed(() => dateSubDialAngle(props.now));

/** 子盘刻度线/文字坐标 */
function subTicks(s: { x: number; y: number; r: number }, labels: string[]) {
  const count = labels.length;
  return labels.map((label, i) => {
    const a = (i / count) * 360;
    const rad = ((a - 90) * Math.PI) / 180;
    const cosv = Math.cos(rad);
    const sinv = Math.sin(rad);
    return {
      label,
      x1: s.x + (s.r - 24) * cosv,
      y1: s.y + (s.r - 24) * sinv,
      x2: s.x + (s.r - 8) * cosv,
      y2: s.y + (s.r - 8) * sinv,
      tx: s.x + (s.r - 42) * cosv,
      ty: s.y + (s.r - 42) * sinv,
    };
  });
}

const leftTicks = computed(() => subTicks(SUB_L, secLabels));
const rightTicks = computed(() => subTicks(SUB_R, dateLabels));

/** 子盘蓝钢小针 */
function subHand(s: { x: number; y: number; r: number }): string {
  return `M${s.x},${s.y - s.r + 38} L${s.x + 5},${s.y} L${s.x},${s.y + 22} L${s.x - 5},${s.y} Z`;
}
</script>

<template>
  <div class="face-breguet">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 烤蓝钢渐变（子盘小针） -->
        <linearGradient :id="id('blue')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3b62b8" />
          <stop offset="100%" stop-color="#0e2260" />
        </linearGradient>
        <!-- 轴孔柔边遮罩（盘面色，消除底图孔影，让轴帽成为唯一可见中心） -->
        <radialGradient :id="id('holeMask')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#eceef1" />
          <stop offset="70%" stop-color="#eceef1" />
          <stop offset="100%" stop-color="#eceef1" stop-opacity="0" />
        </radialGradient>
        <!-- 盘面印刷油墨渗化 -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 子盘指针投影 -->
        <filter :id="id('subShadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <feDropShadow dx="2.5" dy="3.5" stdDeviation="3" flood-color="#101426" flood-opacity="0.4" />
        </filter>
        <!-- 盘面光照叠加（Z 平面融合） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#140f0a" stop-opacity="0.11" />
        </radialGradient>
      </defs>

      <!-- 照片级底图 -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 印刷件：测速刻度 / 分钟轨道 / 花体时标 / 品牌 / 子盘刻度（油墨渗化） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <!-- 外圈测速刻度 -->
        <line
          v-for="t in tachyMarks" :key="t.text"
          :x1="CX + 443 * ((t.x - CX) / 428)" :y1="CY + 443 * ((t.y - CY) / 428)"
          :x2="CX + 455 * ((t.x - CX) / 428)" :y2="CY + 455 * ((t.y - CY) / 428)"
          stroke="#1d1d1f" stroke-width="2" opacity="0.75"
        />
        <text
          v-for="t in tachyMarks" :key="`n-${t.text}`"
          :x="t.x" :y="t.y" class="tachy" fill="#1d1d1f"
          text-anchor="middle" dominant-baseline="central"
        >{{ t.text }}</text>

        <!-- 轨道式分钟刻度（双线夹格） -->
        <circle :cx="CX" :cy="CY" r="388" fill="none" stroke="#1d1d1f" stroke-width="1.8" opacity="0.8" />
        <circle :cx="CX" :cy="CY" r="408" fill="none" stroke="#1d1d1f" stroke-width="1.8" opacity="0.8" />
        <line
          v-for="t in minuteTicks" :key="t.angle"
          :x1="CX" :y1="CY - 388" :x2="CX" :y2="CY - 408"
          stroke="#1d1d1f" :stroke-width="t.major ? 3.4 : 1.6" :opacity="t.major ? 0.9 : 0.55"
          :transform="`rotate(${t.angle} ${CX} ${CY})`"
        />

        <!-- 花体阿拉伯数字时标 -->
        <text
          v-for="m in arabicMarks" :key="m.text"
          :x="m.x" :y="m.y" class="arabic" fill="#1d1d1f"
          text-anchor="middle" dominant-baseline="central"
        >{{ m.text }}</text>

        <!-- 品牌铭文 -->
        <text :x="CX" y="322" class="brand" fill="#1d1d1f" text-anchor="middle">SNOOZEPANEL</text>
        <text :x="CX" y="706" class="sub-brand" fill="#1d1d1f" opacity="0.6" text-anchor="middle">AUTOMATIC</text>

        <!-- 子盘刻度 -->
        <g v-for="(ticks, si) in [leftTicks, rightTicks]" :key="si">
          <line
            v-for="(t, ti) in ticks" :key="ti"
            :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
            stroke="#1d1d1f" :stroke-width="t.label ? 2.4 : 1.1" :opacity="t.label ? 0.9 : 0.5"
          />
          <text
            v-for="(t, ti) in ticks" :key="`n${ti}`"
            :x="t.tx" :y="t.ty" class="sub-label" fill="#1d1d1f"
            text-anchor="middle" dominant-baseline="central"
          >{{ t.label }}</text>
        </g>
      </g>

      <!-- 子盘蓝钢小针（先以柔边盘面色遮罩孔影，再落针于轴孔中心，同心轴帽） -->
      <circle :cx="SUB_L.x" :cy="SUB_L.y" r="16" :fill="`url(#${id('holeMask')})`" />
      <g :transform="`rotate(${secAngle} ${SUB_L.x} ${SUB_L.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="subHand(SUB_L)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      </g>
      <circle :cx="SUB_L.x" :cy="SUB_L.y" r="8" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      <circle :cx="SUB_L.x - 2" :cy="SUB_L.y - 2" r="2" fill="#c8d8ff" opacity="0.9" />
      <circle :cx="SUB_R.x" :cy="SUB_R.y" r="16" :fill="`url(#${id('holeMask')})`" />
      <g :transform="`rotate(${dateAngle} ${SUB_R.x} ${SUB_R.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="subHand(SUB_R)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      </g>
      <circle :cx="SUB_R.x" :cy="SUB_R.y" r="8" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      <circle :cx="SUB_R.x - 2" :cy="SUB_R.y - 2" r="2" fill="#c8d8ff" opacity="0.9" />

      <!-- 盘面光照叠加 -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 烤蓝宝玑针（最上层） -->
      <BreguetHands :now="now" :seconds="seconds" />
    </svg>
  </div>
</template>

<style scoped>
.face-breguet {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.tachy {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 21px;
  font-weight: 600;
}
.arabic {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 62px;
  font-weight: 700;
  font-style: italic;
}
.brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.22em;
}
.sub-brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 19px;
  letter-spacing: 0.16em;
}
.sub-label {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 20px;
  font-weight: 700;
}
</style>
