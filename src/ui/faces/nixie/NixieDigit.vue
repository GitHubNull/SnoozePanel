<script setup lang="ts">
/**
 * 单根 Nixie 辉光管（照片级光影版；局部坐标原点居中，y∈[0,200]，黄铜底座底面 y=199 精确落在木座顶面）。
 *
 * 拟物光影要点（全程零 SVG blur 滤镜、无硬边矢量描边圈）：
 * - 玻璃外壁用横向多波段折射渐变模拟玻璃厚度（内外亮折射边夹暗吸收带），取消均匀卡通外框线；
 * - 窗影柔光条用横向羽化渐变（中间亮两端透明）画出自然玻璃反光，瓶肩带冷色玻璃清亮反光；
 * - 前层蜂窝网分两层：暗铜底线 + 经径向遮罩聚焦在数字周围的暖铜高光网层，使靠近发光阴极的铜网被映成暖橙色；
 * - 数字发光映射到两侧内壁玻璃与黄铜座顶沿，底部加内壁热光；黄铜座带 14 道细密车削环纹与暖橙顶染。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { DIGIT_PATHS, HEX_MESH_D } from './nixieGeometry';

const props = withDefaults(defineProps<{ digit: string; variant?: number }>(), { variant: 0 });

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

const digitD = computed(() => DIGIT_PATHS[props.digit] ?? DIGIT_PATHS['0']);

const glassBodyD = 'M-26,175 L-26,36 C-26,21 -15,15 0,15 C15,15 26,21 26,36 L26,175 Z';

// 细密车削环纹（黄铜圆锥座上的车床刀纹，14 道细线合并一个 path）
const latheLinesD = Array.from({ length: 14 }, (_, i) => {
  const y = (179 + i * 1.3).toFixed(1);
  const halfW = (24.5 + (y === '179.0' ? 0 : i * 0.38)).toFixed(1);
  return `M${-Number(halfW)},${y} L${halfW},${y}`;
}).join('');

// 每只管子柔光窗影横向微偏移，避免多管高光完全克隆
const specShift = computed(() => ((props.variant % 3) - 1) * 1.4);
</script>

<template>
  <g class="nixie-tube">
    <defs>
      <!-- 内腔纵向底：上段清透玻璃偏环境灰蓝，下段暖深阴极区 -->
      <linearGradient :id="id('innerBack')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7d8896" stop-opacity="0.38" />
        <stop offset="18%" stop-color="#4c535e" stop-opacity="0.26" />
        <stop offset="30%" stop-color="#2a130a" stop-opacity="0.86" />
        <stop offset="76%" stop-color="#1b0c06" stop-opacity="0.93" />
        <stop offset="100%" stop-color="#0d0603" stop-opacity="0.96" />
      </linearGradient>
      <!-- 等离子琥珀环境辉光（中心偏暖红橙） -->
      <radialGradient :id="id('amberGlow')" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ff5a00" stop-opacity="0.36" />
        <stop offset="55%" stop-color="#ff4200" stop-opacity="0.16" />
        <stop offset="100%" stop-color="#ff2e00" stop-opacity="0" />
      </radialGradient>
      <!-- 两侧内壁玻璃映出的橙色反光条（横向从边缘向内羽化） -->
      <linearGradient :id="id('wallBounce')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ff6a10" stop-opacity="0.42" />
        <stop offset="100%" stop-color="#ff5500" stop-opacity="0" />
      </linearGradient>
      <!-- 支架金属 -->
      <linearGradient :id="id('steelBar')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#a08d7d" />
        <stop offset="35%" stop-color="#524338" />
        <stop offset="100%" stop-color="#1e150f" />
      </linearGradient>
      <!-- 玻璃横向厚度折射（替代硬描边外框：外侧细亮线→暗吸收带→内亮折射带→透明心部） -->
      <linearGradient :id="id('glassRim')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#f4f8ff" stop-opacity="0.42" />
        <stop offset="2.5%" stop-color="#0a0c10" stop-opacity="0.45" />
        <stop offset="6%" stop-color="#ffffff" stop-opacity="0.12" />
        <stop offset="14%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="84%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="93%" stop-color="#0a0c10" stop-opacity="0.38" />
        <stop offset="97.5%" stop-color="#ffffff" stop-opacity="0.13" />
        <stop offset="100%" stop-color="#eef4ff" stop-opacity="0.36" />
      </linearGradient>
      <!-- 羽化窗影高光（横向两端透明，无硬边） -->
      <linearGradient :id="id('softSpec')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="35%" stop-color="#ffffff" stop-opacity="0.2" />
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </linearGradient>
      <!-- 瓶肩冷色清亮反光 -->
      <radialGradient :id="id('domeSheen')" cx="38%" cy="40%" r="58%">
        <stop offset="0%" stop-color="#e8f0ff" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
      <!-- 底部玻璃热光 -->
      <linearGradient :id="id('neckGlow')" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ff6a00" stop-opacity="0" />
        <stop offset="100%" stop-color="#ff7a1a" stop-opacity="0.55" />
      </linearGradient>
      <!-- 车削黄铜金属带 -->
      <linearGradient :id="id('brass')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#2e1d09" />
        <stop offset="10%" stop-color="#75541d" />
        <stop offset="22%" stop-color="#d6b566" />
        <stop offset="29%" stop-color="#fbe7a8" />
        <stop offset="36%" stop-color="#e6c472" />
        <stop offset="52%" stop-color="#a67c30" />
        <stop offset="68%" stop-color="#6b4a18" />
        <stop offset="82%" stop-color="#b48939" />
        <stop offset="94%" stop-color="#6a4a18" />
        <stop offset="100%" stop-color="#291a07" />
      </linearGradient>
      <!-- 铜网高光遮罩（中心白四周灰，使暖铜高光集中在阴极数字附近） -->
      <radialGradient :id="id('meshMaskGrad')" cx="50%" cy="54%" r="58%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.6" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0.12" />
      </radialGradient>
      <mask :id="id('meshMask')" maskUnits="userSpaceOnUse" x="-30" y="30" width="60" height="148">
        <rect x="-30" y="30" width="60" height="148" :fill="`url(#${id('meshMaskGrad')})`" />
      </mask>
      <clipPath :id="id('glassClip')">
        <path :d="glassBodyD" />
      </clipPath>
    </defs>

    <!-- 1. 瓶内结构与发光层（裁剪在玻璃内腔） -->
    <g :clip-path="`url(#${id('glassClip')})`">
      <path :d="glassBodyD" :fill="`url(#${id('innerBack')})`" />
      <!-- 立柱与细阴极丝 -->
      <line x1="-21.5" y1="38" x2="-21.5" y2="174" stroke="#7c6652" stroke-width="1.3" stroke-opacity="0.7" />
      <line x1="21.5" y1="38" x2="21.5" y2="174" stroke="#5d4a3b" stroke-width="1.3" stroke-opacity="0.75" />
      <line x1="-12" y1="46" x2="-12" y2="165" stroke="#9c643c" stroke-width="0.55" stroke-opacity="0.45" />
      <line x1="12" y1="46" x2="12" y2="165" stroke="#9c643c" stroke-width="0.55" stroke-opacity="0.45" />
      <!-- 顶部黑色阳极帽壳体、铆钉与上下横梁 -->
      <rect x="-19" y="30" width="38" height="11" rx="2.5" fill="#1b130f" stroke="#5d4b3c" stroke-width="0.6" />
      <circle cx="-13" cy="35.5" r="1.2" fill="#6b5847" />
      <circle cx="13" cy="35.5" r="1.2" fill="#6b5847" />
      <ellipse cx="0" cy="47" rx="22.5" ry="2.8" fill="#3a2c22" stroke="#826a55" stroke-width="0.5" opacity="0.9" />
      <rect x="-24" y="41.5" width="48" height="3.8" rx="1.2" :fill="`url(#${id('steelBar')})`" />
      <!-- 网罩上口铜环与底固定环 -->
      <ellipse cx="0" cy="51" rx="23.5" ry="2.2" fill="none" stroke="#a57448" stroke-width="0.85" stroke-opacity="0.55" />
      <ellipse cx="0" cy="158" rx="22" ry="2.2" fill="none" stroke="#5e4634" stroke-width="1.2" opacity="0.7" />
      <!-- 底部玻璃热光 -->
      <rect x="-26" y="160" width="52" height="16" :fill="`url(#${id('neckGlow')})`" />

      <!-- 琥珀环境辉光 -->
      <ellipse cx="0" cy="98" rx="34" ry="56" :fill="`url(#${id('amberGlow')})`" />
      <!-- 两侧内壁玻璃暖橙反光（镜像两段羽化渐变） -->
      <rect x="-26" y="48" width="12" height="116" :fill="`url(#${id('wallBounce')})`" opacity="0.7" />
      <rect x="14" y="48" width="12" height="116" :fill="`url(#${id('wallBounce')})`" transform="translate(42 0) scale(-1 1)" opacity="0.7" />

      <!-- 后层未点亮阴极片暗铜残影 -->
      <g transform="translate(-22 57) scale(1.12)" fill="none" stroke="#6a3b24" stroke-width="4.6" stroke-linejoin="miter" stroke-linecap="butt" opacity="0.24">
        <path :d="DIGIT_PATHS['8']" transform="translate(-3.8 -1)" />
        <path :d="DIGIT_PATHS['3']" transform="translate(4.4 1.2)" opacity="0.8" />
      </g>

      <!-- 点亮阴极数字（保持 5 层结构：外红晕、中橙晕、内亮橙、主阴极片、金黄热芯） -->
      <g transform="translate(-20.7 55) scale(1.15)" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path :d="digitD" data-glow="" stroke="#ff2e00" stroke-width="17" stroke-opacity="0.11" />
        <path :d="digitD" stroke="#ff4800" stroke-width="10.5" stroke-opacity="0.24" />
        <path :d="digitD" stroke="#ff6800" stroke-width="7" stroke-opacity="0.56" />
        <path :d="digitD" data-cathode="" stroke="#ff8c14" stroke-width="4.6" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="4" />
        <path :d="digitD" stroke="#ffd274" stroke-width="2.1" stroke-opacity="0.94" stroke-linecap="butt" />
      </g>

      <!-- 前层六角蜂窝铜网：暗铜底线 + 遮罩聚焦的暖铜反光网层（阴极周围网丝被烤暖） -->
      <path :d="HEX_MESH_D" fill="none" stroke="#5c3820" stroke-width="0.85" stroke-opacity="0.55" />
      <g :mask="`url(#${id('meshMask')})`">
        <path :d="HEX_MESH_D" fill="none" stroke="#f29a54" stroke-width="0.48" stroke-opacity="0.55" />
      </g>
      <!-- 瓶肩玻璃清亮柔光 -->
      <ellipse cx="0" cy="23" rx="24" ry="12" :fill="`url(#${id('domeSheen')})`" />
    </g>

    <!-- 2. 玻璃壁折射层（渐变边替代硬描边）与羽化柔光窗影 -->
    <path :d="glassBodyD" :fill="`url(#${id('glassRim')})`" />
    <g :transform="`translate(${specShift} 0)`">
      <path d="M-21.5,44 C-22.5,30 -16,22 -8,19 L-6,20 C-13,23 -17,31 -17,45 L-17,168 L-21,168 Z" :fill="`url(#${id('softSpec')})`" opacity="0.9" />
      <rect x="-18.5" y="30" width="4.5" height="136" :fill="`url(#${id('softSpec')})`" />
      <rect x="14" y="34" width="3.5" height="128" :fill="`url(#${id('softSpec')})`" opacity="0.55" />
      <!-- 瓶肩斜向玻璃反光弧 -->
      <path d="M-18,34 C-14,21 -2,17 8,18" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-opacity="0.28" stroke-linecap="round" />
    </g>
    <!-- 玻璃排气尖嘴（带玻璃厚度与暗芯） -->
    <path d="M-3.2,17 C-6,12 -5.2,5 0,1 C5.2,5 6,12 3.2,17 Z" fill="#2a1c16" fill-opacity="0.5" stroke="#e6eeff" stroke-width="0.7" stroke-opacity="0.34" />
    <path d="M-1.3,5.5 L-1.3,13.5" stroke="#ffffff" stroke-width="0.9" stroke-opacity="0.45" stroke-linecap="round" />

    <!-- 3. 黄铜锥座（车削刀纹 + 顶沿热映 + 底部倒角） -->
    <rect x="-23.5" y="170.5" width="47" height="6.5" rx="1.8" fill="#1d120a" stroke="#6e5030" stroke-width="0.5" />
    <path d="M-24,177 L24,177 L30,196 L29,199 L-29,199 L-30,196 Z" :fill="`url(#${id('brass')})`" stroke="#2a1a07" stroke-width="0.4" />
    <path :d="latheLinesD" fill="none" stroke="#3d260b" stroke-width="0.42" stroke-opacity="0.42" />
    <path :d="latheLinesD" transform="translate(0 0.45)" fill="none" stroke="#fff0bd" stroke-width="0.3" stroke-opacity="0.28" />
    <!-- 铜座顶部承接管内橙光的暖色薄层 -->
    <path d="M-24,177 L24,177 L25.4,182 L-25.4,182 Z" fill="#ff6a10" opacity="0.22" />
    <path d="M-24.3,177.5 L24.3,177.5" stroke="#ffd68a" stroke-width="0.7" stroke-opacity="0.6" />
    <ellipse cx="0" cy="199" rx="29" ry="1.4" fill="#211406" opacity="0.85" />
  </g>
</template>
