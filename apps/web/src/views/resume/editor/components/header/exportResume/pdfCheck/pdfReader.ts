export interface ParsedPdfResume {
  pages: number; // PDF 页数。
  text: string; // 从 PDF 本身提取的完整文字。
  name: string; // 从首页文字独立识别的姓名候选。
  emails: string[]; // 从 PDF 文字识别的邮箱。
  phones: string[]; // 从 PDF 文字识别的电话号码。
  work: string; // 工作经历标题之后的文字。
  internship: string; // 实习经历标题之后的文字。
  project: string; // 项目经历标题之后的文字。
  education: string; // 教育经历标题之后的文字。
  skill: string; // 专业技能标题之后的文字。
  honor: string; // 荣誉证书标题之后的文字。
  summary: string; // 个人优势或自我评价标题之后的文字。
}

const MAX_PDF_BYTES = 50 * 1024 * 1024;
const MAX_PDF_PAGES = 20;
const emailPattern = /[\w.+-]+\s*@\s*[\w.-]+\s*\.\s*[a-z]{2,}/gi; // 允许导出时在邮箱符号两侧插入空格。
const phonePattern = /(?:\+?\d[\d\s()\-－–—]{6,}\d)/g;
const headingPatterns = {
  work: /^(工作经历|工作经验|职业经历|work experience|employment|professional experience)$/i, // 通用工作模块标题。
  internship: /^(实习经历|实习经验|internship|internship experience)$/i, // 通用实习模块标题。
  project: /^(项目经历|项目经验|projects?|project experience)$/i, // 通用项目模块标题。
  education: /^(教育经历|教育背景|学历教育|education|academic background)$/i, // 通用教育模块标题。
  skill: /^(专业技能|技能|技能特长|skills?|technical skills)$/i, // 通用技能模块标题。
  honor: /^(荣誉证书|获奖经历|荣誉奖项|证书|honors?|awards?|certificates?)$/i, // 通用荣誉模块标题。
  summary: /^(个人优势|自我评价|个人简介|个人总结|summary|profile|about me)$/i, // 通用个人总结标题。
  other: /^(求职意向|社交账号|作品集|论文发表|志愿服务经历|社团经历|语言能力|兴趣爱好|portfolio|publications|languages|interests)$/i, // 不采集正文的其他标题，用于结束当前模块。
};
const isHeadingLine = (line: string) => Object.values(headingPatterns).some((pattern) => pattern.test(line));
const digits = (value: string) => value.replace(/\D/g, "");

const PHONE_CONTEXT = /电话|手机|联系方式|联系电话|\b(?:mobile|phone|tel)\b/i; // 带电话标签的行可以适度放宽号码格式。
const NON_PHONE_CONTEXT = /QQ|微信|wechat|weixin|学号|工号|邮编|编号|身份证/i; // 这些标签后的数字不是电话。

// 判断候选串是否像电话号码，过滤日期区间、日期与号码拼接等误识别
const isLikelyPhone = (raw: string, hasContext: boolean) => {
  const value = raw.trim();
  const valueDigits = digits(value);
  if (valueDigits.length < 7 || valueDigits.length > 15) return false;
  // 年份区间与带年月日的日期不是电话
  if (/(?:19|20)\d{2}\s*[-–—~至]\s*(?:19|20)\d{2}/.test(value)) return false;
  if (/(?:19|20)\d{2}[.\-/年]\d{1,2}/.test(value)) return false;
  // 分组里出现年份且总位数超过手机号长度时，判定为电话与日期的拼接
  if (/(?:^|[^\d])(?:19|20)\d{2}(?!\d)/.test(value) && valueDigits.length > 11) return false;
  // 8 位纯数字且符合年月日结构时视为日期
  if (valueDigits.length === 8 && /^(?:19|20)\d{6}$/.test(valueDigits)) {
    const month = Number(valueDigits.slice(4, 6));
    const day = Number(valueDigits.slice(6, 8));
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return false;
  }
  // 有电话标签时放宽格式要求，避免漏识别海外或特殊格式号码
  if (hasContext) return true;
  const compact = value.replace(/[\s()\-－–—]/g, "");
  if (/^\+\d{7,15}$/.test(compact)) return true; // 国际号码
  if (/^1[3-9]\d{9}$/.test(valueDigits)) return true; // 国内手机号
  if (/^0\d{9,11}$/.test(valueDigits)) return true; // 带区号固话
  // 带分隔符的分组号码，如 138 0013 8000
  return /[\s()\-－–—]/.test(value) && valueDigits.length >= 7 && valueDigits.length <= 15;
};

// 判断号码前是否紧挨着非电话标签，避免把 QQ 号、学号等当成电话
const isNonPhoneNumber = (line: string, start: number) => {
  const before = line.slice(Math.max(0, start - 10), start);
  return NON_PHONE_CONTEXT.test(before);
};

