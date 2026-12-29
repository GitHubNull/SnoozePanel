/**
 * 表盘 defs 唯一 id 前缀生成器。
 * 本项目的 mountFacePreview 每次挂载都会新建独立 Vue createApp 根，根实例内的 useId() 会从 v-0 重新计数，
 * 同页挂多个预览（或市场缩略图与详情预览并存）时会出现渐变 / clipPath id 冲突；模块级序号叠加随机段可避免跨根与 HMR 重载冲突。
 */
let seq = 0;

export function uniqueFaceUid(): string {
  seq += 1;
  return `f${seq}${Math.random().toString(36).slice(2, 7)}`;
}
