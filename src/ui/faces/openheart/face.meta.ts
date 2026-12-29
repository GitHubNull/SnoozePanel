/** 开心机械表盘元数据 */
export default {
  label: '开心机械',
  kind: 'analog' as const,
  author: 'SnoozePanel 官方',
  version: '3.0.0',
  summary: '白盘蓝针 + 24 小时日芒盘 + 星期/日期子盘 + 6 点位露摆轮开心窗（照片级底图复刻）。',
  description: '照片级底图复刻开心机械表：精钢壳暖白盘、蓝色剑形时标与钢珠分钟轨、顶部 24 小时数字环配蓝金日芒纹盘、左星期 1–7 / 右日期 1–31 奇数子盘（真实数据）、开心窗 60 秒刻度环（真实秒针扫过）、金摆轮机芯与 AUTOMATIC / SNOOZEPANEL 铭文，蓝色太妃针。',
  usage: '在表盘市场选择「开心机械」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'split' as const,
    tagline: '开心一窗，机芯可见',
    subTagline: '摆轮律动，日芒生辉',
    features: ['露摆轮', '日芒纹盘', '双子盘'],
  },
};
