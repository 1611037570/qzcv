/**
 * 字段格式状态判断：只关注 pattern 与 ats 格式规则，
 * 必填缺失由字段自身的空值状态处理，避免重复提示。
 */

// 空字符串、空数组、空对象均视为空值。
const isEmpty = (value: unknown): boolean =>
  value == null ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0) ||
  (typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 0);

// 复合字段子项全部为空时，同样视为没有可检查的内容。
const isDeepEmpty = (value: unknown): boolean =>
  isEmpty(value) ||
  (Array.isArray(value) && value.every(isDeepEmpty)) ||
  (typeof value === "object" && !Array.isArray(value) && Object.values(value).every(isDeepEmpty));

// 链接规则：字符串直接作为地址，对象读取 url 属性。
const getLinkValue = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const url = (value as Record<string, unknown>).url;
    return typeof url === "string" ? url : "";
  }
  return "";
};

// 链接地址是否可用：缺少协议时按 https 补全后校验主机名。
const isInvalidLink = (value: unknown): boolean => {
  const link = getLinkValue(value);
  if (!link) {
    // 只填写链接名称但没有地址时，同样视为格式不完整。
    const name = value && typeof value === "object" ? (value as Record<string, unknown>).name : "";
    return !isDeepEmpty(name);
  }
  const input = link.trim();
  try {
    const normalized = /^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`;
    const parsed = new URL(normalized);
    return !(["http:", "https:"].includes(parsed.protocol) && parsed.hostname.includes("."));
  } catch {
    return true;
  }
};

// 数值范围规则：任一子项超出范围即视为格式错误。
const isInvalidNumberFields = (value: unknown, fields: any[] = []): boolean =>
  fields.some((field) => {
    const fieldValue = value && typeof value === "object" ? (value as Record<string, unknown>)[field.key] : undefined;
    if (isDeepEmpty(fieldValue)) return false;
    const normalized = String(fieldValue).trim().replace(/\s*(cm|kg|厘米|公斤)$/i, "");
    const number = Number(normalized);
    return !(Number.isFinite(number) && number >= field.min && number <= field.max);
  });

// 薪资范围规则：支持区间写法与「以上」写法。
const isInvalidSalaryRange = (value: unknown): boolean => {
  const text = String(value);
  const above = text.match(/^(\d+(?:\.\d+)?)k?以上$/i);
  if (above) return !(Number(above[1]) > 0);
  const match = text.match(/^(\d+(?:\.\d+)?)k?-(?:(\d+(?:\.\d+)?)k?)?$/i);
  if (!match || Number(match[1]) <= 0) return true;
  return Boolean(match[2] && Number(match[2]) <= Number(match[1]));
};

// 正文质量规则：占位文案或过短正文视为格式提醒。
const isInvalidContent = (value: unknown): boolean => {
  const content = String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!content) return false;
  if (/待补充|待完善|请填写|TODO|TBD|XXX/i.test(content)) return true;
  return Array.from(content).length < 20;
};

/**
 * 判断字段值是否违反格式规则
 * @param value 字段当前值
 * @param rules 字段配置的校验规则
 */
export function isFieldFormatInvalid(value: unknown, rules?: unknown[]): boolean {
  if (!Array.isArray(rules) || !rules.length) return false;
  if (isDeepEmpty(value)) return false;

  return rules.some((rule: any) => {
    // 正则规则：类型不符或正则不通过均视为格式错误。
    if (rule?.pattern instanceof RegExp) {
      if (typeof value !== "string" && typeof value !== "number") return false;
      rule.pattern.lastIndex = 0;
      return !rule.pattern.test(String(value));
    }

    const ats = rule?.ats;
    if (!ats?.type) return false;

    if (ats.type === "wechat") return !/^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/.test(String(value));
    if (["url", "projectLink", "socialLink"].includes(ats.type)) return isInvalidLink(value);
    if (ats.type === "numberFields") return isInvalidNumberFields(value, ats.fields);
    if (ats.type === "salaryRange") return isInvalidSalaryRange(value);
    if (ats.type === "contentQuality") return isInvalidContent(value);
    return false;
  });
}
