<script setup lang="ts">
// 优化已经迁入独立弹窗，本组件以体检报告的形式展示待处理问题。
import { computed } from "vue";
import { $t } from "@/locales";

const visible = defineModel<boolean>({ default: false });
const emit = defineEmits<{ confirm: [] }>();

// 单条检查问题：模块名与问题描述分开，便于分两行展示
type IntroIssue = {
  module: string; // 问题所属模块名称
  text: string; // 问题描述
};

// 弹窗接收当前检查结果：缺失必填项与建议检查项分开直观展示
const props = defineProps<{
  missing?: IntroIssue[]; // 缺失的必填项清单
  suggestions?: IntroIssue[]; // 建议检查的问题清单
}>();

// 两组合计数量，作为报告结论的数量依据
const total = computed(() => (props.missing?.length ?? 0) + (props.suggestions?.length ?? 0));

// 有清单时展示扫描结论，没有清单时回到功能介绍
const hasIssues = computed(() => total.value > 0);
// 是否已带入检查结果：用于区分「检查后没有问题」与「仅展示功能介绍」
const hasResult = computed(() => props.missing !== undefined || props.suggestions !== undefined);
const summaryText = computed(() => {
  if (!hasResult.value) return $t("oneClickAdjustIntroDescription");
  return hasIssues.value
    ? $t("oneClickAdjustIntroSummary", { count: total.value })
    : $t("oneClickAdjustEmpty");
});

// 分组配置：两类问题共用卡片样式，靠图标与配色区分
const groups = computed(() => [
  {
    key: "missing", // 分组标识
    title: $t("oneClickAdjustMissingTitle"), // 分组名称
    items: props.missing ?? [], // 分组下的问题清单
    icon: "ph:file-plus-duotone", // 分组图标
    dotClass: "bg-sf-warning", // 标题圆点配色
    iconClass: "bg-sf-warning-2 text-sf-warning", // 行内图标底色
    chipClass: "bg-sf-warning-2 text-sf-warning", // 摘要胶囊配色
  },
  {
    key: "suggestion", // 分组标识
    title: $t("oneClickAdjustSuggestionTitle"), // 分组名称
    items: props.suggestions ?? [], // 分组下的问题清单
    icon: "ph:target-duotone", // 分组图标
    dotClass: "bg-sf-theme", // 标题圆点配色
    iconClass: "bg-sf-theme-2 text-sf-theme", // 行内图标底色
    chipClass: "bg-sf-theme-2 text-sf-theme", // 摘要胶囊配色
  },
]);

// 只渲染有内容的分组，避免出现空标题
const visibleGroups = computed(() => groups.value.filter((group) => group.items.length > 0));

// 用户确认了解功能后交给入口继续进入通用流程
const confirm = () => {
  visible.value = false;
  emit("confirm");
};
</script>

<template>
  <SfModal
    v-model="visible"
    :title="$t('oneClickAdjustIntroTitle')"
    width="520px"
    title-class="justify-start! text-lg!"
  >
    <div class="flex w-full flex-col gap-3 text-left">
      <!-- 报告结论：数量摘要与分类计数放在同一张卡片内 -->
      <div class="flex items-start gap-3 rounded-2xl border border-sf-b bg-sf-bg p-3">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sf-theme-2 text-sf-theme">
          <SfIcon icon="ph:stethoscope-duotone" size="5" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <p class="text-sm leading-5 text-sf-text">{{ summaryText }}</p>
          <div v-if="hasIssues" class="flex flex-wrap items-center gap-1.5">
            <span
              v-for="group in visibleGroups"
              :key="group.key"
              class="flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] leading-4"
              :class="group.chipClass"
            >
              <SfIcon :icon="group.icon" size="3" />
              <span>{{ group.title }}</span>
              <span class="tabular-nums">{{ group.items.length }}</span>
            </span>
          </div>
        </div>
      </div>

      <!-- 问题清单：按缺失与建议分组，每条问题以卡片行展示 -->
      <SfScrollbar
        v-if="hasIssues"
        max-height="38vh"
        flush
        view-class="flex flex-col gap-3"
        class="h-auto! flex-none!"
      >
        <section
          v-for="group in visibleGroups"
          :key="group.key"
          class="flex flex-col gap-3"
        >
          <div class="flex items-center gap-1.5 px-1 text-xs font-medium text-sf-text">
            <span class="h-1.5 w-1.5 shrink-0 rounded-full" :class="group.dotClass" />
            <span>{{ group.title }}</span>
            <span class="tabular-nums text-sf-text-3">{{ group.items.length }}</span>
          </div>
          <div class="flex flex-col gap-1.5">
            <div
              v-for="(item, index) in group.items"
              :key="`${group.key}-${index}`"
              class="flex items-center gap-1.5 rounded-2xl border border-sf-b px-3 py-1.5"
            >
              <span
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                :class="group.iconClass"
              >
                <SfIcon :icon="group.icon" size="4" />
              </span>
              <div class="flex min-w-0 flex-1 flex-col">
                <span class="text-[11px] leading-4 text-sf-text-3">{{ item.module }}</span>
                <span class="break-words text-xs leading-5 text-sf-text">{{ item.text }}</span>
              </div>
            </div>
          </div>
        </section>
      </SfScrollbar>

      <div class="flex justify-end gap-3">
        <SfButton type="bg" @click="visible = false">{{ $t("cancel") }}</SfButton>
        <SfButton icon="lucide:sparkles" @click="confirm">{{ $t("startOneClickAdjust") }}</SfButton>
      </div>
    </div>
  </SfModal>
</template>
