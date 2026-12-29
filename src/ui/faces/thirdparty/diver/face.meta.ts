/**
 * 第三方潜水表表盘元数据（照片级拟物版）。
 */
export default {
  id: 'diver',
  label: '潜水表',
  kind: 'analog' as const,
  author: 'SnoozePanel 社区',
  version: '2.0.0',
  summary: '精钢壳 + 黑陶瓷表圈 + 深海蓝太阳纹盘的专业潜水表（照片级底图复刻）。',
  description: '照片级底图复刻经典机械潜水表：抛光拉丝精钢圆壳、无刻字黑陶瓷表圈配夜光倒三角珠与 10/20/30/40/50 刻度、深海蓝黑放射日芒盘、立体精钢包边夜光时标、3 点位钢框日历窗（真实日期）、夜光大内嵌精钢剑形时分针与标志性橙色棒棒糖秒针。',
  usage: '在表盘市场选择「潜水表」，点击「使用此表盘」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    accent: '#4fa8c0',
    tagline: '深海之上，从容读时',
    features: ['黑陶瓷外圈', '深海蓝日芒盘', '橙色棒棒糖秒针'],
  },
};
