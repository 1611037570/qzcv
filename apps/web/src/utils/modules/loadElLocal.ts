import { DEFAULT_LANGUAGE } from "@/configs";
import i18n from "@/locales";
import de from "element-plus/es/locale/lang/de";
import en from "element-plus/es/locale/lang/en";
import es from "element-plus/es/locale/lang/es";
import fr from "element-plus/es/locale/lang/fr";
import ja from "element-plus/es/locale/lang/ja";
import ko from "element-plus/es/locale/lang/ko";
import ru from "element-plus/es/locale/lang/ru";
import zhCn from "element-plus/es/locale/lang/zh-cn";

// 语言配置对象
const langConfig: any = {
  zh: zhCn,
  en: en,
  ja: ja,
  fr: fr,
  de: de,
  es: es,
  ru: ru,
  ko: ko,
};

// 当前的语言
export const language = ref(DEFAULT_LANGUAGE);
// 全局监听i18n语言切换
watch(
  () => i18n.global.locale.value,
  (newLocale) => {
    language.value = newLocale;
  },
  { immediate: true },
);
export function getCurrentLocale() {
  const currentLocale: any = ref({});

  return currentLocale;
}

// 根据语言键获取配置，不存在则使用默认语言
export const getElLocale = computed(() => langConfig[language.value || DEFAULT_LANGUAGE]);
