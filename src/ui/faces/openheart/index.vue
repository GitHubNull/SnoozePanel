<script setup lang="ts">
/**
 * 开心机械表盘（参考图 v3 照片级复刻：底图 + SVG 动态层）。
 *
 * 底图：assets/faces/openheart.webp（AI 生成的精钢壳 + 暖白盘 + 蓝色剑形时标 +
 *       钢珠分钟轨 + 顶部日芒纹空子盘 + 左右空子盘 + 6 点位金摆轮机芯开心窗）。
 * SVG 覆盖：顶部 24 小时数字环（24/2/…/22 + 点，真实小时蓝箭头针）/ 左星期 1–7 子盘
 *           （真实星期叶形针）/ 右日期 31 日刻度环 + 5..30 数字（真实日期叶形针）/ 开心窗 60 秒刻度环
 *           （60 格印刷刻度线 + 5/10/20/25/35/40/50/55/60 读数，真实秒针扫过）/ 外圈刻度点改做旧蓝宝石
 *           （底图银珠已抹除；5 处大颗 + 其余全圈小颗）/ AUTOMATIC · SNOOZEPANEL 铭文 /
 *           蓝钢夜光太妃针（OpenHeartHands）。
 * 印刷件统一油墨渗化 + 盘面光照叠加（Z 平面融合，工艺标准同航海天文台）。
 * 坐标系与底图一致（1024×1024），几何来自对底图的像素级量测。
 */
import { computed, useId } from 'vue';
import { clockHands, dateSubDialAngle, hour24SubDialAngle, weekdaySubDialAngle } from '@/core/clock';
import type { FaceProps } from '../types';
import OpenHeartHands from './OpenHeartHands.vue';
// vite 将 webp 内联为 base64 data URL（assetsInlineLimit 全量内联）
import dialUrl from '../../../../assets/faces/openheart.webp';

const props = defineProps<FaceProps>();

// 实例化唯一 id 前缀：避免市场 / 预览多实例同时渲染时 defs id 冲突
const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// —— 底图量测几何（1024 坐标系，网格实测凹盘边缘）——
const CX = 512;
const CY = 512;
const DIAL_R = 496;
/** 顶部 24 小时子盘（底图外圈细环实测中心 (511.5,309)，水平半径≈122 / 垂直≈118；日芒盘 r≈95） */
const TOP = { x: 511.5, y: 309, r: 120 };
/** 24h 读数/点位环半径：数字外缘≈110+7=117 与子盘半径（≈118–122）齐平（同参考图比例） */
const H24_R = 110;
/** 左星期子盘（圆拟合盘缘中心 (311,512) r≈100） */
const SUB_L = { x: 311, y: 512, r: 100 };
/** 右日期子盘（圆拟合盘缘中心 (715,513) r≈101） */
const SUB_R = { x: 715, y: 513, r: 101 };
/** 开心窗 60 秒刻度环中心（与开心窗同心；金圈外缘 r≈145） */
const WIN = { x: 511, y: 729, r: 145 };

// —— 顶部 24 小时数字环：24 在正上，顺时针 2/4/…/22，数字间布点（同心于 24h 子盘圆心） ——
const h24Nums = Array.from({ length: 12 }, (_, i) => {
  const angle = i * 30;
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    text: String(i === 0 ? 24 : i * 2),
    x: TOP.x + H24_R * Math.cos(rad),
    y: TOP.y + H24_R * Math.sin(rad),
  };
});
const h24Dots = Array.from({ length: 12 }, (_, i) => {
  const rad = ((i * 30 + 15 - 90) * Math.PI) / 180;
  return { x: TOP.x + H24_R * Math.cos(rad), y: TOP.y + H24_R * Math.sin(rad) };
});

// —— 左星期子盘：7 在正上，1–6 顺时针；数字贴近凹盘边缘（0.76R） ——
const weekNums = Array.from({ length: 7 }, (_, i) => {
  const n = i === 0 ? 7 : i; // i=0 为 7（正上），i=1..6 依次 1..6
  const angle = (i / 7) * 360;
  const rad = ((angle - 90) * Math.PI) / 180;
  return { text: String(n), x: SUB_L.x + 78 * Math.cos(rad), y: SUB_L.y + 78 * Math.sin(rad) };
});
const weekDots = Array.from({ length: 7 }, (_, i) => {
  const rad = (((i + 0.5) / 7) * 360 - 90) * (Math.PI / 180);
  return { x: SUB_L.x + 78 * Math.cos(rad), y: SUB_L.y + 78 * Math.sin(rad) };
});

