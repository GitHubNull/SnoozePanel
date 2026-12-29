import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import FlipCard from '../ui/faces/digital/FlipCard.vue';
import { getFace } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';

describe('机械翻牌卡 FlipCard 与数字时钟', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('FlipCard 数字变化触发翻牌并在动画结束后提交新值，定时器清理干净', async () => {
    vi.useFakeTimers();
    const w = mount(FlipCard, { props: { value: '0' } });
    expect(w.classes()).not.toContain('flip-go');
    expect(w.find('.sr-value').text()).toBe('0');

    await w.setProps({ value: '1' });
    expect(w.classes()).toContain('flip-go');
    expect(w.find('.layer-front-top').text()).toBe('0'); // 上页仍显示旧值直到翻落
    expect(w.find('.layer-back-bottom').text()).toBe('1'); // 下页新值正在展开

    vi.advanceTimersByTime(800);
    await w.vm.$nextTick();
    expect(w.classes()).not.toContain('flip-go');
    expect(w.find('.sr-value').text()).toBe('1');
    expect(w.find('.layer-front-top').text()).toBe('1');

    // 同值再次赋值不重复触发
    await w.setProps({ value: '1' });
    expect(w.classes()).not.toContain('flip-go');

    w.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('digital 秒开关控制 6/4 牌位，12 小时制显示 AM/PM 标识', () => {
    const comp = getFace('digital').component;
    const now = new Date(2026, 11, 29, 16, 1, 11);
    const base = { now, hour24: true, theme: getTheme('midnight') };

    const w6 = mount(comp, { props: { ...base, seconds: true } });
    expect(w6.findAllComponents(FlipCard)).toHaveLength(6);
    expect(w6.find('.sr-value').exists()).toBe(true);
    expect(w6.findAll('.flip-colon')).toHaveLength(2);
    w6.unmount();

    const w4 = mount(comp, { props: { ...base, seconds: false } });
    expect(w4.findAllComponents(FlipCard)).toHaveLength(4);
    expect(w4.find('.flip-period').exists()).toBe(false);
    w4.unmount();

    const w12 = mount(comp, { props: { ...base, seconds: false, hour24: false } });
    expect(w12.find('.flip-period').exists()).toBe(true);
    expect(w12.find('.flip-period').text()).toBe('PM');
    w12.unmount();
  });
});
