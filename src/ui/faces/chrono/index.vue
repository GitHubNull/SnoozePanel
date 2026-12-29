<script setup lang="ts">
/**
 * 机械计时码表（照片级底图复刻，工艺标准对齐开心机械 openheart）。
 *
 * 底图：assets/faces/chrono.webp（Kling v4 图生图生成，已裁外圆去角标水印；玫瑰金抛光拉丝圆壳 +
 *       象牙香槟太阳纹盘 + 12 双条钉与立体单条钉时标 + 左右同心唱片纹空白内凹子盘 +
 *       6 点位金色齿轮红宝石镂空开心窗；原图无指针、无数字、无文字）。
 * SVG 动态覆盖：外圈黑色珐琅分钟轨道带（60 格刻度 + 60/05…55 正立读数，油墨渗化）+
 *              品牌与功能铭文（SNOOZEPANEL / CHRONOGRAPH）+ 左 60 秒小秒盘（与主秒针同步）+
 *              右 60 分钟计时盘（60 分钟一圈与主分针同步）+ 立体玫瑰金夜光时分针与烤蓝秒针 +
 *              盘面光照叠加 dialLight（Z 平面融合）。
 * 所有圆心/半径均来自底图像素级拟合（1024 坐标系）：
 * - 表壳外圆拟合圆心 (511.11, 511.92)，R=495.92；
 * - 左子盘牛眼中心 (313.55, 499.65)，右子盘牛眼中心 (709.3, 512.3)（角方差最小化实测），内盘面 r=93；
 * - 外黑轨道圈覆盖环带 r=398.8..422（完整覆盖底图原白刻度，避免与自绘刻度错位）。
 */
import { useId } from 'vue';
import type { FaceProps } from '../types';
import ChronoHands from './ChronoHands.vue';
import SubDial from './SubDial.vue';
import dialUrl from '../../../../assets/faces/chrono.webp';

defineProps<FaceProps>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const CX = 511.11;
const CY = 511.92;
const CASE_R = 495.92;

// 外圈分钟轨道环带（覆盖底图原刻度圈，自绘刻度与读数严格同角一一对应）
const TRACK = { rIn: 398.8, rOut: 422 };
function ringAnnulus(cx: number, cy: number, rOut: number, rIn: number): string {
  return (
    `M${cx},${cy - rOut} A${rOut},${rOut} 0 1,1 ${cx},${cy + rOut} A${rOut},${rOut} 0 1,1 ${cx},${cy - rOut} Z ` +
    `M${cx},${cy - rIn} A${rIn},${rIn} 0 1,1 ${cx},${cy + rIn} A${rIn},${rIn} 0 1,1 ${cx},${cy - rIn} Z`
  );
}
const trackBandD = ringAnnulus(CX, CY, TRACK.rOut, TRACK.rIn);

// 60 格外圈刻度（10 与 05 等逢 5 加粗，与数字角度严格一致）
const trackTicks = Array.from({ length: 60 }, (_, i) => {
  const deg = i * 6;
  const a = ((deg - 90) * Math.PI) / 180;
  const major = i % 5 === 0;
  const r1 = major ? 413.5 : 416.8;
  const r2 = 420.4;
  return {
    deg,
    major,
    x1: CX + r1 * Math.cos(a),
    y1: CY + r1 * Math.sin(a),
    x2: CX + r2 * Math.cos(a),
    y2: CY + r2 * Math.sin(a),
  };
});

// 12 个正立分钟/秒读数：60, 05, 10 … 55，置于 r=405.5（内半径 399 之外与刻度内端 413.5 之间）
const trackNums = Array.from({ length: 12 }, (_, i) => {
  const val = i === 0 ? '60' : String(i * 5).padStart(2, '0');
  const a = ((i * 30 - 90) * Math.PI) / 180;
  return {
    text: val,
    x: CX + 405.5 * Math.cos(a),
    y: CY + 405.5 * Math.sin(a),
  };
});