// —— 右日期子盘：31 根日刻度沿外环 + 6 个正立数字（5/10/15/20/25/30），间距充裕零叠字 ——
const DATE_TICK_IN = 94.5;
const DATE_TICK_MAJOR_IN = 92.5;
const DATE_TICK_OUT = 99.5;
const dateTicks = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  const a = ((day - 1) / 31) * 360;
  const rad = ((a - 90) * Math.PI) / 180;
  const major = day % 5 === 0;
  const r1 = major ? DATE_TICK_MAJOR_IN : DATE_TICK_IN;
  return {
    day,
    major,
    x1: SUB_R.x + r1 * Math.cos(rad),
    y1: SUB_R.y + r1 * Math.sin(rad),
    x2: SUB_R.x + DATE_TICK_OUT * Math.cos(rad),
    y2: SUB_R.y + DATE_TICK_OUT * Math.sin(rad),
  };
});
const DATE_NUM_R = 82;
const dateNums = [5, 10, 15, 20, 25, 30].map((day) => {
  const angle = ((day - 1) / 31) * 360;
  const rad = ((angle - 90) * Math.PI) / 180;
  return { text: String(day), x: SUB_R.x + DATE_NUM_R * Math.cos(rad), y: SUB_R.y + DATE_NUM_R * Math.sin(rad) };
});

// —— 开心窗 60 秒刻度环：紧贴金圈外缘；金属圆珠位改画印刷刻度线 ——
// 读数位置：5/10/20/25/35/40/50/55/60（其余刻度位仅画刻度线）
const SEC_NUMS = [5, 10, 20, 25, 35, 40, 50, 55, 60];
const secRingTicks = Array.from({ length: 60 }, (_, i) => ({ angle: i * 6, major: i % 5 === 0 })).filter(
  (t) => !SEC_NUMS.includes(t.angle / 6),
);
/** 读数字向按上下半圈分离：上半圈（60/5/10/50/55）随刻度顺时针旋转、字头朝外；
 *  下半圈（20/25/35/40，90°–270°）翻转 180°、字头朝开心窗圆心，保证全部读数正向可读 */
const secNums = SEC_NUMS.map((n) => {
  const angle = n * 6;
  const rad = ((angle - 90) * Math.PI) / 180;
  const rot = angle > 90 && angle < 270 ? angle - 180 : angle;
  return { text: String(n), rot, x: WIN.x + 159 * Math.cos(rad), y: WIN.y + 159 * Math.sin(rad) };
});
/** 开心窗底弧金属珠链覆盖区（角度区间 102°–258°，顺时针 0° 为正上） */
const SEC_BAND = { a1: 102, a2: 258, r1: 145, r2: 173 };

// —— 大表盘外圈刻度点（底图实测球心，全圈 51 颗）改做旧蓝宝石凸点 ——
// 参照参考图：仅 5 处为较大蓝宝石（两侧品牌铭文上端 + 左下/底部中央/右下），其余 46 颗为小蓝宝石；
// 底图原银珠已抹除，此处宝石整体为参考图比例的小颗（大 r=9.6 / 小 r=6.6）
const sapBig: [number, number][] = [
  [150, 673.5], [323, 854], [513, 915], [706, 853], [877, 673],
];
const sapSmall: [number, number][] = [
  // 右半圈（约 5° → 108°，顺时针）
  [553, 123], [594, 130], [633, 140], [671, 155], [742, 196], [775, 221],
  [804, 250], [831, 282], [872, 354], [887, 392], [898, 432], [906, 473],
  [906, 552], [901, 593], [891, 634],
  // 底部行（约 127° → 233°，去除 3 处大蓝宝石）
  [831, 748], [804, 781], [775, 810], [743, 835], [672, 875], [633, 890],
  [593, 901], [554, 908], [475, 908], [436, 902], [397, 891], [358, 877],
  [286, 838], [253, 813], [223, 784], [196, 752],
  // 左半圈（约 251° → 353°，顺时针）
  [135, 635], [125, 595], [119, 553], [119, 473], [127, 432], [137, 393],
  [152, 355], [191, 284], [217, 252], [247, 222], [279, 197], [350, 156],
  [389, 140], [428, 130], [469, 124],
];
/** 蓝宝石凸点渲染表：大颗 r=9.6，小颗 r=6.6（约为原银色圆珠的一半） */
const sapDots = [
  ...sapBig.map(([x, y]) => ({ x, y, r: 9.6 })),
  ...sapSmall.map(([x, y]) => ({ x, y, r: 6.6 })),
];

