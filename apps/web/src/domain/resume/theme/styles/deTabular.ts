import type { ThemeTemplateConfig } from "@/domain/resume/theme/styles/createThemeTemplate";

export default {
  name: "德式表列", // 主题显示名称
  id: "deTabular" as const, // 主题编号
  design: ["single-column", "minimal"], // 单栏简约分类，不进入推荐
  description: "深灰标签标题、紧凑行距与月/年日期，呈现德国表格式履历的秩序感。", // 主题说明
  decisions: {
    layoutType: "singleColumn", // 单栏版式
    usesDateRail: true, // 经历日期放入左侧固定栏，贴近德国表格式履历
    topDecoration: "deTabularHeader", // 首页两格表头加刻度线页眉
  },
  ui: {
    theme: {
      color: "#374151", // 深灰主色，德国履历偏好稳重黑白灰
      titleTemplate: "darkLabelBar", // 模块标题：深色标签条
    },
    font: {
      family: "text-inter", // 无衬线字体，信息密度高时更清晰
      size: 13, // 正文字号偏小，容纳更多经历
      lineHeight: 1.45, // 行高偏紧，贴近表格式排布
    },
    page: {
      padding: {
        vertical: 30, // 上下页边距
        horizontal: 28, // 左右页边距
      },
      spacing: {
        paragraph: 5, // 段落间距
        module: 9, // 模块间距
      },
    },
    content: {
      dateStyle: "monthFirst", // 月/年顺序，符合德国写法
      infoSeparator: "line", // 并列信息用竖线分隔
    },
  },
} satisfies ThemeTemplateConfig;
