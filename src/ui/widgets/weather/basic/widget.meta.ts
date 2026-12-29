/** 天气·基础天气（内置样式）元数据 */
export default {
  label: '基础天气',
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '标准天气信息，含温度与天气状况。',
  description: '读取指定 weather.* 实体，展示当前温度与天气状况。',
  usage: '选中天气组件，在属性面板选择天气实体（如 weather.home）。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '晴雨冷暖，先知一步',
    features: ['实时天气', '温度湿度'],
  },
};
