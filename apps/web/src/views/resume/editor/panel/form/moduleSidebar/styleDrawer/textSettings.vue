<script setup>
// 文字分组：字体、字号与字体灰度
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import {
  darkPageBackground,
  defaultFontSize,
  defaultTitleFontSize,
  fontColorOptions,
  fontColorOptionsOnDark,
  fontFamilyList,
  uiParamRanges,
} from "@/domain/resume/theme/uiConfig";
import { getResumeThemeTemplate } from "@/views/resume/theme";
import { getPreviewTitle, previewLangList } from "@/views/resume/editor/preview/shared/i18n";
import { localizeResumeEditorOptionList } from "@/stores/modules/resume/hooks/useResumeEditorLocale";
import { loadFont } from "@/utils";
import SettingCard from "./settingCard.vue";
import SettingNumberField from "./settingNumberField.vue";

const resumeStore = useResumeStore();
const { currentUI } = storeToRefs(resumeStore);
const fontDropdownRef = ref(null); // 字体下拉实例，选中后主动收起
const fontLoadStatus = ref("idle"); // 字体加载状态：idle / loading / success / error

// 字体清单的语种分组顺序
const FONT_GROUP_LIST = [
  { key: "chinese", labelKey: "fontGroupChinese" }, // 中文字体分组
  { key: "latin", labelKey: "fontGroupLatin" }, // 英文字体分组
];

// 字号参数：正文与模块标题同属字体设置
const sizeFieldList = [
  { key: "size", labelKey: "fontSize", defaultValue: defaultFontSize }, // 正文字号
  { key: "titleSize", labelKey: "moduleTitleFontSize", defaultValue: defaultTitleFontSize }, // 模块标题字号
];

// 重置基准取当前主题声明的字体参数
const themePresetUi = computed(
  () => getResumeThemeTemplate(currentUI.value?.theme?.template).item.ui,
);

// 标题仍等于切换前语言的默认标题时，说明用户没改过，可跟随语言更新
const syncModuleTitles = (prevLang, nextLang) => {
  const data = resumeStore.currentData;
  if (!data || prevLang === nextLang) return;
  Object.keys(data).forEach((key) => {
    // 个人信息标题不在预览区展示，不参与语言同步
    if (key === "user") return;
    const moduleUI = data[key]?.ui;
    const currentTitle = moduleUI?.title;
    const nextTitle = getPreviewTitle(key, nextLang);
    // 自定义模块无语言字典、标题为空或用户自定义过的模块保持原样
    if (!nextTitle || !currentTitle) return;
    if (currentTitle !== getPreviewTitle(key, prevLang)) return;
    moduleUI.title = nextTitle;
  });
};

// 简历展示语言：切换时同步未自定义过的模块标题
const language = computed({
  get: () => currentUI.value?.content?.language || "zh",
  set: (value) => {
    if (!currentUI.value) return;
    const prevLang = currentUI.value.content.language || "zh";
    currentUI.value.content.language = value;
    syncModuleTitles(prevLang, value);
  },
});

const fontFamily = computed({
  get: () => currentUI.value?.font?.family,
  set: (value) => {
    currentUI.value.font.family = value;
  },
});

// 复用字体加载器里的同一份任务，只展示最后一次选择的加载结果
let fontLoadRequest = 0;
watch(fontFamily, async (family) => {
  const request = ++fontLoadRequest;
  fontLoadStatus.value = "loading";
  try {
    await loadFont(family);
    if (request === fontLoadRequest) fontLoadStatus.value = "success";
  } catch {
    // 加载失败时显示失败提示，字体由预览侧回退到系统字体
    if (request === fontLoadRequest) fontLoadStatus.value = "error";
  }
});

// 字体清单随语言重新生成
const fontOptions = computed(() => {
  i18n.global.locale.value;
  return localizeResumeEditorOptionList(fontFamilyList);
});

// 按语种分组：仅英文字体单独成节
const fontGroups = computed(() =>
  FONT_GROUP_LIST.map((group) => ({
    key: group.key,
    label: $t(group.labelKey),
    list: fontOptions.value.filter((item) => item.group === group.key),
  })).filter((group) => group.list.length),
);

// 入口直接给出当前字体名
const currentName = computed(
  () => fontOptions.value.find((item) => item.value === fontFamily.value)?.name ?? "",
);

const selectFont = (item) => {
  fontFamily.value = item.value;
  fontDropdownRef.value?.handleClose?.();
};

// 字号读写：统一转为数值，清空输入期间不写入
const readSize = (field) => {
  const value = Number(currentUI.value?.font?.[field.key]);
  return Number.isFinite(value) ? value : field.defaultValue;
};

const writeSize = (key, value) => {
  if (!currentUI.value || !Number.isFinite(value)) return;
  currentUI.value.font[key] = Number(value);
};

const resetSize = (field) => {
  writeSize(field.key, themePresetUi.value?.font?.[field.key] ?? field.defaultValue);
};

