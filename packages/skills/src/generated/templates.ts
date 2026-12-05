// 由 scripts/buildSkillContent.mjs 从技能包 templates/ 生成，请勿手改。
import type { SkillTemplate } from "../types";

// 可复用模板：摘要来自 frontmatter，正文由动态导入按需加载。
export const skillTemplates: SkillTemplate[] = [
  {
    id: "job_match_report",
    skill: "resume-copilot",
    name: "JD 匹配报告",
    description: "按 JD 做匹配分析时套用。含 JD 拆解表、要求与证据映射表、缺口清单、改写建议与风险提示。",
    file: "templates/job-match-report.md",
    load: async () => (await import("./templateBodies/job_match_report")).default,
  },
  {
    id: "evaluation_report",
    skill: "resume-copilot",
    name: "简历评估报告",
    description: "输出六维评估报告时套用。含总分、维度表、硬伤清单、改进建议与待确认项，附示例填法，按此结构写具体结论而不是留成 XX。",
    file: "templates/evaluation-report.md",
    load: async () => (await import("./templateBodies/evaluation_report")).default,
  },
  {
    id: "resume_outline",
    skill: "resume-copilot",
    name: "简历结构骨架",
    description: "起草或重构整份简历时套用。按校招、社招、技术、管理四种场景给出模块顺序与每块条目数，骨架里的名称与经历都写成可直接替换的具体内容，不是留 XX。",
    file: "templates/resume-outline.md",
    load: async () => (await import("./templateBodies/resume_outline")).default,
  },
  {
    id: "resume_sample",
    skill: "resume-copilot",
    name: "完整简历范例",
    description: "需要一份能直接改的完整简历时套用。给两份成稿范例（校招、社招），公司名、项目名、职责与量化全部写实，用户只需替换成自己的真实信息。",
    file: "templates/resume-sample.md",
    load: async () => (await import("./templateBodies/resume_sample")).default,
  },
  {
    id: "greeting_set",
    skill: "resume-copilot",
    name: "打招呼语模板集",
    description: "生成投递开场、内推、邮件自荐、社交平台私信时套用。四种场景各一套骨架与示例成稿，照示例写出具体内容而不是留成 XX。",
    file: "templates/greeting-set.md",
    load: async () => (await import("./templateBodies/greeting_set")).default,
  },
  {
    id: "cover_letter_set",
    skill: "resume-copilot",
    name: "求职信模板集",
    description: "写求职信或自荐信时套用。含中文正式版、英文版、精简版三套骨架与示例成稿，照示例写出具体内容而不是留成 XX。",
    file: "templates/cover-letter-set.md",
    load: async () => (await import("./templateBodies/cover_letter_set")).default,
  },
  {
    id: "career_plan",
    skill: "resume-copilot",
    name: "职业规划路线",
    description: "输出职业规划时套用。含现状定位、方向评分表、里程碑计划表与风险清单，行动必须带验证标准，每个位置附示例填法。",
    file: "templates/career-plan.md",
    load: async () => (await import("./templateBodies/career_plan")).default,
  },
  {
    id: "life_summary",
    skill: "resume-copilot",
    name: "经历梳理总结",
    description: "做经历主线梳理或面试自述时套用。含主线、阶段、能力与成果、当前阶段与信息空白五部分，每个位置附示例填法，照示例写具体内容而不是留成 XX。",
    file: "templates/life-summary.md",
    load: async () => (await import("./templateBodies/life_summary")).default,
  },
  {
    id: "translation_checklist",
    skill: "resume-copilot",
    name: "简历翻译核对清单",
    description: "完成简历翻译后逐项核对，覆盖结构对应、术语一致、日期与数字、时态语气与待确认项。",
    file: "templates/translation-checklist.md",
    load: async () => (await import("./templateBodies/translation_checklist")).default,
  },
];
