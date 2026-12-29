/** 数字时钟表盘元数据（翻牌钟版） */
export default {
  label: '数字时钟',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '2.2.0',
  summary: '机械翻牌钟效果：黑色圆角对折卡 + 中间折痕线 + 白粗数字，变化时上半页翻落切换。',
  description: '参考经典翻牌倒计时实现的机械翻牌钟（Split-Flap）：每位数字独立一张黑色圆角对折卡牌，带水平折痕线与细银灰外框，白色粗体 Helvetica 数字上下拼合对齐；数字位发生变化时旧上半页绕折痕向下翻落、新下半页从背面展开归位（0.72s 短于 1 秒走秒间隔，不串牌）。支持显示秒开关（开=HH:MM:SS 六张牌、关=HH:MM 四张稍大牌）与 24/12 小时制（12h 附 AM/PM 标识），浅色与深色主题均清晰可读。',
  usage: '在属性面板「时钟」中点击表盘卡片进入市场选择「数字时钟」；可切换 24 小时制与显示秒。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'center' as const,
    accent: '#9aa3b2',
    tagline: '一页一秒，机械翻时',
    subTagline: '折痕轻响，分秒落定',
    features: ['机械翻牌卡', '对折翻页动效', '24 小时制'],
    heroZoom: 0.95,
  },
};
