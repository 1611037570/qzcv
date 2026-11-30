<script setup>
// 布局分组：页面版式、内容排版与页尾设置
import { computed } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import {
  avatarPositionList,
  defaultAvatarPosition,
  defaultDatePosition,
  defaultFooter,
  defaultFooterTemplate,
  defaultInfoPosition,
  defaultLeftColumnWidth,
  defaultSubtitleCenter,
  defaultTextAlign,
  defaultUserInfoLayout,
  datePositionList,
  footerTemplateList,
  infoPositionList,
  textAlignList,
  uiParamRanges,
  userInfoLayoutList,
} from "@/domain/resume/theme/uiConfig";
import { layoutUsesColumns } from "@/domain/resume/theme/layouts";
import {
  getResumeThemeTemplate,
  resolveThemeDecisions,
  resolveThemeSettingRestrictions,
} from "@/views/resume/theme";
import { localizeResumeEditorOptionList } from "@/stores/modules/resume/hooks/useResumeEditorLocale";
import SettingCard from "./settingCard.vue";
import SettingNumberField from "./settingNumberField.vue";

const resumeStore = useResumeStore();
const { currentUI } = storeToRefs(resumeStore);

// 页尾显示状态属于当前简历，与其他排版参数一起保存和备份
const showPageNumber = computed({
  get: () => currentUI.value?.page?.showFooter ?? false,
  set: (value) => {
    currentUI.value.page.showFooter = value;
  },
});
const footer = computed({
  get: () => currentUI.value?.page?.footer ?? defaultFooter,
  set: (value) => {
    currentUI.value.page.footer = value;
  },
});
// 页尾模板编号由简历配置保存
const footerTemplate = computed({
  get: () => currentUI.value?.page?.footerTemplate ?? defaultFooterTemplate,
  set: (value) => {
    currentUI.value.page.footerTemplate = value;
  },
});
// 副标题居中属于排版选项
const subtitleCenter = computed({
  get: () => currentUI.value?.content?.subtitleCenter ?? defaultSubtitleCenter,
  set: (value) => {
    currentUI.value.content.subtitleCenter = value;
  },
});

// 左栏宽度占比：仅双栏布局展示
const leftColumnWidthParam = {
  labelKey: "layoutLeftColumnWidth", // 左栏宽度显示名称
  key: "layout.leftColumnWidth", // 配置写入路径
  defaultValue: defaultLeftColumnWidth, // 默认左栏占比
  unit: "%", // 数值单位
};
const layoutParams = [leftColumnWidthParam];

// 版式由主题定义决定；主题预设保存着当前主题的数值参数
const layoutType = computed(() => resolveThemeDecisions(currentUI.value?.theme?.template).layoutType);
const themePresetUi = computed(() => getResumeThemeTemplate(currentUI.value?.theme?.template).item.ui);

// 单栏布局不分配左右栏，隐藏左栏宽度参数
const visibleLayoutParams = computed(() =>
  layoutUsesColumns(layoutType.value)
    ? layoutParams
    : layoutParams.filter((item) => item !== leftColumnWidthParam),
);

// 并入布局的排版选项：选项名称随语言重新生成
const layoutOptionParams = computed(() => {
  i18n.global.locale.value;
  return [
    { label: $t("contactLayout"), key: "user.infoLayout", list: userInfoLayoutList }, // 联系人布局
    { label: $t("avatarPosition"), key: "user.avatarPosition", list: avatarPositionList }, // 头像位置
    { label: $t("infoAlign"), key: "user.infoPosition", list: infoPositionList }, // 信息对齐
    { label: $t("timePosition"), key: "content.datePosition", list: datePositionList }, // 时间位置
    { label: $t("textAlign"), key: "content.textAlign", list: textAlignList }, // 文本对齐
  ].map((item) => ({ ...item, list: localizeResumeEditorOptionList(item.list) }));
});

const layoutOptionDefaults = {
  "user.infoLayout": defaultUserInfoLayout, // 个人信息布局默认值
  "user.avatarPosition": defaultAvatarPosition, // 头像位置默认值
  "user.infoPosition": defaultInfoPosition, // 个人信息对齐默认值
  "content.datePosition": defaultDatePosition, // 经历日期位置默认值
  "content.textAlign": defaultTextAlign, // 文本对齐默认值
};

// 主题固定的选项保持可见，由限制说明给出原因并阻止写入
const settingRestrictions = computed(() =>
  resolveThemeSettingRestrictions(currentUI.value?.theme?.template),
);
const getSettingRestriction = (key) =>
  settingRestrictions.value[key] ? $t(settingRestrictions.value[key]) : "";

