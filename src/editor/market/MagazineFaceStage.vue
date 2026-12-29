<script setup lang="ts">
/**
 * 画册表盘主视觉舞台：在指定版面区域内渲染表盘（满 bleed 预览）。
 * 文字区与主视觉区由 MagazineViewer 的版面系统分隔，互不遮挡。
 *
 * 缩放策略：渲染后实测表盘根元素的屏幕包围盒，把缩放调整到「恰好装进
 * 区域短边 85%」——不依赖任何表盘尺寸的预设估计，新增表盘零适配。
 * heroZoom 可按款微调（>1 放大 / <1 缩小）。首帧测量前以透明度隐藏，避免跳变。
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import FacePreview from '@/ui/components/FacePreview.vue';

const props = withDefaults(
  defineProps<{
    /** 表盘 id */
    faceId: string;
    /** 主题（预览配色） */
    theme: 'midnight' | 'paper';
    /** 是否显示秒 */
    seconds?: boolean;
    /** 是否 24 小时制 */
    hour24?: boolean;
    /** 缩放微调系数（默认 1） */
    heroZoom?: number;
  }>(),
  { seconds: true, hour24: true, heroZoom: 1 },
);

const root = ref<HTMLElement | null>(null);
const zoom = ref(1);
/** 首帧测量完成前隐藏，防止「先小后大」的视觉跳变 */
const ready = ref(false);

/** 实测表盘当前屏幕尺寸，按区域 85% 目标反推缩放（线性比例一次到位） */
function recompute(): void {
  const el = root.value;
  if (!el) return;
  const w = el.clientWidth || 1;
  const h = el.clientHeight || 1;
  const face = el.querySelector('.stage')?.firstElementChild;
  const rect = face?.getBoundingClientRect();
  if (rect && rect.width > 0 && rect.height > 0) {
    const fit = Math.min((0.85 * w) / rect.width, (0.85 * h) / rect.height);
    zoom.value = Number((zoom.value * fit * props.heroZoom).toFixed(3));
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
  <div ref="root" class="magazine-face-stage" :class="{ ready }">
    <FacePreview
      :face-id="faceId"
      :theme="theme"
      :seconds="seconds"
      :hour24="hour24"
      :show-background="false"
      :zoom="zoom"
    />
  </div>
</template>

<style scoped>
.magazine-face-stage {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.magazine-face-stage.ready {
  opacity: 1;
}
</style>
