<script setup lang="ts">
/**
 * 画册模式阅览器（表盘 / 内容组件样式共用）：全屏杂志宣传页逐款翻阅。
 *
 * 定位：与「列表模式」互斥平级的阅览方式，翻到哪款即可直接「使用」，
 * 应用后停留画册继续翻（当前款标注「使用中」）。
 *
 * 版式对标高端腕表宣传广告：产品本体是绝对主角，文字只在专属文案区
 * （MagazineCopy），永不遮挡主视觉；两种版面变体由条目 promo 数据驱动：
 *   - split  ：左文案 / 右主视觉（参考奢侈品海报左右构图）；
 *   - center ：上主视觉 / 下居中文案（参考竖版海报三段构图）。
 * 每款可配专属金句 / 副标语 / 卖点 / 点缀色（PromoSpec，缺省兜底合成），
 * 翻页为方向感知的平滑横滑 + 交叉淡入。← → / 触屏横滑翻页，Enter 使用，Esc 退出。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { MarketEntry, MagazinePromo } from './types';
import MagazineCopy from './MagazineCopy.vue';

const props = defineProps<{
  /** 画册条目（与调用方「全部」同序，inUse 随选中值响应式更新） */
  entries: MarketEntry[];
  /** 起始页下标（一般定位到当前使用中款） */
  startIndex: number;
  /** 画册名（刊头右侧副题，如「表盘画册」） */
  title: string;
  /** 「使用」按钮文案（使用此表盘 / 使用此样式） */
  useLabel: string;
  /** 主视觉形态：fullbleed 满 bleed（表盘）；plate 画框（内容组件） */
  layout: 'fullbleed' | 'plate';
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'use', entry: MarketEntry): void;
}>();

const index = ref(Math.min(Math.max(props.startIndex, 0), Math.max(props.entries.length - 1, 0)));
const current = computed(() => props.entries[index.value] ?? props.entries[0]);
/** 页码（两位补零，杂志页码风格） */
const counter = computed(() => `${pad(index.value + 1)} / ${pad(props.entries.length)}`);
/** 转场方向：决定新页从哪侧滑入 */
const transitionName = ref<'mz-next' | 'mz-prev'>('mz-next');

/** 当前页宣传数据：条目 promo 缺省时以 label/summary 合成兜底 */
const promo = computed<MagazinePromo>(() => {
  const entry = current.value;
  const p = entry?.promo;
  return {
    latin: p?.latin ?? (entry?.key.split('/').pop() ?? '').toUpperCase(),
    tagline: p?.tagline ?? entry?.label ?? '',
    subTagline: p?.subTagline ?? (p?.tagline ? '' : (entry?.summary ?? '')),
    accent: p?.accent ?? '#c8a45d',
    layout: p?.layout ?? 'split',
    features: p?.features ?? [],
  };
});
/** 版面变体类与点缀色注入（--mz-accent 供文案区取用） */
const pageClass = computed(() => promo.value.layout);
const pageStyle = computed(() => ({ '--mz-accent': promo.value.accent }));

function pad(n: number): string {
  return String(Math.max(n, 0)).padStart(2, '0');
}
function prev(): void {
  if (props.entries.length < 2) return;
  transitionName.value = 'mz-prev';
  index.value = (index.value - 1 + props.entries.length) % props.entries.length;
}
function next(): void {
  if (props.entries.length < 2) return;
  transitionName.value = 'mz-next';
  index.value = (index.value + 1) % props.entries.length;
}
function jump(i: number): void {
  if (i === index.value) return;
  transitionName.value = i > index.value ? 'mz-next' : 'mz-prev';
  index.value = i;
}
function useCurrent(): void {
  const entry = current.value;
  if (entry && !entry.inUse) emit('use', entry);
}

