import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "韩式分块", // 主题显示名称
  id: "krBlockLine" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "深色块标题分节、正文单栏，贴合韩国企业简历的分块习惯。", // 主题说明
  decisions: {
    layoutType: "singleColumn", // 单栏版式
    topDecoration: "krBlockLineHeader", // 首页切角色块页眉
    avatarSize: {
      width: 90, // 证件照宽度
      height: 120, // 证件照高度
    },
  },
  ui: {
    theme: {
      color: "#1c2b4a", // 藏蓝主色，韩国简历常见深色标题块
      titleTemplate: "solidLabelRule", // 模块标题：实色块横线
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
        module: 10, // 模块间距
      },
    },
    content: {
      dateStyle: "dot", // 年月用点分隔
      infoSeparator: "dot", // 并列信息用圆点分隔
    },
  },
} satisfies ThemeTemplateConfig;
