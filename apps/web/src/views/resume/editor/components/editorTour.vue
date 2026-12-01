<template>
  <SfTour
    v-model="visible"
    :steps="steps"
    :target-area-clickable="false"
    skippable
    :skip-text="$t('editorTourSkip')"
    @finish="finishTour"
    @close="finishTour"
    @skip="finishTour"
  />
</template>

<script setup lang="ts">
import SfTour from "@/components/el/tour";
import type { SfTourStep } from "@/components/el/tour";
import { useResumeStore, useSystemStore } from "@/stores";
import eventBus from "@/utils/modules/eventBus";
import { storeToRefs } from "pinia";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { $t } from "@/locales";

defineOptions({ name: "EditorTour" });

// 调试开关：置 true 时每次进入编辑器都展示引导且不写已看记录，便于反复验证；平时保持关闭
const DEBUG_ALWAYS_SHOW_TOUR = false;

const visible = ref(false);
const { isMobile } = storeToRefs(useSystemStore());
const { system } = storeToRefs(useResumeStore());

// 已看标记跟随用户配置持久化，新用户默认 false，老配置在 init 合并时自动补齐
const finished = computed(() => system.value.editorTourFinished === true);

// 桌面端按模块树、表单、预览、导出逐块介绍
// 表单与预览是整列满高区域，方位只能取左右，否则气泡会被翻转到屏幕外看不见
const desktopSteps = computed<SfTourStep[]>(() => [
  {
    target: '[data-tour="editor-module-nav"]',
    title: $t("editorTourModuleTitle"),
    description: $t("editorTourModuleDescription"),
    placement: "right",
  },
  {
    target: '[data-tour="editor-form"]',
    title: $t("editorTourFormTitle"),
    description: $t("editorTourFormDescription"),
    placement: "right",
  },
  {
    target: '[data-tour="editor-preview"]',
    title: $t("editorTourPreviewTitle"),
    description: $t("editorTourPreviewDescription"),
    placement: "left",
  },
  {
    target: '[data-tour="editor-export"]',
    title: $t("editorTourExportTitle"),
    description: $t("editorTourExportDescription"),
    placement: "bottom-end",
  },
]);

// 移动端进入编辑器默认停在预览面板，表单与模块树未展示，只引导底栏切视图与导出
const mobileSteps = computed<SfTourStep[]>(() => [
  {
    target: '[data-tour="editor-mobile-nav"]',
    title: $t("editorTourMobileViewTitle"),
    description: $t("editorTourMobileViewDescription"),
    placement: "top",
  },
  {
    target: '[data-tour="editor-export"]',
    title: $t("editorTourExportTitle"),
    description: $t("editorTourExportDescription"),
    placement: "bottom-end",
  },
]);

const steps = computed(() => (isMobile.value ? mobileSteps.value : desktopSteps.value));

// 两端首屏可用的目标不同：桌面等表单渲染，移动端等底栏挂载
const firstTarget = computed(() =>
  isMobile.value ? '[data-tour="editor-mobile-nav"]' : '[data-tour="editor-form"]',
);

let timer: number | null = null;

// 等待首屏目标渲染完成再展示，避免引导指向不存在的目标；force 供手动重看时跳过已看标记
function showWhenReady(attempt = 0, force = false) {
  if (!force && !DEBUG_ALWAYS_SHOW_TOUR && finished.value) return;
  if (document.querySelector(firstTarget.value) || attempt >= 20) {
    visible.value = true;
    return;
  }
  timer = window.setTimeout(() => showWhenReady(attempt + 1, force), 100);
}

// 学习中心点「重看新手引导」时重新打开，不受已看标记限制
function replayTour() {
  if (visible.value) return;
  showWhenReady(0, true);
}

// 完成、关闭、跳过都记为已引导，写进用户配置后不再自动弹出；调试模式不写标记
function finishTour() {
  if (!DEBUG_ALWAYS_SHOW_TOUR) system.value.editorTourFinished = true;
  visible.value = false;
}

onMounted(() => {
  eventBus.on("resume-editor-tour-open", replayTour);
  if (!DEBUG_ALWAYS_SHOW_TOUR && finished.value) return;
  // 等首屏进入动画结束后再展示，避免与新用户抢注意力
  timer = window.setTimeout(() => showWhenReady(), 800);
});

onBeforeUnmount(() => {
  eventBus.off("resume-editor-tour-open", replayTour);
  if (timer !== null) window.clearTimeout(timer);
});
</script>