function onKeydown(ev: KeyboardEvent): void {
  const handled = ['Escape', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(ev.key);
  if (!handled) return;
  // 捕获阶段拦截：避免底层 PrimeVue Dialog 同时响应 Esc 把整个市场关闭
  ev.stopPropagation();
  if (ev.key === 'Escape') emit('close');
  else if (ev.key === 'ArrowLeft') prev();
  else if (ev.key === 'ArrowRight') next();
  else useCurrent();
}

/** 触屏横滑翻页（平板场景）；横向位移足够且大于纵向时触发 */
let touchX = 0;
let touchY = 0;
function onTouchStart(ev: TouchEvent): void {
  const t = ev.touches[0];
  if (!t) return;
  touchX = t.clientX;
  touchY = t.clientY;
}
function onTouchEnd(ev: TouchEvent): void {
  const t = ev.changedTouches[0];
  if (!t) return;
  const dx = t.clientX - touchX;
  const dy = t.clientY - touchY;
  if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) next();
    else prev();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown, true));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown, true));
</script>

<template>
  <div
    class="magazine"
    role="dialog"
    :aria-label="title"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
  >
    <!-- 刊头：品牌 + 发丝分隔 + 画册名；右侧页码与退出 -->
    <header class="mz-masthead">
      <div class="mz-brand">
        <span class="mz-logo">SNOOZE PANEL</span>
        <span class="mz-rule-v" aria-hidden="true"></span>
        <span class="mz-title">{{ title }}</span>
      </div>
      <div class="mz-head-right">
        <span class="mz-counter">{{ counter }}</span>
        <button class="mz-x" aria-label="退出画册" @click="emit('close')">×</button>
      </div>
    </header>

    <!-- 页面舞台：方向感知的横滑 + 交叉淡入转场 -->
    <div class="mz-viewport">
      <Transition :name="transitionName">
        <section :key="current.key" class="mz-page" :class="pageClass" :style="pageStyle">
          <!-- 主视觉区：产品本体，任何文字不得进入 -->
          <div class="mz-hero">
            <div v-if="layout === 'plate'" class="mz-plate">
              <slot name="preview" :entry="current" />
            </div>
            <slot v-else name="preview" :entry="current" />
          </div>

          <!-- 文案区（独立组件，版面变体对齐由 promo.layout 驱动） -->
          <MagazineCopy
            :entry="current"
            :promo="promo"
            :no="pad(index + 1)"
            :use-label="useLabel"
            @use="useCurrent"
          />
        </section>
      </Transition>
    </div>

    <button v-if="entries.length > 1" class="mz-nav left" aria-label="上一款" @click="prev">‹</button>
    <button v-if="entries.length > 1" class="mz-nav right" aria-label="下一款" @click="next">›</button>

    <!-- 页点：点击跳页 -->
    <footer v-if="entries.length > 1" class="mz-dots">
      <button
        v-for="(e, i) in entries"
        :key="e.key"
        class="mz-dot"
        :class="{ active: i === index }"
        :aria-label="`第 ${i + 1} 页 ${e.label}`"
        @click="jump(i)"
      ></button>
    </footer>
  </div>
</template>