// 字号项随语言重新生成，并给出当前数值与可调范围
const sizeFields = computed(() => {
  i18n.global.locale.value;
  return sizeFieldList.map((field) => ({
    ...field,
    label: $t(field.labelKey),
    value: readSize(field),
    range: uiParamRanges[`font.${field.key}`],
  }));
});

// 字体灰度：与简历背景明暗联动，避免黑底黑字
const fontColor = computed({
  get: () => currentUI.value?.font?.color || "#000",
  set: (value) => {
    if (currentUI.value) currentUI.value.font.color = value;
  },
});

// 三位与六位十六进制颜色按同一颜色比较
const normalizeHexColor = (value) => {
  const color = String(value || "").toLowerCase();
  return /^#[0-9a-f]{3}$/.test(color)
    ? `#${color.slice(1).split("").map((item) => `${item}${item}`).join("")}`
    : color;
};

const colorOptions = computed(() =>
  normalizeHexColor(currentUI.value?.page?.background) === normalizeHexColor(darkPageBackground)
    ? fontColorOptionsOnDark
    : fontColorOptions,
);

const activeFontColor = computed(
  () =>
    (colorOptions.value.find(
      (option) => normalizeHexColor(option.value) === normalizeHexColor(fontColor.value),
    ) ?? colorOptions.value[0]).value,
);

// 字体恢复当前主题声明的初始字体
const resetFontFamily = () => {
  if (currentUI.value) fontFamily.value = themePresetUi.value.font.family;
};

// 字体灰度恢复当前主题声明的初始字色
const resetFontColor = () => {
  if (currentUI.value) fontColor.value = themePresetUi.value.font.color;
};

// 分组重置：字体、字号与灰度一起恢复主题预设
const resetText = () => {
  resetFontFamily();
  sizeFields.value.forEach(resetSize);
  resetFontColor();
};
</script>

<template>
  <SettingCard v-if="currentUI" :title="$t('styleTextGroup')" :reset-label="$t('reset')" @reset="resetText">
    <!-- 简历展示语言：影响预览中的模块标题文案 -->
    <div class="flex flex-col gap-1.5">
      <span class="text-sm text-sf-text">{{ $t("resumeLanguage") }}</span>
      <SfSelect v-model="language" :list="previewLangList" />
    </div>
    <!-- 字体：整行下拉入口，展开后按语种分组选择 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("toolbarFontFamily") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="resetFontFamily"
        />
      </div>
      <SfDropdown
        ref="fontDropdownRef"
        trigger="click"
        placement="bottom-start"
        :show-arrow="false"
        class="w-full"
      >
        <button
          type="button"
          class="flex h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-sf-b bg-sf-primary px-3 text-sm text-sf-text transition-colors hover:border-sf-text"
        >
          <span class="truncate">{{ currentName }}</span>
          <SfIcon
            v-if="fontLoadStatus === 'loading'"
            icon="line-md:loading-twotone-loop"
            size="4"
            class="shrink-0"
          />
          <SfIcon
            v-else-if="fontLoadStatus === 'error'"
            icon="lucide:circle-alert"
            size="4"
            class="shrink-0 text-sf-error"
          />
          <SfIcon v-else icon="lucide:chevron-down" size="4" class="shrink-0" />
        </button>
        <template #dropdown>
          <div class="w-60 rounded-2xl border border-sf-b bg-sf-primary p-1.5">
            <template v-for="group in fontGroups" :key="group.key">
              <p class="px-3 pt-2 pb-1 text-[11px] leading-none text-sf-text-3">{{ group.label }}</p>
              <button
                v-for="item in group.list"
                :key="item.value"
                type="button"
                class="flex h-8 w-full cursor-pointer items-center justify-between rounded-2xl px-3 text-[13px] transition-colors"
                :class="
                  item.value === fontFamily
                    ? 'bg-sf-bg font-medium text-sf-text'
                    : 'text-sf-base hover:bg-sf-bg'
                "
                :aria-pressed="item.value === fontFamily"
                @click="selectFont(item)"
              >
                <span>{{ item.name }}</span>
                <SfIcon v-if="item.value === fontFamily" icon="lucide:check" size="4" />
              </button>
            </template>
          </div>
        </template>
      </SfDropdown>
    </div>
    <!-- 字号：正文与模块标题字号 -->
    <SettingNumberField
      v-for="item in sizeFields"
      :key="item.key"
      :label="item.label"
      :model-value="item.value"
      :min="item.range.min"
      :max="item.range.max"
      :step="item.range.step"
      unit="px"
      @update:model-value="(value) => writeSize(item.key, value)"
      @reset="resetSize(item)"
    />
    <!-- 字体灰度：圆形色块选择 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("fontColor") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="resetFontColor"
        />
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <button
          v-for="option in colorOptions"
          :key="option.value"
          type="button"
          class="h-6 w-6 cursor-pointer rounded-full border border-sf-b transition-colors hover:border-sf-text"
          :class="{ 'border-2 border-sf-theme-2': activeFontColor === option.value }"
          :style="{ backgroundColor: option.value }"
          :aria-label="$t(option.name)"
          :aria-pressed="activeFontColor === option.value"
          @click="fontColor = option.value"
        />
      </div>
    </div>
  </SettingCard>
</template>
