<script setup lang="ts">
/**
 * 方形经典 6 点位小秒盘层（叠加在底图内凹唱片纹空白小圆盘之上，圆心/半径像素实测传入）。
 * 细腻哑光古铜圆面遮盖过细底纹 → 60 格秒刻度 + 6 个正立宽距数字（60/10/20/30/40/50）+ SECONDS 铭文
 * + 蓝钢小秒针（与主时间秒数同步，clockHands(now).second）。
 * 全部金属渐变用于非零宽 path；指针投影为偏移实色剪影，零滤镜防残影。
 */
import { computed, useId } from 'vue';
import { clockHands } from '@/core/clock';

const props = defineProps<{ cx: number; cy: number; r: number; now: Date }>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const secAngle = computed(() => clockHands(props.now).second);

const ticks = computed(() => {
  const rInMin = props.r * 0.87;
  const rInMaj = props.r * 0.82;
  const rOut = props.r * 0.94;
  return Array.from({ length: 60 }, (_, i) => {
    const a = ((i * 6 - 90) * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? rInMaj : rInMin;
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

const nums = computed(() =>
  ['60', '10', '20', '30', '40', '50'].map((text, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180;
    return { text, x: props.cx + props.r * 0.68 * Math.cos(a), y: props.cy + props.r * 0.68 * Math.sin(a) };
  }),
);

const needleD = computed(() => {
  const { cx, cy, r } = props;
  const tip = cy - r * 0.78;
  const tail = cy + r * 0.27;
  const hw = r * 0.032;
  return `M${cx},${tip} L${cx + hw},${cy} L${cx + hw * 0.6},${tail} L${cx - hw * 0.6},${tail} L${cx - hw},${cy} Z`;
});
</script>

<template>
  <g class="sub-seconds">
    <defs>
      <radialGradient :id="id('face')" cx="0.46" cy="0.42" r="0.62">
        <stop offset="0%" stop-color="#cfa17f" />
        <stop offset="58%" stop-color="#c08d6b" />
        <stop offset="90%" stop-color="#ab7656" />
        <stop offset="100%" stop-color="#925f44" />
      </radialGradient>
      <linearGradient :id="id('handBlue')" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0f2468" />
        <stop offset="50%" stop-color="#3b63bd" />
        <stop offset="100%" stop-color="#142f82" />
      </linearGradient>
      <radialGradient :id="id('hub')" cx="0.35" cy="0.3" r="0.72">
        <stop offset="0%" stop-color="#fbe4cb" />
        <stop offset="60%" stop-color="#c98b63" />
        <stop offset="100%" stop-color="#5d311d" />
      </radialGradient>
    </defs>

    <!-- 平滑内盘面（嵌在原玫瑰金子盘内沿内） -->
    <circle :cx="cx" :cy="cy" :r="r" :fill="`url(#${id('face')})`" />
    <circle :cx="cx" :cy="cy" :r="r - 1.2" fill="none" stroke="#5c331f" stroke-width="1.1" opacity="0.45" />
    <circle :cx="cx" :cy="cy" :r="r - 2.5" fill="none" stroke="#f7d6bc" stroke-width="0.7" opacity="0.4" />

    <!-- 刻度与正立数字（静态印刷层，轻微油墨渗化） -->
    <g :filter="`url(#${id('ink')})`">
      <circle :cx="cx" :cy="cy" :r="r * 0.95" fill="none" stroke="#5b341d" stroke-width="0.8" opacity="0.55" />
      <line
        v-for="t in ticks" :key="t.deg"
        :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2"
        stroke="#2e160a" :stroke-width="t.major ? r * 0.017 : r * 0.0085" stroke-linecap="round" :opacity="t.major ? 0.95 : 0.72"
      />
      <text
        v-for="n in nums" :key="n.text"
        :x="n.x" :y="n.y" :font-size="r * 0.165" fill="#2e160a"
        class="ss-num" text-anchor="middle" dominant-baseline="central"
      >{{ n.text }}</text>
      <text :x="cx" :y="cy + r * 0.43" :font-size="r * 0.072" fill="#5b341d" class="ss-label" text-anchor="middle" dominant-baseline="central">SECONDS</text>
    </g>
    <defs>
      <filter :id="id('ink')" x="-5%" y="-5%" width="110%" height="110%">
        <feGaussianBlur stdDeviation="0.45" />
      </filter>
    </defs>

    <!-- 小秒针（蓝钢，偏移实色影） -->
    <g :transform="`rotate(${secAngle} ${cx} ${cy})`">
      <path :d="needleD" fill="#000000" opacity="0.25" transform="translate(1.5 2.5)" />
      <path :d="needleD" :fill="`url(#${id('handBlue')})`" stroke="#0d1d50" stroke-width="0.7" stroke-linejoin="round" />
      <circle :cx="cx" :cy="cy + r * 0.21" :r="r * 0.038" fill="none" stroke="#1d409c" :stroke-width="r * 0.02" />
    </g>
    <circle :cx="cx" :cy="cy" :r="r * 0.062" :fill="`url(#${id('hub')})`" stroke="#3d2012" stroke-width="0.8" />
    <circle :cx="cx" :cy="cy" :r="r * 0.022" fill="#5a0d38" />
  </g>
</template>

<style scoped>
.ss-num { font-family: 'Times New Roman', Georgia, serif; font-weight: 700; }
.ss-label { font-family: 'Arial', 'Helvetica Neue', sans-serif; font-weight: 700; letter-spacing: 0.14em; }
</style>
