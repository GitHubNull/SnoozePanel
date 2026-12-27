<script setup lang="ts">
/**
 * 玑镂金勋表盘（照片级底图 + SVG 动态层）。
 *
 * 底图：assets/faces/guilloche.webp（AI 生成的香槟金玑镂刻花盘 + 精钢表圈 +
 *       立体条钉 + 四个内凹空子盘，1024 webp 内联进产物）。
 * SVG 覆盖：阿拉伯 12 时标 / 四眼子盘（小秒·星期·24 小时·日期，全部真实数据）/
 *           品牌铭文 / 黑色太妃针与红尖秒针（GuillocheHands）。
 * 印刷件统一油墨渗化 + 盘面光照叠加（Z 平面融合，工艺标准同航海天文台）。
 * 坐标系与底图一致（1024×1024），子盘几何来自对底图的像素级量测。
 */
import { computed, useId } from 'vue';
import { clockHands, dateSubDialAngle, hour24SubDialAngle, weekdaySubDialAngle } from '@/core/clock';
import type { FaceProps } from '../types';
import GuillocheHands from './GuillocheHands.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/guilloche.webp';

const props = defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系）——
const CX = 511;
const CY = 510;
const DIAL_R = 421;

const secAngle = computed(() => clockHands(props.now).second);
const weekAngle = computed(() => weekdaySubDialAngle(props.now));
const h24Angle = computed(() => hour24SubDialAngle(props.now));
const dateAngle = computed(() => dateSubDialAngle(props.now));

// 小秒（左上）：12 刻度，60 上 / 15 右 / 30 下 / 45 左
const secLabels = ['60', '', '', '15', '', '', '30', '', '', '45', '', ''];
// 星期（右上）：7 格中文编号
const weekLabels = ['日', '一', '二', '三', '四', '五', '六'];
// 24 小时（左下）：8 刻度，24 上 / 6 右 / 12 下 / 18 左
const h24Labels = ['24', '', '6', '', '12', '', '18', ''];
// 日期（右下）：31 格，逢 5 标数字
const dateLabels = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  return day % 5 === 0 ? String(day) : '';
});

/** 子盘：中心/半径/刻度/指针角（5x 细网格实测内凹盘边缘，与用户批注点吻合） */
const subs = computed(() => [
  { x: 368, y: 442, r: 85, labels: secLabels, angle: secAngle.value },
  { x: 576, y: 375, r: 88, labels: weekLabels, angle: weekAngle.value },
  { x: 430, y: 650, r: 82, labels: h24Labels, angle: h24Angle.value },
  { x: 688, y: 611, r: 83, labels: dateLabels, angle: dateAngle.value },
]);

/** 子盘刻度线/文字坐标（沿内圈均布；数字沿圆弧切向旋转，字头朝外，对齐原表） */
function subTicks(s: { x: number; y: number; r: number; labels: string[] }) {
  const count = s.labels.length;
  return s.labels.map((label, i) => {
    const a = (i / count) * 360;
    const rad = ((a - 90) * Math.PI) / 180;
    const cosv = Math.cos(rad);
    const sinv = Math.sin(rad);
    return {
      label,
      angle: a,
      x1: s.x + (s.r - 22) * cosv,
      y1: s.y + (s.r - 22) * sinv,
      x2: s.x + (s.r - 6) * cosv,
      y2: s.y + (s.r - 6) * sinv,
      tx: s.x + (s.r - 38) * cosv,
      ty: s.y + (s.r - 38) * sinv,
    };
  });
}

/** 子盘小针（锥形红针） */
function subHand(s: { x: number; y: number; r: number }): string {
  return `M${s.x},${s.y - s.r + 34} L${s.x + 5.5},${s.y} L${s.x},${s.y + 20} L${s.x - 5.5},${s.y} Z`;
}
</script>

<template>
  <div class="face-guilloche">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 子盘红针渐变 -->
        <linearGradient :id="id('red')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e06060" />
          <stop offset="100%" stop-color="#8c1f1f" />
        </linearGradient>
        <!-- 盘面印刷油墨渗化 -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 子盘指针投影 -->
        <filter :id="id('subShadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <feDropShadow dx="2.5" dy="3.5" stdDeviation="3" flood-color="#241a08" flood-opacity="0.4" />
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

      <!-- 印刷件：子盘刻度文字（油墨渗化） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <g v-for="(s, si) in subs" :key="si">
          <line
            v-for="(t, ti) in subTicks(s)" :key="ti"
            :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
            stroke="#3f3012" :stroke-width="t.label ? 2.6 : 1.2" :opacity="t.label ? 0.9 : 0.5"
          />
          <text
            v-for="(t, ti) in subTicks(s)" :key="`n${ti}`"
            :x="t.tx" :y="t.ty" class="sub-label" fill="#3f3012"
            text-anchor="middle" dominant-baseline="central"
            :transform="`rotate(${t.angle} ${t.tx} ${t.ty})`"
          >{{ t.label }}</text>
        </g>
      </g>

      <!-- 子盘小针（红色锥形 + 同心轴帽） -->
      <g v-for="(s, si) in subs" :key="`h${si}`">
        <g :transform="`rotate(${s.angle} ${s.x} ${s.y})`" :filter="`url(#${id('subShadow')})`">
          <path :d="subHand(s)" :fill="`url(#${id('red')})`" stroke="#6e1414" stroke-width="0.8" />
        </g>
        <circle :cx="s.x" :cy="s.y" r="8" :fill="`url(#${id('red')})`" stroke="#6e1414" stroke-width="0.8" />
        <circle :cx="s.x - 2" :cy="s.y - 2" r="2.2" fill="#f0b0a0" opacity="0.9" />
      </g>

      <!-- 盘面光照叠加 -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 黑色太妃针（最上层） -->
      <GuillocheHands :now="now" :seconds="seconds" />
    </svg>
  </div>
</template>

<style scoped>
.face-guilloche {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.sub-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 19px;
  font-weight: 700;
}
</style>
