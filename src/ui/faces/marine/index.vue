<script setup lang="ts">
/**
 * 航海天文台表盘（照片级底图 + SVG 动态层）。
 *
 * 底图：assets/faces/marine.webp（AI 生成的白珐琅盘 + 玫瑰金钱币纹表圈 +
 *       12 点位动力储存空子盘 + 6 点位月相窗，2048→1024 webp 内联进产物）。
 * SVG 覆盖：蓝色罗马数字时标 / 子盘 24 小时指针 / 月相（真实农历推算）/
 *           月相窗小秒针 / 品牌铭文 / 金色梨形时分针（MarineHands）。
 * 坐标系与底图一致（1024×1024），几何参数来自对底图的像素级量测。
 */
import { computed, useId } from 'vue';
import { clockHands, hour24SubDialAngle } from '@/core/clock';
import { moonPhase, LUNAR_CYCLE } from '@/core/lunar';
import type { FaceProps } from '../types';
import MarineHands from './MarineHands.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/marine.webp';
import moonUrl from '../../../../assets/faces/moon.webp';

const props = defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系）——
const CX = 511;
const CY = 510;
const DIAL_R = 503;
/** 顶部 24 小时子盘轴心（底图轴孔 (510,324) 与凸起刻度弧同圆心，刻度环半径对齐弧半径） */
const TOP = { x: 510, y: 324 };
/** 月相窗（月亮）与 小秒子盘轴心（拟合自底图子盘环） */
const MOON = { x: 511, y: 612 };
const SEC = { x: 511, y: 696 };

// 蓝色罗马数字时标（制表业惯例 4 写作 IIII）：径向环绕排布，字头朝外，
// 落在盘面圆弧边上（靠近分钟轨道，对齐参考原表的径向位置）
const ROMAN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
const romanMarks = ROMAN.map((text, i) => {
  const rad = ((i * 30 - 90) * Math.PI) / 180;
  return { text, angle: i * 30, x: CX + 428 * Math.cos(rad), y: CY + 428 * Math.sin(rad) };
});

// 月相：真实农历推算
const moon = computed(() => moonPhase(props.now));
const secondAngle = computed(() => clockHands(props.now).second);

/** 月相阴影区 path（evenodd：整圆 − 照亮区；盈右亏左 + 椭圆明暗界线，SVG sweep 1 左凸 / 0 右凸） */
const moonShadow = computed(() => {
  const m = moon.value;
  if (!m) return '';
  const r = 60;
  const phase = m.age / LUNAR_CYCLE;
  const phi = 2 * Math.PI * phase;
  const rx = Math.max(Math.abs(Math.cos(phi)) * r, 0.01);
  const waxing = phase <= 0.5;
  const sweepLimb = waxing ? 1 : 0;
  const sweepTerm = waxing ? (phi < Math.PI / 2 ? 0 : 1) : (phi < (3 * Math.PI) / 2 ? 0 : 1);
  const circle =
    `M${MOON.x},${MOON.y - r} A${r},${r} 0 1 1 ${MOON.x},${MOON.y + r} ` +
    `A${r},${r} 0 1 1 ${MOON.x},${MOON.y - r} Z`;
  const lit =
    `M${MOON.x},${MOON.y - r} A${r},${r} 0 0 ${sweepLimb} ${MOON.x},${MOON.y + r} ` +
    `A${rx},${r} 0 0 ${sweepTerm} ${MOON.x},${MOON.y - r} Z`;
  return circle + ' ' + lit;
});

// 月相窗星辰：左右各一，白色四角星。
// 左星落于左侧白色山坡顶（全见）；右星位置更低，下半没入右侧白色山坡（大半被遮挡）。
const stars = [
  { x: 415, y: 618, r: 7 },
  { x: 608, y: 630, r: 7 },
];

/** 四角星 path（尖角十字星） */
function star(cx: number, cy: number, r: number): string {
  const w = r * 0.22;
  return (
    `M${cx},${cy - r} L${cx + w},${cy - w} L${cx + r},${cy} L${cx + w},${cy + w} ` +
    `L${cx},${cy + r} L${cx - w},${cy + w} L${cx - r},${cy} L${cx - w},${cy - w} Z`
  );
}

