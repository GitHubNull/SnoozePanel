<script setup lang="ts">
/**
 * 画册组件主视觉舞台：在画框（plate）内渲染内容组件样式。
 * 与表盘舞台同策：渲染后实测组件根元素的包围盒，对整体施加 transform
 * 放大到「恰好装进区域 82%」——组件内部 clamp 上限不再限制画册观感，
 * DOM/SVG 文本经 transform 缩放仍保持矢量清晰。首帧测量前隐藏防跳变。
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import WidgetPreview from '@/ui/components/WidgetPreview.vue';

const props = withDefaults(
  defineProps<{
    /** 组件类型 id：calendar / date / lunar / weather / text */
    type: string;
    /** 样式 id */
    style: string;
    /** 主题（预览配色） */
    theme: 'midnight' | 'paper';
    /** 缩放微调系数（默认 1） */
    heroZoom?: number;
  }>(),
  { heroZoom: 1 },
);

const root = ref<HTMLElement | null>(null);
const scale = ref(1);
/** 首帧测量完成前隐藏，防止「先小后大」的视觉跳变 */
const ready = ref(false);

/** 实测组件根元素当前尺寸，按区域 82% 目标反推整体缩放 */
function recompute(): void {
  const el = root.value;
  if (!el) return;
  const w = el.clientWidth || 1;
  const h = el.clientHeight || 1;
  const widget = el.querySelector('.stage')?.firstElementChild;
  const rect = widget?.getBoundingClientRect();
  if (rect && rect.width > 0 && rect.height > 0) {
    const fit = Math.min((0.82 * w) / rect.width, (0.82 * h) / rect.height);
    scale.value = Number((scale.value * fit * props.heroZoom).toFixed(3));
  }
  ready.value = true;
}

let observer: ResizeObserver | null = null;
onMounted(async () => {
  await nextTick();
  recompute();
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(recompute);
    if (root.value) observer.observe(root.value);
  }
  window.addEventListener('resize', recompute);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', recompute);
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>

<template>
  <div ref="root" class="magazine-widget-stage" :class="{ ready }">
    <div class="zoom" :style="{ transform: `scale(${scale})` }">
      <WidgetPreview :type="type" :style="style" :theme="theme" />
    </div>
  </div>
</template>

<style scoped>
.magazine-widget-stage {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.magazine-widget-stage.ready {
  opacity: 1;
}
.zoom {
  position: absolute;
  inset: 0;
  transform-origin: center center;
}
</style>
