/**
 * ATS 检测分析器：真实导出 PDF、解析文本层，再按 ATS 视角评分。
 * 所有结论都基于 PDF 文本层，不使用表单数据代替解析结果。
 */
import { $t } from "@/locales";
import { comparePdfResume } from "@/views/resume/editor/components/header/exportResume/pdfCheck/compareResume";
import {
  parsePdfResume,
  type ParsedPdfResume,
} from "@/views/resume/editor/components/header/exportResume/pdfCheck/pdfReader";
import { createServerPdfBlob } from "@/views/resume/editor/preview/resumePages/export/useServerPdfExport";

export type AtsDimensionKey = "parse" | "structure" | "content" | "keyword";
export type AtsStage = "exporting" | "parsing" | "scoring";

export interface AtsIssue {
  id: string; // 问题唯一编号，用于列表渲染
  dimension: AtsDimensionKey; // 问题所属评分维度
  severity: "error" | "warning" | "info"; // 问题严重程度
  title: string; // 问题标题
  detail: string; // 问题说明与证据
}

export interface AtsDimension {
  key: AtsDimensionKey; // 维度编号
  score: number; // 维度得分（0-100）
  weight: number; // 参与总分计算的权重
  enabled: boolean; // 本次检测是否启用该维度
}

export interface AtsKeywordHit {
  keyword: string; // 岗位要求中的关键词
  count: number; // 关键词在 PDF 文本中出现的次数
}

export interface AtsExtracted {
  name: string; // PDF 文本层中识别到的姓名
  emails: string[]; // PDF 文本层中识别到的邮箱
  phones: string[]; // PDF 文本层中识别到的电话
  work: string; // 工作经历标题之后的文本片段
  internship: string; // 实习经历标题之后的文本片段
  project: string; // 项目经历标题之后的文本片段
  education: string; // 教育经历标题之后的文本片段
  skill: string; // 专业技能标题之后的文本片段
  honor: string; // 荣誉证书标题之后的文本片段
  summary: string; // 个人优势或自我评价标题之后的文本片段
  text: string; // PDF 文本层完整内容
}

export interface AtsReport {
  total: number; // 加权总分（0-100）
  dimensions: AtsDimension[]; // 各维度得分
  issues: AtsIssue[]; // 问题清单
  keywords: { hits: AtsKeywordHit[]; misses: string[] } | null; // 关键词命中情况
  extracted: AtsExtracted; // PDF 中实际识别到的内容，用于核对识别效果
  pages: number; // 导出 PDF 页数
  chars: number; // 从 PDF 提取到的文本字符数
  analyzedAt: number; // 检测完成时间戳
  jdUsed: boolean; // 是否使用岗位要求参与检测
}

const DIMENSION_WEIGHTS: Record<AtsDimensionKey, number> = {
  parse: 40, // 可解析性权重最高，读不到内容时其余维度都无意义
  structure: 25, // 模块标题与日期等结构规范
  content: 15, // 占位文案、描述长度与量化成果
  keyword: 20, // 岗位关键词覆盖率
};

// 各规则的扣分幅度，集中管理便于调整评分口径
const DEDUCTIONS = {
  missingField: 15, // 每个缺失字段扣分
  missingFieldMax: 30, // 缺失字段最多扣分
  unclassifiedField: 5, // 每个未能稳定归类的字段扣分
  unclassifiedFieldMax: 15, // 未能归类最多扣分
  garbledText: 10, // 文本存在乱码
  readOrder: 10, // 阅读顺序错乱
  missingHeading: 15, // 缺少标准模块标题
  mixedDate: 10, // 日期格式不统一
  placeholder: 20, // 存在占位文案
  shortDescription: 5, // 每段过短描述扣分
  shortDescriptionMax: 20, // 过短描述最多扣分
  noMetrics: 10, // 缺少量化成果
};

// 英文虚词不参与关键词提取
const EN_STOP_WORDS = new Set([
  "and", "the", "with", "for", "you", "your", "our", "are", "was", "were",
  "will", "have", "has", "able", "from", "that", "this", "not", "but", "can",
  "all", "any", "use", "using", "work", "team", "job", "role", "years", "year",
]);

// 中文岗位描述中的职责虚词，用于切分关键词
const ZH_SPLIT_WORDS = [
  "以及", "并且", "或者", "负责", "熟悉", "掌握", "具备", "具有", "要求", "相关",
  "能够", "优先", "经验", "能力", "岗位", "职责", "任职", "职位", "工作", "公司",
  "团队", "业务", "参与", "支持", "沟通", "学习", "学历", "专业", "以上", "本科",
  "硕士", "博士", "包括", "通过", "根据", "需要", "可以", "使用", "完成", "进行",
  "我们", "你将", "能够独立", "有较强", "良好的",
];

