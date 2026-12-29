<script setup lang="ts">
/**
 * 轨道同心圆表盘（玄墨大漆盘 · 天青丝绣团云宝相花 · 18K 金轨道高定版）。
 *
 * 形制保留：正圆轮廓（viewBox 200×200、原容器尺寸）、三层同心金线轨道圈（outer / mid / inner）+ 外圈 60 分钟刻度
 * + 大三针布局（seconds 开关照常控制秒针）。
 *
 * 整体纹饰：采用参考稿的八重旋转对称「团云宝相花」——外圈八朵 C 形内扣云头带长旋尾的如意云瓣呈风车式回旋、
 * 内圈八朵小如意云簇拥中心团花芯（矢量轮廓经曲线描摹自参考稿，evenodd 保留全部云钩镂空，存于 ruyiMandala.ts）。
 * 丝绣质感：天青色丝线径向渐变底（天青亮青至青黛色），其上叠加裁剪在同一镂空轮廓内的极细顺向排针丝线纹，
 * 透出丝绣的排针绒光而非平涂色块；全表统一天青色系，衬玄墨大漆盘与 18K 金表圈/金轨/金珠刻度与烤蓝钢秒针。
 * 静态矢量零滤镜、零发光，不随走秒重算；id 统一 uniqueFaceUid 跨根唯一前缀。
 */
import { computed } from 'vue';
import { uniqueFaceUid } from '@/ui/uid';
import { clockHands } from '@/core/clock';
import type { FaceProps } from '../types';
import { RUYI_MANDALA_D, RUYI_MANDALA_ORIGIN } from './ruyiMandala';

const props = defineProps<FaceProps>();

const uid = uniqueFaceUid();
const id = (name: string) => `${name}-${uid}`;

const hands = computed(() => clockHands(props.now));

// 团花缩放：原始外接半径映射到表盘 80.5u（恰好落在外金轨 83.8u 内侧，完整呈现团花不裁边）
const mandalaScale = 80.5 / RUYI_MANDALA_ORIGIN.r;
const mandalaTransform = `translate(100 100) scale(${mandalaScale.toFixed(5)}) translate(${-RUYI_MANDALA_ORIGIN.cx} ${-RUYI_MANDALA_ORIGIN.cy})`;

// 极细排针丝线纹（参考画布坐标 0..786 内生成，经 evenodd 镂空裁剪只落在天青云瓣实体上）
function silkThreadBuckets(): [string, string, string] {
  const b: [string[], string[], string[]] = [[], [], []];
  for (let i = 0; i < 132; i++) {
    const y = 18 + i * 5.7;
    b[i % 3].push(`M-10,${y.toFixed(1)}Q393,${(y - 18).toFixed(1)} 796,${(y + 6).toFixed(1)}`);
  }
  return [b[0].join(''), b[1].join(''), b[2].join('')];
}
const silkThreads = silkThreadBuckets();

const trackRings = [
  { key: 'outer', r: 83.8 },
  { key: 'mid', r: 49.5 },
  { key: 'inner', r: 28.4 },
];

function polar(r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [100 + r * Math.sin(rad), 100 - r * Math.cos(rad)];
}

const minorTicksD = Array.from({ length: 60 }, (_, i) => i)
  .filter((i) => i % 5 !== 0)
  .map((i) => {
    const [x1, y1] = polar(85.4, i * 6);
    const [x2, y2] = polar(88.6, i * 6);
    return `M${x1.toFixed(2)},${y1.toFixed(2)}L${x2.toFixed(2)},${y2.toFixed(2)}`;
  })
  .join('');
const majorBeads = Array.from({ length: 12 }, (_, i) => {
  const [x, y] = polar(87, i * 30);
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
});

const goldOuterGlint = `M${polar(98.1, -58)[0].toFixed(2)},${polar(98.1, -58)[1].toFixed(2)} A98.1,98.1 0 0 1 ${polar(98.1, 28)[0].toFixed(2)},${polar(98.1, 28)[1].toFixed(2)}`;

const hourOutline = 'M0,-47 L2.3,-6 L1.3,9.5 L-1.3,9.5 L-2.3,-6 Z';
const hourLeftD = 'M0,-47 L-2.3,-6 L-1.3,9.5 L0,9.5 Z';
const hourRightD = 'M0,-47 L2.3,-6 L1.3,9.5 L0,9.5 Z';
const minuteOutline = 'M0,-82 L1.75,-6 L1.0,10.5 L-1.0,10.5 L-1.75,-6 Z';
const minuteLeftD = 'M0,-82 L-1.75,-6 L-1.0,10.5 L0,10.5 Z';
const minuteRightD = 'M0,-82 L1.75,-6 L1.0,10.5 L0,10.5 Z';
</script>

