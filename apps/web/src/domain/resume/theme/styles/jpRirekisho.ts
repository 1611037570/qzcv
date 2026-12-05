import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "日式履历", // 主题显示名称
  id: "jpRirekisho" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "个人信息通栏置顶、标题居中短横线，接近日本履历书的整齐排布。", // 主题说明
  decisions: {
    layoutType: "topUserSingleColumn", // 个人信息整块置顶，照片在左侧
    topDecoration: "jpRirekishoHeader", // 首页竖排履历书页眉
    pageBorder: {
      width: 1, // 细边框宽度
      color: "#1f2937", // 深灰框线，贴近履历书整页外框
    },
    avatarSize: {
      width: 90, // 证件照宽度，日本履历书照片偏小
      height: 120, // 证件照高度
    },
    regions: {
      user: {
        inset: {
          top: 0, // 上侧无额外留白
          right: 0, // 右侧无额外留白
          bottom: 18, // 与正文模块拉开距离
          left: 0, // 左侧无额外留白
        },
      },
    },
  },
  ui: {
    theme: {
      color: "#1f2937", // 深灰主色，日本履历书以黑白为主
      titleTemplate: "centeredShortRule", // 模块标题：居中短横线
    },
    font: {
      size: 14, // 正文字号
      lineHeight: 1.55, // 行高略松，便于阅读
    },
    page: {
      padding: {
        vertical: 28, // 上下页边距
        horizontal: 30, // 左右页边距
      },
      spacing: {
        paragraph: 5, // 段落间距
        module: 9, // 模块间距
      },
    },
    content: {
      dateStyle: "dot", // 年月用点分隔
      infoSeparator: "line", // 并列信息用竖线分隔
    },
  },
} satisfies ThemeTemplateConfig;
