import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { clockHands } from '@/core/clock';
import { getFace } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('铂金正装经典模拟表盘 analog', () => {
  it('保持正圆大三针形制，秒开关与针角正确，渐变引用闭合且无滤镜', () => {
    const comp = getFace('analog').component;
    const now = new Date(2026, 11, 29, 10, 9, 36);
    const hands = clockHands(now);
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w = mount(comp, { props: { ...base, seconds: true } });
    expect(w.find('svg').attributes('viewBox')).toBe('0 0 200 200');
    expect(w.findAll('[data-baton]')).toHaveLength(12);
    expect(w.find('.second-hand').exists()).toBe(true);
    expect(w.find('.second-hand').attributes('transform')).toContain(`rotate(${hands.second})`);
    expect(w.find('filter').exists()).toBe(false);
    // 所有 url(#...) 引用均指向本实例已定义 id
    for (const el of w.findAll('*')) {
      const fill = el.attributes('fill');
      if (fill && fill.startsWith('url(#')) {
        expect(w.find(`[id="${fill.slice(5, -1)}"]`).exists()).toBe(true);
      }
    }
    w.unmount();

    const wNoSec = mount(comp, { props: { ...base, seconds: false } });
    expect(wNoSec.find('.second-hand').exists()).toBe(false);
    expect(wNoSec.findAll('[data-baton]')).toHaveLength(12);
    wNoSec.unmount();
  });
});
