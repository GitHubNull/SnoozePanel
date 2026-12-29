<script setup lang="ts">
/**
 * 机械计时码表子表盘动态层（叠加在底图空白内凹子盘之上，底图圆心与半径像素实测后传入）。
 *
 * 两类标准计时读盘（间距大、正立易读、零文字重叠）：
 * - mode="seconds"：60 秒小秒盘（SECONDS），小秒针角度与主秒针一致（clockHands(now).second）。
 * - mode="minutes"：60 分钟计时盘（MINUTES），1 小时 60 分钟一圈，针角与主分针一致（clockHands(now).minute）。
 * 刻度 60 格（逢 5 加粗）+ 6 个正立数字（60/10/20/30/40/50）置于 0.63R 环（相邻弦距充裕，不碰外环刻度）。
 * 所有指针用非零宽 <path> 渐变填充（禁止 <line> 渐变描边零宽 bbox 不绘制坑），零 SVG 滤镜防残影。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{
  /** 底图实测子盘圆心 x / y 与凹盘外半径 r（1024 画布单位） */
  cx: number;
  cy: number;
  r: number;
  mode: 'seconds' | 'minutes';
  now: Date;
  /** 印刷墨色（按底图子盘明暗自适应深墨或浅金墨） */
  ink: string;
  inkSoft: string;
  /** 指针金属渐变（深/亮蓝钢或玫瑰金） */
  handFill: string;
  handEdge: string;
}>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const labelText = computed(() => (props.mode === 'seconds' ? 'SECONDS' : 'MINUTES'));
const angle = computed(() => (props.mode === 'seconds' ? clockHands(props.now).second : clockHands(props.now).minute));

// 60 格刻度线坐标（静态数组在 computed 中按 r 一次性算好）
const ticks = computed(() => {
  const rInMinor = props.r * 0.87;
  const rInMajor = props.r * 0.82;
  const rOut = props.r * 0.94;
  return Array.from({ length: 60 }, (_, i) => {
    const a = ((i * 6 - 90) * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? rInMajor : rInMinor;
    return {
      deg: i * 6,
      major,
      x1: props.cx + r1 * Math.cos(a),
      y1: props.cy + r1 * Math.sin(a),
      x2: props.cx + rOut * Math.cos(a),
      y2: props.cy + rOut * Math.sin(a),
    };
  });
});

// 6 个正立数字环（0.68R 半径，上下左右均正立可读；径向外沿 0.75R 不碰 0.82R 刻度内端）
const nums = computed(() =>
  ['60', '10', '20', '30', '40', '50'].map((text, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180;
    return {
      text,
      x: props.cx + props.r * 0.68 * Math.cos(a),
      y: props.cy + props.r * 0.68 * Math.sin(a),
    };
  }),
);

/** 细长三角针（局部中心 (cx,cy)，沿 -Y 向上，非零宽包围盒） */
const needleD = computed(() => {
  const { cx, cy, r } = props;
  const tip = cy - r * 0.79;
  const tail = cy + r * 0.28;
  const hw = Math.max(1.8, r * 0.032);
  return `M${cx},${tip} L${cx + hw},${cy} L${cx + hw * 0.6},${tail} L${cx - hw * 0.6},${tail} L${cx - hw},${cy} Z`;
});

const tailRingY = computed(() => props.cy + props.r * 0.22);
</script>

<template>
  <g class="chrono-subdial">
    <defs>
      <!-- 细腻香槟古铜拉丝内盘面（遮盖原图过细唱片纹以保证印刷清晰，保留金属暖调） -->
      <radialGradient :id="id('satinFace')" cx="0.46" cy="0.42" r="0.62">
        <stop offset="0%" stop-color="#cfa17f" />
        <stop offset="55%" stop-color="#c18f6e" />
        <stop offset="88%" stop-color="#b07b5b" />
        <stop offset="100%" stop-color="#966349" />
      </radialGradient>
      <radialGradient :id="id('cap')" cx="0.36" cy="0.3" r="0.72">
        <stop offset="0%" stop-color="#fff0d8" />
        <stop offset="55%" stop-color="#c98a62" />
        <stop offset="100%" stop-color="#5d301c" />
      </radialGradient>
    </defs>

    <!-- 内盘面平滑表盘层（半径 r 落在原玫瑰金子盘内圈唇边内，嵌合成一体） -->
    <circle :cx="cx" :cy="cy" :r="r" :fill="`url(#${id('satinFace')})`" />
    <circle :cx="cx" :cy="cy" :r="r - 1.2" fill="none" stroke="#5c331f" stroke-width="1.2" opacity="0.45" />
    <circle :cx="cx" :cy="cy" :r="r - 2.6" fill="none" stroke="#f7d6bc" stroke-width="0.8" opacity="0.4" />

    <!-- 外圈细印刷环 + 刻度 -->
    <circle :cx="cx" :cy="cy" :r="r * 0.95" fill="none" :stroke="inkSoft" :stroke-width="r * 0.008" opacity="0.55" />
    <line
      v-for="t in ticks" :key="t.deg"
      :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
      :stroke="ink" :stroke-width="t.major ? r * 0.016 : r * 0.008"
      :stroke-linecap="'round'" :opacity="t.major ? 0.95 : 0.7"
    />

    <!-- 正立数字 + 功能铭文（字号与 r 成比例，确保不与相邻数字或刻度重叠） -->
    <text
      v-for="n in nums" :key="n.text"
      :x="n.x" :y="n.y" class="sd-num"
      :font-size="r * 0.165" :fill="ink"
      text-anchor="middle" dominant-baseline="central"
    >{{ n.text }}</text>
    <text
      :x="cx" :y="cy + r * 0.42" class="sd-label"
      :font-size="r * 0.072" :fill="inkSoft"
      text-anchor="middle" dominant-baseline="central"
    >{{ labelText }}</text>

    <!-- 小指针（绕自身子盘圆心转动，轴帽固定） -->
    <g :transform="`rotate(${angle} ${cx} ${cy})`">
      <path :d="needleD" fill="#000000" opacity="0.24" transform="translate(2 3)" />
      <path :d="needleD" :fill="handFill" :stroke="handEdge" :stroke-width="Math.max(0.8, r * 0.008)" stroke-linejoin="round" />
      <circle :cx="cx" :cy="tailRingY" :r="r * 0.038" fill="none" :stroke="handFill" :stroke-width="r * 0.022" />
    </g>
    <circle :cx="cx" :cy="cy" :r="r * 0.062" :fill="`url(#${id('cap')})`" :stroke="handEdge" :stroke-width="r * 0.008" />
    <circle :cx="cx" :cy="cy" :r="r * 0.024" fill="#2b1812" />
  </g>
</template>

<style scoped>
.sd-num {
  font-family: 'Times New Roman', Georgia, serif;
  font-weight: 700;
}
.sd-label {
  font-family: 'Arial', 'Helvetica Neue', sans-serif;
  font-weight: 700;
  letter-spacing: 0.16em;
}
</style>