<template>
  <div class="face-orbit">
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <radialGradient :id="id('goldCase')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#c89b44" />
          <stop offset="91%" stop-color="#9b7124" />
          <stop offset="94%" stop-color="#f5d98b" />
          <stop offset="97%" stop-color="#c3953b" />
          <stop offset="99%" stop-color="#f9e2a0" />
          <stop offset="100%" stop-color="#4a320e" />
        </radialGradient>
        <linearGradient :id="id('goldAngle')" x1="0.05" y1="0.05" x2="0.95" y2="0.95">
          <stop offset="0%" stop-color="#fff4cd" stop-opacity="0.85" />
          <stop offset="25%" stop-color="#ffe6a8" stop-opacity="0.25" />
          <stop offset="47%" stop-color="#3b2607" stop-opacity="0.36" />
          <stop offset="68%" stop-color="#ffe39b" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#241503" stop-opacity="0.42" />
        </linearGradient>
        <linearGradient :id="id('trackGold')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fbe5a4" />
          <stop offset="38%" stop-color="#c99c40" />
          <stop offset="65%" stop-color="#8e641e" />
          <stop offset="100%" stop-color="#e8c66d" />
        </linearGradient>
        <radialGradient :id="id('lacquer')" cx="46%" cy="40%" r="68%">
          <stop offset="0%" stop-color="#1b1e25" />
          <stop offset="52%" stop-color="#101217" />
          <stop offset="86%" stop-color="#090a0e" />
          <stop offset="100%" stop-color="#040507" />
        </radialGradient>
        <radialGradient :id="id('beadGold')" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#fff6d6" />
          <stop offset="45%" stop-color="#e3bc60" />
          <stop offset="100%" stop-color="#845919" />
        </radialGradient>
        <linearGradient :id="id('goldHandL')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff3cb" />
          <stop offset="100%" stop-color="#f2d27e" />
        </linearGradient>
        <linearGradient :id="id('goldHandR')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c29438" />
          <stop offset="100%" stop-color="#875b17" />
        </linearGradient>
        <linearGradient :id="id('bluedSteel')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0f3578" />
          <stop offset="45%" stop-color="#3f82e6" />
          <stop offset="100%" stop-color="#123f8c" />
        </linearGradient>

        <!-- 天青丝线底光（以团花整体包围盒中心向外渐变） -->
        <radialGradient :id="id('skySilkGrad')" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#8ad1e0" />
          <stop offset="38%" stop-color="#66bacb" />
          <stop offset="76%" stop-color="#4aa2b7" />
          <stop offset="100%" stop-color="#388da3" />
        </radialGradient>
        <!-- 团花镂空裁剪：clip-rule=evenodd 保证 C 形云钩切口处不排丝 -->
        <clipPath :id="id('mandalaClip')">
          <path :d="RUYI_MANDALA_D" clip-rule="evenodd" />
        </clipPath>
      </defs>

      <!-- 1. 抛光 18K 金表圈与玄墨大漆盘 -->
      <circle cx="100" cy="103" r="97.6" fill="#000000" opacity="0.18" />
      <circle cx="100" cy="101.5" r="98.6" fill="#000000" opacity="0.2" />
      <circle cx="100" cy="100" r="98.8" :fill="`url(#${id('goldCase')})`" stroke="#3d290b" stroke-width="0.5" />
      <circle cx="100" cy="100" r="98.8" :fill="`url(#${id('goldAngle')})`" />
      <path :d="goldOuterGlint" fill="none" stroke="#fff6d8" stroke-width="0.7" stroke-linecap="round" opacity="0.85" />
      <circle cx="100" cy="100" r="90.6" :fill="`url(#${id('lacquer')})`" stroke="#2b1d08" stroke-width="1.1" stroke-opacity="0.85" />

      <!-- 2. 团云宝相花天青丝绣层（底层：evenodd 完整镂空 + 细排针丝线绒光） -->
      <g class="cloud-embroidery" :transform="mandalaTransform">
        <path data-mandala="" :d="RUYI_MANDALA_D" fill-rule="evenodd" :fill="`url(#${id('skySilkGrad')})`" />
        <g :clip-path="`url(#${id('mandalaClip')})`" fill="none" pointer-events="none">
          <path :d="silkThreads[0]" stroke="#2e8398" stroke-width="2.2" stroke-opacity="0.32" />
          <path :d="silkThreads[1]" stroke="#5cb4c8" stroke-width="2.1" stroke-opacity="0.26" />
          <path :d="silkThreads[2]" stroke="#b2eef9" stroke-width="1.6" stroke-opacity="0.22" />
        </g>
      </g>

      <!-- 3. 三层同心金线轨道圈 -->
      <g v-for="ring in trackRings" :key="ring.key" :data-track-ring="ring.key">
        <circle cx="100" cy="100" :r="ring.r" fill="none" stroke="#030304" stroke-width="2.7" stroke-opacity="0.92" />
        <circle cx="100" cy="100" :r="ring.r" fill="none" :stroke="`url(#${id('trackGold')})`" stroke-width="1.6" />
        <circle cx="100" cy="99.72" :r="ring.r" fill="none" stroke="#fff2c4" stroke-width="0.4" stroke-opacity="0.85" />
      </g>
      <circle cx="100" cy="100" r="22.2" fill="none" stroke="#c49b48" stroke-width="0.42" stroke-opacity="0.4" />

      <!-- 4. 最外圈 60 分钟轨道刻度（48 金针刻 + 12 金珠） -->
      <path :d="minorTicksD" fill="none" stroke="#e2bf68" stroke-width="0.45" stroke-linecap="round" stroke-opacity="0.9" />
      <g v-for="(b, i) in majorBeads" :key="i" :data-bead="i">
        <circle :cx="b.x" :cy="b.y + 0.22" r="1.45" fill="#000000" opacity="0.65" />
        <circle :cx="b.x" :cy="b.y" r="1.2" :fill="`url(#${id('beadGold')})`" stroke="#5e3f12" stroke-width="0.18" />
      </g>

      <!-- 5. 18K 金太妃时分针 -->
      <g :transform="`translate(100 100) rotate(${hands.hour})`">
        <path :d="hourOutline" transform="translate(1.2 1.6)" fill="#000000" opacity="0.45" />
        <path :d="hourLeftD" :fill="`url(#${id('goldHandL')})`" />
        <path :d="hourRightD" :fill="`url(#${id('goldHandR')})`" />
        <path :d="hourOutline" fill="none" stroke="#5c3d11" stroke-width="0.25" stroke-linejoin="round" />
      </g>
      <g :transform="`translate(100 100) rotate(${hands.minute})`">
        <path :d="minuteOutline" transform="translate(1.1 1.5)" fill="#000000" opacity="0.42" />
        <path :d="minuteLeftD" :fill="`url(#${id('goldHandL')})`" />
        <path :d="minuteRightD" :fill="`url(#${id('goldHandR')})`" />
        <path :d="minuteOutline" fill="none" stroke="#5c3d11" stroke-width="0.22" stroke-linejoin="round" />
      </g>

      <!-- 6. 烤蓝钢秒针 -->
      <g v-if="seconds" class="second-hand" :transform="`translate(100 100) rotate(${hands.second})`">
        <path d="M0,-88.5 L0.44,-6 L0.38,16.5 L-0.38,16.5 L-0.44,-6 Z" transform="translate(0.85 1.15)" fill="#000000" opacity="0.45" />
        <circle cx="0" cy="14.5" r="2.45" fill="none" stroke="#1b56b4" stroke-width="0.85" />
        <path d="M0,-88.5 L0.44,-6 L0.38,16.5 L-0.38,16.5 L-0.44,-6 Z" :fill="`url(#${id('bluedSteel')})`" />
        <line x1="-0.12" y1="-85" x2="-0.12" y2="11" stroke="#85baff" stroke-width="0.16" opacity="0.85" />
      </g>

      <!-- 7. 金质轴帽 -->
      <circle cx="100" cy="100.45" r="2.9" fill="#000000" opacity="0.45" />
      <circle cx="100" cy="100" r="2.4" :fill="`url(#${id('beadGold')})`" stroke="#5c3d11" stroke-width="0.25" />
      <circle cx="100" cy="100" r="0.95" :fill="`url(#${id('beadGold')})`" stroke="#7a5218" stroke-width="0.2" />
    </svg>
  </div>
</template>

<style scoped>
.face-orbit {
  width: clamp(190px, 38cqmin, 380px);
  height: clamp(190px, 38cqmin, 380px);
}
svg { width: 100%; height: 100%; display: block; }
</style>
