// 宿主工具说明：只在简历编辑器运行时追加，通用技能正文不写具体工具名。
export const RESUME_SKILL_HOST_NOTES: Record<string, string> = {
  resume_translate: `# 宿主执行说明
- 字段格式以 read_resume_guidance 读取的 resume_data_contract 为准，不臆造未声明的字段。
- 翻译写入通过 propose_resume_edits 提交，展示标题通过 updateModuleTitle 修改，module 始终使用稳定 key。
- 内容写入成功后调用 update_resume_language 同步界面语言。`,
};
