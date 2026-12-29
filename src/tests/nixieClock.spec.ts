import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import NixieDigit from '../ui/faces/nixie/NixieDigit.vue';
import { getFace, hasFace, listFaces } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('辉光管时钟 nixie（桌面整钟 + 经典阴极字）', () => {
  it('nixie 自动注册为数字表盘且元数据齐全', () => {
    expect(hasFace('nixie')).toBe(true);
    expect(getFace('nixie').kind).toBe('digital');
    const item = listFaces().find((f) => f.id === 'nixie');
    expect(item?.label).toBe('辉光管时钟');
  });

  it('单管含 5 层阴极辉光叠层、六角网罩与玻璃尖嘴，渐变引用闭合', () => {
    const w = mount(NixieDigit, { props: { digit: '8' } });
    const cathode = w.find('[data-cathode]');
    expect(cathode.exists()).toBe(true);
    // 点亮数字组内共 5 个同 d 描边 path（3 层外晕 + 1 主阴极橙红片 + 1 金黄亮芯）
    const litGroup = cathode.element.parentElement;
    expect(litGroup?.querySelectorAll('path')).toHaveLength(5);
    // 页内 url(#...) 引用全部可解析到本实例 id
    for (const el of w.findAll('*')) {
      for (const attr of ['fill', 'clip-path', 'mask']) {
        const v = el.attributes(attr);
        if (v && v.startsWith('url(#')) {
          expect(w.find(`[id="${v.slice(5, -1)}"]`).exists()).toBe(true);
        }
      }
    }
    expect(w.find('filter').exists()).toBe(false);
    w.unmount();
  });

  it('seconds 控制 6 管双冒号与 4 管单冒号，12h 显示 AM/PM 黄铜铭牌', () => {
    const comp = getFace('nixie').component;
    const now = new Date(2026, 11, 29, 16, 5, 9); // 16:05:09 → 12h 为 04:05 PM
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w6 = mount(comp, { props: { ...base, seconds: true } });
    expect(w6.findAll('[data-nixie-tube]')).toHaveLength(6);
    expect(w6.findAll('[data-colon-tube]')).toHaveLength(2);
    expect(w6.findAllComponents(NixieDigit).map((c) => c.props('digit'))).toEqual(['1', '6', '0', '5', '0', '9']);
    expect(w6.find('.plaque-text').exists()).toBe(false);
    w6.unmount();

    const w4 = mount(comp, { props: { ...base, seconds: false } });
    expect(w4.findAll('[data-nixie-tube]')).toHaveLength(4);
    expect(w4.findAll('[data-colon-tube]')).toHaveLength(1);
    w4.unmount();

    const w12 = mount(comp, { props: { ...base, seconds: true, hour24: false } });
    expect(w12.find('.plaque-text').text()).toBe('PM');
    expect(w12.findAllComponents(NixieDigit).map((c) => c.props('digit')).slice(0, 2)).toEqual(['0', '4']);
    w12.unmount();
  });
});
