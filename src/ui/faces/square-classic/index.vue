<script setup lang="ts">
/**
 * 方形经典（照片级实物拟物版：AI 照片底图 + SVG 动态层）。
 *
 * 底图：assets/faces/square-classic.webp（Kling v4 图生图生成并去角标：玫瑰金圆角方形阶梯表壳 +
 *       象牙香槟放射日芒盘 + 立体玫瑰金条钉时标 + 6 点位偏上内凹唱片纹空白小秒盘 + 窄黑珐琅轨道带；
 *       原图无指针、无数字、无文字）。表壳外背景已做透明 alpha 切图（洪泛填充外部黑区），
 *       深夜/宣纸任何主题底色下表壳外均无黑方底或黑角。
 * SVG 动态层：黑色珐琅 chemin de fer 铁轨双轨分钟刻度环（沿圆角矩形中心线按弧长等距 60 格 + 法线刻度，
 *             12/3/6/9 主刻度清晰对齐）+ SNOOZEPANEL / AUTOMATIC 油墨印刷铭文 + 6 点位小秒盘
 *             （60 秒小秒针真实走时，SubSeconds）+ 立体玫瑰金太妃时分针（SquareHands，零滤镜偏移实色影）
 *             + 盘面光照叠加 dialLight（Z 平面融合）。
 * 实测几何（1024 坐标系）：轨道中心线圆角矩形中心 (512, 504.5)，半宽 297、半高 302、圆角 r=132；
 * 内镂空半宽 283 / 半高 289 / r=118，外覆盖半宽 311 / 半高 315 / r=146（圆角弧拟合验证四角零残留）。
 * 小秒盘牛眼中心经角方差最小化实测为 (511.5, 651.0)，内盘面半径 r=101。
 */
import { useId } from 'vue';
import type { FaceProps } from '../types';
import SubSeconds from './SubSeconds.vue';
import SquareHands from './SquareHands.vue';
import dialUrl from '../../../../assets/faces/square-classic.webp';

defineProps<FaceProps>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

/** 圆角矩形闭合 path（局部圆弧 A 指令顺时针） */
function rrectPath(cx: number, cy: number, hw: number, hh: number, r: number): string {
  const x0 = cx - hw;
  const y0 = cy - hh;
  const x1 = cx + hw;
  const y1 = cy + hh;
  return (
    `M${x0 + r},${y0} L${x1 - r},${y0} A${r},${r} 0 0 1 ${x1},${y0 + r} L${x1},${y1 - r} ` +
    `A${r},${r} 0 0 1 ${x1 - r},${y1} L${x0 + r},${y1} A${r},${r} 0 0 1 ${x0},${y1 - r} ` +
    `L${x0},${y0 + r} A${r},${r} 0 0 1 ${x0 + r},${y0} Z`
  );
}

// 轨道中心线圆角矩形参数（覆盖带内外对称同心理）
const TCX = 512;
const TCY = 504.5;
const HW = 297;
const HH = 302;
const RC = 132;
const SX = HW - RC; // 上/下直段半长（相对中心线）
const SY = HH - RC; // 左/右直段半长

// 覆盖环带复合 path（evenodd 挖内框）
const trackBandD =
  rrectPath(TCX, TCY, 311, 315, 146) + ' ' + rrectPath(TCX, TCY, 283, 289, 118);

/** 沿圆角矩形周长按弧长参数 s 取点与外法线（从顶直段左端 (cx-sx, cy-hh) 起顺时针） */
function perimeterPoint(s: number): { x: number; y: number; nx: number; ny: number } {
  const arcL = (Math.PI / 2) * RC;
  const segs: { kind: 'line' | 'arc'; len: number; x0?: number; y0?: number; dx?: number; dy?: number; nx?: number; ny?: number; ccx?: number; ccy?: number; a0?: number }[] = [
    { kind: 'line', len: 2 * SX, x0: TCX - SX, y0: TCY - HH, dx: 1, dy: 0, nx: 0, ny: -1 },
    { kind: 'arc', len: arcL, ccx: TCX + SX, ccy: TCY - SY, a0: -Math.PI / 2 },
    { kind: 'line', len: 2 * SY, x0: TCX + HW, y0: TCY - SY, dx: 0, dy: 1, nx: 1, ny: 0 },
    { kind: 'arc', len: arcL, ccx: TCX + SX, ccy: TCY + SY, a0: 0 },
    { kind: 'line', len: 2 * SX, x0: TCX + SX, y0: TCY + HH, dx: -1, dy: 0, nx: 0, ny: 1 },
    { kind: 'arc', len: arcL, ccx: TCX - SX, ccy: TCY + SY, a0: Math.PI / 2 },
    { kind: 'line', len: 2 * SY, x0: TCX - HW, y0: TCY + SY, dx: 0, dy: -1, nx: -1, ny: 0 },
    { kind: 'arc', len: arcL, ccx: TCX - SX, ccy: TCY - SY, a0: Math.PI },
  ];
  const total = segs.reduce((acc, sg) => acc + sg.len, 0);
  let dist = ((s % total) + total) % total;
  for (const sg of segs) {
    if (dist <= sg.len || sg === segs[segs.length - 1]) {
      const t = sg.len > 0 ? dist / sg.len : 0;
      if (sg.kind === 'line') {
        return { x: (sg.x0 ?? 0) + (sg.dx ?? 0) * dist, y: (sg.y0 ?? 0) + (sg.dy ?? 0) * dist, nx: sg.nx ?? 0, ny: sg.ny ?? 0 };
      }
      const ang = (sg.a0 ?? 0) + t * (Math.PI / 2);
      const nx = Math.cos(ang);
      const ny = Math.sin(ang);
      return { x: (sg.ccx ?? 0) + RC * nx, y: (sg.ccy ?? 0) + RC * ny, nx, ny };
    }
    dist -= sg.len;
  }
  return { x: TCX, y: TCY - HH, nx: 0, ny: -1 };
}

