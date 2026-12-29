<script setup lang="ts">
/**
 * 数字时钟（曜石黑金高定版）：高级珠宝/奢华腕表沙龙座钟美学。
 *
 * 造型：SVG 宽幅铭牌底座（外圈抛光香槟金圆角金属边框 + 细黑垫圈 + 曜石漆面/象牙白柔光盘面 +
 *       双细线描金内框 + 四角菱形金钉 + 顶部金线品牌铭文与底部细金菱形饰）；
 * 数字：高对比时尚衬线字（Didot / Bodoni / Noto Serif Display 系）+ 多段金属渐变金箔填充
 *      （userSpaceOnUse 竖向多段明暗模拟抛光金箔折射）+ 偏移实色暗层与细高光描边（零文字滤镜防残影），
 *       tabular-nums 保证每秒跳字不左右抖动。
 * 契约：保留 digital id 与 kind，支持 hour24（12/24 小时制）与 seconds（是否含秒位，12h 时显示 AM/PM 角标）；
 *       midnight = 曜石黑金、paper = 象牙玫瑰金，均可作为屏保主表盘或搭配日期/天气组件使用。
 */
import { computed, useId } from 'vue';
import { formatClock } from '@/core/clock';
import type { FaceProps } from '../types';

const props = defineProps<FaceProps>();

const uid = useId();
const id = (name: string) => `${name}-${uid}`;

const time = computed(() => formatClock(props.now, props.hour24, props.seconds));
// 按位数自适应字号，确保带秒/不带秒时均居中饱满且不触碰内描金框
const timeFontSize = computed(() => (time.value.main.length > 5 ? 164 : 214));

const isPaper = computed(() => props.theme.key === 'paper');

const pal = computed(() =>
  isPaper.value
    ? {
        faceMid: '#fbf6ec',
        faceEdge: '#ece0cc',
        sheen: '#ffffff',
        sheenOp: 0.65,
        gasket: '#6d4b2f',
        shadow: '#3a2818',
        text: '#7d5522',
        textSoft: '#9a743d',
        line: '#c49a52',
        innerLine: '#d8ba80',
        pip: '#b88943',
        foilStops: [
          ['0%', '#6f4715'],
          ['18%', '#b58333'],
          ['30%', '#ecd08b'],
          ['44%', '#bf8e3b'],
          ['58%', '#84551c'],
          ['72%', '#d5ab5a'],
          ['88%', '#9c6d29'],
          ['100%', '#633d12'],
        ],
      }
    : {
        faceMid: '#1b1e2b',
        faceEdge: '#08090f',
        sheen: '#9bb2e8',
        sheenOp: 0.09,
        gasket: '#050609',
        shadow: '#000000',
        text: '#d8bc7c',
        textSoft: '#a8874e',
        line: '#c9a458',
        innerLine: '#8f723c',
        pip: '#d9b668',
        foilStops: [
          ['0%', '#8f6c2b'],
          ['14%', '#d8b462'],
          ['27%', '#fff3cf'],
          ['39%', '#ecd088'],
          ['52%', '#bd9242'],
          ['65%', '#f4d892'],
          ['82%', '#cfa652'],
          ['100%', '#7a5b24'],
        ],
      },
);
</script>

