<script setup>
// 页面分组：智能一页与页边距、间距调整
import { computed } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import eventBus from "@/utils/modules/eventBus";
import { useResumeStore } from "@/stores";
import {
  defaultLineHeight,
  defaultModuleSpacing,
  defaultPaddingBottom,
  defaultPaddingHorizontal,
  defaultPaddingTop,
  defaultParagraphSpacing,
  uiParamRanges,
} from "@/domain/resume/theme/uiConfig";
import { getResumeThemeTemplate } from "@/views/resume/theme";
import SettingCard from "./settingCard.vue";
import SettingNumberField from "./settingNumberField.vue";

const resumeStore = useResumeStore();
const { currentUI, isFittingOnePage } = storeToRefs(resumeStore);

// 间距参数：页边距与模块、段落、行间距分别写入独立字段
const spacingFieldList = [
  {
    container: "page.padding", // 页面边距配置路径
    field: "top", // 上边距字段
    labelKey: "layoutTopMargin", // 上边距显示名称
    defaultValue: defaultPaddingTop, // 默认上边距
    unit: "px", // 数值单位
  },
  {
    container: "page.padding",
    field: "bottom",
    labelKey: "layoutBottomMargin",
    defaultValue: defaultPaddingBottom,
    unit: "px",
  },
  {
    container: "page.padding",
    field: "horizontal",
    labelKey: "layoutLeftRightMargin",
    defaultValue: defaultPaddingHorizontal,
    unit: "px",
  },
  {
    container: "page.spacing",
    field: "module",
    labelKey: "layoutModuleSpacing",
    defaultValue: defaultModuleSpacing,
    unit: "px",
  },
  {
    container: "page.spacing",
    field: "paragraph",
    labelKey: "layoutParagraphSpacing",
    defaultValue: defaultParagraphSpacing,
    unit: "px",
  },
  {
    container: "font",
    field: "lineHeight",
    labelKey: "layoutLineHeight",
    defaultValue: defaultLineHeight,
    unitKey: "lineHeightUnit", // 行距为字号倍数，单位随语言变化
  },
];

// 重置基准取当前主题声明的同名参数
const themePresetUi = computed(
  () => getResumeThemeTemplate(currentUI.value?.theme?.template).item.ui,
);

const resolveContainer = (source, path) =>
  path.split(".").reduce((target, key) => target?.[key], source);

const readSpacing = (item) => {
  const value = Number(resolveContainer(currentUI.value, item.container)?.[item.field]);
  return Number.isFinite(value) ? value : item.defaultValue;
};

// 数字输入清空期间不写入无效值
const writeSpacing = (item, value) => {
  if (!currentUI.value || !Number.isFinite(value)) return;
  const container = resolveContainer(currentUI.value, item.container);
  if (container) container[item.field] = Number(value);
};

const resetSpacingItem = (item) => {
  const preset = resolveContainer(themePresetUi.value, item.container)?.[item.field];
  writeSpacing(item, preset ?? item.defaultValue);
};

// 纸张尺寸选项：默认 A4，可切换 US Letter
const paperSizeOptions = computed(() => {
  i18n.global.locale.value;
  return [
    { value: "a4", name: $t("paperSizeA4") },
    { value: "letter", name: $t("paperSizeLetter") },
  ];
});
// 当前纸张尺寸，旧简历缺失时按 A4 展示
const currentPaperSize = computed(() => currentUI.value?.page?.paperSize || "a4");
// 切换纸张尺寸后由预览按新宽高重新测量与分页
const setPaperSize = (value) => {
  if (!currentUI.value?.page) return;
  currentUI.value.page.paperSize = value;
};
// 纸张尺寸单项重置：恢复当前主题预设，缺省回退 A4
const resetPaperSize = () => {
  setPaperSize(themePresetUi.value?.page?.paperSize || "a4");
};

// 分组重置：全部间距参数与纸张尺寸恢复当前主题预设
const resetSpacing = () => {
  spacingFieldList.forEach(resetSpacingItem);
  resetPaperSize();
};

// 面板内容随语言重新生成，并给出当前数值、单位与可调范围
const spacingFields = computed(() => {
  i18n.global.locale.value;
  return spacingFieldList.map((item) => ({
    ...item,
    label: $t(item.labelKey),
    unit: item.unitKey ? $t(item.unitKey) : item.unit,
    value: readSpacing(item),
    range: uiParamRanges[`${item.container}.${item.field}`],
  }));
});

// 智能一页：通知编辑器预览实例执行压缩
const onFitOnePage = () => {
  if (isFittingOnePage.value) return;
  eventBus.emit("resume-smart-one-page");
};
</script>

<template>
  <SettingCard v-if="currentUI" :title="$t('stylePageGroup')" :reset-label="$t('reset')" @reset="resetSpacing">
    <!-- 纸张尺寸：默认 A4，切换后排版与导出同步使用新纸张 -->
    <div class="flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 text-sm text-sf-text">
        <span>{{ $t("paperSize") }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="resetPaperSize"
        />
      </div>
      <div class="flex gap-1">
        <SfButton
          v-for="option in paperSizeOptions"
          :key="option.value"
          class="flex-1"
          :class="
            currentPaperSize === option.value
              ? '!bg-sf-base !text-sf-primary hover:!bg-sf-base'
              : ''
          "
          size="small"
          border
          type="bg"
          @click="setPaperSize(option.value)"
          >{{ option.name }}</SfButton
        >
      </div>
    </div>
    <!-- 智能一页与间距调整同属页面排版，按钮与其他操作保持同一套悬停反馈 -->
    <SfButton
      class="w-full shrink-0 gap-1.5 font-medium"
      size="small"
      type="bg"
      :disabled="isFittingOnePage"
      :aria-busy="isFittingOnePage"
      @click="onFitOnePage"
    >
      <SfIcon
        :icon="isFittingOnePage ? 'line-md:loading-twotone-loop' : 'mdi:file-document-outline'"
        size="4"
      />
      <span>{{ isFittingOnePage ? $t("compressingOnePage") : $t("smartOnePage") }}</span>
    </SfButton>
    <SettingNumberField
      v-for="item in spacingFields"
      :key="`${item.container}.${item.field}`"
      :label="item.label"
      :model-value="item.value"
      :min="item.range.min"
      :max="item.range.max"
      :step="item.range.step"
      :unit="item.unit"
      @update:model-value="(value) => writeSpacing(item, value)"
      @reset="resetSpacingItem(item)"
    />
  </SettingCard>
</template>
