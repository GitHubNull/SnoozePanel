/** 数字时钟表盘元数据 */
export default {
  label: '数字时钟',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '大字号数字时间，简洁直观，支持 24 小时制与秒显示。',
  description:
    '以醒目的数字呈现当前时间，适合绝大多数场景。可叠加日期、农历、天气等内容组件，是默认首选表盘。',
  usage: '在属性面板「时钟」中点击表盘卡片进入市场选择「数字时钟」；随后可切换 24 小时制与显示秒。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'center' as const,
    accent: '#6fb7ff',
    tagline: '时间，一目了然',
    subTagline: '超大字号，远观近看皆从容',
    features: ['超大数字', '秒位律动', '24 小时制'],
    heroZoom: 0.82,
  },
};
