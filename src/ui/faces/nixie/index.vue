<script setup lang="ts">
/**
 * 辉光管时钟（Nixie 桌面整钟版）：6 根立式玻璃辉光管 + 2 根细冒号灯管 + 黄铜锥座 + 深胡桃木实木底座。
 *
 * 构图参考 IN 系辉光管桌面钟实物照片：HH : MM : SS 分组排布，管顶玻璃排气尖嘴、管内蜂窝铜网罩与琥珀橙红
 * 经典阴极数字（多层无滤镜辉光叠出等离子热芯），管底根部映出橙光，压在车削黄铜锥座与深胡桃木长底座上；
 * 细玻璃冒号管内上下两颗霓虹灯珠每秒离散明灭（CSS steps 动画，不触发 Vue 重渲染）。
 * 支持 seconds（关秒自动收为 HH MM 四管加单冒号居中排布）与 hour24（12 小时制时木座嵌黄铜小铭牌显示 AM/PM）。
 * 发光仅限管内阴极数字与冒号灯珠；玻璃、黄铜与胡桃木只做静态材质反光，无 SVG 滤镜、无环境乱发光。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { formatClock } from '@/core/clock';
import type { FaceProps } from '../types';
import NixieDigit from './NixieDigit.vue';

const props = defineProps<FaceProps>();

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

// 时间拆分（始终取无秒 HH:MM 主段，秒位独立补零）
const timeFmt = computed(() => formatClock(props.now, props.hour24, false));
const hmParts = computed(() => timeFmt.value.main.split(':'));
const hh = computed(() => hmParts.value[0] ?? '00');
const mm = computed(() => hmParts.value[1] ?? '00');
const ss = computed(() => String(props.now.getSeconds()).padStart(2, '0'));
const period = computed(() => timeFmt.value.period);

// 灯管排布（局部 viewBox 760×350，木座顶面 y=290；NixieDigit 底部 y=199 → translate y=90.5 落座）
interface TubePlacement {
  key: string;
  digit: string;
  cx: number;
}

const tubes = computed<TubePlacement[]>(() => {
  if (props.seconds) {
    const cxList = [79, 165, 337, 423, 595, 681];
    const digits = [hh.value[0], hh.value[1], mm.value[0], mm.value[1], ss.value[0], ss.value[1]];
    return cxList.map((cx, i) => ({ key: `t${i}`, digit: digits[i] ?? '0', cx }));
  }
  const cxList = [180, 288, 472, 580];
  const digits = [hh.value[0], hh.value[1], mm.value[0], mm.value[1]];
  return cxList.map((cx, i) => ({ key: `t${i}`, digit: digits[i] ?? '0', cx }));
});

// 冒号玻璃灯管中心（开秒两根、关秒单根居中）
const colonCenters = computed(() => (props.seconds ? [251, 509] : [380]));

// 胡桃木纹理（静态长波曲线，仅分布在木座正面范围内）
const woodGrainD = [
  'M30,301 C160,297 260,306 390,301 S620,298 730,302',
  'M28,310 C180,315 300,306 450,311 S640,315 732,309',
  'M32,320 C150,316 290,324 430,319 S620,316 728,322',
  'M30,329 C200,333 350,325 500,330 S660,327 730,330',
  'M80,305 C210,303 330,308 480,305 S660,304 710,306',
].join('');

const woodPoreD = Array.from({ length: 22 }, (_, i) => {
  const y = (299 + i * 1.6).toFixed(1);
  return `M40,${y} C220,${(Number(y) - 1.2).toFixed(1)} 480,${(Number(y) + 1.1).toFixed(1)} 720,${y}`;
}).join('');
const brassPlaqueGradId = id('plaqueBrass');
</script>

<template>
  <div class="face-nixie">
    <svg viewBox="0 0 760 350" aria-hidden="true">
      <defs>
        <!-- 深胡桃木正面与顶面渐变 -->
        <linearGradient :id="id('walnutFront')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#57321c" />
          <stop offset="35%" stop-color="#3f2313" />
          <stop offset="80%" stop-color="#2a160b" />
          <stop offset="100%" stop-color="#1b0d06" />
        </linearGradient>
        <linearGradient :id="id('walnutTop')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7a492b" />
          <stop offset="100%" stop-color="#4c2a17" />
        </linearGradient>
        <!-- 木座顶面承接的橙红暖光映色 -->
        <linearGradient :id="id('woodWarm')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ff6a00" stop-opacity="0.02" />
          <stop offset="20%" stop-color="#ff7a1a" stop-opacity="0.26" />
          <stop offset="50%" stop-color="#ff6a00" stop-opacity="0.14" />
          <stop offset="80%" stop-color="#ff7a1a" stop-opacity="0.26" />
          <stop offset="100%" stop-color="#ff6a00" stop-opacity="0.02" />
        </linearGradient>
        <!-- 桌面反射暖光晕（极淡静态渐变） -->
        <radialGradient :id="id('deskWarm')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff5e00" stop-opacity="0.12" />
          <stop offset="60%" stop-color="#ff5e00" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#ff5e00" stop-opacity="0" />
        </radialGradient>
        <radialGradient :id="id('poolGlow')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ff7314" stop-opacity="0.42" />
          <stop offset="55%" stop-color="#ff5a00" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#ff5a00" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id('varnishSheen')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffb877" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#ffb877" stop-opacity="0" />
        </linearGradient>
        <radialGradient :id="id('shadowAO')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#0a0401" stop-opacity="0.72" />
          <stop offset="60%" stop-color="#0a0401" stop-opacity="0.35" />
          <stop offset="100%" stop-color="#0a0401" stop-opacity="0" />
        </radialGradient>
        <!-- 冒号小玻璃管底色 -->
        <linearGradient :id="id('miniGlass')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.2" />
          <stop offset="25%" stop-color="#1a0d07" stop-opacity="0.6" />
          <stop offset="80%" stop-color="#1a0d07" stop-opacity="0.7" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0.18" />
        </linearGradient>
        <linearGradient :id="id('plaqueBrass')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f3dc96" />
          <stop offset="50%" stop-color="#c99d46" />
          <stop offset="100%" stop-color="#8c6423" />
        </linearGradient>
      </defs>

      <!-- 1. 桌面接触阴影与暖色环境映光（静态低透明椭圆） -->
      <ellipse cx="380" cy="338" rx="365" ry="11" fill="#000000" opacity="0.38" />
      <ellipse cx="380" cy="336" rx="330" ry="9" :fill="`url(#${id('deskWarm')})`" />

      <!-- 2. 深胡桃木长底座（厚木正面 + 顶面倒角 + 木纹与管底暖光反射） -->
      <rect x="18" y="289" width="724" height="47" rx="6" :fill="`url(#${id('walnutFront')})`" />
      <path d="M24,289 L736,289 C740,289 742,291 742,295 L18,295 C18,291 20,289 24,289 Z" :fill="`url(#${id('walnutTop')})`" />
      <rect x="20" y="290" width="720" height="5" :fill="`url(#${id('woodWarm')})`" />
      <path :d="woodGrainD" fill="none" stroke="#8a5330" stroke-width="0.8" stroke-opacity="0.22" />
      <path d="M32,306 C170,310 320,303 470,307 S660,310 730,305 M40,325 C200,321 360,328 520,323 S660,325 724,324" fill="none" stroke="#180b04" stroke-width="1" stroke-opacity="0.3" />
      <line x1="24" y1="295" x2="736" y2="295" stroke="#b57a4c" stroke-width="0.8" stroke-opacity="0.42" />
      <rect x="22" y="297" width="716" height="7" :fill="`url(#${id('varnishSheen')})`" />
      <path :d="woodPoreD" fill="none" stroke="#120703" stroke-width="0.7" stroke-opacity="0.25" />
      <!-- 各灯管与冒号管下方的接触阴影 + 木座顶面积聚的暖橙光池 -->
      <g pointer-events="none">
        <ellipse v-for="t in tubes" :key="`shadow-${t.key}`" :cx="t.cx" cy="292" rx="38" ry="4.5" :fill="`url(#${id('shadowAO')})`" />
        <ellipse v-for="t in tubes" :key="`pool-${t.key}`" :cx="t.cx" cy="292" rx="50" ry="6.5" :fill="`url(#${id('poolGlow')})`" />
        <ellipse v-for="(cx, i) in colonCenters" :key="`cshadow-${i}`" :cx="cx" cy="291" rx="13" ry="3" :fill="`url(#${id('shadowAO')})`" />
      </g>

      <!-- 底座两端小铜螺钉 -->
      <circle cx="34" cy="313" r="2" fill="#b98c3e" stroke="#3a260c" stroke-width="0.5" />
      <circle cx="726" cy="313" r="2" fill="#b98c3e" stroke="#3a260c" stroke-width="0.5" />

      <!-- 12 小时制 AM/PM 黄铜铭牌（刻在木座正面，非发光） -->
      <g v-if="period">
        <rect x="342" y="304" width="76" height="21" rx="2.5" :fill="`url(#${brassPlaqueGradId})`" stroke="#4a3010" stroke-width="0.8" />
        <text x="380" y="314.5" class="plaque-text" text-anchor="middle" dominant-baseline="central">{{ period }}</text>
      </g>

      <!-- 3. 细玻璃冒号灯管（上下两颗霓虹灯珠每秒明灭，灯管玻璃与底座常亮静态材质） -->
      <g v-for="(cx, i) in colonCenters" :key="`colon-${i}`" :transform="`translate(${cx} 158)`" data-colon-tube="">
        <!-- 小铜座 -->
        <path d="M-8,124 L8,124 L10,131 L-10,131 Z" fill="#b98d3c" stroke="#3d280d" stroke-width="0.6" />
        <!-- 细长玻璃瓶 -->
        <rect x="-7.5" y="8" width="15" height="117" rx="7.5" :fill="`url(#${id('miniGlass')})`" stroke="#e8f0ff" stroke-opacity="0.3" stroke-width="0.8" />
        <path d="M-2,9 C-3.5,6 -3,3 0,1 C3,3 3.5,6 2,9 Z" fill="#22150e" stroke="#e8f0ff" stroke-opacity="0.35" stroke-width="0.7" />
        <!-- 灭灯时的暗灯丝泡体（常显） -->
        <rect x="-3.2" y="32" width="6.4" height="15" rx="3.2" fill="#3b1a0e" opacity="0.85" />
        <rect x="-3.2" y="78" width="6.4" height="15" rx="3.2" fill="#3b1a0e" opacity="0.85" />
        <!-- 点亮霓虹灯珠组（每秒亮灭） -->
        <g class="colon-lit">
          <rect x="-5.5" y="29" width="11" height="21" rx="5.5" fill="#ff5a00" opacity="0.3" />
          <rect x="-3.2" y="32" width="6.4" height="15" rx="3.2" fill="#ff8310" />
          <rect x="-1.3" y="34.5" width="2.6" height="10" rx="1.3" fill="#ffe09a" />
          <rect x="-5.5" y="75" width="11" height="21" rx="5.5" fill="#ff5a00" opacity="0.3" />
          <rect x="-3.2" y="78" width="6.4" height="15" rx="3.2" fill="#ff8310" />
          <rect x="-1.3" y="80.5" width="2.6" height="10" rx="1.3" fill="#ffe09a" />
        </g>
        <!-- 玻璃窄高光条 -->
        <line x1="-4.8" y1="18" x2="-4.8" y2="116" stroke="#ffffff" stroke-width="1" stroke-opacity="0.24" stroke-linecap="round" />
      </g>

      <!-- 4. 六支（或四支）Nixie 主辉光管（底部精确落在木座顶面 y=290） -->
      <g v-for="(t, i) in tubes" :key="t.key" :transform="`translate(${t.cx} 91)`" :data-nixie-tube="i">
        <NixieDigit :digit="t.digit" :variant="i" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.face-nixie {
  width: min(84cqw, 188cqh);
  aspect-ratio: 76 / 35;
}
svg { width: 100%; height: 100%; display: block; overflow: visible; }
.plaque-text {
  font-family: 'Liberation Sans', 'DejaVu Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2.5px;
  fill: #2c1a06;
}

/* 冒号灯珠每秒亮/灭（steps 离散切换，零 JS 重渲染开销） */
.colon-lit {
  animation: nixieColonBlink 2s steps(1, end) infinite;
}
@keyframes nixieColonBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.08; }
}
@media (prefers-reduced-motion: reduce) {
  .colon-lit { animation: none; }
}
</style>
