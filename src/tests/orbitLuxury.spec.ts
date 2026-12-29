import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { clockHands } from '@/core/clock';
import { getFace } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('玄墨漆盘泥金绣轨道表盘 orbit', () => {
  it('保留三层轨道环、60 分钟刻度与祥云绣片底层结构，秒开关与引用正确', () => {
    const comp = getFace('orbit').component;
    const now = new Date(2026, 11, 29, 10, 9, 36);
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w = mount(comp, { props: { ...base, seconds: true } });
    const rings = w.findAll('[data-track-ring]');
    expect(rings.map((g) => g.attributes('data-track-ring'))).toEqual(['outer', 'mid', 'inner']);
    expect(w.findAll('[data-bead]')).toHaveLength(12);

    // 团云宝相花天青丝绣层：含主体路径（evenodd）与裁剪丝线层，clip-path 引用存在
    expect(w.find('[data-mandala]').attributes('fill-rule')).toBe('evenodd');
    const clipped = w.find('.cloud-embroidery [clip-path]');
    const clipUrl = clipped.attributes('clip-path') ?? '';
    expect(w.find(`[id="${clipUrl.slice(5, -1)}"]`).exists()).toBe(true);
    // 多实例挂载时所有 defs id 不重复
    const w2 = mount(comp, { props: { ...base, seconds: true } });
    const allIds = w.findAll('[id]').map((e) => e.attributes('id'));
    const allIds2 = w2.findAll('[id]').map((e) => e.attributes('id'));
    expect(allIds.filter((x) => allIds2.includes(x))).toHaveLength(0);
    w2.unmount();
    // 绣片图层位于轨道圈与指针图层之前（底层）
    const html = w.html();
    expect(html.indexOf('cloud-embroidery')).toBeLessThan(html.indexOf('data-track-ring'));

    expect(w.find('filter').exists()).toBe(false);
    expect(w.find('.second-hand').attributes('transform')).toContain(`rotate(${clockHands(now).second})`);
    w.unmount();

    const wOff = mount(comp, { props: { ...base, seconds: false } });
    expect(wOff.find('.second-hand').exists()).toBe(false);
    wOff.unmount();
  });
});
