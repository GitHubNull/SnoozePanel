/** 方形数字表盘元数据 */
export default {
  label: '方形数字',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '方形电子时钟，大数字时间 + 日期星期信息面板。',
  description:
    '以方形面板呈现电子时钟质感，大号数字时间搭配日期、星期信息，适合喜欢现代电子表外观的用户。',
  usage: '在表盘市场选择「方形数字」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'center' as const,
    accent: '#6fb7ff',
    tagline: '方正读时，信息有序',
    subTagline: '大数字配日期，一屏尽览',
    features: ['方形大屏', '大数字', '日期面板'],
    heroZoom: 0.82,
  },
};
