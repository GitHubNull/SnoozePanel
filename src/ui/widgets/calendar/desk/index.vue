<script setup lang="ts">
/**
 * 日历·传统台历（内置样式）。
 *
 * 复刻传统挂墙台历版式：顶部红色横幅（年份、扇形月份数字、干支生肖）+
 * 星期表头（中文全称 + 英文缩写）+ 日格（公历大数字 + 农历/节气小字，周末红色）。
 * 非本月日格留白；今日以红底白字圆标记。节气优先于农历日名展示。
 *
 * 从 options 读取：week_start（0=周日 1=周一）、show_lunar、show_solar_term。
 */
import { computed } from 'vue';
import { buildCalendarGrid } from '@/core/clock';
import { solarToLunar } from '@/core/lunar';
import { solarTermOfDate, solarTermsOfMonth } from '@/core/solarTerm';
import type { WidgetProps } from '@/ui/widgets/types';

const props = defineProps<WidgetProps>();

const MONTH_EN = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
];
const WEEKDAYS = [
  { cn: '星期日', en: 'SUN' },
  { cn: '星期一', en: 'MON' },
  { cn: '星期二', en: 'TUE' },
  { cn: '星期三', en: 'WED' },
  { cn: '星期四', en: 'THU' },
  { cn: '星期五', en: 'FRI' },
  { cn: '星期六', en: 'SAT' },
];

/** 扇形辐条（viewBox 200×140，圆心 (100,132)，内外弧半径 112/42，角度 225°-315° 每 15° 一根） */
const FAN_RIBS: readonly (readonly [number, number, number, number])[] = [
  [70.3, 102.3, 20.8, 52.8],
  [79.0, 95.6, 44.0, 35.0],
  [89.1, 91.4, 71.0, 23.8],
  [100.0, 90.0, 100.0, 20.0],
  [110.9, 91.4, 129.0, 23.8],
  [121.0, 95.6, 156.0, 35.0],
  [129.7, 102.3, 179.2, 52.8],
];

const weekStart = computed<0 | 1>(() => (props.options.week_start === 0 ? 0 : 1));
const showLunar = computed(() => props.options.show_lunar !== false);
const showSolarTerm = computed(() => props.options.show_solar_term !== false);

const year = computed(() => props.now.getFullYear());
const month = computed(() => props.now.getMonth() + 1);
const monthEn = computed(() => MONTH_EN[props.now.getMonth()]);

/** 当前时刻的农历信息（干支/生肖/农历月名，越界年份为 null） */
const lunarNow = computed(() => solarToLunar(props.now));
const ganzhiText = computed(() => (lunarNow.value ? `${lunarNow.value.ganzhi}${lunarNow.value.zodiac}年` : ''));
const lunarMonthText = computed(() => (lunarNow.value ? `农历${lunarNow.value.monthName}` : ''));

/** 横幅节气条目：当月两个节气及日期（如 小寒 1月5日），逐条渲染防词中断行 */
const monthTerms = computed(() => {
  if (!showSolarTerm.value) return [];
  return solarTermsOfMonth(year.value, props.now.getMonth())
    .map((t) => `${t.name} ${month.value}月${t.day}日`);
});

/** 星期表头（按周起始日排序），weekend 标记周末列 */
const headers = computed(() => {
  const order = weekStart.value === 1 ? [1, 2, 3, 4, 5, 6, 0] : [0, 1, 2, 3, 4, 5, 6];
  return order.map((d) => ({ ...WEEKDAYS[d], weekend: d === 0 || d === 6 }));
});

/** 日格展示数据 */
interface DeskCell {
  key: string;
  day: number;
  /** 副文本：节气优先，其次农历（初一显示月名） */
  sub: string;
  isTerm: boolean;
  weekend: boolean;
  today: boolean;
  /** 非本月日格留白 */
  blank: boolean;
}

const rows = computed<DeskCell[][]>(() =>
  buildCalendarGrid(year.value, props.now.getMonth(), weekStart.value).map((row) =>
    row.map((cell) => {
      const blank = !cell.inCurrentMonth;
      let sub = '';
      let isTerm = false;
      if (!blank) {
        if (showSolarTerm.value) {
          const term = solarTermOfDate(cell.date);
          if (term) {
            sub = term;
            isTerm = true;
          }
        }
        if (!sub && showLunar.value) {
          const lunar = solarToLunar(cell.date);
          if (lunar) sub = lunar.day === 1 ? lunar.monthName : lunar.dayName;
        }
      }
      return {
        key: cell.date.toDateString(),
        day: cell.date.getDate(),
        sub,
        isTerm,
        weekend: cell.date.getDay() === 0 || cell.date.getDay() === 6,
        today: cell.isToday,
        blank,
      };
    }),
  ),
);
</script>

