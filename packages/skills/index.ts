// 简历技能库统一出口：技能内容以包根目录技能包里的 Markdown 为准，本文件只暴露目录与按需正文。
export type { SkillCatalogEntry, SkillDefinition, SkillKind, SkillOverviewEntry, SkillTemplate } from "./src/types";
export { industrySkillEntries, resumeSkillCatalog, skillOverviews, taskSkillEntries } from "./src/generated/catalog";
export { skillTemplates } from "./src/generated/templates";
export { loadSkillDefinition, loadSkillOverview, loadSkillTemplate } from "./src/loader";
export { resumeIndustryKnowledge } from "./src/industryKnowledge";
export type { IndustryKnowledge, IndustryKnowledgeRegistration } from "./src/industryKnowledge";
