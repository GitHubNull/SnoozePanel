/** 极简正装表盘元数据 */
export default {
  label: '极简正装',
  kind: 'analog' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '极简正装表盘，留白克制、气质优雅。',
  description: '去除多余装饰，仅保留必要刻度与指针，适合追求简洁风格的正装场景。',
  usage: '在表盘市场选择「极简正装」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '少即是多，留白有度',
    subTagline: '删繁就简，只留时间本身',
    features: ['极简刻度', '正装气质', '克制美学'],
  },
};
