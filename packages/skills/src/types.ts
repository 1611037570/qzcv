// 技能目录与正文分离：目录只保留摘要，正文按需加载，避免一次打包全部提示词。
export type SkillKind =
  // 参与任务规划的能力，例如简历编写、岗位匹配。
  | "task"
  // 执行过程中按需读取的参考资料，例如行业知识库。
  | "reference";

// 技能目录项：智能体只读取摘要，命中后才加载正文。
export interface SkillCatalogEntry {
  // 技能稳定标识，任务能力与参考资料共用同一命名空间。
  id: string;
  // 技能类型，决定它参与任务选择还是仅作为参考资料。
  kind: SkillKind;
  // 所属技能包目录名，多技能包共存时用于按包筛选。
  skill: string;
  // 技能展示名称。
  name: string;
  // 用途摘要，同时作为 WorkBuddy 技能包的索引说明。
  description: string;
  // 在 WorkBuddy 技能包内的相对路径，由构建脚本按此路径输出文件。
  file: string;
  // 按需加载 Markdown 正文。
  load: () => Promise<string>;
}

// 已加载正文的完整技能，是智能体运行时实际使用的内容。
export interface SkillDefinition extends Omit<SkillCatalogEntry, "load"> {
  // 已加载的 Markdown 正文。
  instructions: string;
}

// 技能总纲：SKILL.md 正文，含路由、底线与自检，供项目侧按需注入。
export interface SkillOverviewEntry {
  // 所属技能包目录名。
  skill: string;
  // 总纲稳定标识，固定为 overview_<技能包目录名>。
  id: string;
  // 总纲展示名称，取 SKILL.md 的中文展示名。
  name: string;
  // 按需加载总纲正文。
  load: () => Promise<string>;
}

// 可复用模板：输出报告、方案或正文骨架时套用，同样以 Markdown 维护。
export interface SkillTemplate {
  // 模板稳定标识。
  id: string;
  // 所属技能包目录名，多技能包共存时用于按包筛选。
  skill: string;
  // 模板展示名称。
  name: string;
  // 适用场景摘要。
  description: string;
  // 在技能包内的相对路径。
  file: string;
  // 按需加载模板正文。
  load: () => Promise<string>;
}
