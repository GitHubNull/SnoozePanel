<script setup lang="ts">
/**
 * 6 点位真实陀飞轮动态层（替换底图静态摆轮/桥板，保留原钢质开孔外圈）。
 *
 * 物理双运动（真实机械陀飞轮口径）：
 * - 外笼架（三臂枪灰钢桥 + 外环）60 秒一圈匀速公转；
 * - 15 齿擒纵轮锚定在固定轴心（不随笼架公转、不绕中心游走），仅在自身固定轴上按
 *   12°/步、每秒 8 步（4Hz）原地步进自转，3.75 秒一圈（用户批注：不支持小齿轮绕中心公转）。
 * - 内部摆轮（古铜金轮缘 + 5 辐条 + 16 颗配重螺钉）4Hz（全周期 0.25s，半周期 0.125s）
 *   ±155° 简谐往复摆动；蓝钢游丝同频呼吸收放。
 * - 中央钢套、金套筒与红宝石轴承固定不动；全层零 SVG 滤镜（避免逐帧重绘闪烁/残影）。
 * 材质色值取自底图实测：暖香槟古铜（中调 #95724e）与枪灰钢（中调 #898687）。
 */
import { useId } from 'vue';

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

// 底图像素级拟合圆心（1024 坐标系）：外亮环 R≈157、内暗井边界 r≈150
const CX = 502;
const CY = 711.4;
const WELL_R = 150;

/** 圆环 path（fill-rule="evenodd" 使用，局部中心 0,0） */
function annulusPath(rOut: number, rIn: number): string {
  return (
    `M0,${-rOut} A${rOut},${rOut} 0 1,1 0,${rOut} A${rOut},${rOut} 0 1,1 0,${-rOut} Z ` +
    `M0,${-rIn} A${rIn},${rIn} 0 1,1 0,${rIn} A${rIn},${rIn} 0 1,1 0,${-rIn} Z`
  );
}

/** 扇环 path（中心 0,0，角度为度、0=正上顺时针） */
function sectorPath(r1: number, r2: number, a1: number, a2: number): string {
  const pt = (r: number, a: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return `${(r * Math.cos(rad)).toFixed(2)},${(r * Math.sin(rad)).toFixed(2)}`;
  };
  const large = a2 - a1 > 180 ? 1 : 0;
  return (
    `M${pt(r2, a1)} A${r2},${r2} 0 ${large} 1 ${pt(r2, a2)} ` +
    `L${pt(r1, a2)} A${r1},${r1} 0 ${large} 0 ${pt(r1, a1)} Z`
  );
}

/** 摆轮 5 辐条（局部中心 0,0，沿 -Y 指向，横向渐变呈现金属棱面倒角） */
function spokePath(len: number, r0: number, rootW: number, tipW: number): string {
  return [
    `M${-rootW},${-r0}`,
    `Q${-tipW - 1.4},${-len * 0.55} ${-tipW},${-len}`,
    `L${tipW},${-len}`,
    `Q${tipW + 1.4},${-len * 0.55} ${rootW},${-r0}`,
    'Z',
  ].join(' ');
}
const balanceSpokes = [0, 72, 144, 216, 288].map((deg) => ({ deg, d: spokePath(106.5, 20, 6.6, 4.2) }));
const timingScrews = Array.from({ length: 16 }, (_, i) => i * 22.5);

/** 阿基米德螺旋游丝（6.5 圈，全局坐标，位于摆轮内圈） */
const spiralPath = (() => {
  const turns = 6.5;
  const steps = turns * 64;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2 - Math.PI / 2;
    const r = 21 + (68 - 21) * t;
    pts.push(`${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
})();

/** 15 齿真镂空擒纵轮（外齿廓 + 5 扇窗 evenodd 镂空，摆轮在下方穿过可见） */
const escapeGearPath = (() => {
  const n = 15;
  const rOut = 25;
  const rRoot = 19.2;
  const pt = (deg: number, r: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${(r * Math.cos(rad)).toFixed(2)},${(r * Math.sin(rad)).toFixed(2)}`;
  };
  let outer = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n;
    outer += `${i === 0 ? 'M' : 'L'}${pt(a, rRoot)}L${pt(a + 4.5, rOut)}L${pt(a + 7.5, rOut)}L${pt(a + 18, rRoot)}`;
  }
  const windows = Array.from({ length: 5 }, (_, i) => sectorPath(5.5, 16.8, i * 72 + 11, i * 72 + 61));
  return `${outer}Z ${windows.join(' ')}`;
})();