/** 飞轮柔边遮罩参数：圆 r=136（内缘 105 起渐隐到 136）+ 桥板带（y 700..760 白→黑→白渐隐） */
const WHEEL = { x: 511, y: 729, r: 136 };

// —— 真实数据驱动 ——
const h24Angle = computed(() => hour24SubDialAngle(props.now));
const weekAngle = computed(() => weekdaySubDialAngle(props.now));
const dateAngle = computed(() => dateSubDialAngle(props.now));
const secAngle = computed(() => clockHands(props.now).second);

/** 子盘细针（细蓝针 + 同心轴帽） */
function subHand(cx: number, cy: number, len: number): string {
  return `M${cx},${cy - len} L${cx + 4.5},${cy} L${cx},${cy + 20} L${cx - 4.5},${cy} Z`;
}

/** 环形扇区 path（角度为顺时针、0=正上）：抹除金属珠链后画白瓷刻度带 */
function ringSector(cx: number, cy: number, r1: number, r2: number, a1: number, a2: number): string {
  const pt = (r: number, a: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(1)},${(cy + r * Math.sin(rad)).toFixed(1)}`;
  };
  const large = a2 - a1 > 180 ? 1 : 0;
  return (
    `M${pt(r2, a1)} A${r2},${r2} 0 ${large} 1 ${pt(r2, a2)} ` +
    `L${pt(r1, a2)} A${r1},${r1} 0 ${large} 0 ${pt(r1, a1)} Z`
  );
}
const secBandPath = ringSector(WIN.x, WIN.y, SEC_BAND.r1, SEC_BAND.r2, SEC_BAND.a1, SEC_BAND.a2);

/** 24h 子盘箭头针（参考图样式）：细杆 + 三角箭头 + 短尾杆 */
function arrowHand(cx: number, cy: number, len: number): string {
  const aw = 8.6;
  const sw = 2.6;
  const back = len * 0.66;
  const tail = 26;
  return (
    `M${cx},${cy - len} L${cx + aw},${cy - back} L${cx + sw},${cy - back} ` +
    `L${cx + sw},${cy + tail} L${cx - sw},${cy + tail} L${cx - sw},${cy - back} ` +
    `L${cx - aw},${cy - back} Z`
  );
}

/** 星期/日期子盘叶形针（参考图样式）：细柄 → 中前段鼓肚 → 长尖针尖 + 短尾刺 */
function leafHand(cx: number, cy: number, len: number): string {
  const bw = 8.2;
  return (
    `M${cx},${cy - len} ` +
    `C${cx + bw * 0.5},${cy - len * 0.8} ${cx + bw},${cy - len * 0.58} ${cx + bw},${cy - len * 0.4} ` +
    `C${cx + bw},${cy - len * 0.2} ${cx + 4.2},${cy - len * 0.08} ${cx + 2.8},${cy - 6} ` +
    `L${cx + 2.2},${cy + 17} L${cx},${cy + 24} L${cx - 2.2},${cy + 17} ` +
    `L${cx - 2.8},${cy - 6} ` +
    `C${cx - 4.2},${cy - len * 0.08} ${cx - bw},${cy - len * 0.2} ${cx - bw},${cy - len * 0.4} ` +
    `C${cx - bw},${cy - len * 0.58} ${cx - bw * 0.5},${cy - len * 0.8} ${cx},${cy - len} Z`
  );
}
</script>

<template>
  <div class="face-openheart">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <clipPath :id="id('dialClip')">
          <circle :cx="CX" :cy="CY" :r="DIAL_R" />
        </clipPath>
        <!-- 飞轮旋转柔边遮罩：圆向内 105→136 渐隐，桥板带 y700..760 渐隐为黑（无硬断口） -->
        <radialGradient :id="id('wheelFade')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="78%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#000000" />
        </radialGradient>
        <linearGradient :id="id('bandFade')" gradientUnits="userSpaceOnUse" x1="0" y1="700" x2="0" y2="760">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="27%" stop-color="#000000" />
          <stop offset="73%" stop-color="#000000" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
        <mask :id="id('wheelMask')" maskUnits="userSpaceOnUse" x="360" y="580" width="302" height="302">
          <circle :cx="WHEEL.x" :cy="WHEEL.y" :r="WHEEL.r" :fill="`url(#${id('wheelFade')})`" />
          <rect x="360" y="700" width="302" height="60" :fill="`url(#${id('bandFade')})`" />
        </mask>
        <!-- 飞轮旋转源遮罩：源图里的水平桥板带先抹掉（随副本一起旋转），
             否则桥板像素会被旋转复制成斜向假桥（重复的桥板残片） -->
        <mask :id="id('wheelSrcMask')" maskUnits="userSpaceOnUse" x="200" y="560" width="624" height="340">
          <rect x="200" y="560" width="624" height="340" fill="#ffffff" />
          <rect x="200" y="700" width="624" height="60" :fill="`url(#${id('bandFade')})`" />
        </mask>
        <!-- 烤蓝钢渐变（子盘小针 / 中心秒环秒针） -->
        <linearGradient :id="id('blue')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4a72d4" />
          <stop offset="55%" stop-color="#2b52b8" />
          <stop offset="100%" stop-color="#12276c" />
        </linearGradient>
        <!-- 盘面印刷油墨渗化 -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <!-- 子盘指针投影 -->
        <filter :id="id('subShadow')" filterUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <feDropShadow dx="2.5" dy="3.5" stdDeviation="3" flood-color="#0a1026" flood-opacity="0.4" />
        </filter>
        <!-- 作旧蓝宝石球面渐变：低饱和灰蓝高光 → 陈年靛蓝 → 深海暗缘（温润不刺眼） -->
        <radialGradient :id="id('sapphire')" cx="0.36" cy="0.3" r="0.78">
          <stop offset="0%" stop-color="#8094bb" />
          <stop offset="20%" stop-color="#4d649c" />
          <stop offset="48%" stop-color="#2e457d" />
          <stop offset="76%" stop-color="#1c2e5c" />
          <stop offset="100%" stop-color="#0b1636" />
        </radialGradient>
        <!-- 蓝宝石凸点柔和投影（径向渐变绘制，不用 SVG 滤镜，避免整盘逐秒重绘时闪烁） -->
        <radialGradient :id="id('gemShadow')" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stop-color="#0a1026" stop-opacity="0.4" />
          <stop offset="55%" stop-color="#0a1026" stop-opacity="0.24" />
          <stop offset="100%" stop-color="#0a1026" stop-opacity="0" />
        </radialGradient>
        <!-- 盘面光照叠加（Z 平面融合） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.42" r="0.62">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#140f0a" stop-opacity="0.1" />
        </radialGradient>
      </defs>

      <!-- 照片级底图（钢壳 + 白盘 + 蓝剑时标 + 钢珠轨 + 金摆轮机芯） -->
      <image
        :href="dialUrl" x="0" y="0" width="1024" height="1024"
        :clip-path="`url(#${id('dialClip')})`" preserveAspectRatio="xMidYMid slice"
      />

      <!-- 飞轮动效：底图轮盘区域的往复摆动副本（柔边遮罩；源图桥板带先抹掉避免旋转复制出假桥） -->
      <g :mask="`url(#${id('wheelMask')})`">
        <g class="wheel-osc">
          <g :mask="`url(#${id('wheelSrcMask')})`">
            <image :href="dialUrl" x="0" y="0" width="1024" height="1024" preserveAspectRatio="xMidYMid slice" />
          </g>
        </g>
      </g>

      <!-- 开心窗底弧白瓷刻度带：覆盖底图金圈外缘的金属珠链，改画印刷刻度线 -->
      <path :d="secBandPath" fill="#e9e7e4" />

      <!-- 印刷件：24h 数字环 / 星期 / 日期 / 60 秒环 / 铭文（油墨渗化） -->
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <!-- 顶部 24 小时数字环 + 点位 -->
        <g v-for="n in h24Nums" :key="`h24-${n.text}`">
          <text :x="n.x" :y="n.y" class="h24-label" fill="#1c1c1e" text-anchor="middle" dominant-baseline="central">{{ n.text }}</text>
        </g>
        <circle v-for="(d, i) in h24Dots" :key="`h24d-${i}`" :cx="d.x" :cy="d.y" r="2.6" fill="#1c1c1e" />
        <!-- 左星期 1–7 + 点位 -->
        <g v-for="n in weekNums" :key="`wk-${n.text}`">
          <text :x="n.x" :y="n.y" class="week-label" fill="#1c1c1e" text-anchor="middle" dominant-baseline="central">{{ n.text }}</text>
        </g>
        <circle v-for="(d, i) in weekDots" :key="`wkd-${i}`" :cx="d.x" :cy="d.y" r="2.6" fill="#1c1c1e" />
        <!-- 右日期 1–31 日刻度环 + 5/10/15/20/25/30 正立数字（无点位混排，零碰撞） -->
        <line
          v-for="t in dateTicks" :key="`dt-${t.day}`"
          :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
          stroke="#1c1c1e" :stroke-width="t.major ? 2.2 : 1.2" :opacity="t.major ? 0.9 : 0.6"
        />
        <g v-for="n in dateNums" :key="`dt-${n.text}`">
          <text :x="n.x" :y="n.y" class="date-label" fill="#1c1c1e" text-anchor="middle" dominant-baseline="central">{{ n.text }}</text>
        </g>
        <!-- 开心窗 60 秒刻度环（紧贴金圈外缘：每格 1 秒刻度，逢 5 加粗；5/10/20/25/35/40/50/55/60 处改数字读数） -->
        <line
          v-for="t in secRingTicks" :key="t.angle"
          :x1="WIN.x" :y1="WIN.y - 148" :x2="WIN.x" :y2="WIN.y - (t.major ? 170 : 163)"
          stroke="#1c1c1e" :stroke-width="t.major ? 3.2 : 1.5" :opacity="t.major ? 0.92 : 0.55"
          :transform="`rotate(${t.angle} ${WIN.x} ${WIN.y})`"
        />
        <g v-for="n in secNums" :key="`secn-${n.text}`" :transform="`rotate(${n.rot} ${n.x} ${n.y})`">
          <text :x="n.x" :y="n.y" class="sec-label" fill="#1c1c1e" text-anchor="middle" dominant-baseline="central">{{ n.text }}</text>
        </g>
        <!-- 铭文：AUTOMATIC（左）/ SNOOZEPANEL（右）+ 下划线（右铭文左移，避开外缘珠环） -->
        <text x="240" y="662" class="brand" fill="#1c1c1e" text-anchor="middle">AUTOMATIC</text>
        <line x1="176" y1="671" x2="304" y2="671" stroke="#1c1c1e" stroke-width="2.4" />
        <text x="762" y="662" class="brand" fill="#1c1c1e" text-anchor="middle">SNOOZEPANEL</text>
        <line x1="678" y1="671" x2="846" y2="671" stroke="#1c1c1e" stroke-width="2.4" />
      </g>

      <!-- 子盘指针（参考图样式：24h 箭头针 / 星期·日期叶形针，配蓝色轴盘 + 银销钉） -->
      <g :transform="`rotate(${h24Angle} ${TOP.x} ${TOP.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="arrowHand(TOP.x, TOP.y, 68)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" stroke-linejoin="round" />
      </g>
      <circle :cx="TOP.x" :cy="TOP.y" r="11.5" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.9" />
      <circle :cx="TOP.x" :cy="TOP.y" r="4.8" fill="#cfd4dd" stroke="#6f7787" stroke-width="0.8" />
      <circle :cx="TOP.x" :cy="TOP.y" r="2.1" fill="#222631" />

      <g :transform="`rotate(${weekAngle} ${SUB_L.x} ${SUB_L.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="leafHand(SUB_L.x, SUB_L.y, 74)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" stroke-linejoin="round" />
      </g>
      <circle :cx="SUB_L.x" :cy="SUB_L.y" r="12" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.9" />
      <circle :cx="SUB_L.x" :cy="SUB_L.y" r="5" fill="#cfd4dd" stroke="#6f7787" stroke-width="0.8" />
      <circle :cx="SUB_L.x" :cy="SUB_L.y" r="2.2" fill="#222631" />

      <g :transform="`rotate(${dateAngle} ${SUB_R.x} ${SUB_R.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="leafHand(SUB_R.x, SUB_R.y, 72)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" stroke-linejoin="round" />
      </g>
      <circle :cx="SUB_R.x" :cy="SUB_R.y" r="12" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.9" />
      <circle :cx="SUB_R.x" :cy="SUB_R.y" r="5" fill="#cfd4dd" stroke="#6f7787" stroke-width="0.8" />
      <circle :cx="SUB_R.x" :cy="SUB_R.y" r="2.2" fill="#222631" />

      <!-- 开心窗 60 秒刻度环自己的小秒针（绕开心窗中心 WIN 旋转，只有秒针） -->
      <g v-if="seconds" :transform="`rotate(${secAngle} ${WIN.x} ${WIN.y})`" :filter="`url(#${id('subShadow')})`">
        <path :d="subHand(WIN.x, WIN.y, 160)" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      </g>
      <circle :cx="WIN.x" :cy="WIN.y" r="9" :fill="`url(#${id('blue')})`" stroke="#0e2260" stroke-width="0.8" />
      <circle :cx="WIN.x - 2" :cy="WIN.y - 2" r="2.2" fill="#c8d8ff" opacity="0.9" />

      <!-- 大表盘外圈刻度点改为做旧蓝宝石凸点（5 处大颗 + 其余全圈小颗；柔和投影 + 球面渐变 + 低对比高光） -->
      <g>
        <g v-for="(b, i) in sapDots" :key="`sap-${i}`">
          <circle :cx="b.x + 1" :cy="b.y + 1.8" :r="b.r * 1.6" :fill="`url(#${id('gemShadow')})`" />
          <circle :cx="b.x" :cy="b.y" :r="b.r" :fill="`url(#${id('sapphire')})`" stroke="#0a1636" stroke-width="0.9" />
          <ellipse :cx="b.x - b.r * 0.3" :cy="b.y - b.r * 0.34" :rx="b.r * 0.3" :ry="b.r * 0.2" fill="#e8eefc" opacity="0.42" />
          <ellipse :cx="b.x + b.r * 0.28" :cy="b.y + b.r * 0.38" :rx="b.r * 0.22" :ry="b.r * 0.13" fill="#93a9d6" opacity="0.12" />
        </g>
      </g>

      <!-- 盘面光照叠加 -->
      <circle :cx="CX" :cy="CY" :r="DIAL_R" :fill="`url(#${id('dialLight')})`" />

      <!-- 蓝色太妃针（最上层，主秒针 404 长扫过开心窗 60 秒环） -->
      <OpenHeartHands :now="now" :seconds="seconds" />
    </svg>
  </div>
</template>

<style scoped>
.face-openheart {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.h24-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 20px;
  font-weight: 700;
}
.week-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 34px;
  font-weight: 700;
}
.date-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 20px;
  font-weight: 700;
}
.sec-label {
  font-family: 'Times New Roman', 'Songti SC', serif;
  font-size: 19px;
  font-weight: 700;
}
.brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.1em;
}
/* 飞轮往复摆动（以开心窗中心 511,729 为轴 ±24°，模拟摆轮 0.8s 周期） */
.wheel-osc {
  transform-box: view-box;
  transform-origin: 511px 729px;
  animation: wheelOsc 0.8s ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes wheelOsc {
  from { transform: rotate(-24deg); }
  to { transform: rotate(24deg); }
}
/* 无障碍：偏好减少动效时停摆 */
@media (prefers-reduced-motion: reduce) {
  .wheel-osc { animation: none; }
}
</style>
