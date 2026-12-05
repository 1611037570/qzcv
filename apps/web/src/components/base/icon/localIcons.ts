import type { Component } from "vue";
import { defineComponent, h } from "vue";
import Fa6SolidSnowflakeIcon from "@iconify-vue/fa6-solid/snowflake";
import FamiconsChevronBackIcon from "@iconify-vue/famicons/chevron-back";
import IconamoonSettingsFillIcon from "@iconify-vue/iconamoon/settings-fill";
import IonLanguageIcon from "@iconify-vue/ion/language";
import LucideCopyIcon from "@iconify-vue/lucide/copy";
import MdiGithubIcon from "@iconify-vue/mdi/github";
import PhChatTeardropDotsDuotoneIcon from "@iconify-vue/ph/chat-teardrop-dots-duotone";
import RiMoonClearFillIcon from "@iconify-vue/ri/moon-clear-fill";
import SolarHeartBoldIcon from "@iconify-vue/solar/heart-bold";
import TwemojiSunIcon from "@iconify-vue/twemoji/sun";
import codexLogo from "@/assets/icons/codex.svg";
import doubaoLogo from "@/assets/icons/doubao.svg";
import workbuddyLogo from "@/assets/icons/workbuddy.png";

// 品牌原图保持原色，统一以本地组件接入 SfIcon。
function createBrandIcon(url: string) {
  return defineComponent({
    setup: () => () => h("img", {
      src: url, // 随项目打包的品牌标识地址。
      alt: "", // 相邻文字已说明用途。
    }),
  });
}

const WorkbuddyIcon = createBrandIcon(workbuddyLogo);
const DoubaoIcon = createBrandIcon(doubaoLogo);
const CodexIcon = createBrandIcon(codexLogo);

// 维护基础组件默认使用的本地图标，避免通用区域依赖在线加载
export const LOCAL_ICON_LIST: Record<string, Component> = {
  "fa6-solid:snowflake": Fa6SolidSnowflakeIcon,
  "famicons:chevron-back": FamiconsChevronBackIcon,
  "iconamoon:settings-fill": IconamoonSettingsFillIcon,
  "ion:language": IonLanguageIcon,
  "local:workbuddy": WorkbuddyIcon,
  "local:doubao": DoubaoIcon,
  "local:codex": CodexIcon,
  "lucide:copy": LucideCopyIcon,
  "mdi:github": MdiGithubIcon,
  "ph:chat-teardrop-dots-duotone": PhChatTeardropDotsDuotoneIcon,
  "ri:moon-clear-fill": RiMoonClearFillIcon,
  "solar:heart-bold": SolarHeartBoldIcon,
  "twemoji:sun": TwemojiSunIcon,
};
