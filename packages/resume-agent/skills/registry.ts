import { loadSkillDefinition, loadSkillOverview, resumeSkillCatalog, type SkillCatalogEntry } from "@snowflake/skills";
import { loadSkillResource, type Skill, type SkillRegistration } from "../types";
import { RESUME_SKILL_HOST_NOTES } from "./hostNotes";
import { RESUME_SKILL_POLICIES } from "./policies";
import { RESUME_DATA_CONTRACT_DESCRIPTION, resumeDataContract } from "./skill_resume_data_contract";

// 目录项装配为本包技能：补上完成策略与宿主工具说明，正文保持通用。
const toRegistration = (entry: SkillCatalogEntry): SkillRegistration => ({
  id: entry.id,
  role: entry.kind,
  name: entry.name,
  description: entry.description,
  load: async () => {
    const skill = await loadSkillDefinition(entry);
    // 宿主专属的工具名与字段规范只在运行时追加，不写进通用技能正文。
    const hostNote = RESUME_SKILL_HOST_NOTES[skill.id];
    const loaded: Skill = {
      id: skill.id,
      role: skill.kind,
      name: skill.name,
      description: skill.description,
      instructions: hostNote ? `${skill.instructions.trim()}\n\n${hostNote}` : skill.instructions,
      completionPolicy: RESUME_SKILL_POLICIES[skill.id],
    };
    return loaded;
  },
});

// 简历数据规范由当前表单结构生成，属于宿主数据契约，不进入通用技能库。
const dataContractRegistration: SkillRegistration = {
  id: "resume_data_contract",
  role: "reference",
  name: "简历数据规范",
  description: RESUME_DATA_CONTRACT_DESCRIPTION,
  load: async (context) => resumeDataContract({ moduleKeys: context?.moduleKeys }),
  // 数据规范支持按模块读取，只注入目标模块的字段契约。
  loadVariant: async (moduleKey, context) => resumeDataContract({ module: moduleKey, moduleKeys: context?.moduleKeys }),
};

// 简历智能体的完整按需能力目录；数据规范沿用宿主契约，其余来自通用技能库。
export const resumeSkillRegistry: SkillRegistration[] = [
  dataContractRegistration,
  ...resumeSkillCatalog.map(toRegistration),
  // SKILL.md 总纲：路由表、通用底线、规则优先级与自检，此前只有上传包才带这部分内容。
  {
    id: "overview_resume_copilot",
    role: "reference",
    name: "简历技能总纲",
    description: "简历技能的总纲：任务路由、通用底线、规则优先级与交付前自检。需要判断该用哪种能力、或需要统一底线与自检时读取。",
    load: async () => ({
      id: "overview_resume_copilot",
      role: "reference",
      name: "简历技能总纲",
      description: "简历技能的总纲：任务路由、通用底线、规则优先级与交付前自检。需要判断该用哪种能力、或需要统一底线与自检时读取。",
      instructions: await loadSkillOverview("resume-copilot"),
    }),
  },
];

// 任务规划器只接收任务能力目录。
export const resumeTaskCapabilities = resumeSkillRegistry.filter((skill) => skill.role === "task");

// 统一参考工具只接收参考知识目录。
export const resumeReferenceSkills = resumeSkillRegistry.filter((skill) => skill.role === "reference");

// 固定入口直接指定能力时，按标识装配完整技能。
export const loadResumeSkill = async (id: string): Promise<Skill> => {
  const registration = resumeSkillRegistry.find((skill) => skill.id === id);
  if (!registration) throw new Error(`未注册的简历技能：${id}`);
  return loadSkillResource(registration);
};