// 各类模块对应的标准标题，ATS 常用标题识别模块
const HEADING_RULES: Array<{ key: string; heading: string; pattern: RegExp }> = [
  { key: "work", heading: "工作经历", pattern: /工作经历|工作经验|(?:\b(?:work experience|employment)\b)/i },
  { key: "internship", heading: "实习经历", pattern: /实习经历|实习经验|(?:\binternship\b)/i },
  { key: "education", heading: "教育经历", pattern: /教育经历|教育背景|(?:\beducation\b)/i },
  { key: "project", heading: "项目经历", pattern: /项目经历|项目经验|(?:\bprojects?\b)/i },
  { key: "skill", heading: "专业技能", pattern: /专业技能|技能|(?:\bskills?\b)/i },
  { key: "honor", heading: "荣誉证书", pattern: /荣誉|证书|(?:\b(?:honors?|awards?)\b)/i },
];

// 常见日期写法，用于判断导出文本中的日期格式是否统一
const DATE_STYLES: RegExp[] = [
  /(?:19|20)\d{2}\.(?:0?[1-9]|1[0-2])(?!\d)/,
  /(?:19|20)\d{2}\/(?:0?[1-9]|1[0-2])(?!\d)/,
  /(?:19|20)\d{2}-(?:0?[1-9]|1[0-2])(?!\d)/,
  /(?:19|20)\d{2}\s*年\s*(?:0?[1-9]|1[0-2])\s*月/,
];

const DESCRIPTION_MODULES = ["work", "internship", "project", "club", "volunteer"];

const clamp = (value: number) => Math.max(0, Math.min(100, value));

const pushIssue = (
  issues: AtsIssue[],
  dimension: AtsDimensionKey,
  severity: AtsIssue["severity"],
  title: string,
  detail: string,
) => {
  issues.push({
    id: `${dimension}-${issues.length}`, // 同一份报告内保持唯一
    dimension, // 所属维度
    severity, // 严重程度
    title, // 问题标题
    detail, // 问题说明
  });
};

const joinLabels = (labels: string[]) => labels.join($t("enumSeparator"));

// 读取指定模块下可见记录的原文描述，去掉富文本标签
const collectDescriptions = (data: Record<string, any>) => {
  const descriptions: Array<{ text: string }> = [];
  for (const key of DESCRIPTION_MODULES) {
    const module = data?.[key];
    if (!module || module.ui?.hidden === true || !Array.isArray(module.list)) continue;
    for (const entry of module.list) {
      if (entry?.ui?.hidden === true) continue;
      const raw = entry?.data?.content;
      if (typeof raw !== "string") continue;
      const text = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (text) descriptions.push({ text });
    }
  }
  return descriptions;
};

// 判断导出文本中的经历顺序是否与简历顺序错乱，多栏或表格布局常出现该问题
const isReadingOrderBroken = (text: string, data: Record<string, any>) => {
  const normalized = text.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
  const positions: number[] = [];
  for (const key of ["work", "internship", "project", "education"]) {
    const module = data?.[key];
    if (!module || module.ui?.hidden === true || !Array.isArray(module.list)) continue;
    for (const entry of module.list) {
      if (entry?.ui?.hidden === true) continue;
      const name = String(entry?.data?.name || "").normalize("NFKC").toLowerCase().replace(/\s+/g, "");
      if (!name) continue;
      const index = normalized.indexOf(name);
      if (index >= 0) positions.push(index);
    }
  }
  return positions.length >= 3 && positions.some((position, index) => index > 0 && position < positions[index - 1]);
};

