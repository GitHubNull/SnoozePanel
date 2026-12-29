/** 数字环表盘元数据 */
export default {
  label: '数字环',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '环形进度呈现时间的数字表盘。',
  description: '以环形进度条表示时 / 分，中央显示数字时间，兼顾信息与动感。',
  usage: '在表盘市场选择「数字环」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    accent: '#6fb7ff',
    tagline: '时之环，分秒成圆',
    subTagline: '环形进度，一眼知时',
    features: ['环形进度', '流动光弧', '中央读时'],
  },
};
