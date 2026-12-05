import { config } from "@/configs";
import type { I18n, I18nOptions } from "vue-i18n";
import { createI18n } from "vue-i18n"; // 从 vue-i18n 导入创建实例的方法

import coreEn from "./lang/en/core.json";
import coreJa from "./lang/ja/core.json"; // 日语核心语言包
import coreKo from "./lang/ko/core.json"; // 韩语核心语言包
import coreDe from "./lang/de/core.json"; // 德语核心语言包
import coreEs from "./lang/es/core.json"; // 西班牙语核心语言包
import coreFr from "./lang/fr/core.json"; // 法语核心语言包
import coreRu from "./lang/ru/core.json"; // 俄语核心语言包
import coreZh from "./lang/zh/core.json";
import resumeEn from "./lang/en/resume.json";
import resumeJa from "./lang/ja/resume.json"; // 日语简历语言包
import resumeKo from "./lang/ko/resume.json"; // 韩语简历语言包
import resumeDe from "./lang/de/resume.json"; // 德语简历语言包
import resumeEs from "./lang/es/resume.json"; // 西班牙语简历语言包
import resumeFr from "./lang/fr/resume.json"; // 法语简历语言包
import resumeRu from "./lang/ru/resume.json"; // 俄语简历语言包
import resumeZh from "./lang/zh/resume.json";
import resumeEditorEn from "./lang/en/resume-editor.json";
import resumeEditorJa from "./lang/ja/resume-editor.json"; // 日语简历编辑语言包
import resumeEditorKo from "./lang/ko/resume-editor.json"; // 韩语简历编辑语言包
import resumeEditorDe from "./lang/de/resume-editor.json"; // 德语简历编辑语言包
import resumeEditorEs from "./lang/es/resume-editor.json"; // 西班牙语简历编辑语言包
import resumeEditorFr from "./lang/fr/resume-editor.json"; // 法语简历编辑语言包
import resumeEditorRu from "./lang/ru/resume-editor.json"; // 俄语简历编辑语言包
import resumeEditorZh from "./lang/zh/resume-editor.json";
import type { LangItem, Translation } from "./types";

export const LANG_LIST: LangItem[] = [
  { key: "zh", name: "简体中文", value: "zh" },
  { key: "en", name: "English", value: "en" },
  { key: "ja", name: "日本語", value: "ja" }, // 日语
  { key: "fr", name: "Français", value: "fr" }, // 法语
  { key: "de", name: "Deutsch", value: "de" }, // 德语
  { key: "es", name: "Español", value: "es" }, // 西班牙语
  { key: "ru", name: "Русский", value: "ru" }, // 俄语
  { key: "ko", name: "한국어", value: "ko" }, // 韩语
  // 别名标识项：不带 name（仅用于映射到同一核心语言）
  { key: "zh", value: "zh-CN" },
  { key: "zh", value: "zh-TW" },
  { key: "en", value: "en-US" },
  { key: "ja", value: "ja-JP" }, // 日语地区标识
  { key: "fr", value: "fr-FR" }, // 法语地区标识
  { key: "de", value: "de-DE" }, // 德语地区标识
  { key: "es", value: "es-ES" }, // 西班牙语地区标识
  { key: "ru", value: "ru-RU" }, // 俄语地区标识
  { key: "ko", value: "ko-KR" }, // 韩语地区标识
];
function getLangKey(lang: string): string {
  // 直接查找value匹配的项，拿到对应的核心key
  const matchItem = LANG_LIST.find((item) => item.value === lang);
  return matchItem?.key || "";
}
// 浏览器语言常见 en-GB、zh-Hant-TW 这类地区变体：精确匹配失败后按主标签兜底
function matchLangKey(lang: string): string {
  const normalized = String(lang || "").trim().replace(/_/g, "-");
  if (!normalized) return "";
  const exactKey = getLangKey(normalized) || getLangKey(normalized.toLowerCase());
  if (exactKey) return exactKey;
  return getLangKey(normalized.split("-")[0].toLowerCase());
}
// 获取默认语言
const getDefaultLocale = () => {
  // 优先读本地存储：这里只保存用户显式选择过的语言
  const savedLangKey = matchLangKey(localStorage.getItem("snowflakeLanguage") || "");
  if (savedLangKey) {
    return savedLangKey;
  }

  // 未选择过时按浏览器语言偏好顺序匹配，取第一个受支持的语言
  const browserLanguages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language || ""];
  for (const browserLanguage of browserLanguages) {
    const browserLangKey = matchLangKey(browserLanguage);
    if (browserLangKey) {
      return browserLangKey;
    }
  }

  // 兜底返回默认语言
  return matchLangKey(config.app.defaultLanguage) || "zh";
};