// 月相窗小秒刻度数字（30 正下 / 20 右下 / 40 左下，对齐原表布局）
const secLabels = [
  { text: '20', x: SEC.x + 117, y: SEC.y + 68 },
  { text: '30', x: SEC.x, y: SEC.y + 131 },
  { text: '40', x: SEC.x - 117, y: SEC.y + 68 },
];
/** 小秒针几何：针尖越过月相窗上缘、尾短配重（轴心在子盘中心，长针扫过月亮） */
const SEC_HAND = { len: 140, tail: 30 };

// 24 小时子盘：复刻参考原表动力储存盘——单圈细圆环 + 12 个跨圈短刻度 +
// 12/24/36/48 切向数字（内圈）+ BAS/HAUT 切向小字（内圈上方）+ 细金针；
// 顶部凸起刻度弧由底图提供；指针按真实 24 小时扫过弧区（左 BAS=0 时，右 HAUT=24 时）
const h24RingR = 96;
/** 12 个跨圈刻度（钟面角度） */
const trackTicks = Array.from({ length: 12 }, (_, i) => i * 30);

// 外圈分钟轨道（细线刻度，覆盖底图圆点；逢 5 加粗加长）
const minuteTicks = Array.from({ length: 60 }, (_, i) => ({ angle: i * 6, major: i % 5 === 0 }));
/** 切向数字（位置角 = 钟面角度，文字随圆周转、字头朝外，位于圆环内圈，参考比例 0.64R） */
const reserveNums = [270, 222, 138, 90].map((angle, i) => {
  const text = ['12', '24', '36', '48'][i];
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    text,
    angle,
    x: TOP.x + 61 * Math.cos(rad),
    y: TOP.y + 61 * Math.sin(rad),
  };
});

/** BAS / HAUT 切向小字（内圈上方，随圆周旋转，参考比例 0.68R） */
const basHaut = [319, 41].map((angle, i) => {
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    text: ['BAS', 'HAUT'][i],
    angle,
    x: TOP.x + 66 * Math.cos(rad),
    y: TOP.y + 66 * Math.sin(rad),
  };
});

/** 24 小时子盘指针角度：0 时指向 BAS（270°），24 时指向 HAUT（90°），扫过顶部弧区 */
const h24Angle = computed(() => (270 + (hour24SubDialAngle(props.now) / 360) * 180) % 360);

/** 24 小时子盘指针（纤细锥形金针，同心圆轴帽） */
const h24Hand = `M${TOP.x},${TOP.y - 84} L${TOP.x + 4.5},${TOP.y} L${TOP.x},${TOP.y + 20} L${TOP.x - 4.5},${TOP.y} Z`;
</script>

