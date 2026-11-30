/**
 * 简历纸张尺寸：预览排版、分页、打印与导出共用同一份尺寸口径。
 * 旧简历缺少该字段时按 A4 读取，保证既有内容排版不变。
 */

/** 纸张尺寸编号 */
export type ResumePaperSize = "a4" | "letter";

/** 单个纸张尺寸的度量与打印参数 */
export interface PaperSizeMetrics {
  /** 排版宽度（px，96dpi） */
  widthPx: number;
  /** 排版高度（px，96dpi） */
  heightPx: number;
  /** 打印页面宽度（mm） */
  widthMm: number;
  /** 打印页面高度（mm） */
  heightMm: number;
  /** 浏览器打印使用的页面尺寸名称 */
  cssPageSize: string;
}

/** 支持的纸张尺寸表 */
export const PAPER_SIZES: Record<ResumePaperSize, PaperSizeMetrics> = {
  // A4：210 × 297 毫米
  a4: {
    widthPx: 794,
    heightPx: 1123,
    widthMm: 210,
    heightMm: 297,
    cssPageSize: "A4",
  },
  // US Letter：8.5 × 11 英寸
  letter: {
    widthPx: 816,
    heightPx: 1056,
    widthMm: 215.9,
    heightMm: 279.4,
    cssPageSize: "letter",
  },
};

/** 默认纸张尺寸，用于缺失配置的旧简历 */
export const DEFAULT_PAPER_SIZE: ResumePaperSize = "a4";

/** 解析纸张尺寸编号，未知值回退到 A4 */
export const normalizePaperSize = (value?: string): ResumePaperSize =>
  value === "letter" ? "letter" : DEFAULT_PAPER_SIZE;

/** 按编号读取纸张尺寸度量 */
export const resolvePaperSize = (value?: string): PaperSizeMetrics =>
  PAPER_SIZES[normalizePaperSize(value)];
