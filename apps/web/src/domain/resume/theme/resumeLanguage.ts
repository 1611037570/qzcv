// 简历可展示的语言编号，与编辑器预览支持的语言清单保持一致。
export const RESUME_DISPLAY_LANG_CODES = ["zh", "en", "ja", "ko", "fr", "de", "es", "ru"];

// 把界面语言归一为简历展示语言：带地区的编号取主语言段，未支持的语言回退中文。
export const resolveResumeDisplayLanguage = (locale?: string): string => {
  const code = String(locale || "").trim().toLowerCase().split(/[-_]/)[0];
  return RESUME_DISPLAY_LANG_CODES.includes(code) ? code : "zh";
};
