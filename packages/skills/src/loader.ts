import { skillOverviews } from "./generated/catalog";
import { skillTemplates } from "./generated/templates";
import type { SkillCatalogEntry, SkillDefinition } from "./types";

// 目录项与正文分离，技能正文只在被任务或参考资料读取时加载。
export const loadSkillDefinition = async (entry: SkillCatalogEntry): Promise<SkillDefinition> => ({
  id: entry.id,
  kind: entry.kind,
  skill: entry.skill,
  name: entry.name,
  description: entry.description,
  file: entry.file,
  instructions: await entry.load(),
});

// 按标识读取模板正文，供项目生成报告或正文骨架时套用。
export const loadSkillTemplate = async (id: string): Promise<string> => {
  const template = skillTemplates.find((item) => item.id === id);
  if (!template) throw new Error(`未注册的技能模板：${id}`);
  return template.load();
};

// 按技能包读取 SKILL.md 总纲，供项目侧注入路由、底线与自检。
export const loadSkillOverview = async (skill: string): Promise<string> => {
  const overview = skillOverviews.find((item) => item.skill === skill);
  if (!overview) throw new Error(`未注册的技能总纲：${skill}`);
  return overview.load();
};