// 逐行提取电话，避免跨行把电话与日期数字拼成一个号码
const extractPhones = (text: string) => {
  const result = new Set<string>();
  // 邮箱里的 QQ 号等数字不是电话，先移除邮箱再提取
  const sanitized = text.replace(emailPattern, " ");
  for (const line of sanitized.split("\n")) {
    const hasContext = PHONE_CONTEXT.test(line);
    for (const match of line.matchAll(phonePattern)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      // 候选串两侧不能紧邻其他数字，避免截取长数字的后半段
      if (/\d/.test(line[start - 1] || "") || /\d/.test(line[end] || "")) continue;
      // 网址路径中的数字（如 github.com/1611037570）不是电话
      if (/[/._-]/.test(line[start - 1] || "")) continue;
      // 邮箱前缀与非电话标签后的数字不作为电话
      if (/^\s*@/.test(line.slice(end, end + 4)) || isNonPhoneNumber(line, start)) continue;
      if (!isLikelyPhone(match[0], hasContext)) continue;
      result.add(digits(match[0]));
    }
  }
  return [...result];
};

// 检测器只读取 PDF 字节；不接触预览 DOM、主题编号和简历源数据。
export const parsePdfResume = async (file: Blob): Promise<ParsedPdfResume> => {
  if (file.size > MAX_PDF_BYTES) throw new Error("PDF 文件不能超过 50MB");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder().decode(bytes.subarray(0, 1024)).includes("%PDF-")) {
    throw new Error("请选择有效的 PDF 文件");
  }
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({ data: bytes, isEvalSupported: false, useSystemFonts: true });
  let passwordRequired = false;
  task.onPassword = () => {
    passwordRequired = true;
    void task.destroy().catch(() => {});
  };
  try {
    const pdf = await task.promise;
    if (pdf.numPages > MAX_PDF_PAGES) throw new Error("PDF 最多支持 20 页");
    const pageTexts: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const lines: string[] = [];
      let line = "";
      let previousY: number | null = null;
      let previousEndX = 0;
      for (const entry of content.items) {
        if (!("str" in entry) || !entry.str) continue;
        const x = entry.transform[4];
        const y = entry.transform[5];
        if (previousY !== null && Math.abs(y - previousY) > 2) {
          if (line.trim()) lines.push(line.trim());
          line = "";
        } else if (line && x - previousEndX > 2) {
          line += " ";
        }
        line += entry.str;
        previousY = y;
        previousEndX = x + entry.width;
        if (entry.hasEOL) {
          if (line.trim()) lines.push(line.trim());
          line = "";
          previousY = null;
        }
      }
      if (line.trim()) lines.push(line.trim());
      pageTexts.push(lines.join("\n"));
      page.cleanup();
    }
    const text = pageTexts.join("\n");
    const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
    const emails = [...new Set(text.match(emailPattern)?.map((value) => value.replace(/\s+/g, "").toLowerCase()) ?? [])];
    const phones = extractPhones(text);
    // 姓名仅由 PDF 首页前几行推断；无法可靠识别时留空，不使用源简历回填。
    const name = (pageTexts[0] || "").split("\n").slice(0, 12).map((value) => value.trim()).find((value) =>
      (/^[\p{Script=Han}·\s]{2,8}$/u.test(value) || /^[A-Za-z][A-Za-z .'-]{3,39}$/.test(value)) &&
      !isHeadingLine(value) &&
      !/^(简历|姓名|resume|curriculum vitae)$/i.test(value)
    ) || "";
    // 按标准标题切分各段原文，供识别结果与字段核对使用
    type SectionKey = "work" | "internship" | "project" | "education" | "skill" | "honor" | "summary";
    let active: SectionKey | "" = "";
    const sections: Record<SectionKey, string[]> = {
      work: [], // 工作经历标题下的文字行。
      internship: [], // 实习经历标题下的文字行。
      project: [], // 项目经历标题下的文字行。
      education: [], // 教育经历标题下的文字行。
      skill: [], // 专业技能标题下的文字行。
      honor: [], // 荣誉证书标题下的文字行。
      summary: [], // 个人优势或自我评价标题下的文字行。
    };
    for (const line of lines) {
      if (headingPatterns.work.test(line)) { active = "work"; continue; }
      if (headingPatterns.internship.test(line)) { active = "internship"; continue; }
      if (headingPatterns.project.test(line)) { active = "project"; continue; }
      if (headingPatterns.education.test(line)) { active = "education"; continue; }
      if (headingPatterns.skill.test(line)) { active = "skill"; continue; }
      if (headingPatterns.honor.test(line)) { active = "honor"; continue; }
      if (headingPatterns.summary.test(line)) { active = "summary"; continue; }
      if (headingPatterns.other.test(line)) { active = ""; continue; }
      if (active) sections[active].push(line);
    }
    return {
      pages: pdf.numPages,
      text,
      name,
      emails,
      phones,
      work: sections.work.join("\n"),
      internship: sections.internship.join("\n"),
      project: sections.project.join("\n"),
      education: sections.education.join("\n"),
      skill: sections.skill.join("\n"),
      honor: sections.honor.join("\n"),
      summary: sections.summary.join("\n"),
    };
  } catch (error) {
    if (passwordRequired) throw new Error("暂不支持加密 PDF，请解除密码后重试");
    throw error;
  } finally {
    await task.destroy();
  }
};
