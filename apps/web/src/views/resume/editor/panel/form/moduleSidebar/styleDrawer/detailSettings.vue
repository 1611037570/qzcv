<script setup>
// 细节分组：标题图标、链接样式、个人信息与经历排版细节
import { computed } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import {
  dateStyleList,
  defaultDateStyle,
  defaultInfoSeparator,
  defaultLinkUnderline,
  defaultTitleIconMode,
  defaultUserInfoMode,
  infoSeparatorList,
  titleIconModeList,
  userInfoModeList,
} from "@/domain/resume/theme/uiConfig";
import { getResumeThemeTemplate, resolveThemeSettingRestrictions } from "@/views/resume/theme";
import { localizeResumeEditorOptionList } from "@/stores/modules/resume/hooks/useResumeEditorLocale";
import SettingCard from "./settingCard.vue";

const resumeStore = useResumeStore();
const { currentUI } = storeToRefs(resumeStore);

// 视觉参数重置统一回到当前主题预设
const themePresetUi = computed(
  () => getResumeThemeTemplate(currentUI.value?.theme?.template).item.ui,
);
const getThemeDefault = (key) =>
  key.split(".").reduce((value, field) => value?.[field], themePresetUi.value);
// 不支持的设置保持可见，由外观声明给出原因并阻止写入
const settingRestrictions = computed(() =>
  resolveThemeSettingRestrictions(currentUI.value?.theme?.template),
);
const getSettingRestriction = (key) =>
  settingRestrictions.value[key] ? $t(settingRestrictions.value[key]) : "";

// 个人信息属于简历视觉设计，与模板和模块样式统一管理
const localizeOptions = (options) => localizeResumeEditorOptionList(options);

const userInfoParams = computed(() => {
  i18n.global.locale.value;
  return [
    {
      label: $t("contactDisplay"), // 联系人展示方式名称
      key: "user.infoMode", // 配置写入路径
      defaultValue: defaultUserInfoMode, // 默认展示方式
      list: localizeOptions(userInfoModeList), // 可选展示方式
    },
  ];
});

const localizedTitleIconModeList = computed(() => {
  i18n.global.locale.value;
  return localizeOptions(titleIconModeList);
});

const localizedDateStyleList = computed(() => {
  i18n.global.locale.value;
  return localizeOptions(dateStyleList);
});

const localizedInfoSeparatorList = computed(() => {
  i18n.global.locale.value;
  return localizeOptions(infoSeparatorList).map((item) => ({
    ...item,
    // 下拉选项同时展示分隔符内容，留白项只保留名称
    name: item.mark ? `${item.name} ${item.mark}` : item.name,
  }));
});

// 模块标题图标模式
const titleIconMode = computed({
  get: () => currentUI.value?.theme?.titleIconMode,
  set: (value) => {
    currentUI.value.theme.titleIconMode = value;
  },
});

// 链接下划线开关
const linkUnderline = computed({
  get: () => currentUI.value?.content?.linkUnderline ?? defaultLinkUnderline,
  set: (value) => {
    currentUI.value.content.linkUnderline = value;
  },
});

// 经历排版的时间格式与信息分隔
const dateStyle = computed({
  get: () => currentUI.value?.content?.dateStyle,
  set: (value) => {
    currentUI.value.content.dateStyle = value;
  },
});

const infoSeparator = computed({
  get: () => currentUI.value?.content?.infoSeparator ?? defaultInfoSeparator,
  set: (value) => {
    currentUI.value.content.infoSeparator = value;
  },
});

const getValue = (key) => key.split(".").reduce((value, field) => value?.[field], currentUI.value);

const setParam = (key, value) => {
  if (!currentUI.value || getSettingRestriction(key)) return;
  const [group, field] = key.split(".");
  currentUI.value[group][field] = value;
};

// 标题图标与链接下划线恢复主题默认
const resetDetailAdjustments = () => {
  titleIconMode.value = themePresetUi.value.theme.titleIconMode ?? defaultTitleIconMode;
  linkUnderline.value = themePresetUi.value.content.linkUnderline ?? defaultLinkUnderline;
};

// 个人信息恢复当前主题的资料展示方式
const resetPersonalInfo = () => {
  userInfoParams.value.forEach((item) => {
    setParam(item.key, getThemeDefault(item.key) ?? item.defaultValue);
  });
};

// 经历排版恢复时间格式和信息分隔符
const resetExperienceLayout = () => {
  dateStyle.value = themePresetUi.value.content.dateStyle ?? defaultDateStyle;
  infoSeparator.value = themePresetUi.value.content.infoSeparator ?? defaultInfoSeparator;
};

// 分组重置：细节、个人信息与经历排版一起恢复
const resetDetail = () => {
  resetDetailAdjustments();
  resetPersonalInfo();
  resetExperienceLayout();
};
</script>

<template>
  <SettingCard v-if="currentUI" :title="$t('designMore')" :reset-label="$t('reset')" @reset="resetDetail">
    <!-- 模块标题图标模式 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("titleIconMode") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="titleIconMode = themePresetUi.theme.titleIconMode ?? defaultTitleIconMode"
        />
      </div>
      <SfSelect v-model="titleIconMode" :list="localizedTitleIconModeList" />
    </div>

    <!-- 链接下划线开关 -->
    <div class="flex items-center justify-between text-sm text-sf-text">
      <span>{{ $t("linkUnderline") }}</span>
      <ElSwitch v-model="linkUnderline" />
    </div>

    <!-- 联系人展示方式 -->
    <div v-for="item in userInfoParams" :key="item.key" class="flex flex-col gap-1.5">
      <p v-if="getSettingRestriction(item.key)" class="text-xs text-sf-text-2">
        {{ getSettingRestriction(item.key) }}
      </p>
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ item.label }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          :aria-disabled="Boolean(getSettingRestriction(item.key))"
          :class="{ 'cursor-not-allowed! text-sf-text-disabled!': getSettingRestriction(item.key) }"
          @click="setParam(item.key, getThemeDefault(item.key) ?? item.defaultValue)"
        />
      </div>
      <div class="flex gap-1">
        <SfButton
          v-for="option in item.list"
          :key="option.value"
          class="flex-1"
          :class="
            getValue(item.key) === option.value
              ? '!bg-sf-base !text-sf-primary hover:!bg-sf-base'
              : ''
          "
          size="small"
          border
          :disabled="Boolean(getSettingRestriction(item.key))"
          type="bg"
          @click="setParam(item.key, option.value)"
          >{{ option.name }}</SfButton
        >
      </div>
    </div>

    <!-- 经历时间格式 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("timeFormat") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="dateStyle = themePresetUi.content.dateStyle ?? defaultDateStyle"
        />
      </div>
      <SfSelect v-model="dateStyle" :list="localizedDateStyleList" />
    </div>

    <!-- 信息分隔符 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("infoSeparator") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="infoSeparator = themePresetUi.content.infoSeparator ?? defaultInfoSeparator"
        />
      </div>
      <SfSelect v-model="infoSeparator" :list="localizedInfoSeparatorList" />
    </div>
  </SettingCard>
</template>
