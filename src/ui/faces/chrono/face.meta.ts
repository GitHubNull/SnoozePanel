/** 机械计时码表表盘元数据（品质标杆） */
export default {
  label: '机械计时码表',
  kind: 'analog' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '高还原度机械计时码表，小表盘与指针细节考究。',
  description: '复刻机械计时码表的盘面布局，包含小秒盘与精致刻度，作为仓库内品质标杆表盘。',
  usage: '在表盘市场选择「机械计时码表」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '分秒必争，尽在掌握',
    subTagline: '三眼计时，机械之魂',
    features: ['三眼计时', '测速刻度', '立体子盘'],
  },
};
