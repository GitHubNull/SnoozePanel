<script setup lang="ts">
/**
 * 表盘全屏查看器：整屏渲染单款表盘（真实时间走动），支持翻页与缩放。
 *
 * 入口：表盘市场详情页「全屏查看」。左右箭头按钮 / 方向键切换上/下一款，
 * + / − 按钮缩放（默认按视口适配铺满），Esc 或 × 退出。
 * 渲染与屏保同源（FacePreview），所见即屏保效果。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import FacePreview from '@/ui/components/FacePreview.vue';

const props = defineProps<{
  /** 表盘清单（与「全部」Tab 同序） */
  faces: { id: string; label: string }[];
  /** 起始表盘下标 */
  startIndex: number;
  /** 主题（预览配色） */
  theme: 'midnight' | 'paper';
  /** 是否显示秒 */
  seconds: boolean;
  /** 是否 24 小时制 */
  hour24: boolean;
}>();

const emit = defineEmits<{ (e: 'close'): void }>();

const index = ref(props.startIndex);
const current = computed(() => props.faces[index.value] ?? props.faces[0]);
const counter = computed(() => `${index.value + 1} / ${props.faces.length}`);

/** 视口适配缩放：让表盘（最大 52vmin，上限 520px）铺满短边的 94% */
const fitZoom = ref(1);
/** 用户在适配基础上再缩放的倍率（0.5×–4×） */
const factor = ref(1);
const zoom = computed(() => Number((fitZoom.value * factor.value).toFixed(3)));

function recompute(): void {
  const vmin = Math.min(window.innerWidth || 1, window.innerHeight || 1);
  const facePx = Math.min(520, 0.52 * vmin);
  fitZoom.value = (vmin * 0.94) / facePx;
}

function prev(): void {
  index.value = (index.value - 1 + props.faces.length) % props.faces.length;
}
function next(): void {
  index.value = (index.value + 1) % props.faces.length;
}
function zoomIn(): void {
  factor.value = Math.min(4, factor.value * 1.25);
}
function zoomOut(): void {
  factor.value = Math.max(0.5, factor.value / 1.25);
}

function onKeydown(ev: KeyboardEvent): void {
  if (ev.key === 'Escape') emit('close');
  else if (ev.key === 'ArrowLeft') prev();
  else if (ev.key === 'ArrowRight') next();
}

onMounted(() => {
  recompute();
  window.addEventListener('resize', recompute);
  window.addEventListener('keydown', onKeydown);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', recompute);
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="fs-viewer" role="dialog" aria-label="表盘全屏查看">
    <div class="fs-head">
      <span class="fs-title">{{ current.label }}</span>
      <span class="fs-counter">{{ counter }}</span>
      <div class="fs-actions">
        <button class="fs-btn" aria-label="缩小" @click="zoomOut">−</button>
        <button class="fs-btn" aria-label="放大" @click="zoomIn">＋</button>
        <button class="fs-btn close" aria-label="退出全屏" @click="emit('close')">×</button>
      </div>
    </div>

    <button class="fs-nav left" aria-label="上一款" @click="prev">‹</button>
    <div class="fs-stage">
      <FacePreview
        :key="current.id"
        :face-id="current.id"
        :theme="theme"
        :seconds="seconds"
        :hour24="hour24"
        :show-background="false"
        :zoom="zoom"
      />
    </div>
    <button class="fs-nav right" aria-label="下一款" @click="next">›</button>

    <div class="fs-tip">← → 切换表盘 · ＋ − 缩放 · Esc 退出</div>
  </div>
</template>

<style scoped>
.fs-viewer {
  position: fixed;
  inset: 0;
  z-index: 100010;
  background: #0b0e13;
  display: flex;
  align-items: center;
  justify-content: center;
}
.fs-head {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  z-index: 2;
}
.fs-title {
  font-size: 17px;
  font-weight: 700;
  color: #d8dcdf;
}
.fs-counter {
  font-size: 12px;
  color: #98a0a6;
}
.fs-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
}
.fs-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid #3a4148;
  background: rgba(255, 255, 255, 0.06);
  color: #d8dcdf;
  font-size: 18px;
  cursor: pointer;
}
.fs-btn:hover {
  background: rgba(255, 255, 255, 0.14);
}
.fs-stage {
  width: 100%;
  height: 100%;
}
.fs-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  width: 48px;
  height: 72px;
  border: none;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  color: #d8dcdf;
  font-size: 34px;
  cursor: pointer;
}
.fs-nav:hover {
  background: rgba(255, 255, 255, 0.16);
}
.fs-nav.left { left: 16px; }
.fs-nav.right { right: 16px; }
.fs-tip {
  position: absolute;
  bottom: 14px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 12px;
  color: #6a7480;
  pointer-events: none;
}
</style>
