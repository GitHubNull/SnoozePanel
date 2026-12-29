/** 文本·基础文本（内置样式）元数据 */
export default {
  label: '基础文本',
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '通用自定义文本，支持实体占位符。',
  description: '渲染任意自定义文本，支持 {entity_id} 实体占位符取实时状态。',
  usage: '在组件分类中新增文本，编辑内容，如「室温 {sensor.temp}°C」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '你想说的，都在屏上',
    features: ['实体占位', '自由文本'],
  },
};