// 可解析性：字段能否被真实读到、文本是否乱码、阅读顺序是否正常
const judgeParse = (parsed: ParsedPdfResume, data: Record<string, any>, issues: AtsIssue[]) => {
  const text = parsed.text || "";
  if (text.replace(/\s+/g, "").length < 20) {
    pushIssue(issues, "parse", "error", $t("atsNoTextLayer"), $t("atsNoTextLayerDetail"));
    return 0;
  }

  let score = 100;
  const fields = comparePdfResume(parsed, { data });
  const missing = fields.filter((field) => field.status === "missing");
  const unclassified = fields.filter((field) => field.status === "unclassified");

  if (missing.length) {
    score -= Math.min(missing.length * DEDUCTIONS.missingField, DEDUCTIONS.missingFieldMax);
    pushIssue(
      issues,
      "parse",
      "error",
      $t("atsMissingField", { labels: joinLabels(missing.map((field) => field.label)) }),
      $t("atsMissingFieldDetail"),
    );
  }
  if (unclassified.length) {
    score -= Math.min(unclassified.length * DEDUCTIONS.unclassifiedField, DEDUCTIONS.unclassifiedFieldMax);
    pushIssue(
      issues,
      "parse",
      "warning",
      $t("atsUnclassifiedField", { labels: joinLabels(unclassified.map((field) => field.label)) }),
      $t("atsUnclassifiedFieldDetail"),
    );
  }

  // 替换字符与私有区字符占比过高说明字体或图标字符无法被解析
  const garbled = (text.match(/[\uFFFD\uE000-\uF8FF]/g) || []).length;
  if (garbled / text.length > 0.005) {
    score -= DEDUCTIONS.garbledText;
    pushIssue(issues, "parse", "warning", $t("atsGarbledText"), $t("atsGarbledTextDetail"));
  }

  if (isReadingOrderBroken(text, data)) {
    score -= DEDUCTIONS.readOrder;
    pushIssue(issues, "parse", "warning", $t("atsReadOrder"), $t("atsReadOrderDetail"));
  }

  return clamp(score);
};

// 结构规范：标准模块标题是否可识别、日期格式是否统一
const judgeStructure = (parsed: ParsedPdfResume, data: Record<string, any>, issues: AtsIssue[]) => {
  const text = parsed.text || "";
  let score = 100;

  for (const rule of HEADING_RULES) {
    const module = data?.[rule.key];
    const records = Array.isArray(module?.list)
      ? module.list.filter((entry: any) => entry?.ui?.hidden !== true)
      : [];
    if (module?.ui?.hidden === true || !records.length) continue;
    if (rule.pattern.test(text)) continue;
    score -= DEDUCTIONS.missingHeading;
    pushIssue(
      issues,
      "structure",
      "warning",
      $t("atsMissingHeading", { heading: rule.heading }),
      $t("atsMissingHeadingDetail"),
    );
  }

  const dateStyles = DATE_STYLES.filter((pattern) => pattern.test(text)).length;
  if (dateStyles >= 2) {
    score -= DEDUCTIONS.mixedDate;
    pushIssue(issues, "structure", "warning", $t("atsMixedDateFormat"), $t("atsMixedDateFormatDetail"));
  }

  return clamp(score);
};

// 内容质量：占位文案、描述过短与缺少量化成果
const judgeContent = (parsed: ParsedPdfResume, data: Record<string, any>, issues: AtsIssue[]) => {
  const text = parsed.text || "";
  let score = 100;

  if (/请输入|待填写|请填写|lorem ipsum/i.test(text)) {
    score -= DEDUCTIONS.placeholder;
    pushIssue(issues, "content", "error", $t("atsPlaceholder"), $t("atsPlaceholderDetail"));
  }

  const descriptions = collectDescriptions(data);
  const shortCount = descriptions.filter((item) => item.text.length < 15).length;
  if (shortCount > 0) {
    score -= Math.min(shortCount * DEDUCTIONS.shortDescription, DEDUCTIONS.shortDescriptionMax);
    pushIssue(
      issues,
      "content",
      "warning",
      $t("atsShortDescription", { count: shortCount }),
      $t("atsShortDescriptionDetail"),
    );
  }

  const joined = descriptions.map((item) => item.text).join(" ");
  if (joined && !/\d/.test(joined)) {
    score -= DEDUCTIONS.noMetrics;
    pushIssue(issues, "content", "info", $t("atsNoMetrics"), $t("atsNoMetricsDetail"));
  }

  return clamp(score);
};

// 从岗位描述中提取候选关键词：英文按词、中文按职责虚词切分
const extractKeywords = (jd: string) => {
  const tokens: string[] = [];

  for (const match of jd.matchAll(/[A-Za-z][A-Za-z0-9+#./-]{1,}/g)) {
    const word = match[0].toLowerCase().replace(/[.,/]+$/, "");
    if (word.length >= 2 && !EN_STOP_WORDS.has(word)) tokens.push(word);
  }

  for (const segment of jd.split(/[^\u4e00-\u9fa5a-zA-Z0-9+#.]+/)) {
    if (!/[\u4e00-\u9fa5]/.test(segment)) continue;
    let parts = [segment];
    for (const word of ZH_SPLIT_WORDS) {
      parts = parts.flatMap((part) => part.split(word));
    }
    for (const part of parts) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned.length >= 2 && cleaned.length <= 10) tokens.push(cleaned);
    }
  }

  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1] || right[0].length - left[0].length)
    .slice(0, 20)
    .map(([keyword]) => keyword);
};