const DEFAULT_LANG_KEY = getDefaultLocale();
// 核心包与简历渲染相关的语言包静态打包：任意页面都可能渲染简历预览，
// 模块标题、字段名与主题文案来自 resume-editor，必须随核心包一起内置。
// 其余页面语言包（如面试、工具）由路由守卫触发 loadPageLang 按需请求，载入后才放行路由。
const BUNDLED_LANG: Record<string, Record<string, LocaleMessage>> = {
  zh: { core: coreZh.core, resume: resumeZh, "resume-editor": resumeEditorZh },
  en: { core: coreEn.core, resume: resumeEn, "resume-editor": resumeEditorEn },
  ja: { core: coreJa.core, resume: resumeJa, "resume-editor": resumeEditorJa }, // 日语内置语言包
  fr: { core: coreFr.core, resume: resumeFr, "resume-editor": resumeEditorFr }, // 法语内置语言包
  de: { core: coreDe.core, resume: resumeDe, "resume-editor": resumeEditorDe }, // 德语内置语言包
  es: { core: coreEs.core, resume: resumeEs, "resume-editor": resumeEditorEs }, // 西班牙语内置语言包
  ru: { core: coreRu.core, resume: resumeRu, "resume-editor": resumeEditorRu }, // 俄语内置语言包
  ko: { core: coreKo.core, resume: resumeKo, "resume-editor": resumeEditorKo }, // 韩语内置语言包
};
// 构建语言包映射：core 保持嵌套命名空间，其余语言包按扁平键合并后随实例内置
const messages: any = {};
Object.keys(BUNDLED_LANG).forEach((langKey) => {
  const { core, ...packs } = BUNDLED_LANG[langKey];
  messages[langKey] = { core: core || {}, ...Object.assign({}, ...Object.values(packs)) };
});

/**
 * i18n 配置选项
 */
const i18nOptions: I18nOptions = {
  legacy: false, // 启用组合式 API 模式
  globalInjection: true, // 全局注入 $t 函数
  locale: DEFAULT_LANG_KEY, // 设置默认语言
  fallbackLocale: "zh", // 英文缺失字段回退到中文
  messages, // 语言包映射
  missingWarn: false, // 关闭缺失键警告
  fallbackWarn: false, // 关闭后备键警告
};
const i18n: I18n = createI18n(i18nOptions);

interface LocaleRoute {
  path?: unknown;
  meta?: Record<string, any>;
}

// 由路由路径推导语言文件名：1 级取路径段，多级用 "-" 连接
export function getPageLocaleFile(route: LocaleRoute): string {
  const path = typeof route.path === "string" ? route.path : "";
  return path.split("/").filter(Boolean).join("-");
}

// 页面语言包由当前页面及路由声明的公共语言包共同组成
function getPageLocaleFiles(route: LocaleRoute): string[] {
  if (Array.isArray(route.meta?.localeFiles)) {
    return [...new Set(route.meta.localeFiles.filter(Boolean))];
  }
  return [getPageLocaleFile(route)];
}

type LocaleMessage = Record<string, any>;

const localeMessageCache = new Map<string, LocaleMessage | null>();
const localeMessageLoading = new Map<string, Promise<LocaleMessage | null>>();

async function dynamicLoadPageLang(name: string, langKey: string): Promise<LocaleMessage | null> {
  const cacheKey = `${langKey}/${name}`;
  if (localeMessageCache.has(cacheKey)) {
    return localeMessageCache.get(cacheKey) || null;
  }
  const loadingMessage = localeMessageLoading.get(cacheKey);
  if (loadingMessage) {
    return loadingMessage;
  }

  const loading = import(`./lang/${langKey}/${name}.json`)
    .then((pageLangModule) => {
      const pageLang = pageLangModule.default as LocaleMessage;
      localeMessageCache.set(cacheKey, pageLang);
      return pageLang;
    })
    .catch((error) => {
      localeMessageCache.set(cacheKey, null);
      if (config.app.dev) {
        console.warn(`[i18n] 加载语言包失败: ${langKey}/${name}.json`, error);
      }
      return null;
    })
    .finally(() => {
      localeMessageLoading.delete(cacheKey);
    });

  localeMessageLoading.set(cacheKey, loading);
  return loading;
}

export const loadPageLang = async (route: LocaleRoute, langKey?: string) => {
  // 仅用户显式选择的语言写入本地存储，自动探测结果不固化，便于跟随浏览器语言变化
  const selectedLangKey = langKey;
  langKey = (langKey || String((i18n.global.locale as any).value ?? i18n.global.locale)) as string;
  const bundledMessage = BUNDLED_LANG[langKey] || {};
  const pageFiles = getPageLocaleFiles(route);
  const pageMessages = await Promise.all(
    pageFiles.map(async (name) =>
      name in bundledMessage
        ? bundledMessage[name]
        : (await dynamicLoadPageLang(name, langKey)) || {},
    ),
  );
  const pageMessage = Object.assign({}, ...pageMessages);
  // 内置的简历相关语言包始终保留，页面语言包在其后覆盖补充
  const { core: bundledCore, ...bundledPacks } = bundledMessage;
  i18n.global.setLocaleMessage(langKey, {
    core: bundledCore || {},
    ...Object.assign({}, ...Object.values(bundledPacks)),
    ...pageMessage,
  });
  // 语言包准备完成后再切换语言，避免业务层先读取到未加载的页面文案
  (i18n.global.locale as any).value = langKey;
  if (selectedLangKey) localStorage.setItem("snowflakeLanguage", langKey);
};

// 导出翻译函数
export const $t = i18n.global.t as Translation;

// 导出 i18n 实例
export default i18n;
