<script setup lang="ts">
/**
 * 画册页文案区：序号眉行 / 拉丁大字 / 品名 / 发丝线 / 金句 / 副标语 / 卖点 / 使用按钮。
 * 版面变体（split 左对齐 / center 居中）由 promo.layout 驱动，窄屏统一居中堆叠。
 * 文案区与主视觉区由 MagazineViewer 版面系统分隔，永不进入产品区域。
 */
import type { MarketEntry, MagazinePromo } from './types';

const props = defineProps<{
  /** 当前条目（品名 / 来源 / 使用中状态） */
  entry: MarketEntry;
  /** 归一化宣传数据（金句 / 点缀色 / 版面 / 卖点） */
  promo: MagazinePromo;
  /** 页码（两位补零） */
  no: string;
  /** 「使用」按钮文案 */
  useLabel: string;
}>();

const emit = defineEmits<{ (e: 'use'): void }>();

function onUse(): void {
  if (!props.entry.inUse) emit('use');
}
</script>

<template>
  <div class="mz-copy" :class="promo.layout">
    <div class="mz-eyebrow">
      No. {{ no }}
      <template v-if="entry.kindLabel"> · {{ entry.kindLabel }}</template>
      · {{ entry.source === 'builtin' ? '系统内置' : '第三方' }}
      <template v-if="entry.version"> · v{{ entry.version }}</template>
    </div>
    <div class="mz-latin">{{ promo.latin }}</div>
    <h2 class="mz-name">{{ entry.label }}</h2>
    <div class="mz-rule" aria-hidden="true"></div>
    <p class="mz-tagline">{{ promo.tagline }}</p>
    <p v-if="promo.subTagline" class="mz-sub">{{ promo.subTagline }}</p>
    <ul v-if="promo.features.length" class="mz-features">
      <li v-for="f in promo.features" :key="f">{{ f }}</li>
    </ul>
    <button class="mz-use" :class="{ 'in-use': entry.inUse }" @click="onUse">
      {{ entry.inUse ? '✓ 使用中' : useLabel }}
    </button>
  </div>
</template>

<style scoped>
.mz-copy {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
/* split：左对齐竖向居中（左文案 / 右主视觉） */
.mz-copy.split {
  justify-content: center;
  align-items: flex-start;
  padding: 14vh 4vw 14vh 5vw;
  text-align: left;
}
/* center：居中对齐（上主视觉 / 下文案），底部为页点让位 */
.mz-copy.center {
  align-items: center;
  padding: 8px 24px 64px;
  text-align: center;
}
.mz-eyebrow {
  font-size: 12px;
  letter-spacing: 0.3em;
  color: var(--mz-accent, #c8a45d);
  font-variant-numeric: tabular-nums;
}
.mz-latin {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(26px, 3.4vmin, 48px);
  letter-spacing: 0.3em;
  color: rgba(216, 220, 223, 0.34);
  white-space: nowrap;
}
.mz-name {
  margin: 0;
  font-family: Georgia, 'Times New Roman', 'Songti SC', 'STSong', 'SimSun', serif;
  font-size: clamp(30px, 4.6vmin, 48px);
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #eef1f4;
}
.mz-rule {
  width: 72px;
  height: 1px;
  background: var(--mz-accent, #c8a45d);
  opacity: 0.75;
}
.mz-copy.center .mz-rule {
  margin: 0 auto;
}
.mz-tagline {
  margin: 0;
  font-family: Georgia, 'Times New Roman', 'Songti SC', 'STSong', 'SimSun', serif;
  font-size: clamp(17px, 2.4vmin, 24px);
  letter-spacing: 0.12em;
  color: var(--mz-accent, #c8a45d);
}
.mz-sub {
  margin: 0;
  font-size: 13px;
  letter-spacing: 0.08em;
  line-height: 1.7;
  color: rgba(216, 220, 223, 0.6);
}
.mz-features {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
}
.mz-copy.center .mz-features {
  justify-content: center;
}
.mz-features li {
  font-size: 12px;
  letter-spacing: 0.14em;
  color: rgba(216, 220, 223, 0.66);
}
.mz-features li::before {
  content: '◇';
  margin-right: 7px;
  color: var(--mz-accent, #c8a45d);
  font-size: 10px;
}
.mz-use {
  margin-top: 10px;
  align-self: flex-start;
  padding: 12px 38px;
  border-radius: 999px;
  border: 1px solid var(--mz-accent, #c8a45d);
  background: transparent;
  color: var(--mz-accent, #c8a45d);
  font-size: 14px;
  letter-spacing: 0.24em;
  text-indent: 0.24em;
  cursor: pointer;
  transition: background 0.22s ease, color 0.22s ease, box-shadow 0.22s ease;
}
.mz-copy.center .mz-use {
  align-self: center;
}
.mz-use:hover {
  background: color-mix(in srgb, var(--mz-accent, #c8a45d) 18%, transparent);
  box-shadow: 0 6px 26px color-mix(in srgb, var(--mz-accent, #c8a45d) 22%, transparent);
}
.mz-use.in-use {
  border-color: rgba(216, 220, 223, 0.3);
  color: rgba(216, 220, 223, 0.55);
  cursor: default;
  box-shadow: none;
  background: transparent;
}

/* 窄屏 / 竖屏：split 文案区也居中堆叠 */
@media (max-width: 900px), (orientation: portrait) {
  .mz-copy.split {
    align-items: center;
    text-align: center;
    padding: 8px 20px 64px;
  }
  .mz-copy.split .mz-rule {
    margin: 0 auto;
  }
  .mz-copy.split .mz-features {
    justify-content: center;
  }
  .mz-copy.split .mz-use {
    align-self: center;
  }
}
</style>
