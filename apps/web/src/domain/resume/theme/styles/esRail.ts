import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "西语细栏", // 主题显示名称
  id: "esRail" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "短线引题配陶土色主色，单栏疏朗，贴合西班牙 CV 的轻快节奏。", // 主题说明
  decisions: {
    layoutType: "singleColumn", // 单栏版式
    topDecoration: "esRailHeader", // 首页暖色带配圆点页眉
  },
  ui: {
    theme: {
      color: "#9a3412", // 陶土色主色，西班牙简历常见暖色点缀
      titleTemplate: "leadingDashTitle", // 模块标题：前置短线
    },
    font: {
      size: 14, // 正文字号
      lineHeight: 1.55, // 行高
    },
    page: {
      padding: {
        vertical: 30, // 上下页边距
        horizontal: 32, // 左右页边距
      },
      spacing: {
        paragraph: 6, // 段落间距
        module: 10, // 模块间距
      },
    },
    content: {
      dateStyle: "dash", // 年月用短横线分隔，符合西班牙写法
      infoSeparator: "dot", // 并列信息用圆点分隔
    },
  },
} satisfies ThemeTemplateConfig;
