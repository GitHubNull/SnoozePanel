<script setup lang="ts">
/**
 * 真楷书字形 + 按笔顺逐笔书写揭示的墨水字组组件（HH 或 MM 独立组，约 3 秒写定）。
 *
 * 字形来源：kaiGlyphs.ts（AI 毛笔欧/颜体楷书数字经矢量化得到的真实楷书轮廓，保留顿笔/燕尾/提按）。
 * 书写机制：每个字槽一个总 SVG <mask>——遮罩内放该字按笔顺排列的多条「笔刷中轴白粗线」：
 *           第 i 笔在自己的 delay/dur 时间窗内做 stroke-dashoffset 1000→0 推进，且 fill-mode: both 写完恒为 0，
 *           因此先写好的笔在遮罩里保持常亮，正在写的笔继续往前走，像毛笔在宣纸上把真实楷字一笔笔刷写出来。
 *           遮罩内挂小半径模糊滤镜使笔尖推进边缘呈湿润洇纸过渡，而非生硬圆盖切痕。
 * 时序与稳定：组内按左字→右字、字内严格笔顺数组依次书写（约 2.5s 写完），末段与宣纸侵染稳定层叠合，
 *             约 3.1s 定时卸载书写遮罩层；旧字前 0.85s 纯透明度柔和淡去。定时器在 unmount/连续变更时清理。
 */
import { computed, onBeforeUnmount, ref, watch, useId } from 'vue';
import { kaiGlyphOf, type KaiStrokeBrush } from './kaiGlyphs';

// 字形由 upem 缩放至 REF 高约 55u，显示倍率放大 1.28 倍使实际字高约 130u（与原视觉高度一致）
const GLYPH_DISPLAY_SCALE = 1.28;

const props = withDefaults(defineProps<{
  text: string;
  cx?: number;
  cy?: number;
  fontSize?: number;
}>(), {
  cx: 500,
  cy: 514,
  fontSize: 184,
});

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

interface SlotLayout {
  x: number;
  outlineD: string;
  strokes: KaiStrokeBrush[];
}

function buildLayout(str: string): SlotLayout[] {
  const glyphs = [...str].map((c) => kaiGlyphOf(c));
  const total = glyphs.reduce((acc, g) => acc + g.advance, 0);
  let cursor = -total / 2;
  return glyphs.map((g) => {
    const x = cursor + g.advance / 2;
    cursor += g.advance;
    return { x, outlineD: g.outlineD, strokes: g.strokes };
  });
}

interface MaskBrush {
  key: string;
  slotIdx: number;
  centerlineD: string;
  width: number;
  delay: string;
  dur: string;
}

const WRITE_BUDGET = 2.35;
const START_T = 0.28;

const layout = computed(() => buildLayout(props.text));
const prevLayout = computed(() => buildLayout(previousText.value));
const groupTransform = computed(() => `translate(${props.cx} ${props.cy}) scale(${(props.fontSize / 100) * GLYPH_DISPLAY_SCALE})`);

const maskBrushes = computed<MaskBrush[]>(() => {
  const raw: { slotIdx: number; d: string; w: number; delay: number; dur: number }[] = [];
  let cursor = START_T;
  layout.value.forEach((slot, slotIdx) => {
    slot.strokes.forEach((st) => {
      const dur = st.duration ?? 0.62;
      raw.push({ slotIdx, d: st.centerlineD, w: st.width, delay: cursor, dur });
      cursor += dur * 0.9;
    });
  });
  const end = raw.length ? Math.max(...raw.map((r) => r.delay + r.dur)) : START_T + WRITE_BUDGET;
  const scale = WRITE_BUDGET / Math.max(0.2, end - START_T);
  return raw.map((r, i) => ({
    key: `${i}-${r.slotIdx}`,
    slotIdx: r.slotIdx,
    centerlineD: r.d,
    width: r.w,
    delay: `${(START_T + (r.delay - START_T) * scale).toFixed(3)}s`,
    dur: `${(r.dur * scale).toFixed(3)}s`,
  }));
});

const inkAnimating = ref(true);
const previousText = ref('');
const animKey = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;

function scheduleEnd() {
  if (timer !== undefined) clearTimeout(timer);
  timer = setTimeout(() => {
    inkAnimating.value = false;
    timer = undefined;
  }, 3120);
}
scheduleEnd();

watch(() => props.text, (next, prev) => {
  if (next === prev) return;
  previousText.value = prev;
  animKey.value += 1;
  inkAnimating.value = true;
  scheduleEnd();
});

onBeforeUnmount(() => {
  if (timer !== undefined) clearTimeout(timer);
});
</script>

