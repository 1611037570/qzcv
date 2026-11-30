/** 气泡相对目标的方位 */
export type TourPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

/** 引导步骤配置 */
export interface SfTourStep {
  /** 目标元素选择器或元素，留空时气泡在屏幕中央展示 */
  target?: string | HTMLElement | (() => HTMLElement | null);
  /** 步骤标题 */
  title?: string;
  /** 步骤说明 */
  description?: string;
  /** 气泡相对目标的位置，留空时使用组件默认方位 */
  placement?: TourPlacement;
  /** 是否显示箭头，留空时使用组件默认值 */
  showArrow?: boolean;
  /** 是否启用遮罩，留空时使用组件默认值 */
  mask?: boolean | Record<string, unknown>;
  /** 自定义气泡内容样式 */
  contentStyle?: Record<string, unknown>;
}
