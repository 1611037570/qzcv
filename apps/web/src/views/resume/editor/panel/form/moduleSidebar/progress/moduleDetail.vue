<script setup>
// 模块完成度明细：完成度弹窗与头部进度悬浮共用同一套展示与动作文案
import { $t } from "@/locales";
import { formatResumeCheckIssue } from "../../../../hooks/resumeChecks";

defineProps({
  item: {
    type: Object, // 模块完成度项：key、name、progress 与 issues
    required: true,
  },
  words: {
    type: Number, // 模块正文写作字数
    default: 0,
  },
  plain: {
    type: Boolean, // 悬浮浮层内使用：去掉自身卡片边框与内边距，避免与浮层外框嵌套
    default: false,
  },
});
const emit = defineEmits(["select"]);

// 问题行图标：只按类型区分图标，颜色统一使用警示色
const issueIcon = (issue) => {
  if (issue.kind === "timeline") return "mdi:briefcase-clock";
  if (issue.kind === "missing") return "ph:file-plus-duotone";
  return "lucide:scan-text";
};
// 行尾动作：缺失项去填写，其余问题去优化
const issueAction = (issue) => (issue.kind === "missing" ? $t("fillIn") : $t("goOptimize"));
</script>

<template>
  <section
    class="flex shrink-0 flex-col"
    :class="{ 'rounded-2xl border border-sf-b p-3': !plain }"
  >
    <header class="flex items-center gap-3 pb-1.5">
      <h3 class="min-w-0 flex-1 truncate text-sm font-medium text-sf-text">{{ item.name }}</h3>
      <span class="shrink-0 text-xs text-sf-text-3">{{ $t("writingWords", { count: words }) }}</span>
      <span class="shrink-0 text-xs tabular-nums text-sf-text-2">{{ item.progress }}%</span>
    </header>
    <!-- 问题行紧贴排列，仅靠内边距区分；点击行定位到对应问题 -->
    <button
      v-for="(issue, index) in item.issues"
      :key="index"
      type="button"
      class="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent p-1.5 text-left transition-colors hover:border-sf-b focus-visible:border-sf-theme focus-visible:outline-none"
      @click="emit('select', issue)"
    >
      <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sf-warning-2 text-sf-warning">
        <SfIcon :icon="issueIcon(issue)" size="4" />
      </span>
      <span class="min-w-0 flex-1 break-words text-xs leading-5 text-sf-text-2">{{ formatResumeCheckIssue(issue) }}</span>
      <span class="flex shrink-0 items-center gap-1 text-xs text-sf-theme">
        {{ issueAction(issue) }}
        <SfIcon icon="lucide:chevron-right" size="3" />
      </span>
    </button>
    <!-- 模块无问题时的通过状态 -->
    <p v-if="!item.issues.length" class="flex items-center gap-1.5 px-1 text-xs text-sf-success">
      <SfIcon icon="ph:check-circle-duotone" size="3.5" />
      <span>{{ $t("progressModulePassed") }}</span>
    </p>
  </section>
</template>
