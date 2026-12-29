import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { clockHands } from '@/core/clock';
import { getFace } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('玫瑰金蛋白石极简正装表盘 minimal', () => {
  it('保持正立罗马字与 8 棒大留白形制，秒开关与渐变引用正确', () => {
    const comp = getFace('minimal').component;
    const now = new Date(2026, 11, 29, 10, 9, 36);
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w = mount(comp, { props: { ...base, seconds: true } });
    const romans = w.findAll('[data-roman]');
    expect(romans.map((r) => r.attributes('data-roman'))).toEqual(['XII', 'III', 'VI', 'IX']);
    // 罗马字保持正立：直接绝对坐标摆位，无旋转 transform
    for (const r of romans) expect(r.attributes('transform')).toBeUndefined();
    expect(Number(romans[1].attributes('x'))).toBeCloseTo(173.5, 1);
    expect(Number(romans[3].attributes('x'))).toBeCloseTo(26.5, 1);
    expect(w.findAll('[data-baton]')).toHaveLength(8);
    expect(w.find('filter').exists()).toBe(false);
    expect(w.find('text')).toBeTruthy();
    expect(w.findAll('text')).toHaveLength(8); // 4 正字 + 4 浮雕影，无多余铭文
    const gPaths = w.findAll('[data-guilloche]');
    expect(gPaths.map((p) => p.attributes('data-guilloche'))).toEqual(['outer', 'fan', 'ring']);
    for (const p of gPaths) {
      expect((p.attributes('d') ?? '').length).toBeGreaterThan(1000);
      expect(p.attributes('stroke-opacity') !== undefined).toBe(true);
    }
    for (const el of w.findAll('*')) {
      const fill = el.attributes('fill');
      if (fill && fill.startsWith('url(#')) {
        expect(w.find(`[id="${fill.slice(5, -1)}"]`).exists()).toBe(true);
      }
    }
    const sec = w.find('.second-hand');
    expect(sec.attributes('transform')).toContain(`rotate(${clockHands(now).second})`);
    w.unmount();

    const wOff = mount(comp, { props: { ...base, seconds: false } });
    expect(wOff.find('.second-hand').exists()).toBe(false);
    wOff.unmount();
  });
});