<template>
  <div class="cal-desk" :style="color ? { '--desk-ink': color } : {}">
    <div class="banner">
      <div class="side">
        <div class="year">{{ year }}</div>
        <div v-if="monthTerms.length" class="terms">
          <template v-for="(t, i) in monthTerms" :key="t">
            <span v-if="i > 0" class="terms-sep">·</span><span class="terms-item">{{ t }}</span>
          </template>
        </div>
      </div>
      <div class="fan-wrap">
        <svg class="fan" viewBox="0 0 200 140" aria-hidden="true">
          <path
            class="fan-body"
            d="M 3 76 A 112 112 0 0 1 197 76 L 136.4 111 A 42 42 0 0 0 63.6 111 Z"
          />
          <line v-for="(r, i) in FAN_RIBS" :key="i" class="fan-rib" :x1="r[0]" :y1="r[1]" :x2="r[2]" :y2="r[3]" />
        </svg>
        <div class="fan-month">{{ month }}</div>
        <div class="fan-en">{{ monthEn }}</div>
      </div>
      <div class="side right">
        <div v-if="ganzhiText" class="ganzhi">{{ ganzhiText }}</div>
        <div v-if="lunarMonthText" class="lunar-month">{{ lunarMonthText }}</div>
      </div>
    </div>
    <div class="weekbar">
      <div v-for="h in headers" :key="h.en" class="wh" :class="{ weekend: h.weekend }">
        <span class="wh-cn">{{ h.cn }}</span>
        <span class="wh-en">{{ h.en }}</span>
      </div>
    </div>
    <div class="grid">
      <template v-for="(row, ri) in rows" :key="ri">
        <div
          v-for="cell in row"
          :key="cell.key"
          class="day"
          :class="{ blank: cell.blank, today: cell.today, weekend: cell.weekend }"
        >
          <template v-if="!cell.blank">
            <span class="num">{{ cell.day }}</span>
            <span v-if="cell.sub" class="sub" :class="{ term: cell.isTerm }">{{ cell.sub }}</span>
          </template>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cal-desk {
  /* 自带纸张卡片观感，适配深色/浅色两套屏保背景 */
  font-size: clamp(10px, 1.9cqw, 26px);
  border-radius: 0.5em;
  overflow: hidden;
  background: #f8f4ea;
  border: 1px solid rgba(60, 40, 20, 0.25);
  box-shadow: 0 0.2em 1em rgba(0, 0, 0, 0.35);
  --desk-ink: #33291f;
}

/* ---- 顶部红色横幅 ---- */
.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6em;
  padding: 0.55em 0.9em 0.45em;
  background:
    repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.03) 0 2px, transparent 2px 7px),
    linear-gradient(160deg, #c9262c 0%, #a1171c 100%);
  color: #f2d9a0;
}
.side {
  flex: 1 1 0;
  min-width: 0;
}
.side.right {
  text-align: right;
}
.year {
  font-size: 2em;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1;
  color: #f6ddab;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}
.terms {
  margin-top: 0.5em;
  font-size: 0.56em;
  line-height: 1.3;
  color: rgba(246, 221, 171, 0.82);
}
/* 节气条目整词不断行；分隔符随前行换行 */
.terms-item {
  white-space: nowrap;
}
.terms-sep {
  margin: 0 0.4em;
  opacity: 0.7;
}
.ganzhi {
  font-size: 1.05em;
  font-weight: 600;
  color: #f6ddab;
}
.lunar-month {
  margin-top: 0.4em;
  font-size: 0.6em;
  color: rgba(246, 221, 171, 0.82);
}

/* ---- 扇形月份 ---- */
.fan-wrap {
  position: relative;
  flex: none;
  width: 6.4em;
  text-align: center;
}
.fan {
  display: block;
  width: 100%;
}
.fan-body {
  fill: rgba(242, 217, 160, 0.16);
  stroke: #f2d9a0;
  stroke-width: 2.5;
}
.fan-rib {
  stroke: rgba(242, 217, 160, 0.65);
  stroke-width: 1.2;
}
.fan-month {
  position: absolute;
  top: 39%;
  left: 0;
  width: 100%;
  transform: translateY(-50%);
  font-size: 2.1em;
  font-weight: 700;
  line-height: 1;
  color: #ffe9bd;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}
.fan-en {
  margin-top: 0.15em;
  font-size: 0.52em;
  letter-spacing: 0.32em;
  text-indent: 0.32em; /* 抵消末字 letter-spacing 造成的视觉偏移 */
  color: rgba(246, 221, 171, 0.85);
}

/* ---- 星期表头 ---- */
.weekbar {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  background: #efe7d3;
  border-bottom: 1px solid #ddd2ba;
}
.wh {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.35em 0 0.3em;
  line-height: 1.15;
}
.wh-cn {
  font-size: 0.72em;
  font-weight: 600;
  color: #6d5f4c;
}
.wh-en {
  font-size: 0.5em;
  letter-spacing: 0.1em;
  color: #a2947c;
}
.wh.weekend .wh-cn {
  color: #bd3b30;
}

/* ---- 日格 ---- */
.grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background: #ddd2ba;
}
.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 2.95em;
  padding: 0.15em 0;
  line-height: 1.05;
  background: #f8f4ea;
}
.day.blank {
  background: #f1ebdd;
}
.num {
  font-size: 1.35em;
  font-weight: 600;
  color: var(--desk-ink);
}
.day.weekend .num {
  color: #bd3b30;
}
.day.today .num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.6em;
  height: 1.6em;
  border-radius: 50%;
  background: #bd3b30;
  color: #fff;
}
.sub {
  margin-top: 0.18em;
  font-size: 0.5em;
  white-space: nowrap;
  color: #8a7d68;
}
.sub.term {
  font-weight: 600;
  color: #bd3b30;
}
</style>
