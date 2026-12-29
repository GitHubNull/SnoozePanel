/** 经典模拟表盘元数据 */
export default {
  label: '经典模拟',
  kind: 'analog' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '经典指针表盘，演绎传统机械腕表质感。',
  description: '以时针、分针、秒针呈现时间，表盘刻度清晰，适合喜欢传统腕表外观的用户。',
  usage: '在表盘市场选择「经典模拟」，可搭配日期 / 天气等组件使用。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '经典，永不退场',
    subTagline: '三针从容，刻度分明，一如百年前的模样',
    features: ['传统三针', '清晰刻度', '隽永造型'],
  },
};
