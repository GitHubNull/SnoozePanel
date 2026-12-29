import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import SevenSegmentDigit from '../ui/faces/square-digital/SevenSegmentDigit.vue';
import { getFace } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('拟物荧光管电子钟 square-digital 与 VFD 数码管', () => {
  it('VFD 数码管点亮段数准确、合并 path 渲染且引用本实例渐变 id', () => {
    const cases: [string, number][] = [
      ['0', 6], ['1', 2], ['2', 5], ['3', 5], ['4', 4],
      ['5', 5], ['6', 6], ['7', 3], ['8', 7], ['9', 6],
    ];
    for (const [digit, count] of cases) {
      const w = mount(SevenSegmentDigit, { props: { digit } });
      // 每个数字仅 1 个灭段 path + 1 个外晕 path + 1 个荧光芯 path，共 3 个 path
      expect(w.findAll('path')).toHaveLength(3);
      const lit = w.find('[data-seg-lit]');
      expect(lit.attributes('data-lit-segments')).toHaveLength(count);
      const gradId = w.find('linearGradient').attributes('id');
      expect(lit.attributes('fill')).toBe(`url(#${gradId})`);
      w.unmount();
    }
  });

  it('seconds 开关控制 6/4 枚数码管，保留日期星期且无装饰亮点/滤镜/能量条', () => {
    const comp = getFace('square-digital').component;
    const now = new Date(2026, 11, 29, 16, 5, 30); // 12/29 周二，16:05:30
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w6 = mount(comp, { props: { ...base, seconds: true } });
    expect(w6.findAll('.seven-seg-digit')).toHaveLength(6);
    expect(w6.find('.vfd-date').text()).toBe('2026-12-29 周二');
    expect(w6.find('.vfd-ampm').exists()).toBe(false);
    // 零 SVG 滤镜、零扫描线/网格 pattern、零渐变能量条
    expect(w6.find('filter').exists()).toBe(false);
    expect(w6.find('pattern').exists()).toBe(false);
    expect(w6.text()).not.toContain('SYS.TIME');
    expect(w6.text()).not.toContain('SEC');
    // 所有 url(#...) 引用（fill 与 clip-path）均指向本实例内存在的 id
    const refs: string[] = [];
    for (const el of w6.findAll('*')) {
      for (const attr of ['fill', 'clip-path']) {
        const v = el.attributes(attr);
        if (v && v.startsWith('url(#')) refs.push(v.slice(5, -1));
      }
    }
    expect(refs.length).toBeGreaterThan(10);
    for (const gid of refs) {
      expect(w6.find(`[id="${gid}"]`).exists()).toBe(true);
    }
    w6.unmount();

    const w4 = mount(comp, { props: { ...base, seconds: false } });
    expect(w4.findAll('.seven-seg-digit')).toHaveLength(4);
    w4.unmount();

    const w12 = mount(comp, { props: { ...base, hour24: false, seconds: false } });
    expect(w12.find('.vfd-ampm').exists()).toBe(true);
    expect(w12.find('.vfd-ampm').text()).toBe('PM');
    w12.unmount();
  });
});
