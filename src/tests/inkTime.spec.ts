import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import InkTimeText from '../ui/faces/ring/InkTimeText.vue';
import { KAI_DIGITS } from '../ui/faces/ring/kaiGlyphs';

describe('InkTimeText 真楷书按笔顺书写与侵染定格', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('0–9 均有真楷书矢量轮廓与按序中轴笔刷', () => {
    for (const ch of '0123456789') {
      const g = KAI_DIGITS[ch];
      expect(g.outlineD.length).toBeGreaterThan(50);
      expect(g.outlineD).not.toContain('NaN');
      expect(g.strokes.length).toBeGreaterThan(0);
      for (const st of g.strokes) expect(st.centerlineD.startsWith('M')).toBe(true);
    }
  });

  it('挂载按笔顺揭示书写，约 3.1s 后卸载书写遮罩层并定格稳定层', async () => {
    vi.useFakeTimers();
    const w = mount(InkTimeText, { props: { text: '17' } });

    expect(w.find('.ink-transient').exists()).toBe(true);
    expect(w.findAll('.kai-mask-line').length).toBeGreaterThan(1);
    expect(w.findAll('.kai-write-outline').length).toBe(2);
    expect(w.html()).not.toContain('stroke-dasharray');

    vi.advanceTimersByTime(2400);
    await w.vm.$nextTick();
    expect(w.find('.ink-transient').exists()).toBe(true);

    vi.advanceTimersByTime(900);
    await w.vm.$nextTick();
    expect(w.find('.ink-transient').exists()).toBe(false);
    expect(w.findAll('.kai-steady-outline').length).toBe(2);

    await w.setProps({ text: '18' });
    expect(w.find('.ink-old-fade').exists()).toBe(true);
    expect(w.find('.ink-transient').exists()).toBe(true);
    vi.advanceTimersByTime(3300);
    await w.vm.$nextTick();
    expect(w.find('.ink-transient').exists()).toBe(false);

    w.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('时组与分 MM 两个独立实例：只改分 MM 时仅分实例书写、时实例不动', async () => {
    vi.useFakeTimers();
    const w = mount({
      components: { InkTimeText },
      props: { hh: String, mm: String },
      template: '<div class="g-hour"><InkTimeText :text="hh" :cx="374" :cy="514" /></div><div class="g-min"><InkTimeText :text="mm" :cx="626" :cy="514" /></div>',
    }, { props: { hh: '17', mm: '09' } });

    vi.advanceTimersByTime(3300);
    await w.vm.$nextTick();
    expect(w.find('.g-hour .ink-transient').exists()).toBe(false);
    expect(w.find('.g-min .ink-transient').exists()).toBe(false);

    await w.setProps({ mm: '10' });
    expect(w.find('.g-hour .ink-transient').exists()).toBe(false);
    expect(w.find('.g-min .ink-transient').exists()).toBe(true);

    vi.advanceTimersByTime(3300);
    await w.vm.$nextTick();
    expect(w.find('.g-min .ink-transient').exists()).toBe(false);
    w.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
