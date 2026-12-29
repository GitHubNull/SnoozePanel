<script setup lang="ts">
/**
 * 镂空机芯传动齿轮联动层（纯矢量金属齿轮路径 + 已抹除静态齿的派生底图 + 固定全局遮罩）。
 *
 * 为什么不旋转照片补丁：方形/圆形照片补丁里除了齿轮还有暗背景、钢桥与邻轮齿尖，补丁一转，
 * 补丁内未抠净的非齿轮像素就会像被胶水粘住一样跟着走（用户批注「带着其他齿轮往前移动」）。
 * 纯矢量齿轮只绘制自身的轮齿环与辐条路径（辐条窗天然透明），因此：
 * 1) 旋转内容 100% 是齿轮自身金属几何，绝无背景或邻轮像素跟转；
 * 2) 底图 skeleton-motion.webp 已把 G1/G2 静态齿谐波抹除，轮下绝无第二层静态齿；
 * 3) 外层固定 <mask>（maskUnits/maskContentUnits=userSpaceOnUse，不随组旋转）黑区与底图未抹保护件
 *    像素级互补，钢套/钢帽/桥板/小盘外圈从底图原像素透出并严格压在齿轮上方。
 *
 * 啮合参数：G1（左上，60 齿）逆时针 46.5517s/圈；G2（中央，116 齿）顺时针 90s/圈，反向变速啮合。
 */
import { useId } from 'vue';
import maskG1Url from '../../../../assets/faces/skeleton-gear-mask.png';
import maskG2Url from '../../../../assets/faces/skeleton-gear-mask-top.png';

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

interface GearSpec {
  x: number;
  y: number;
  rOut: number;
  rRoot: number;
  rInner: number;
  teeth: number;
  spokes: number[];
  spokeRootW: number;
  spokeTipW: number;
  cls: string;
}

const G1: GearSpec = {
  x: 410, y: 392, rOut: 60.5, rRoot: 55.8, rInner: 43, teeth: 60,
  spokes: [0, 72, 144, 216, 288], spokeRootW: 6.4, spokeTipW: 4.8, cls: 'sg-g1',
};
const G2: GearSpec = {
  x: 505, y: 491, rOut: 81.5, rRoot: 76.6, rInner: 62, teeth: 116,
  spokes: [18, 90, 162, 234, 306], spokeRootW: 11, spokeTipW: 8.6, cls: 'sg-g2',
};

/** 矮胖梯形齿圈复合 path（外齿廓 + 内孔 evenodd，局部中心 0,0） */
function rimPath(g: GearSpec): string {
  const pitch = (Math.PI * 2) / g.teeth;
  const pt = (ang: number, r: number) => `${(r * Math.cos(ang)).toFixed(2)},${(r * Math.sin(ang)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < g.teeth; i++) {
    const a = i * pitch - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${pt(a, g.rRoot)}`;
    d += `L${pt(a + pitch * 0.15, g.rOut)}L${pt(a + pitch * 0.55, g.rOut)}L${pt(a + pitch * 0.7, g.rRoot)}`;
  }
  return (
    d + 'Z' +
    ` M0,${-g.rInner} A${g.rInner},${g.rInner} 0 1,0 0,${g.rInner} ` +
    `A${g.rInner},${g.rInner} 0 1,0 0,${-g.rInner} Z`
  );
}

/** 轻微弯曲的锥形辐条 path（局部沿 -Y，从 r0 延伸至轮圈内侧） */
function spokePath(g: GearSpec): string {
  const r0 = 20;
  const r1 = g.rInner + 1.5;
  return [
    `M${-g.spokeRootW},${-r0}`,
    `Q${-g.spokeTipW - 2.5},${-(r0 + r1) * 0.5} ${-g.spokeTipW},${-r1}`,
    `L${g.spokeTipW},${-r1}`,
    `Q${g.spokeTipW + 2.5},${-(r0 + r1) * 0.5} ${g.spokeRootW},${-r0}`,
    'Z',
  ].join(' ');
}
</script>