<template>
  <div class="face-marine">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <!-- 表盘圆形裁剪（去除底图黑色四角） -->
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 月轮圆形裁剪 -->
        <clipPath :id="id('moonClip')">
          <circle :cx="MOON.x" :cy="MOON.y" r="60" />
        </clipPath>
        <!-- 子盘金针渐变（亮金，浮出盘面） -->
        <linearGradient :id="id('subGold')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f9e6bc" />
          <stop offset="55%" stop-color="#e2ab7a" />
          <stop offset="100%" stop-color="#a86a44" />
        </linearGradient>
        <!-- 轴孔柔边遮罩（盘面色，融入珐琅） -->
        <radialGradient :id="id('holeMask')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#f3f0e8" />
          <stop offset="70%" stop-color="#f3f0e8" />
          <stop offset="100%" stop-color="#f3f0e8" stop-opacity="0" />
        </radialGradient>
        <!-- 子盘指针投影（小幅浮起，避免陷入盘面） -->
        <filter :id="id('subShadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <feDropShadow dx="2.5" dy="3.5" stdDeviation="3" flood-color="#1a0f08" flood-opacity="0.35" />
        </filter>
        <!-- 盘面印刷油墨渗化（矢量印刷件与照片盘面同平面：轻微失焦，消除"贴在玻璃上"的浮离感） -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 盘面光照叠加（与底图珐琅一致的径向明暗，让印刷件共享同一 Z 平面光照） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#140f0a" stop-opacity="0.11" />
        </radialGradient>
      </defs>

      <!-- 照片级底图（白珐琅盘 + 玫瑰金钱币纹表圈 + 空子盘 + 月相窗） -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 盘面印刷件（分钟轨道 + 罗马字 + 品牌字）：统一油墨渗化，与珐琅同平面 -->
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <!-- 外圈分钟轨道（细线刻度环，在珐琅盘面上、罗马数字外围、表圈内侧） -->
        <g>
          <line
            v-for="t in minuteTicks" :key="t.angle"
            :x1="CX" :y1="CY - (t.major ? 458 : 450)" :x2="CX" :y2="CY - (t.major ? 426 : 430)"
            stroke="#1f3a6e" :stroke-width="t.major ? 8 : 1.6" :opacity="t.major ? 0.95 : 0.65"
            :transform="`rotate(${t.angle} ${CX} ${CY})`"
          />
        </g>

        <!-- 蓝色罗马数字时标（径向旋转字头朝外 + 字形横向收窄，贴近原表细高 Didone 气质） -->
        <g v-for="m in romanMarks" :key="m.text" :transform="`rotate(${m.angle} ${m.x} ${m.y})`">
          <text
            :x="m.x" :y="m.y"
            class="roman" fill="#1f3a6e"
            text-anchor="middle" dominant-baseline="central"
            :transform="`translate(${m.x} ${m.y}) scale(0.86 1) translate(${-m.x} ${-m.y})`"
          >{{ m.text }}</text>
        </g>

        <!-- 品牌铭文（分列中心两侧，呼应原品牌布局） -->
        <text x="322" y="512" class="brand" fill="#1f3a6e" text-anchor="middle">SNOOZE</text>
        <text x="702" y="512" class="brand" fill="#1f3a6e" text-anchor="middle">PANEL</text>
      </g>

      <!-- 顶部 24 小时子盘（复刻参考动力储存盘：单圈细圆 + 跨圈刻度 + 切向数字 + BAS/HAUT + 细金针） -->
      <g>
        <!-- 底图内凹阴影过重，罩一层极薄白釉提亮（保留内凹纹理） -->
        <circle :cx="TOP.x" :cy="TOP.y" r="110" fill="#f6f2e6" opacity="0.18" />
        <!-- 底图轴孔 (510,324) 即子盘圆心，柔边盘面色盖住孔影再由轴帽压顶 -->
        <circle cx="510" cy="324" r="24" :fill="`url(#${id('holeMask')})`" />
        <!-- 印刷件（单圈细圆 / 跨圈刻度 / 切向数字 / BAS·HAUT）：油墨渗化 -->
        <g :filter="`url(#${id('ink')})`" opacity="0.96">
          <!-- 单圈细圆环 + 12 个跨圈短刻度（对齐参考原表） -->
          <circle :cx="TOP.x" :cy="TOP.y" :r="h24RingR" fill="none" stroke="#1f3a6e" stroke-width="2.2" opacity="0.92" />
          <line
            v-for="a in trackTicks" :key="a"
            :x1="TOP.x" :y1="TOP.y - (h24RingR - 7)" :x2="TOP.x" :y2="TOP.y - (h24RingR + 7)"
            stroke="#1f3a6e" stroke-width="2.2" opacity="0.9"
            :transform="`rotate(${a} ${TOP.x} ${TOP.y})`"
          />
          <!-- 切向数字 12/24/36/48（圆环内圈） -->
          <text
            v-for="n in reserveNums" :key="n.text"
            :x="n.x" :y="n.y" class="h24-label" fill="#1f3a6e"
            text-anchor="middle" dominant-baseline="central"
            :transform="`rotate(${n.angle} ${n.x} ${n.y})`"
          >{{ n.text }}</text>
          <!-- BAS / HAUT 切向小字（圆环内上方） -->
          <text
            v-for="t in basHaut" :key="t.text"
            :x="t.x" :y="t.y" class="reserve-label" fill="#1f3a6e"
            text-anchor="middle" dominant-baseline="central"
            :transform="`rotate(${t.angle} ${t.x} ${t.y})`"
          >{{ t.text }}</text>
        </g>
        <!-- 细金针（同心圆轴帽） -->
        <g :transform="`rotate(${h24Angle} ${TOP.x} ${TOP.y})`" :filter="`url(#${id('subShadow')})`">
          <path :d="h24Hand" :fill="`url(#${id('subGold')})`" stroke="#7c4a28" stroke-width="0.9" />
        </g>
        <circle :cx="TOP.x" :cy="TOP.y" r="10" :fill="`url(#${id('subGold')})`" stroke="#7c4a28" stroke-width="1.2" />
        <circle :cx="TOP.x" :cy="TOP.y" r="5.5" fill="#f3e9cf" stroke="#7c4a28" stroke-width="0.7" />
        <circle :cx="TOP.x" :cy="TOP.y" r="2.2" fill="#8a5236" />
      </g>

      <!-- 月相窗：左右双星（白星落于白色山坡，右侧没入遮挡） + 真实月球贴图 + 月相阴影 -->
      <path v-for="(s, i) in stars" :key="i" :d="star(s.x, s.y, s.r)" fill="#eef1ff" opacity="0.9" />
      <g :clip-path="`url(#${id('moonClip')})`">
        <image :href="moonUrl" :x="MOON.x - 60" :y="MOON.y - 60" width="120" height="120" />
        <!-- 月相阴影（非纯黑，保留暗部地照微光） -->
        <path v-if="moonShadow" :d="moonShadow" fill="#0a1836" fill-rule="evenodd" opacity="0.88" />
      </g>
      <circle :cx="MOON.x" :cy="MOON.y" r="60" fill="none" stroke="#0a1836" stroke-width="2" opacity="0.5" />

      <!-- 月相窗小秒（刻度数字 + CHRONOMETRE 铭文 + 叶尖纤细金秒针） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <text
          v-for="s in secLabels" :key="s.text"
          :x="s.x" :y="s.y" class="sec-label" fill="#8a5a34"
          text-anchor="middle" dominant-baseline="central"
        >{{ s.text }}</text>
        <text :x="SEC.x" :y="SEC.y + 62" class="chrono-label" fill="#1f3a6e" text-anchor="middle">CHRONOMETRE</text>
        <text :x="SEC.x" :y="SEC.y + 90" class="chrono-year" fill="#1f3a6e" text-anchor="middle">2024</text>
      </g>
      <g v-if="seconds" :transform="`rotate(${secondAngle} ${SEC.x} ${SEC.y})`" :filter="`url(#${id('subShadow')})`">
        <!-- 细杆 + 叶形针尖 + 尾端配重 -->
        <line :x1="SEC.x" :y1="SEC.y + SEC_HAND.tail" :x2="SEC.x" :y2="SEC.y - SEC_HAND.len + 10" stroke="#b5764a" stroke-width="3.2" stroke-linecap="round" />
        <line :x1="SEC.x" :y1="SEC.y + SEC_HAND.tail" :x2="SEC.x" :y2="SEC.y - SEC_HAND.len + 10" stroke="#f6dcae" stroke-width="1" stroke-linecap="round" opacity="0.6" />
        <path
          :d="`M${SEC.x},${SEC.y - SEC_HAND.len} Q${SEC.x + 8},${SEC.y - SEC_HAND.len + 16} ${SEC.x + 6.5},${SEC.y - SEC_HAND.len + 30} L${SEC.x},${SEC.y - SEC_HAND.len + 37} L${SEC.x - 6.5},${SEC.y - SEC_HAND.len + 30} Q${SEC.x - 8},${SEC.y - SEC_HAND.len + 16} ${SEC.x},${SEC.y - SEC_HAND.len} Z`"
          fill="#f3e9cf" stroke="#b5764a" stroke-width="1.6"
        />
        <circle :cx="SEC.x" :cy="SEC.y + SEC_HAND.tail" r="5" :fill="`url(#${id('subGold')})`" stroke="#7c4a28" stroke-width="0.8" />
      </g>
      <!-- 同心圆轴帽 -->
      <circle :cx="SEC.x" :cy="SEC.y" r="10" :fill="`url(#${id('subGold')})`" stroke="#7c4a28" stroke-width="1.2" />
      <circle :cx="SEC.x" :cy="SEC.y" r="5.5" fill="#f3e9cf" stroke="#7c4a28" stroke-width="0.7" />
      <circle :cx="SEC.x" :cy="SEC.y" r="2.2" fill="#8a5236" />

      <!-- 盘面光照叠加（印刷件与珐琅共享同一 Z 平面光照；指针在其上方） -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 金色梨形时分针（最上层，带投影） -->
      <MarineHands :now="now" />
    </svg>
  </div>
</template>

<style scoped>
.face-marine {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.roman {
  font-family: Didot, 'Bodoni MT', 'Times New Roman', 'Songti SC', serif;
  font-size: 78px;
  font-weight: 500;
  letter-spacing: 0.03em;
}
.brand {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 34px;
  font-weight: 700;
  letter-spacing: 0.18em;
}
.h24-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 24px;
  font-weight: 700;
}
.sec-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 30px;
  font-weight: 700;
}
.reserve-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.12em;
}
.chrono-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.18em;
}
.chrono-year {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.06em;
}
</style>