/** 静态暗井底第四轮暗齿圈（局部中心 0,0，营造机芯井深度） */
const wellGearPath = (() => {
  const teeth = 90;
  const pt = (deg: number, r: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${(r * Math.cos(rad)).toFixed(2)},${(r * Math.sin(rad)).toFixed(2)}`;
  };
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * 4;
    d += `${i === 0 ? 'M' : 'L'}${pt(a, 138)}L${pt(a + 1.2, 142)}L${pt(a + 2.6, 142)}L${pt(a + 3.6, 138)}`;
  }
  return `${d}Z`;
})();

const armPath = [
  'M-9.5,-18',
  'C-7.5,-48 -5.2,-78 -8.8,-112',
  'C-10.6,-126 -12,-133 -10,-139',
  'L10,-139',
  'C12,-133 10.6,-126 8.8,-112',
  'C5.2,-78 7.5,-48 9.5,-18',
  'Z',
].join(' ');
const cageArms = [30, 150, 270].map((deg) => ({ deg, d: armPath }));
const cageRingScrews = Array.from({ length: 12 }, (_, i) => i * 30);
// 日内瓦纹平行拉丝带（在暗井裁剪内，局部坐标）
const genevaStripes = Array.from({ length: 23 }, (_, i) => -198 + i * 18);
</script>

<template>
  <!-- 运动层直接挂根坐标系未平移容器：保证 view-box + 全局圆心 transform-origin 精确 -->
  <g class="tourbillon">
    <defs>
      <clipPath :id="id('wellClip')">
        <circle :cx="CX" :cy="CY" :r="WELL_R" />
      </clipPath>
      <radialGradient :id="id('wellBg')" cx="0.46" cy="0.42" r="0.6">
        <stop offset="0%" stop-color="#26231f" />
        <stop offset="58%" stop-color="#191816" />
        <stop offset="88%" stop-color="#0d0d0c" />
        <stop offset="100%" stop-color="#070707" />
      </radialGradient>
      <!-- 摆轮轮缘机加工环形倒角（局部 r=105..117，userSpaceOnUse cx/cy=0 相对摆轮中心） -->
      <radialGradient :id="id('rimTorus')" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="117">
        <stop offset="0%" stop-color="#3a2812" />
        <stop offset="89.5%" stop-color="#4a3417" />
        <stop offset="91%" stop-color="#dfc08e" />
        <stop offset="93.5%" stop-color="#b08a52" />
        <stop offset="96.5%" stop-color="#8c6839" />
        <stop offset="98.6%" stop-color="#ecd2a5" />
        <stop offset="100%" stop-color="#3b2912" />
      </radialGradient>
      <!-- 辐条/螺钉横向棱面古铜金（objectBoundingBox 跨条宽取色，形成中脊高光） -->
      <linearGradient :id="id('barGold')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#4a3418" />
        <stop offset="26%" stop-color="#9e7b49" />
        <stop offset="46%" stop-color="#e2c695" />
        <stop offset="72%" stop-color="#987343" />
        <stop offset="100%" stop-color="#3d2a12" />
      </linearGradient>
      <!-- 笼架钢环与枪灰钢桥渐变 -->
      <linearGradient :id="id('cageRingMetal')" gradientUnits="userSpaceOnUse" x1="-139" y1="-139" x2="139" y2="139">
        <stop offset="0%" stop-color="#b8b4b1" />
        <stop offset="30%" stop-color="#676563" />
        <stop offset="58%" stop-color="#333232" />
        <stop offset="82%" stop-color="#9e9a97" />
        <stop offset="100%" stop-color="#4b4a49" />
      </linearGradient>
      <linearGradient :id="id('bridgeMetal')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#262626" />
        <stop offset="18%" stop-color="#7c7a78" />
        <stop offset="36%" stop-color="#bab6b3" />
        <stop offset="58%" stop-color="#8a8785" />
        <stop offset="86%" stop-color="#434241" />
        <stop offset="100%" stop-color="#1f1f1f" />
      </linearGradient>
      <radialGradient :id="id('escBrass')" cx="0.38" cy="0.32" r="0.75">
        <stop offset="0%" stop-color="#e2c18e" />
        <stop offset="45%" stop-color="#a9824c" />
        <stop offset="85%" stop-color="#694b22" />
        <stop offset="100%" stop-color="#3d2a11" />
      </radialGradient>
      <linearGradient :id="id('springSteel')" gradientUnits="userSpaceOnUse" :x1="CX - 62" :y1="CY - 62" :x2="CX + 62" :y2="CY + 62">
        <stop offset="0%" stop-color="#7c93cc" />
        <stop offset="42%" stop-color="#2c3e70" />
        <stop offset="72%" stop-color="#1a264b" />
        <stop offset="100%" stop-color="#526aa5" />
      </linearGradient>
      <radialGradient :id="id('ruby')" cx="0.38" cy="0.34" r="0.72">
        <stop offset="0%" stop-color="#ff9fd4" />
        <stop offset="30%" stop-color="#c93d86" />
        <stop offset="72%" stop-color="#6b1044" />
        <stop offset="100%" stop-color="#2c051b" />
      </radialGradient>
      <radialGradient :id="id('hubSteel')" cx="0.35" cy="0.3" r="0.75">
        <stop offset="0%" stop-color="#d4d0cd" />
        <stop offset="50%" stop-color="#8b8886" />
        <stop offset="100%" stop-color="#353434" />
      </radialGradient>
    </defs>

    <!-- 1. 暗井底板（盖住底图静态摆轮/桥板）+ 日内瓦拉丝带 + 静态暗齿圈 + 内壁倒角 -->
    <circle :cx="CX" :cy="CY" :r="WELL_R" :fill="`url(#${id('wellBg')})`" />
    <g :clip-path="`url(#${id('wellClip')})`" opacity="0.045">
      <g :transform="`translate(${CX} ${CY}) rotate(-32)`">
        <rect v-for="y in genevaStripes" :key="y" x="-200" :y="y" width="400" height="9" fill="#d8cfc2" />
      </g>
    </g>
    <g :transform="`translate(${CX} ${CY})`">
      <path :d="wellGearPath" fill="#24211d" stroke="#36312a" stroke-width="0.6" opacity="0.85" />
      <circle r="149" fill="none" stroke="#080808" stroke-width="3" opacity="0.8" />
    </g>

    <!-- 2. 古铜金摆轮：4Hz 往复摆动（±155°，0.125s 单程 × alternate = 0.25s 全周期） -->
    <g class="tb-balance">
      <g :transform="`translate(${CX} ${CY})`">
        <path :d="annulusPath(118, 105)" fill="#000000" opacity="0.45" transform="translate(1.5 2)" fill-rule="evenodd" />
        <path :d="annulusPath(117, 105)" :fill="`url(#${id('rimTorus')})`" fill-rule="evenodd" />
        <!-- 5 根古铜棱面辐条 -->
        <g v-for="s in balanceSpokes" :key="s.deg" :transform="`rotate(${s.deg})`">
          <path :d="s.d" fill="#000000" opacity="0.42" transform="translate(1.4 1.8)" />
          <path :d="s.d" :fill="`url(#${id('barGold')})`" stroke="#2c1e0b" stroke-width="0.9" stroke-linejoin="round" />
        </g>
        <!-- 16 颗外缘配重螺钉（古铜螺钉柱 + 顶面高光 + 一字槽） -->
        <g v-for="a in timingScrews" :key="a" :transform="`rotate(${a})`">
          <rect x="-2.8" y="-125" width="5.6" height="10" rx="1.4" :fill="`url(#${id('barGold')})`" stroke="#2f200b" stroke-width="0.8" />
          <ellipse cx="0" cy="-124.2" rx="2.3" ry="1.2" fill="#e6c996" stroke="#4a3312" stroke-width="0.5" />
        </g>
        <!-- 内圈金套毂 -->
        <circle r="23" :fill="`url(#${id('hubSteel')})`" stroke="#1b1a19" stroke-width="1.2" />
      </g>
    </g>

    <!-- 3. 蓝钢游丝：细金属丝 6.5 圈，与摆轮同频呼吸收放 -->
    <g class="tb-hairspring">
      <path :d="spiralPath" fill="none" stroke="#080b14" stroke-width="2.5" opacity="0.5" />
      <path :d="spiralPath" fill="none" :stroke="`url(#${id('springSteel')})`" stroke-width="1.45" stroke-linecap="round" opacity="0.94" />
    </g>

    <!-- 3.5 固定轴心擒纵轮（轴心不公转！仅在固定位置绕自身轴 12° 原地步进；位于笼架桥板下方层） -->
    <g :transform="`translate(${CX - 50} ${CY - 56})`">
      <circle r="21" fill="#000000" opacity="0.4" transform="translate(1.5 2)" />
      <g class="tb-esc">
        <path :d="escapeGearPath" :fill="`url(#${id('escBrass')})`" fill-rule="evenodd" stroke="#33220c" stroke-width="0.8" stroke-linejoin="round" />
      </g>
      <!-- 固定轴套与宝石销钉（在旋转组之外，轴心纹丝不动） -->
      <circle r="5.5" :fill="`url(#${id('hubSteel')})`" stroke="#222223" stroke-width="0.8" />
      <circle r="2.1" fill="#5c0e3c" />
    </g>

    <!-- 4. 陀飞轮旋转笼架：60 秒一圈匀速公转 -->
    <g class="tb-cage">
      <g :transform="`translate(${CX} ${CY})`">
        <!-- 笼架外环（枪灰钢） -->
        <circle r="139" fill="none" stroke="#0c0c0d" stroke-width="5.6" />
        <circle r="139" fill="none" :stroke="`url(#${id('cageRingMetal')})`" stroke-width="4" />
        <circle r="137.2" fill="none" stroke="#d4d0cd" stroke-width="0.6" opacity="0.45" />
        <circle
          v-for="a in cageRingScrews" :key="a"
          :cx="139 * Math.cos((a * Math.PI) / 180)" :cy="139 * Math.sin((a * Math.PI) / 180)"
          r="1.7" fill="#a9a6a4" stroke="#1e1e1e" stroke-width="0.6"
        />

        <!-- 三臂旋转枪灰钢桥 -->
        <g v-for="a in cageArms" :key="a.deg" :transform="`rotate(${a.deg})`">
          <path :d="a.d" fill="#000000" opacity="0.5" transform="translate(2 3)" />
          <path :d="a.d" :fill="`url(#${id('bridgeMetal')})`" stroke="#151515" stroke-width="1.3" stroke-linejoin="round" />
          <path d="M-3.4,-30 C-2.6,-64 -2.6,-96 -5.2,-116" fill="none" stroke="#e4e0dd" stroke-width="0.9" opacity="0.42" />
          <!-- 外端蓝钢螺丝 -->
          <circle cx="0" cy="-126" r="4.9" fill="#141a2c" stroke="#0b0e17" stroke-width="0.9" />
          <circle cx="0" cy="-126" r="3.8" fill="#2c3f6e" />
          <line x1="-2.5" y1="-127" x2="2.5" y2="-125" stroke="#0d1322" stroke-width="1.2" />
        </g>

        <!-- 笼架中心桥毂 -->
        <circle r="21.5" :fill="`url(#${id('hubSteel')})`" stroke="#181818" stroke-width="1.4" />
        <circle r="18.6" fill="none" stroke="#d8d4d1" stroke-width="0.7" opacity="0.5" />
        <circle r="14.2" fill="#161617" stroke="#3c3a3a" stroke-width="1" />
      </g>
    </g>

    <!-- 5. 固定轴心：金套筒 + 红宝石轴承（不摆动、不公转） -->
    <circle :cx="CX" :cy="CY" r="12.2" fill="#0d0d0e" />
    <circle :cx="CX" :cy="CY" r="11.2" fill="none" :stroke="`url(#${id('barGold')})`" stroke-width="3" />
    <circle :cx="CX" :cy="CY" r="8.1" :fill="`url(#${id('ruby')})`" stroke="#36061c" stroke-width="0.8" />
    <circle :cx="CX" :cy="CY" r="2.3" fill="#3d0823" opacity="0.7" />
    <ellipse :cx="CX - 2.8" :cy="CY - 3" rx="2.4" ry="1.5" fill="#ffd6ef" opacity="0.78" transform="rotate(-30 499 708)" />
  </g>
</template>

<style scoped>
/* 运动元素均无 transform 祖先：view-box 原点即 SVG (0,0)，transform-origin 用全局画布坐标 */
.tb-balance,
.tb-hairspring,
.tb-cage {
  transform-box: view-box;
  transform-origin: 502px 711.4px;
  will-change: transform;
}
/* 摆轮 4Hz 简谐往复：0.125s 单程 × alternate = 0.25s 全周期（28,800 vph） */
.tb-balance {
  animation: tbOsc 0.125s ease-in-out infinite alternate;
}
@keyframes tbOsc {
  from { transform: rotate(-155deg); }
  to { transform: rotate(155deg); }
}
/* 游丝同频呼吸：外径向收放 + 微扭转，相位与摆轮同步 */
.tb-hairspring {
  animation: tbBreath 0.125s ease-in-out infinite alternate;
}
@keyframes tbBreath {
  from { transform: scale(0.94) rotate(-9deg); }
  to { transform: scale(1.045) rotate(9deg); }
}
/* 陀飞轮笼架：60 秒匀速一圈公转 */
.tb-cage {
  animation: tbCageSpin 60s linear infinite;
}
@keyframes tbCageSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
/* 擒纵轮：15 齿 × 每齿 2 次擒纵 = 30 步/圈；每 0.125s 跳 12°，3.75s 一圈 */
.tb-esc {
  transform-box: fill-box;
  transform-origin: center;
  animation: tbEscStep 3.75s steps(30, end) infinite;
}
@keyframes tbEscStep {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .tb-balance,
  .tb-hairspring,
  .tb-cage,
  .tb-esc {
    animation: none;
  }
}
</style>