<template>
  <g class="skeleton-gears">
    <defs>
      <!-- 暖香槟古铜轮圈（userSpaceOnUse 局部坐标，随轮心 translate 自动落在各自轮心） -->
      <linearGradient :id="id('rimBrass')" gradientUnits="userSpaceOnUse" x1="-85" y1="-85" x2="85" y2="85">
        <stop offset="0%" stop-color="#d4ad72" />
        <stop offset="30%" stop-color="#a88047" />
        <stop offset="58%" stop-color="#755327" />
        <stop offset="82%" stop-color="#bd9659" />
        <stop offset="100%" stop-color="#553b1a" />
      </linearGradient>
      <!-- 辐条横向棱面（跨条宽取色形成金属倒角中脊） -->
      <linearGradient :id="id('spokeGold')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#422d12" />
        <stop offset="28%" stop-color="#ad864a" />
        <stop offset="46%" stop-color="#e9cc98" />
        <stop offset="74%" stop-color="#99713a" />
        <stop offset="100%" stop-color="#3b2810" />
      </linearGradient>
      <radialGradient :id="id('hubInner')" cx="0.38" cy="0.32" r="0.72">
        <stop offset="0%" stop-color="#c49b5c" />
        <stop offset="70%" stop-color="#7a592c" />
        <stop offset="100%" stop-color="#3e2b12" />
      </radialGradient>

      <!-- 固定全局遮罩：白区=底图抹除区，黑区=底图保留原像素固定件（不随旋转移动） -->
      <mask
        :id="id('maskG1')" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
        x="0" y="0" width="1024" height="1024"
      >
        <image :href="maskG1Url" x="0" y="0" width="1024" height="1024" preserveAspectRatio="none" />
      </mask>
      <mask
        :id="id('maskG2')" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse"
        x="0" y="0" width="1024" height="1024"
      >
        <image :href="maskG2Url" x="0" y="0" width="1024" height="1024" preserveAspectRatio="none" />
      </mask>
    </defs>

    <!-- 下层 G1（左上）：纯矢量轮缘 + 辐条，辐条窗透出底图静止暗井 -->
    <g :mask="`url(#${id('maskG1')})`">
      <g class="sg-g1">
        <g :transform="`translate(${G1.x} ${G1.y})`">
          <g v-for="deg in G1.spokes" :key="deg" :transform="`rotate(${deg})`">
            <path :d="spokePath(G1)" :fill="`url(#${id('spokeGold')})`" stroke="#2a1c09" stroke-width="0.9" stroke-linejoin="round" />
          </g>
          <path :d="rimPath(G1)" :fill="`url(#${id('rimBrass')})`" fill-rule="evenodd" stroke="#2b1d0a" stroke-width="0.7" stroke-linejoin="round" />
          <circle :r="G1.rInner + 0.8" fill="none" stroke="#ecd09d" stroke-width="0.8" opacity="0.42" />
          <circle r="21" :fill="`url(#${id('hubInner')})`" />
        </g>
      </g>
    </g>

    <!-- 上层 G2（中央）：遮罩已挖去 G1 圆盘，交界处透出下层正在转的 G1 -->
    <g :mask="`url(#${id('maskG2')})`">
      <g class="sg-g2">
        <g :transform="`translate(${G2.x} ${G2.y})`">
          <g v-for="deg in G2.spokes" :key="deg" :transform="`rotate(${deg})`">
            <path :d="spokePath(G2)" :fill="`url(#${id('spokeGold')})`" stroke="#2a1c09" stroke-width="1" stroke-linejoin="round" />
          </g>
          <path :d="rimPath(G2)" :fill="`url(#${id('rimBrass')})`" fill-rule="evenodd" stroke="#2b1d0a" stroke-width="0.7" stroke-linejoin="round" />
          <circle :r="G2.rInner + 1" fill="none" stroke="#ecd09d" stroke-width="0.9" opacity="0.42" />
          <circle r="25" :fill="`url(#${id('hubInner')})`" />
        </g>
      </g>
    </g>
  </g>
</template>

<style scoped>
.sg-g1,
.sg-g2 {
  transform-box: view-box;
  will-change: transform;
}
/* G1 逆时针 46.5517s/圈（与 G2 齿数比 116:60 反向啮合） */
.sg-g1 {
  transform-origin: 410px 392px;
  animation: sgG1Spin 46.5517s linear infinite;
}
@keyframes sgG1Spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(-360deg); }
}
/* G2 顺时针 90s/圈（4°/s） */
.sg-g2 {
  transform-origin: 505px 491px;
  animation: sgG2Spin 90s linear infinite;
}
@keyframes sgG2Spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .sg-g1,
  .sg-g2 {
    animation: none;
  }
}
</style>
