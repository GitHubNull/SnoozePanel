<script setup lang="ts">
/**
 * 镂空陀飞轮表盘（照片级底图 + SVG 动态层）。
 *
 * 底图：assets/faces/skeleton.webp（AI 生成的金色表圈 + 整盘镂空机芯 +
 *       传动轮系 + 6 点位陀飞轮 + 黑色刻度圈）。
 * 底图：assets/faces/skeleton-motion.webp（由原 skeleton.webp 抹除 G1/G2 静态齿轮后的派生底图，
 *       固定钢套/桥板/小盘外圈保留原像素；原照片齿轮小贴图在 SkeletonGears 内旋转叠加）。
 * SVG 覆盖：6 点位真实运转陀飞轮（TourbillonMechanism：60s 笼架公转 + 4Hz 摆轮往复 + 游丝呼吸）
 *          / 原照片齿轮反向啮合联动（SkeletonGears）/ 左 60 秒小秒盘 + 右 60 分钟分针盘（SkeletonSubDials）
 *          / 金色罗马数字时标（径向环绕）/ 金色教堂针（SkeletonHands）。
 * 印刷件统一油墨渗化 + 盘面暗角叠加（Z 平面融合，工艺标准同航海天文台）。
 * 坐标系与底图一致（1024×1024），几何来自对底图的像素级量测。
 */
import { useId } from 'vue';
import type { FaceProps } from '../types';
import SkeletonHands from './SkeletonHands.vue';
import SkeletonGears from './SkeletonGears.vue';
import SkeletonSubDials from './SkeletonSubDials.vue';
import TourbillonMechanism from './TourbillonMechanism.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/skeleton-motion.webp';

defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系）——
const CX = 509;
const CY = 511;
const DIAL_R = 446;

// 金色罗马数字时标（制表业惯例 4 写作 IIII）：径向环绕、字头朝外，落在黑色刻度圈上
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const romanMarks = ROMAN.map((text, i) => {
  const rad = ((i * 30 - 90) * Math.PI) / 180;
  return { text, angle: i * 30, x: CX + 404 * Math.cos(rad), y: CY + 404 * Math.sin(rad) };
});
</script>

<template>
  <div class="face-skeleton">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 盘面印刷油墨渗化 -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 盘面暗角叠加（深色机芯 Z 平面融合） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.04" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#000000" stop-opacity="0.22" />
        </radialGradient>
      </defs>

      <!-- 照片级底图 -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 原照片齿轮啮合联动（派生底图已抹静态齿，固定遮罩锁定遮挡层级） -->
      <SkeletonGears />

      <!-- 左右重制小表盘（左 60 秒小秒盘、右 60 分钟分针盘，真走时指针） -->
      <SkeletonSubDials :now="now" />

      <!-- 6 点位真实陀飞轮（盖住底图静态机芯井，统一受下方盘面光照叠加） -->
      <TourbillonMechanism />

      <!-- 金色罗马数字时标（径向旋转字头朝外，油墨渗化） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.97">
        <g v-for="m in romanMarks" :key="m.text" :transform="`rotate(${m.angle} ${m.x} ${m.y})`">
          <text
            :x="m.x" :y="m.y"
            class="roman" fill="#d8b96a"
            text-anchor="middle" dominant-baseline="central"
          >{{ m.text }}</text>
        </g>
      </g>

      <!-- 盘面暗角叠加 -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 金色教堂针（最上层） -->
      <SkeletonHands :now="now" :seconds="seconds" />
    </svg>
  </div>
</template>

<style scoped>
.face-skeleton {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.roman {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 46px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
</style>