<template>
  <g class="ink-time-root">
    <defs>
      <radialGradient :id="id('bloom')" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#162a1e" stop-opacity="0.4" />
        <stop offset="45%" stop-color="#274433" stop-opacity="0.18" />
        <stop offset="85%" stop-color="#4f6f5c" stop-opacity="0.04" />
        <stop offset="100%" stop-color="#4f6f5c" stop-opacity="0" />
      </radialGradient>
      <!-- 稳定楷书侵染毛边滤镜（REF 100 局部区域，仅分钟翻字重算） -->
      <filter :id="id('inkBleed')" filterUnits="userSpaceOnUse" x="-80" y="-50" width="160" height="100">
        <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves="3" seed="5" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.3" xChannelSelector="R" yChannelSelector="G" result="edge" />
        <feGaussianBlur in="edge" stdDeviation="0.16" />
      </filter>
      <!-- 笔尖推进边缘柔湿滤镜（仅作用遮罩内容，让墨顺着笔锋洇开无硬切边） -->
      <filter :id="id('maskSoft')" filterUnits="userSpaceOnUse" x="-50" y="-52" width="100" height="104">
        <feGaussianBlur stdDeviation="1.35" />
      </filter>
      <!-- 每字一个总遮罩：含按笔顺逐笔书写的笔刷白线（写完保持白色） -->
      <mask
        v-for="(slot, si) in layout" :id="id(`km-${si}-${animKey}`)" :key="`m-${si}`"
        maskUnits="userSpaceOnUse" x="-42" y="-50" width="84" height="104"
      >
        <g :filter="`url(#${id('maskSoft')})`">
          <path
            v-for="b in maskBrushes.filter((it) => it.slotIdx === si)" :key="b.key"
            :d="b.centerlineD" pathLength="1000" class="kai-mask-line"
            :stroke-width="b.width"
            :style="{ animationDelay: b.delay, animationDuration: b.dur }"
            fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round"
          />
        </g>
      </mask>
    </defs>

    <!-- 1. 稳定真楷书侵染层 -->
    <g :key="`steady-${animKey}`" class="ink-steady" :class="{ 'ink-steady-enter': inkAnimating }">
      <ellipse :cx="cx - 42" :cy="cy + 4" :rx="fontSize * 0.48" :ry="fontSize * 0.36" :fill="`url(#${id('bloom')})`" opacity="0.14" />
      <ellipse :cx="cx + 44" :cy="cy - 4" :rx="fontSize * 0.48" :ry="fontSize * 0.35" :fill="`url(#${id('bloom')})`" opacity="0.13" />
      <g :transform="groupTransform">
        <g v-for="(slot, i) in layout" :key="i" :transform="`translate(${slot.x} 0)`">
          <path :d="slot.outlineD" fill="#141c17" fill-opacity="0.12" stroke="#253d2e" stroke-width="0.8" stroke-opacity="0.1" stroke-linejoin="round" />
          <g :filter="`url(#${id('inkBleed')})`">
            <path :d="slot.outlineD" class="kai-steady-outline" fill="#141c17" fill-rule="evenodd" />
          </g>
        </g>
      </g>
    </g>

    <!-- 2. 按笔顺揭示书写层（定时卸载） -->
    <g v-if="inkAnimating" :key="`anim-${animKey}`" class="ink-transient" aria-hidden="true">
      <g :transform="groupTransform">
        <g v-for="(slot, i) in prevLayout" :key="`o${i}`" :transform="`translate(${slot.x} 0)`" class="ink-old-fade">
          <path :d="slot.outlineD" fill="#141c17" fill-rule="evenodd" />
        </g>
        <g v-for="(slot, i) in layout" :key="`w${i}`" :transform="`translate(${slot.x} 0)`">
          <g :mask="`url(#${id(`km-${i}-${animKey}`)})`" class="kai-write-layer">
            <path :d="slot.outlineD" class="kai-write-outline" fill="#141c17" fill-rule="evenodd" stroke="#1c2f24" stroke-width="0.35" stroke-linejoin="round" />
          </g>
        </g>
      </g>
    </g>
  </g>
</template>

<style scoped>
.ink-steady-enter {
  animation: inkSteadyIn 3.1s ease-out forwards;
}
@keyframes inkSteadyIn {
  0%, 66% { opacity: 0; }
  100% { opacity: 1; }
}

.ink-old-fade {
  animation: inkOldFade 0.85s ease-out forwards;
}
@keyframes inkOldFade {
  from { opacity: 0.95; }
  to { opacity: 0; }
}

/* 笔刷中轴白线：dasharray 在 CSS 内，写完停在 0 常亮于遮罩中 */
.kai-mask-line {
  stroke-dasharray: 1000;
  stroke-dashoffset: 1000;
  animation-name: kaiWriteBrush;
  animation-timing-function: cubic-bezier(0.38, 0.06, 0.3, 1);
  animation-fill-mode: both;
}
@keyframes kaiWriteBrush {
  from { stroke-dashoffset: 1000; }
  to { stroke-dashoffset: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .kai-mask-line { animation: none; stroke-dashoffset: 0; }
  .ink-steady-enter { animation: none; }
  .ink-old-fade { animation: none; opacity: 0; }
}
</style>
