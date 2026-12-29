import { describe, it, expect } from 'vitest';
import {
  SOLAR_TERM_NAMES,
  solarTermDay,
  solarTermsOfMonth,
  solarTermOfDate,
} from '../core/solarTerm';

describe('二十四节气推算', () => {
  it('内置 24 个节气名（小寒起、冬至止）', () => {
    expect(SOLAR_TERM_NAMES).toHaveLength(24);
    expect(SOLAR_TERM_NAMES[0]).toBe('小寒');
    expect(SOLAR_TERM_NAMES[23]).toBe('冬至');
  });

  it('与公开历书日期一致（抽样核对）', () => {
    // 2027 年：小寒 1/5、大寒 1/20、立春 2/4
    expect(solarTermDay(2027, 0)).toBe(5);
    expect(solarTermDay(2027, 1)).toBe(20);
    expect(solarTermDay(2027, 2)).toBe(4);
    // 2024 年（闰年）：小寒 1/6、立春 2/4、冬至 12/21
    expect(solarTermDay(2024, 0)).toBe(6);
    expect(solarTermDay(2024, 2)).toBe(4);
    expect(solarTermDay(2024, 23)).toBe(21);
    // 2025 年：立春 2/3、冬至 12/21；2026 年：冬至 12/22
    expect(solarTermDay(2025, 2)).toBe(3);
    expect(solarTermDay(2025, 23)).toBe(21);
    expect(solarTermDay(2026, 23)).toBe(22);
  });

  it('年份/序号越界返回 null', () => {
    expect(solarTermDay(1899, 0)).toBeNull();
    expect(solarTermDay(2101, 0)).toBeNull();
    expect(solarTermDay(2026, -1)).toBeNull();
    expect(solarTermDay(2026, 24)).toBeNull();
    expect(solarTermDay(2026, 1.5)).toBeNull();
  });

  it('每月固定两个节气（序号 2m、2m+1）', () => {
    const jan = solarTermsOfMonth(2027, 0);
    expect(jan.map((t) => t.name)).toEqual(['小寒', '大寒']);
    expect(jan.map((t) => t.day)).toEqual([5, 20]);
    const dec = solarTermsOfMonth(2026, 11);
    expect(dec.map((t) => t.name)).toEqual(['大雪', '冬至']);
    expect(dec.map((t) => t.day)).toEqual([7, 22]);
    // 月份参数越界 / 年份越界
    expect(solarTermsOfMonth(2026, -1)).toEqual([]);
    expect(solarTermsOfMonth(2026, 12)).toEqual([]);
    expect(solarTermsOfMonth(1899, 0)).toEqual([]);
  });

  it('solarTermOfDate 命中节气日，非节气日返回 null', () => {
    expect(solarTermOfDate(new Date(2027, 0, 5))).toBe('小寒');
    expect(solarTermOfDate(new Date(2027, 0, 20))).toBe('大寒');
    expect(solarTermOfDate(new Date(2027, 1, 4))).toBe('立春');
    expect(solarTermOfDate(new Date(2027, 0, 6))).toBeNull();
    expect(solarTermOfDate(new Date(2027, 11, 25))).toBeNull();
  });
});
