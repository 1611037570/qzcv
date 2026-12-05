import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "法式编辑", // 主题显示名称
  id: "frEditorial" as const, // 主题编号
  design: ["single-column", "polished"], // 单栏精美分类，不进入推荐
  description: "衬线字体与右延细线标题，留白克制，接近法国 CV 的编辑排版。", // 主题说明
  decisions: {
    layoutType: "singleColumn", // 单栏版式
    topDecoration: "frEditorialHeader", // 首页法式菱形双线页眉
  },
  ui: {
    theme: {
      color: "#1a1a1a", // 近黑主色，法国 CV 少见高饱和色
      titleTemplate: "trailingRule", // 模块标题：右延细线
    },
    font: {
      family: "text-eb-garamond", // 衬线字体，贴近法国编辑式 CV
      size: 15, // 正文字号
      lineHeight: 1.55, // 行高放松，便于长段阅读
    },
    page: {
      padding: {
        vertical: 32, // 上下页边距
        horizontal: 34, // 左右页边距
      },
      spacing: {
        paragraph: 7, // 段落间距
        module: 11, // 模块间距
      },
    },
    content: {
      dateStyle: "monthFirst", // 月/年顺序，符合法国写法
      infoSeparator: "dot", // 并列信息用圆点分隔
    },
  },
} satisfies ThemeTemplateConfig;
