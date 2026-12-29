/**
 * 二十四节气推算（自包含实现，1900-2100 有效，零第三方依赖）。
 *
 * 算法：以 1900 年小寒（1900-01-06 02:05 UTC）为基准时刻，按回归年平期
 * 31556925974.7ms 顺推年份，再叠加各节气相对基准的累积偏移（分钟表），
 * 得该节气时刻，取 UTC 日期。与公开历书日期一致（1900-2100）。
 */

/** 节气名（序号 0-23：0=小寒 … 23=冬至），每月固定两个：月 m（0-11）对应序号 2m、2m+1 */
export const SOLAR_TERM_NAMES: readonly string[] = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨',
  '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑',
  '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至',
];

/** 各节气相对 1900 年基准小寒时刻的累积偏移（分钟） */
const TERM_OFFSET_MINUTES: readonly number[] = [
  0, 21208, 42467, 63836, 85337, 107014, 128867, 150921,
  173149, 195551, 218072, 240693, 263343, 285989, 308563, 331033,
  353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758,
];

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;

/** 回归年平期（毫秒） */
const TROPICAL_YEAR_MS = 31556925974.7;
/** 基准时刻：1900 年小寒（UTC） */
const BASE_MS = Date.UTC(1900, 0, 6, 2, 5);

/**
 * 计算某年某节气（序号 0-23）落在当月的第几日（UTC 口径，与东八区历书日期一致）。
 * 超出范围（年份 1900-2100 外、序号非法）返回 null。
 */
export function solarTermDay(year: number, index: number): number | null {
  if (year < MIN_YEAR || year > MAX_YEAR) return null;
  if (!Number.isInteger(index) || index < 0 || index > 23) return null;
  const ms = TROPICAL_YEAR_MS * (year - MIN_YEAR) + TERM_OFFSET_MINUTES[index] * 60000 + BASE_MS;
  return new Date(ms).getUTCDate();
}

/** 单月节气条目 */
export interface SolarTermEntry {
  /** 节气序号 0-23 */
  index: number;
  /** 节气名 */
  name: string;
  /** 落在当月的第几日 */
  day: number;
}

/**
 * 某公历月的两个节气（每月固定序号 2m、2m+1，m 为 0-11）。
 * 年份越界时返回空数组。
 */
export function solarTermsOfMonth(year: number, month: number): SolarTermEntry[] {
  if (month < 0 || month > 11) return [];
  const out: SolarTermEntry[] = [];
  for (const index of [month * 2, month * 2 + 1]) {
    const day = solarTermDay(year, index);
    if (day !== null) out.push({ index, name: SOLAR_TERM_NAMES[index], day });
  }
  return out;
}

/**
 * 判断某日是否节气日，是则返回节气名，否则返回 null。
 * 仅比较该日所在月份的两个节气，O(1)。
 */
export function solarTermOfDate(date: Date): string | null {
  const terms = solarTermsOfMonth(date.getFullYear(), date.getMonth());
  const hit = terms.find((t) => t.day === date.getDate());
  return hit ? hit.name : null;
}
