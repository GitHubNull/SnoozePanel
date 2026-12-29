<script setup lang="ts">
/**
 * 数字时钟（翻牌钟 / Split-Flap 版，参考用户截图与 CSDN 129009509 翻牌倒计时效果）。
 *
 * 造型：黑色圆角对折卡牌（宽高比约 1:1.52）、中间水平折痕线、白色粗体无衬线数字；
 *       成对紧凑排列 + 冒号圆点隔开，外框细灰银边让黑卡在深色与浅色背景下都清晰分明。
 * 动效：每个数字位一张 FlipCard 独立翻转（0.72s 上页翻落 + 新下页展开），仅该位数字变化时翻动；
 *       秒开关开启时显示 HH:MM:SS 六张牌（截图样式），关闭时显示 HH:MM 四张稍大牌；hour24 切换 12/24h。
 */
import { computed } from 'vue';
import { formatClock } from '@/core/clock';
import type { FaceProps } from '../types';
import FlipCard from './FlipCard.vue';

const props = defineProps<FaceProps>();

const time = computed(() => formatClock(props.now, props.hour24, props.seconds));

/** 拆成独立牌位序列：'card' 项带数字字符，'colon' 项为冒号分隔 */
const items = computed(() => {
  const parts = time.value.main.split(':');
  const out: { kind: 'card' | 'colon'; key: string; value?: string }[] = [];
  parts.forEach((group, gi) => {
    if (gi > 0) out.push({ kind: 'colon', key: `c${gi}` });
    [...group].forEach((ch, i) => out.push({ kind: 'card', key: `g${gi}-${i}`, value: ch }));
  });
  return out;
});

const periodColor = computed(() => (props.theme.key === 'paper' ? '#1c1f26' : '#e8edf4'));
</script>

<template>
  <div class="digital-flip" :class="{ 'with-seconds': seconds }">
    <div v-if="time.period" class="flip-period" :style="{ color: periodColor }">{{ time.period }}</div>
    <template v-for="item in items" :key="item.key">
      <FlipCard v-if="item.kind === 'card'" :value="item.value ?? '0'" />
      <div v-else class="flip-colon" :style="{ color: periodColor }" aria-hidden="true">
        <span class="dot" /><span class="dot" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.digital-flip {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 卡片宽度自适应容器宽与高：四卡模式更大、六卡模式紧凑留边 */
  --cw: min(19cqw, 38cqh);
  --cw: clamp(24px, min(19cqw, 38cqh), 200px);
  gap: calc(var(--cw) * 0.34);
}
.digital-flip.with-seconds {
  --cw: min(12.2cqw, 35cqh);
  --cw: clamp(20px, min(12.2cqw, 35cqh), 170px);
  gap: calc(var(--cw) * 0.32);
}
/* 成对卡牌紧凑靠拢（用相邻同对调整间距：把连续两张牌之间间距收窄） */
.digital-flip > .flip-card + .flip-card {
  margin-left: calc(var(--cw) * -0.16);
}
.digital-flip > .flip-colon + .flip-card {
  margin-left: 0;
}

.flip-colon {
  width: calc(var(--cw) * 0.26);
  height: calc(var(--cw) * 1.52);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: calc(var(--cw) * 0.42);
  flex: none;
}
.dot {
  width: calc(var(--cw) * 0.14);
  height: calc(var(--cw) * 0.14);
  min-width: 4px;
  min-height: 4px;
  border-radius: 50%;
  background: currentColor;
}

.flip-period {
  position: absolute;
  top: calc(var(--cw) * -0.42);
  right: 0;
  font-family: 'Helvetica Neue', 'Liberation Sans', Arial, sans-serif;
  font-size: calc(var(--cw) * 0.3);
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1;
}
</style>
