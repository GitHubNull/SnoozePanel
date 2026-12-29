/** 航海天文台表盘元数据 */
export default {
  label: '航海天文台',
  kind: 'analog' as const,
  author: 'SnoozePanel 官方',
  version: '2.0.0',
  summary: '白瓷盘 + 蓝色罗马字 + 月相窗的航海天文台风格（照片级底图复刻）。',
  description: '照片级底图复刻航海天文台钟：玫瑰金钱币纹表圈、白珐琅盘、径向罗马字、动力储存子盘（真实 24 小时）、月相窗（真实农历推算的真实月面）叠小秒针。',
  usage: '在表盘市场选择「航海天文台」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    accent: '#5b8ac0',
    tagline: '向海而生，精准如钟',
    subTagline: '白瓷盘上，月相圆缺有时',
    features: ['白珐琅盘', '罗马时标', '月相视窗', '动力储存'],
  },
};