const countInText = (text: string, keyword: string) => {
  // 英文与符号术语按词边界统计，避免 java 命中 javascript
  if (/^[a-z0-9+#./-]+$/i.test(keyword)) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text.match(new RegExp(`(^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "gi"))?.length || 0;
  }
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(keyword, index)) !== -1) {
    count += 1;
    index += keyword.length;
  }
  return count;
};

// 关键词匹配：只统计 PDF 文本层中真实出现的词
const judgeKeywords = (
  parsed: ParsedPdfResume,
  jd: string,
  issues: AtsIssue[],
): { score: number; enabled: boolean; keywords: AtsReport["keywords"] } => {
  const trimmed = jd.trim();
  if (!trimmed) return { score: 0, enabled: false, keywords: null };

  const keywords = extractKeywords(trimmed);
  if (!keywords.length) {
    pushIssue(issues, "keyword", "info", $t("atsNoKeywords"), $t("atsNoKeywordsDetail"));
    return { score: 0, enabled: false, keywords: null };
  }

  const text = (parsed.text || "").normalize("NFKC").toLowerCase();
  const hits: AtsKeywordHit[] = [];
  const misses: string[] = [];
  for (const keyword of keywords) {
    const count = countInText(text, keyword);
    if (count > 0) hits.push({ keyword, count });
    else misses.push(keyword);
  }

  const score = Math.round((hits.length / keywords.length) * 100);
  if (misses.length) {
    pushIssue(
      issues,
      "keyword",
      "warning",
      $t("atsMissingKeywords", { keywords: joinLabels(misses.slice(0, 8)) }),
      $t("atsMissingKeywordsDetail"),
    );
  }

  return { score, enabled: true, keywords: { hits, misses } };
};

// 汇总 PDF 解析结果与规则结论，按有效维度加权计算总分
const buildReport = (parsed: ParsedPdfResume, item: any, jd: string): AtsReport => {
  const data = item?.data || {};
  const issues: AtsIssue[] = [];

  const parseScore = judgeParse(parsed, data, issues);
  const structureScore = judgeStructure(parsed, data, issues);
  const contentScore = judgeContent(parsed, data, issues);
  const keywordResult = judgeKeywords(parsed, jd, issues);

  const dimensions: AtsDimension[] = [
    { key: "parse", score: parseScore, weight: DIMENSION_WEIGHTS.parse, enabled: true },
    { key: "structure", score: structureScore, weight: DIMENSION_WEIGHTS.structure, enabled: true },
    { key: "content", score: contentScore, weight: DIMENSION_WEIGHTS.content, enabled: true },
    { key: "keyword", score: keywordResult.score, weight: DIMENSION_WEIGHTS.keyword, enabled: keywordResult.enabled },
  ];

  const enabledDimensions = dimensions.filter((dimension) => dimension.enabled);
  const weightTotal = enabledDimensions.reduce((sum, dimension) => sum + dimension.weight, 0);
  const total = weightTotal
    ? Math.round(enabledDimensions.reduce((sum, dimension) => sum + dimension.score * dimension.weight, 0) / weightTotal)
    : 0;

  return {
    total, // 加权总分
    dimensions, // 各维度得分
    issues, // 问题清单
    keywords: keywordResult.keywords, // 关键词命中情况
    extracted: {
      name: parsed.name, // 识别到的姓名
      emails: parsed.emails, // 识别到的邮箱
      phones: parsed.phones, // 识别到的电话
      work: parsed.work, // 工作经历片段
      internship: parsed.internship, // 实习经历片段
      project: parsed.project, // 项目经历片段
      education: parsed.education, // 教育经历片段
      skill: parsed.skill, // 专业技能片段
      honor: parsed.honor, // 荣誉证书片段
      summary: parsed.summary, // 个人优势片段
      text: parsed.text, // 完整文本层
    },
    pages: parsed.pages, // PDF 页数
    chars: parsed.text.length, // 文本层字符数
    analyzedAt: Date.now(), // 检测完成时间
    jdUsed: keywordResult.enabled, // 岗位描述是否实际参与评分
  };
};

/**
 * 执行一次完整检测：真实导出 PDF → 解析文本层 → 规则与关键词评分。
 * 导出失败或取消时返回 null，由调用方提示重试。
 */
export const runAtsCheck = async (
  item: any,
  jd: string,
  onStage?: (stage: AtsStage) => void,
): Promise<AtsReport | null> => {
  onStage?.("exporting");
  const blob = await createServerPdfBlob(item);
  if (!blob) return null;

  onStage?.("parsing");
  const parsed = await parsePdfResume(blob);

  onStage?.("scoring");
  return buildReport(parsed, item, jd);
};
