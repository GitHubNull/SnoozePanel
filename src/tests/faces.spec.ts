import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { listFaces, listFaceOptions, getFace, hasFace, DEFAULT_FACE_ID, CLOCK_TYPE_SCHEMA } from '../ui/faces/registry';
import { getTheme } from '../ui/themes';
import type { FaceProps } from '../ui/faces/types';

/** 固定测试时间（避免依赖真实时钟） */
const NOW = new Date(2026, 8, 12, 10, 8, 30); // 2026-09-12 10:08:30

function props(): FaceProps {
  return { now: NOW, seconds: true, hour24: true, theme: getTheme('midnight') };
}

describe('表盘注册表', () => {
  it('内置 15 款表盘全部注册', () => {
    const builtinIds = listFaces().filter((f) => f.source === 'builtin').map((f) => f.id).sort();
    expect(builtinIds).toEqual(['analog', 'breguet', 'chrono', 'daydate', 'digital', 'guilloche', 'marine', 'minimal', 'openheart', 'orbit', 'ring', 'skeleton', 'square-art', 'square-classic', 'square-digital']);
  });

  it('第三方表盘被自动扫描注册（thirdparty/<id>/）', () => {
    const thirdparty = listFaces().filter((f) => f.source === 'thirdparty');
    expect(thirdparty.map((f) => f.id)).toEqual(['diver']);
    expect(thirdparty[0].label).toBe('潜水表');
    expect(thirdparty[0].kind).toBe('analog');
    expect(hasFace('diver')).toBe(true);
    expect(getFace('diver').source).toBe('thirdparty');
  });

  it('数字表盘排在模拟表盘之前', () => {
    const kinds = listFaces().map((f) => f.kind);
    const firstAnalog = kinds.indexOf('analog');
    const lastDigital = kinds.lastIndexOf('digital');
    expect(lastDigital).toBeLessThan(firstAnalog);
  });

  it('getFace 未知名回退默认表盘', () => {
    expect(getFace('not-exist').id).toBe(DEFAULT_FACE_ID);
  });

  it('hasFace 判断注册状态', () => {
    expect(hasFace('chrono')).toBe(true);
    expect(hasFace('nope')).toBe(false);
  });

  it('listFaceOptions 输出纯数据摘要（含 id/label/kind/source，排序与 listFaces 一致）', () => {
    const options = listFaceOptions();
    expect(options.map((o) => o.id)).toEqual(listFaces().map((f) => f.id));
    for (const o of options) {
      expect(o.label.length).toBeGreaterThan(0);
      expect(['digital', 'analog']).toContain(o.kind);
      expect(['builtin', 'thirdparty']).toContain(o.source);
      // 纯数据摘要不含组件引用（可安全跨全局 API / 序列化边界）
      expect('component' in o).toBe(false);
    }
    // 摘要中显式包含第三方表盘 diver
    expect(options.some((o) => o.id === 'diver' && o.source === 'thirdparty')).toBe(true);
  });

  it('内置 15 款表盘携带完整元数据（作者/版本/简介/详情/指南/主页/协议）', () => {
    const builtins = listFaceOptions().filter((o) => o.source === 'builtin');
    expect(builtins).toHaveLength(15);
    for (const o of builtins) {
      expect(o.author).toBeTruthy();
      expect(o.version).toBeTruthy();
      expect(o.summary).toBeTruthy();
      expect(o.description).toBeTruthy();
      expect(o.usage).toBeTruthy();
      expect(o.homepage).toBeTruthy();
      expect(o.license).toBeTruthy();
    }
  });

  it('时钟类型默认 schema 提供 hour24 / seconds（bind:field）', () => {
    expect(Array.isArray(CLOCK_TYPE_SCHEMA)).toBe(true);
    const keys = CLOCK_TYPE_SCHEMA.map((f) => f.key);
    expect(keys).toContain('hour24');
    expect(keys).toContain('seconds');
    for (const f of CLOCK_TYPE_SCHEMA) expect(f.bind).toBe('field');
  });

  it('内置表盘 source 均为 builtin', () => {
    for (const f of listFaces().filter((f) => f.source === 'builtin')) {
      expect(f.source).toBe('builtin');
    }
  });
});

describe('表盘渲染（真实挂载每款表盘）', () => {
  for (const face of listFaces()) {
    it(`${face.id}（${face.label}）挂载并渲染且无控制台报错`, () => {
      const errors: unknown[] = [];
      const origError = console.error;
      console.error = (...a: unknown[]) => { errors.push(a); };
      try {
        const wrapper = mount(face.component, { props: props() });
        // 模拟表盘用 SVG 绘制；数字表盘为纯 HTML 文本，按 kind 区分校验
        if (face.kind === 'analog') {
          expect(wrapper.find('svg').exists()).toBe(true);
        }
        // 渲染结果应含实质内容（非空壳）
        expect(wrapper.html().length).toBeGreaterThan(200);
        wrapper.unmount();
      } finally {
        console.error = origError;
      }
      expect(errors).toEqual([]);
    });
  }

  it('chrono 含照片级底图、双计时子盘与指针组结构', () => {
    const wrapper = mount(getFace('chrono').component, { props: props() });
    const html = wrapper.html();
    expect(html).toContain('<svg');
    expect(html).toContain('<image');
    // 品牌铭文与左右 60 秒 / 60 分钟子盘铭文、60 读数
    expect(html).toContain('SNOOZEPANEL');
    expect(html).toContain('SECONDS');
    expect(html).toContain('MINUTES');
    expect(html).toContain('>60</text>');
    // defs 渐变与裁剪 id 带 useId 实例前缀（避免多实例冲突），引用与定义一致
    expect(html).toMatch(/id="trackEnamel-[^"]+"/);
    expect(html).toMatch(/url\(#trackEnamel-[^)]+\)/);
    expect(html).toMatch(/id="dialClip-[^"]+"/);
    expect(html).toMatch(/url\(#dialClip-[^)]+\)/);
    wrapper.unmount();
  });

  it('ring 表盘开启秒时含连续游动墨滴走秒指示', () => {
    const wrapper = mount(getFace('ring').component, { props: props() });
    const html = wrapper.html();
    expect(html).toContain('ink-water-drop');
    expect(html).toContain('animation-delay');
    wrapper.unmount();
  });

  it('seconds=false 时表盘不渲染秒针/游滴', () => {
    const noSec = { ...props(), seconds: false };
    const ring = mount(getFace('ring').component, { props: noSec });
    expect(ring.html()).not.toContain('ink-water-drop');
    expect(ring.html()).not.toContain('stroke-dasharray');
    ring.unmount();
  });

  it('paper 主题下 chrono 仍正常渲染', () => {
    const wrapper = mount(getFace('chrono').component, {
      props: { now: NOW, seconds: true, hour24: true, theme: getTheme('paper') },
    });
    expect(wrapper.find('svg').exists()).toBe(true);
    wrapper.unmount();
  });

  it('diver 第三方表盘含表圈刻度/夜光/日期窗结构', () => {
    const wrapper = mount(getFace('diver').component, { props: props() });
    const html = wrapper.html();
    expect(html).toContain('<svg');
    expect(html).toContain('660ft');
    expect(html).toContain('SNOOZE');
    expect(html).toContain('AUTOMATIC');
    wrapper.unmount();
  });

  it('paper 主题下 diver 仍正常渲染', () => {
    const wrapper = mount(getFace('diver').component, {
      props: { now: NOW, seconds: true, hour24: true, theme: getTheme('paper') },
    });
    expect(wrapper.find('svg').exists()).toBe(true);
    wrapper.unmount();
  });
});