<style scoped>
/* ============ 氛围底：深空渐变 + 暗角，对标高端画册纸张外的「黑」 ============ */
.magazine {
  position: fixed;
  inset: 0;
  z-index: 100010;
  overflow: hidden;
  background:
    radial-gradient(120% 90% at 50% 0%, #131722 0%, #0a0d13 55%, #05070a 100%);
  color: #d8dcdf;
  user-select: none;
}

/* ============ 刊头 ============ */
.mz-masthead {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 32px;
  background: linear-gradient(180deg, rgba(5, 7, 10, 0.72), transparent);
  pointer-events: none;
}
.mz-masthead > * {
  pointer-events: auto;
}
.mz-brand {
  display: flex;
  align-items: center;
  gap: 16px;
}
.mz-logo {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.38em;
  color: #c8a45d;
}
.mz-rule-v {
  width: 1px;
  height: 16px;
  background: rgba(216, 220, 223, 0.28);
}
.mz-title {
  font-size: 12px;
  letter-spacing: 0.42em;
  color: rgba(216, 220, 223, 0.72);
}
.mz-head-right {
  display: flex;
  align-items: center;
  gap: 18px;
}
.mz-counter {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 13px;
  letter-spacing: 0.22em;
  color: rgba(216, 220, 223, 0.6);
  font-variant-numeric: tabular-nums;
}
.mz-x {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(216, 220, 223, 0.24);
  background: transparent;
  color: #d8dcdf;
  font-size: 19px;
  line-height: 1;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.mz-x:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(216, 220, 223, 0.5);
}

/* ============ 页面与转场 ============ */
.mz-viewport {
  position: absolute;
  inset: 0;
}
.mz-page {
  position: absolute;
  inset: 0;
  display: flex;
}
.mz-next-enter-active,
.mz-next-leave-active,
.mz-prev-enter-active,
.mz-prev-leave-active {
  transition: transform 0.45s cubic-bezier(0.33, 0.02, 0.18, 1), opacity 0.45s ease;
}
.mz-next-enter-from {
  transform: translateX(7%);
  opacity: 0;
}
.mz-next-leave-to {
  transform: translateX(-4%);
  opacity: 0;
}
.mz-prev-enter-from {
  transform: translateX(-7%);
  opacity: 0;
}
.mz-prev-leave-to {
  transform: translateX(4%);
  opacity: 0;
}

/* ============ 版面变体：split 左文案 / 右主视觉；center 上主视觉 / 下文案 ============ */
.mz-page.split {
  flex-direction: row;
}
.mz-page.split .mz-copy {
  order: 1;
  flex: 0 0 42%;
  justify-content: center;
}
.mz-page.split .mz-hero {
  order: 2;
  flex: 1 1 58%;
}
.mz-page.center {
  flex-direction: column;
}
.mz-page.center .mz-hero {
  flex: 1 1 auto;
  min-height: 0;
  padding-top: 64px;
}
.mz-page.center .mz-copy {
  flex: 0 0 auto;
}

/* ============ 主视觉区 ============ */
.mz-hero {
  position: relative;
  min-width: 0;
}
/* plate：居中大画框（内容组件），四周留杂志留白 */
.mz-plate {
  position: absolute;
  inset: 4% 5%;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(216, 220, 223, 0.14);
  box-shadow:
    0 34px 90px rgba(0, 0, 0, 0.62),
    0 0 0 10px rgba(255, 255, 255, 0.025);
}

/* ============ 翻页箭头与页点（全局刊铬，不参与单页版面） ============ */
.mz-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 3;
  width: 54px;
  height: 96px;
  border: none;
  background: transparent;
  color: rgba(216, 220, 223, 0.4);
  font-size: 46px;
  font-weight: 100;
  cursor: pointer;
  transition: color 0.2s ease;
}
.mz-nav:hover {
  color: #eef1f4;
}
.mz-nav.left { left: 18px; }
.mz-nav.right { right: 18px; }
.mz-dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 20px;
  z-index: 3;
  display: flex;
  justify-content: center;
  gap: 10px;
}
.mz-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  border: none;
  padding: 0;
  background: rgba(216, 220, 223, 0.26);
  cursor: pointer;
  transition: background 0.2s ease, transform 0.2s ease;
}
.mz-dot:hover {
  background: rgba(216, 220, 223, 0.6);
}
.mz-dot.active {
  background: #c8a45d;
  transform: scale(1.5);
}

/* 窄屏 / 竖屏：统一堆叠为上主视觉下文案 */
@media (max-width: 900px), (orientation: portrait) {
  .mz-page.split {
    flex-direction: column;
  }
  .mz-page.split .mz-hero {
    order: 1;
    flex: 1 1 auto;
    min-height: 0;
    padding-top: 60px;
  }
  .mz-page.split .mz-copy {
    order: 2;
    flex: 0 0 auto;
  }
  .mz-masthead { padding: 16px 18px; }
  .mz-title { display: none; }
  .mz-nav { width: 40px; font-size: 34px; }
}
</style>
