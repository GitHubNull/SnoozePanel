<script setup lang="ts">
/**
 * 单张机械翻牌卡（参考 CSDN 129009509 翻牌倒计时 down 模型实现的 Vue 组件化版本）。
 *
 * 四半片层叠（每张高 50%，内嵌 200% 高弹性居中字形保证上下半张对齐折痕）：
 * - 底层静态：旧数字下半张（z1）+ 新数字上半张（z1，后写 DOM 覆盖同层但不重叠）；
 * - 上层纸片：front 上半张（旧值，z3，轴心 50% 100% 绕折痕向下翻 0→-180deg，backface hidden 过 90° 隐去）；
 * - 揭示纸片：back 下半张（新值，z2，轴心 50% 0% 从 +180deg 展开到 0deg，盖在旧下半张之上）。
 * 两动画同周期（0.72s）并行执行，结束后定时把静态 front 值提交为新值并摘除 go 类还原层叠；
 * 0.72s < 1s 走秒周期，秒位每次跳变均能在下一秒前完成，不会中途重入。定时器在 unmount/连续变更时清理。
 */
import { onBeforeUnmount, ref, watch } from 'vue';

const props = defineProps<{ value: string }>();

const DURATION_MS = 760; // 与 CSS 动画 0.72s 留 40ms 余量，远小于 1000ms 秒间隔

const frontVal = ref(props.value);   // 已提交显示的稳定数字（静态前后牌）
const backVal = ref(props.value);    // 本次翻向的新数字
const animating = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function commitNow() {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
  frontVal.value = backVal.value;
  animating.value = false;
}

watch(() => props.value, (next, prev) => {
  if (next === prev) return;
  if (animating.value) commitNow(); // 极端重入时先把上一轮提交完整，避免半翻状态残留
  backVal.value = next;
  animating.value = true;
  timer = setTimeout(() => {
    frontVal.value = backVal.value;
    animating.value = false;
    timer = undefined;
  }, DURATION_MS);
});

onBeforeUnmount(() => {
  if (timer !== undefined) clearTimeout(timer);
});
</script>

<template>
  <div class="flip-card" :class="{ 'flip-go': animating }">
    <!-- 静态底层：旧数字下半张 -->
    <div class="half bottom layer-base-old" aria-hidden="true">
      <div class="glyph bottom-align"><span>{{ frontVal }}</span></div>
    </div>
    <!-- 静态底层：新数字上半张（动画过 90° 后露出） -->
    <div class="half top layer-base-new" aria-hidden="true">
      <div class="glyph top-align"><span>{{ backVal }}</span></div>
    </div>
    <!-- 翻落纸片：旧数字上半张 -->
    <div class="half top layer-front-top">
      <div class="glyph top-align"><span>{{ frontVal }}</span></div>
    </div>
    <!-- 展开纸片：新数字下半张 -->
    <div class="half bottom layer-back-bottom">
      <div class="glyph bottom-align"><span>{{ backVal }}</span></div>
    </div>
    <!-- 当前可读值（无障碍与测试读取稳定文本） -->
    <span class="sr-value">{{ animating ? backVal : frontVal }}</span>
  </div>
</template>

<style scoped>
.flip-card {
  position: relative;
  width: var(--cw);
  height: calc(var(--cw) * 1.52);
  font-family: 'Helvetica Neue', 'Liberation Sans', Arial, sans-serif;
  font-weight: 700;
  font-size: calc(var(--cw) * 1.4);
  color: #f6f7f9;
  border-radius: calc(var(--cw) * 0.13);
  box-shadow: 0 0 0 1.5px rgba(88, 95, 108, 0.45), 0 calc(var(--cw) * 0.08) calc(var(--cw) * 0.28) rgba(0, 0, 0, 0.3);
  user-select: none;
  flex: none;
}

.half {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  overflow: hidden;
  background: #060709;
  backface-visibility: hidden;
  box-sizing: border-box;
}
.half.top {
  top: 0;
  border-radius: calc(var(--cw) * 0.13) calc(var(--cw) * 0.13) 0 0;
  border-bottom: 1.5px solid #5a606c; /* 中间水平折痕线 */
}
.half.bottom {
  top: 50%;
  border-radius: 0 0 calc(var(--cw) * 0.13) calc(var(--cw) * 0.13);
}

/* 内层字形盒高 200% 半片高度（=整卡高），上片从 0 起、下片从 -100% 起，上下拼合恰好是一整张数字 */
.glyph {
  position: absolute;
  left: 0;
  width: 100%;
  height: 200%;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  pointer-events: none;
}
.top-align { top: 0; }
.bottom-align { top: -100%; }
.glyph span {
  display: block;
  transform: translateY(3%); /* 补偿无衬线字体上下字面留白，使数字视觉居中 */
}

/* 静态 z-index 层级（参考文章 down 模型） */
.layer-base-old { z-index: 1; }
.layer-base-new { z-index: 1; }
.layer-back-bottom {
  z-index: 2;
  transform-origin: 50% 0%;
  transform: perspective(700px) rotateX(180deg);
}
.layer-front-top {
  z-index: 3;
  transform-origin: 50% 100%;
}

/* 触发翻牌：上下两片同周期并行（0.72s） */
.flip-go .layer-front-top {
  animation: frontFlipDown 0.72s ease-in-out both;
}
.flip-go .layer-back-bottom {
  animation: backFlipDown 0.72s ease-in-out both;
}

@keyframes frontFlipDown {
  from { transform: perspective(700px) rotateX(0deg); }
  to { transform: perspective(700px) rotateX(-180deg); }
}
@keyframes backFlipDown {
  from { transform: perspective(700px) rotateX(180deg); }
  to { transform: perspective(700px) rotateX(0deg); }
}

.sr-value {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}
</style>