const PERIMETER = 4 * (SX + SY) + 2 * Math.PI * RC;
const TICK_STEP = PERIMETER / 60;
const TICK_OFFSET = SX; // 使 0 号刻度落在正上方顶直段中点

// 60 根铁轨刻度（沿中心线 -11..+11 连接内外轨道线；逢 5 加粗）
const railTicks = Array.from({ length: 60 }, (_, i) => {
  const p = perimeterPoint(i * TICK_STEP + TICK_OFFSET);
  const major = i % 5 === 0;
  const a = -11;
  const b = 11;
  return {
    deg: i * 6,
    major,
    x1: p.x + p.nx * a,
    y1: p.y + p.ny * a,
    x2: p.x + p.nx * b,
    y2: p.y + p.ny * b,
  };
});

// 6 点位小秒盘实测牛眼中心与内盘面半径
const SS = { cx: 511.5, cy: 651.0, r: 101 };
// 主针轴心（与轨道中心线及日芒中心一致）
const CX = 512;
const CY = 504.5;
</script>

<template>
  <div class="face-square-classic">
    <svg viewBox="0 0 1024 1024" aria-hidden="true">
      <defs>
        <linearGradient :id="id('trackEnamel')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#211f26" />
          <stop offset="50%" stop-color="#17161c" />
          <stop offset="100%" stop-color="#0f0e14" />
        </linearGradient>
        <!-- 静态印刷油墨渗化（不包运动指针） -->
        <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
        <!-- 盘面光照叠加（统一印刷与底图光影） -->
        <radialGradient :id="id('dialLight')" cx="0.5" cy="0.4" r="0.65">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#2a1408" stop-opacity="0.09" />
        </radialGradient>
      </defs>

      <!-- 1. 照片级圆角方形底图（自带表壳外透明 alpha） -->
      <image :href="dialUrl" x="0" y="0" width="1024" height="1024" />

      <!-- 2. 铁轨双轨分钟环带（覆盖底图原轨道带，法线刻度与轨道线严格自洽） -->
      <path :d="trackBandD" :fill="`url(#${id('trackEnamel')})`" fill-rule="evenodd" />
      <rect :x="TCX - HW - 11" :y="TCY - HH - 11" :width="(HW + 11) * 2" :height="(HH + 11) * 2" :rx="RC + 11" fill="none" stroke="#efe5d4" stroke-width="1.2" opacity="0.85" />
      <rect :x="TCX - HW + 11" :y="TCY - HH + 11" :width="(HW - 11) * 2" :height="(HH - 11) * 2" :rx="RC - 11" fill="none" stroke="#efe5d4" stroke-width="1.1" opacity="0.8" />
      <g :filter="`url(#${id('ink')})`" opacity="0.96">
        <line
          v-for="t in railTicks" :key="t.deg"
          :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
          stroke="#f2e8d8" :stroke-width="t.major ? 2.6 : 1.2" :stroke-linecap="'butt'"
        />
        <text :x="CX" y="356" class="brand" text-anchor="middle" dominant-baseline="central">SNOOZEPANEL</text>
        <text :x="CX" y="384" class="sub-brand" text-anchor="middle" dominant-baseline="central">AUTOMATIC</text>
      </g>

      <!-- 3. 6 点位小秒盘（小秒针与真实秒数同步） -->
      <SubSeconds :cx="SS.cx" :cy="SS.cy" :r="SS.r" :now="now" />

      <!-- 4. 盘面光照叠加 -->
      <rect :x="228" :y="215" width="568" height="580" rx="118" :fill="`url(#${id('dialLight')})`" pointer-events="none" />

      <!-- 5. 玫瑰金太妃时分针（最上层，零滤镜偏移实色影） -->
      <SquareHands :now="now" :cx="CX" :cy="CY" :hour-len="212" :minute-len="292" />
    </svg>
  </div>
</template>

<style scoped>
.face-square-classic {
  width: clamp(240px, 52cqmin, 520px);
  height: clamp(240px, 52cqmin, 520px);
}
svg { width: 100%; height: 100%; display: block; }
.brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 5px;
  fill: #3d2214;
}
.sub-brand {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 4px;
  fill: #5d3622;
}
</style>
