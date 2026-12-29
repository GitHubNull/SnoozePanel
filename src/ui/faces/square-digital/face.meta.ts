/** 方形数字表盘元数据 */
export default {
  label: '方形数字',
  kind: 'digital' as const,
  author: 'SnoozePanel 官方',
  version: '3.1.0',
  summary: '实物拟物真空荧光管电子钟：做旧拉丝不锈钢外壳、烟色玻璃盖板、青绿 VFD 荧光数字与 LED 灯珠冒号。',
  description:
    '还原桌面实体荧光电子钟质感：做旧拉丝不锈钢外框（细发丝纹、多波段金属反光、角落氧化包浆、边角磨损亮痕与细划痕）配顶部不锈钢打盹键、下凹烟色亚克力玻璃与静态斜向反光；仅真空荧光管笔段、荧光日期字符与两颗 LED 灯珠冒号发光，熄灭段留有玻璃下幽灵影。支持秒位开关与 12/24 小时制（AM/PM）。',
  usage: '在表盘市场选择「方形数字」。',
  homepage: 'https://github.com/snoozepanel/snoozepanel',
  license: 'MIT',
  promo: {
    layout: 'center' as const,
    accent: '#3af2b6',
    tagline: '旧钢荧光，岁月留痕',
    subTagline: '拉丝不锈钢包浆与青绿荧光管',
    features: ['做旧不锈钢', 'VFD 荧光管', 'LED 灯珠冒号'],
    heroZoom: 0.82,
  },
};