// 子盘参数（角方差最小化实测唱片牛眼中心：左 (313.55,499.65)、右 (709.3,512.3)，内盘面 r=93）
const SUB_L = { cx: 313.55, cy: 499.65, r: 93 };
const SUB_R = { cx: 709.3, cy: 512.3, r: 93 };
</script>

<template>
  <div class="face-chrono">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="CASE_R" />
        </clipPath>
        <!-- 外圈黑色珐琅轨道带光泽（径向细环层次） -->
        <linearGradient :id="id('trackEnamel')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#26232a" />
          <stop offset="45%" stop-color="#17161c" />
          <stop offset="100%" stop-color="#0d0c11" />
        </linearGradient>
        <!-- 盘面印刷油墨渗化（仅静态文字/刻度组使用，不包运动元素） -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.55" />
        </filter>
        <!-- 盘面全局光照叠加（统一印刷与底图 Z 平面光影） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.4" r="0.65">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="62%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#2a1408" stop-opacity="0.1" />
        </radialGradient>
      </defs>

      <!-- 1. 照片级底图 -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 2. 静态外圈珐琅轨道带 + 刻度读数 + 品牌铭文（油墨渗化融合） -->
      <path :d="trackBandD" :fill="`url(#${id('trackEnamel')})`" fill-rule="evenodd" />
      <circle :cx="CX" :cy="CY" :r="TRACK.rIn" fill="none" stroke="#c99a7e" stroke-width="1.3" opacity="0.85" />
      <circle :cx="CX" :cy="CY" :r="TRACK.rOut" fill="none" stroke="#e7c3ab" stroke-width="1.1" opacity="0.75" />
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <line
          v-for="t in trackTicks" :key="t.deg"
          :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
          stroke="#f4e9de" :stroke-width="t.major ? 2.5 : 1.2"
          :stroke-linecap="'round'" :opacity="t.major ? 0.95 : 0.72"
        />
        <text
          v-for="n in trackNums" :key="n.text"
          :x="n.x" :y="n.y" class="track-label"
          text-anchor="middle" dominant-baseline="central"
        >{{ n.text }}</text>
        <text :x="CX" y="274" class="brand" text-anchor="middle" dominant-baseline="central">SNOOZEPANEL</text>
        <text :x="CX" y="304" class="sub-brand" text-anchor="middle" dominant-baseline="central">CHRONOGRAPH</text>
      </g>

      <!-- 3. 左右真走时子盘（左 60 秒小秒盘、右 60 分钟计时盘，共用同一底图无遮盖需求） -->
      <SubDial
        :cx="SUB_L.cx" :cy="SUB_L.cy" :r="SUB_L.r" mode="seconds" :now="now"
        ink="#2e160a" ink-soft="#5b341d" hand-fill="#1d409c" hand-edge="#0e2160"
      />
      <SubDial
        :cx="SUB_R.cx" :cy="SUB_R.cy" :r="SUB_R.r" mode="minutes" :now="now"
        ink="#2e160a" ink-soft="#5b341d" hand-fill="#1d409c" hand-edge="#0e2160"
      />

      <!-- 4. 盘面光照叠加（统一底层印刷与子盘 Z 平面光影） -->
      <circle :cx="CX" :cy="CY" :r="400" :fill="`url(#${id('dialLight')})`" pointer-events="none" />

      <!-- 5. 主指针（最上层：立体玫瑰金夜光时分针 + 烤蓝秒针，零滤镜偏移实色影） -->
      <ChronoHands
        :now="now" :seconds="seconds"
        :cx="CX" :cy="CY"
        :hour-len="272" :minute-len="368" :second-len="405"
      />
    </svg>
  </div>
</template>

<style scoped>
.face-chrono {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.track-label {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 13px;
  font-weight: 700;
  fill: #f4e9de;
}
.brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 6px;
  fill: #3d2214;
}
.sub-brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 4.5px;
  fill: #5d3622;
}
</style>
