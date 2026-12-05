import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "美式极简", // 主题显示名称
  id: "usMinimal" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "细线标题配单栏密排，贴近美国一页简历的克制版式。", // 主题说明
  decisions: {
    topDecoration: "usMinimalHeader", // 首页美式排印页眉
  },
  ui: {
    theme: {
      color: "#111827", // 近黑主色，美国简历少见彩色
      titleTemplate: "hairlineRule", // 模块标题：极细底线
    },
    font: {
      family: "text-inter", // 英文简历使用 Inter
      size: 14, // 正文字号
      lineHeight: 1.5, // 行高偏紧，控制在一页内
    },
    page: {
      padding: {
        vertical: 32, // 上下页边距
        horizontal: 32, // 左右页边距
      },
      spacing: {
        paragraph: 6, // 段落间距
        module: 10, // 模块间距
      },
    },
    content: {
      dateStyle: "monthFirst", // 月/年顺序，符合美国写法
      infoSeparator: "line", // 并列信息用竖线分隔
    },
  },
} satisfies ThemeTemplateConfig;
