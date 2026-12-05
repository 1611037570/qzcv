import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "俄式经典", // 主题显示名称
  id: "ruClassic" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "同色底线标题与深蓝主色，结构清晰，贴合俄罗斯 резюме 的正式观感。", // 主题说明
  decisions: {
    layoutType: "singleColumn", // 单栏版式
    topDecoration: "ruClassicHeader", // 首页俄文双线页眉
  },
  ui: {
    theme: {
      color: "#1e3a8a", // 深蓝主色，俄罗斯简历常见稳重蓝
      titleTemplate: "matchedUnderline", // 模块标题：同色底线
    },
    font: {
      size: 14, // 正文字号
      lineHeight: 1.5, // 行高
    },
    page: {
      padding: {
        vertical: 30, // 上下页边距
        horizontal: 30, // 左右页边距
      },
      spacing: {
        paragraph: 6, // 段落间距
        module: 9, // 模块间距
      },
    },
    content: {
      dateStyle: "dot", // 年月用点分隔，符合俄罗斯写法
      infoSeparator: "line", // 并列信息用竖线分隔
    },
  },
} satisfies ThemeTemplateConfig;
