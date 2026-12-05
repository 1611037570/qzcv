import { getResumeThemeTemplate, resumeThemeRegistry, themeTemplateList } from "@/domain/resume/theme/styles";
import { resolveThemeDecisions } from "@/domain/resume/theme/themeDecisions";
import { layoutUsesColumns, resolveLayoutColumns } from "@/domain/resume/theme/layouts";
import type { ResumeUi } from "@/domain/resume/theme/uiTypes";
import { resolveResumeDisplayLanguage } from "@/domain/resume/theme/resumeLanguage";
import { language } from "@/utils";
import { toRaw } from "vue";

/** 模板卡片只对应真实主题；标题样式由各主题预设独立选择。 */
export interface ResumeStyleTemplate {
  id: string; // 主题编号，用于套用与选中状态
  localeId: string; // 模板卡片名称与说明的翻译文案编号
  design: string[]; // 设计分类标签，供模板页筛选
  ui: ResumeUi; // 主题的完整界面配置
}

export const resumeStyleTemplateList: ResumeStyleTemplate[] = themeTemplateList.map((theme) => ({
  id: theme.id,
  localeId: theme.localeId ?? theme.id,
  design: [...theme.design],
  ui: getResumeThemeTemplate(theme.id).item.ui,
}));

// 新建简历的展示语言跟随当前界面语言，新建后的预览标题不再固定为中文。
export const getCurrentResumeLanguage = (): string => resolveResumeDisplayLanguage(language.value);

// 新建前补齐简历展示语言：卡片已带界面配置时只改语言，缺配置时仅写入语言覆盖项。
export const applyCurrentResumeLanguage = <T>(item: T): T => {
  if (!item) return item;
  // 新建入口的数据结构各异，这里只按界面配置的语言字段写入覆盖项。
  const target = item as { ui?: { content?: Record<string, any> } };
  target.ui = {
    ...(target.ui || {}),
    content: { // 内容模块的界面参数，此处只声明展示语言
      ...(target.ui?.content || {}),
      language: getCurrentResumeLanguage(), // 简历展示语言
    },
  };
  return item;
};

// 编辑器切换与模板库新建共用主题预设展开，避免两处分别计算栏位。
export const createResumeStyleUi = (preset: ResumeUi, moduleKeys: string[], language?: string, currentSkillTemplate?: string, currentHonorLayout?: ResumeUi["honor"]["layout"]): ResumeUi => {
  // 模板卡片经响应式列表传入时，先取原始预设再克隆。
  const ui = structuredClone(toRaw(preset));
  if (language !== undefined) ui.content.language = language;
  // 主题未声明专属技能模板时，保留当前简历选择的技能模板。
  if (currentSkillTemplate && !resumeThemeRegistry[ui.theme.template]?.ui.theme?.skillTemplate) {
    ui.theme.skillTemplate = currentSkillTemplate;
  }
  // 主题未指定荣誉布局时，保留简历当前选择的荣誉模板。
  if (currentHonorLayout && !resumeThemeRegistry[ui.theme.template]?.ui.honor?.layout) {
    ui.honor.layout = currentHonorLayout;
  }
  // 切换主题时头像外观使用新主题预设，确保尺寸与圆角同步更新。
  const { layoutType } = resolveThemeDecisions(ui.theme.template);
  ui.layout.columns = layoutUsesColumns(layoutType)
    ? resolveLayoutColumns(layoutType, moduleKeys, ui.layout.columns)
    : null;
  return ui;
};
