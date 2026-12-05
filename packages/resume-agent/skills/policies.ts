import type { ResumeAgentCompletionPolicy } from "../runtime/types";

// 技能完成策略：正文由 @snowflake/skills 统一维护，本包只声明运行时的验收要求。
export const RESUME_SKILL_POLICIES: Record<string, ResumeAgentCompletionPolicy> = {
  // 编写、优化、匹配、评估、规划与总结的结论都必须基于真实读取的简历。
  resume_writing: { requiredEvidence: ["read"] },
  resume_optimization: { requiredEvidence: ["read"] },
  job_match: { requiredEvidence: ["read"] },
  greeting: { requiredEvidence: ["read"] },
  resume_score: { requiredEvidence: ["read"] },
  career_planning: { requiredEvidence: ["read"] },
  life_summary: { requiredEvidence: ["read"] },
  // 翻译只约束需要写入简历的情况，写入后还必须同步界面语言。
  resume_translate: {
    whenEffect: "resume_change", // 只约束需要写入简历的翻译任务。
    requiredEffects: ["language_update"], // 内容写入后还必须同步展示语言。
    evidenceOrder: [
      {
        evidence: "language_update", // 展示语言同步必须后执行。
        after: "resume_change", // 翻译内容写入必须先成功。
      },
    ],
    // 本轮读取涉及的模块都必须真实改写，一次局部写入不能代表整份翻译完成。
    scopeCoverage: "read_scope",
  },
};
