/** 辉光管时钟表盘元数据 */
export default {
  label: '辉光管时钟',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '1.0.0',
  summary: '复古桌面 Nixie 辉光管整钟：玻璃尖嘴灯管、橙红阴极数字透蜂窝铜网发光，配黄铜座与胡桃木底座。',
  description:
    '还原经典桌面辉光管时钟实物场景：HH : MM : SS 六支高透玻璃辉光管竖立于深胡桃木长底座上，管顶带排气尖嘴，内部有金属横梁支架、未点亮阴极残影与六角蜂窝铜网，琥珀橙红阴极数字带多层辉光与金黄热芯透网而发；两支细玻璃冒号灯管上下灯珠每秒明灭，底部配车削黄铜锥座。支持秒开关（关秒收为四管加单冒号居中）与 12/24 小时制（12h 木座嵌 AM/PM 黄铜铭牌）。',
  usage: '在表盘市场选择「辉光管时钟」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'center' as const,
    accent: '#ff8b14',
    tagline: '橙红辉光，复古电子之魂',
    subTagline: '玻璃尖嘴辉光管与胡桃木铜座',
    features: ['蜂窝铜网阴极', '琥珀辉光数字', '胡桃木黄铜座'],
    heroZoom: 0.85,
  },
};