const getPathValue = (source, path) => path.split(".").reduce((value, key) => value?.[key], source);
const setPathValue = (source, path, value) => {
  const keys = path.split(".");
  const field = keys.pop();
  const parent = keys.reduce((target, key) => target[key], source);
  parent[field] = value;
};

// 参数的主题默认值：主题预设里没有该字段时回退全局默认值
const getParamDefault = (key) => {
  const presetValue = getPathValue(themePresetUi.value, key);
  if (presetValue !== undefined && presetValue !== null) return presetValue;
  return layoutParams.find((item) => item.key === key)?.defaultValue ?? layoutOptionDefaults[key];
};

// 读取数值型参数：字段缺失时回退该参数的默认值
const getNumberValue = (key) => {
  const value = Number(getPathValue(currentUI.value, key));
  if (Number.isFinite(value)) return value;
  const fallback = Number(getParamDefault(key));
  return Number.isFinite(fallback) ? fallback : 0;
};

// 读取选项参数的当前值
const getValue = (key) => getPathValue(currentUI.value, key);

// 写入参数：数值型统一使用数值类型，主题固定的设置不接受修改
const setParam = (key, value) => {
  if (!currentUI.value || settingRestrictions.value[key]) return;
  setPathValue(currentUI.value, key, typeof value === "number" ? Number(value) : value);
};

// 数字输入清空期间不写入无效值
const setNumberParam = (key, value) => {
  if (Number.isFinite(value)) setParam(key, value);
};

// 页面布局恢复当前可见的数值参数
const resetPageLayout = () => {
  visibleLayoutParams.value.forEach((item) => setParam(item.key, getParamDefault(item.key)));
};

// 内容布局恢复排版选项与副标题位置
const resetContentLayout = () => {
  layoutOptionParams.value.forEach((item) => setParam(item.key, getParamDefault(item.key)));
  subtitleCenter.value = defaultSubtitleCenter;
};

// 页尾恢复显示状态、页码模板与默认空文案
const resetFooterSettings = () => {
  showPageNumber.value = themePresetUi.value.page.showFooter;
  footerTemplate.value = defaultFooterTemplate;
  footer.value = defaultFooter;
};

// 分组重置：版式、内容与页尾一起恢复
const resetLayout = () => {
  resetPageLayout();
  resetContentLayout();
  resetFooterSettings();
};
</script>

<template>
  <SettingCard v-if="currentUI" :title="$t('layout')" :reset-label="$t('reset')" @reset="resetLayout">
    <!-- 左栏宽度：仅双栏布局展示 -->
    <SettingNumberField
      v-for="item in visibleLayoutParams"
      :key="item.key"
      :label="$t(item.labelKey)"
      :model-value="getNumberValue(item.key)"
      :min="uiParamRanges[item.key].min"
      :max="uiParamRanges[item.key].max"
      :step="uiParamRanges[item.key].step"
      :unit="item.unit"
      @update:model-value="(value) => setNumberParam(item.key, value)"
      @reset="setParam(item.key, getParamDefault(item.key))"
    />

    <!-- 个人信息与经历日期的排版选项 -->
    <div v-for="item in layoutOptionParams" :key="item.key" class="flex flex-col gap-1.5">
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
          @click="setParam(item.key, getParamDefault(item.key))"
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

    <!-- 副标题居中 -->
    <div class="flex items-center justify-between text-sm text-sf-text">
      <span>{{ $t("subtitleCenter") }}</span>
      <ElSwitch v-model="subtitleCenter" />
    </div>

    <!-- 页尾显示与页码模板 -->
    <div class="flex items-center justify-between text-sm text-sf-text">
      <span>{{ $t("showPageNumber") }}</span>
      <ElSwitch v-model="showPageNumber" />
    </div>
    <div v-if="showPageNumber" class="flex flex-col gap-1.5">
      <span class="text-sm text-sf-text-2">{{ $t("footerTemplate") }}</span>
      <div class="grid grid-cols-2 gap-1">
        <SfButton
          v-for="option in footerTemplateList"
          :key="option.value"
          class="w-full"
          :class="[
            { 'col-span-2': option.value === 'total' },
            footerTemplate === option.value ? '!bg-sf-base !text-sf-primary hover:!bg-sf-base' : '',
          ]"
          size="small"
          border
          type="bg"
          @click="footerTemplate = option.value"
          >{{ $t(option.labelKey) }}</SfButton
        >
      </div>
    </div>
    <div v-if="showPageNumber" class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("customFooter") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="footer = defaultFooter"
        />
        <SfTooltip :content="$t('customFooterTip')" />
      </div>
      <SfInput v-model="footer" :placeholder="$t('customFooterPlaceholder')" clearable />
    </div>
  </SettingCard>
</template>
