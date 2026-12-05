import { industrySkillEntries } from "./generated/catalog";
import { loadSkillDefinition } from "./loader";

// 行业资料：简历与面试智能体共用同一份内容，只读，不承担任务。
export interface IndustryKnowledge {
  // 资料稳定标识。
  id: string;
  // 只读资料，不参与任务规划。
  role: "reference";
  // 资料展示名称。
  name: string;
  // 资料用途摘要。
  description: string;
  // 行业事实与分析参考正文。
  instructions: string;
}

// 行业资料注册项：目录阶段只保留摘要，正文按需读取。
export interface IndustryKnowledgeRegistration extends Omit<IndustryKnowledge, "instructions"> {
  // 按需读取资料正文。
  load: () => Promise<IndustryKnowledge>;
}

// 由技能目录派生行业资料注册项，避免资料摘要与正文各维护一份。
export const resumeIndustryKnowledge: IndustryKnowledgeRegistration[] = industrySkillEntries.map((entry) => ({
  id: entry.id,
  role: "reference",
  name: entry.name,
  description: entry.description,
  load: async () => {
    const skill = await loadSkillDefinition(entry);
    return {
      id: skill.id,
      role: "reference",
      name: skill.name,
      description: skill.description,
      instructions: skill.instructions,
    };
  },
}));