<template>
  <div class="clock-digital-lux">
    <svg viewBox="0 0 1200 520" aria-hidden="true">
      <defs>
        <!-- 抛光香槟金外框金属渐变（斜向多段模拟金属倒角反光） -->
        <linearGradient :id="id('rim')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8a692c" />
          <stop offset="16%" stop-color="#f6e2ad" />
          <stop offset="32%" stop-color="#c49d4c" />
          <stop offset="50%" stop-color="#fff0c6" />
          <stop offset="68%" stop-color="#b78d3e" />
          <stop offset="86%" stop-color="#e5c67c" />
          <stop offset="100%" stop-color="#7b5a22" />
        </linearGradient>
        <!-- 铭牌漆面主底（曜石或象牙） -->
        <radialGradient :id="id('faceBg')" cx="0.5" cy="0.38" r="0.78">
          <stop offset="0%" :stop-color="pal.faceMid" />
          <stop offset="65%" :stop-color="pal.faceMid" />
          <stop offset="100%" :stop-color="pal.faceEdge" />
        </radialGradient>
        <!-- 漆面顶部柔光镀膜 -->
        <linearGradient :id="id('sheen')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="pal.sheen" :stop-opacity="pal.sheenOp" />
          <stop offset="45%" :stop-color="pal.sheen" stop-opacity="0" />
          <stop offset="100%" :stop-color="pal.sheen" stop-opacity="0" />
        </linearGradient>
        <!-- 金箔数字竖向多段金属渐变（绑定数字主字号高度带，保证折射条带稳定） -->
        <linearGradient
          :id="id('foil')" gradientUnits="userSpaceOnUse"
          x1="0" y1="182" x2="0" y2="382"
        >
          <stop
            v-for="(s, i) in pal.foilStops" :key="i"
            :offset="s[0]" :stop-color="s[1]"
          />
        </linearGradient>
      </defs>

      <!-- 1. 铭牌柔和层叠落影（纯实色圆角矩形，零 SVG 滤镜，不随文字每秒重绘模糊） -->
      <rect x="58" y="36" width="1084" height="456" rx="46" fill="#000000" :opacity="isPaper ? 0.1 : 0.42" transform="translate(0 14)" />
      <rect x="60" y="34" width="1080" height="454" rx="45" fill="#000000" :opacity="isPaper ? 0.08 : 0.35" transform="translate(0 7)" />

      <!-- 2. 抛光香槟金外框与细垫圈 -->
      <rect x="60" y="32" width="1080" height="452" rx="44" :fill="`url(#${id('rim')})`" />
      <rect x="66" y="38" width="1068" height="440" rx="38" :fill="pal.gasket" />
      <rect x="72" y="44" width="1056" height="428" rx="33" :fill="`url(#${id('faceBg')})`" />
      <rect x="72" y="44" width="1056" height="428" rx="33" :fill="`url(#${id('sheen')})`" />

      <!-- 3. 双细线描金内框与四角菱形金钉 -->
      <rect x="90" y="62" width="1020" height="392" rx="25" fill="none" :stroke="pal.line" stroke-width="1.5" opacity="0.85" />
      <rect x="100" y="72" width="1000" height="372" rx="18" fill="none" :stroke="pal.innerLine" stroke-width="0.8" opacity="0.7" />
      <g :fill="pal.pip">
        <rect
          v-for="(p, i) in [[112,84],[1088,84],[112,432],[1088,432]]" :key="i"
          x="-3.6" y="-3.6" width="7.2" height="7.2"
          :transform="`translate(${p[0]} ${p[1]}) rotate(45)`"
        />
      </g>

      <!-- 4. 顶部品牌铭文与两侧细金线 -->
      <line x1="392" y1="118" x2="472" y2="118" :stroke="pal.line" stroke-width="1" opacity="0.75" />
      <line x1="728" y1="118" x2="808" y2="118" :stroke="pal.line" stroke-width="1" opacity="0.75" />
      <rect x="382" y="114.5" width="7" height="7" :fill="pal.pip" transform="rotate(45 385.5 118)" />
      <rect x="811" y="114.5" width="7" height="7" :fill="pal.pip" transform="rotate(45 814.5 118)" />
      <text x="600" y="119" class="brand-line" text-anchor="middle" dominant-baseline="central" :fill="pal.textSoft">SNOOZEPANEL</text>

      <!-- 12h 模式 AM/PM 精致角标（置于右上角内框外侧，永不与数字重叠） -->
      <text
        v-if="time.period"
        x="1036" y="119" class="period-badge"
        text-anchor="end" dominant-baseline="central" :fill="pal.textSoft"
      >{{ time.period }}</text>

      <!-- 5. 金箔主时间数字（衬线高对比字形 + 实色暗层投影 + 细金高光描边，无滤镜零残影） -->
      <text
        x="600" y="286"
        text-anchor="middle" dominant-baseline="central"
        class="lux-time" :font-size="timeFontSize"
        fill="#000000" opacity="0.42"
        :transform="`translate(0 4) translate(${isPaper ? '0 -1' : '0 0'})`"
      >{{ time.main }}</text>
      <text
        x="600" y="286"
        text-anchor="middle" dominant-baseline="central"
        class="lux-time" :font-size="timeFontSize"
        :fill="`url(#${id('foil')})`" :stroke="isPaper ? '#6f4a1c' : '#f9e7b6'"
        stroke-width="0.7" stroke-opacity="0.55" paint-order="stroke fill"
      >{{ time.main }}</text>

      <!-- 6. 底部细金线与中心菱形收尾（克制珠宝细节，不塞日期避免与叠加日期组件重复） -->
      <line x1="492" y1="418" x2="586" y2="418" :stroke="pal.line" stroke-width="0.9" opacity="0.65" />
      <line x1="614" y1="418" x2="708" y2="418" :stroke="pal.line" stroke-width="0.9" opacity="0.65" />
      <rect x="596" y="414" width="8" height="8" :fill="pal.pip" transform="rotate(45 600 418)" />
    </svg>
  </div>
</template>

<style scoped>
.clock-digital-lux {
  /* 容器比例自适应：同时受舞台宽与舞台高约束，横竖屏均完整居中 */
  width: min(88cqw, 160cqh);
  aspect-ratio: 1200 / 520;
  font-variant-numeric: tabular-nums;
}
svg { width: 100%; height: 100%; display: block; overflow: visible; }
.lux-time {
  font-family: 'Didot', 'Bodoni MT', 'Noto Serif Display', 'Playfair Display', 'Liberation Serif', 'Times New Roman', serif;
  font-weight: 500;
  letter-spacing: 0.03em;
  font-variant-numeric: tabular-nums;
}
.brand-line {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 6px;
}
.period-badge {
  font-family: 'Times New Roman', Georgia, serif;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 3px;
}
</style>
