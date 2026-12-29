/** 日历·传统台历（内置样式）元数据 */
import type { PropertyField } from '@/ui/plugins/types';

/** 样式级属性 schema：周起始日复用内置字段；农历/节气显隐走 options 透传 */
const schema: PropertyField[] = [
  { key: 'week_start', label: '周起始日', type: 'select', bind: 'field', default: 1,
    options: [{ label: '周一', value: 1 }, { label: '周日', value: 0 }] },
  { key: 'show_lunar', label: '显示农历', type: 'boolean', bind: 'option', default: true },
  { key: 'show_solar_term', label: '显示节气', type: 'boolean', bind: 'option', default: true },
];

export default {
  label: '传统台历',
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '传统挂墙台历风格：红金横幅 + 农历与节气标注。',
  description:
    '复刻传统台历版式：顶部红色横幅（年份、扇形月份数字、干支生肖与当月节气），' +
    '日格含公历大数字与农历/节气小字（节气优先于农历日名），周末红色标注，今日红底圆标记。',
  usage: '选中日历组件，在样式选择中切换为「传统台历」；属性面板可配置周起始日与农历/节气显隐。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    accent: '#d05448',
    tagline: '红金台历，岁时有礼',
    subTagline: '农历节气，尽在日历一隅',
    features: ['红金横幅', '农历节气', '今日红标'],
  },
  schema,
};
