<script setup>
// 完成度入口：挂在模块树顶部，显示总进度并可打开完成度详情
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { TransitionPresets, useTransition } from "@vueuse/core";
import { useResumeStore } from "@/stores";
import { editorProgress, jumpToCheckTarget } from "../../../../hooks/useModuleNav";
import { formatResumeCheckIssue } from "../../../../hooks/resumeChecks";
import { useResumeStats } from "../../../../hooks/useResumeStats";
import { $t } from "@/locales";
import eventBus from "@/utils/modules/eventBus";
import OneKeyIntro from "../../../../components/oneKeyIntro.vue";
import { useOneKeyActions } from "../../../../hooks/useOneKeyActions";

const resumeStore = useResumeStore();
const { currentData, currentUI, isGenerating } = storeToRefs(resumeStore);

// 抽屉形态下跳转后通知外层收起抽屉并切回编辑面板
const emit = defineEmits(["navigate"]);

// 优化交给独立弹窗，调整仍在确认说明后启动助手流程。
const { introVisible, openOneKeyIntro, confirmOneKeyIntro } = useOneKeyActions(
  (flow) => eventBus.emit("resume-start-assistant-flow", flow),
);

// 详情弹窗显隐：完成度卡片点击打开
const visible = ref(false);
const openDetail = () => {
  visible.value = true;
};

// 总进度与各模块进度（含时间线一致性检查结果）使用编辑器共享计算，模块树勾选与这里消费同一份数据
const progressData = editorProgress;
// 保留数据引用，切换简历及撤销替换数据后重新统计当前内容
const resumeStats = useResumeStats(computed(() => currentData.value || {}), currentUI);

// 总进度数字过渡动画
const animatedProgress = useTransition(computed(() => progressData.value.progress), {
  duration: 500,
  transition: TransitionPresets.easeOutCubic,
});
// 界面统一消费取整后的百分比，避免多处重复取整
const displayProgress = computed(() => Math.round(animatedProgress.value));

// 缺失、格式或时间线任一检查未通过时先调整，全部通过后才进入内容优化。
const needsAdjustment = computed(
  () => progressData.value.progress < 100 || progressData.value.issues.length > 0,
);
const aiActionLabel = computed(() => $t(isGenerating.value
  ? needsAdjustment.value ? "adjustingResume" : "optimizingResume"
  : needsAdjustment.value ? "oneClickAdjust" : "oneClickOptimize"));
// 智能修复按钮：白色实底压住渐变底色，状态语义由文案与副标题承担，避免浅色警示底在渐变上发灰
const aiActionClass = "bg-sf-primary text-sf-theme hover:bg-sf-bg";

// 优化直接打开独立弹窗；检查问题仍由智能修复入口处理。
const startAiAction = () => {
  if (isGenerating.value) return;
  // 存在检查问题时先调整，全部通过后再进入内容优化
  openOneKeyIntro(needsAdjustment.value ? "oneKeyAdjust" : "oneKeyOptimize");
};

// 点击前核对仍属于当前检查结果，切换简历或删除问题记录后不使用旧目标。
const goFill = (issue) => {
  if (!progressData.value.issues.includes(issue)) return;
  if (jumpToCheckTarget(issue.target)) {
    visible.value = false;
    emit("navigate");
  }
};

// 卡片「还差」行列表：每个模块取第一类问题，缺失优先于建议
const remainingRows = computed(() =>
  progressData.value.list.flatMap((item) => {
    const missing = item.issues.filter((issue) => issue.kind === "missing");
    if (missing.length) {
      return [
        {
          key: item.key,
          name: item.name,
          type: "missing",
          issue: missing[0],
        },
      ];
    }
    const suggestions = item.issues.filter((issue) => issue.kind !== "missing");
    // 没有问题的模块不出现在卡片行列表中
    return suggestions.length
      ? [
          {
            key: item.key,
            name: item.name,
            type: "suggestion",
            issue: suggestions[0],
          },
        ]
      : [];
  }),
);

// 行点击定位：缺失或建议都直接定位到第一个问题所在记录，隐藏模块自动恢复
const goFillRow = (row) => {
  if (jumpToCheckTarget(row.issue.target)) {
    emit("navigate");
  }
};

// 卡片副标题：存在问题时提示可优化数量，全部处理完后展示完成文案
const progressSubtitle = computed(() =>
  remainingRows.value.length
    ? $t("progressRemainingTip", { count: remainingRows.value.length })
    : $t("progressCompleteTip"),
);

// 智能体检弹窗的问题清单：模块名与问题描述分开，缺失必填项与建议检查项分组展示
const toModuleIssue = (item, issue) => ({ module: item.name, text: formatResumeCheckIssue(issue) });
const adjustMissingItems = computed(() =>
  progressData.value.list.flatMap((item) =>
    item.issues
      .filter((issue) => issue.kind === "missing")
      .map((issue) => toModuleIssue(item, issue)),
  ),
);
const adjustSuggestionItems = computed(() =>
  progressData.value.list.flatMap((item) =>
    item.issues
      .filter((issue) => issue.kind !== "missing")
      .map((issue) => toModuleIssue(item, issue)),
  ),
);

// 弹窗总览计数：与清单使用同一份检查结果
const issueCount = computed(() => progressData.value.issues.length);

// 环形进度周长：半径 15.5 的圆周长度，用于换算已走弧长
const RING_LENGTH = 2 * Math.PI * 15.5;
// 已完成的弧长：跟随动画后的百分比，保证圆环与数字同步
const ringDash = computed(() => (displayProgress.value / 100) * RING_LENGTH);

// 问题行图标：只按类型区分图标，颜色统一使用警示色
const issueIcon = (issue) => {
  if (issue.kind === "timeline") return "mdi:briefcase-clock";
  if (issue.kind === "missing") return "ph:file-plus-duotone";
  return "lucide:scan-text";
};

</script>

<template>
  <!-- 完成度区块：主题渐变底色，智能修复入口收纳在区块内，点击空白处打开详情 -->
  <div class="mb-1.5 w-full shrink-0">
    <div
      class="cursor-pointer rounded-2xl bg-gradient-to-br from-sf-theme to-sf-theme-2 p-3 transition-shadow hover:shadow-md"
      :aria-label="$t('progressDetail')"
      @click="openDetail"
    >
      <!-- 参考环形进度样式：左侧圆环呈现百分比，右侧标题与可优化数量，点击卡片打开详情 -->
      <div class="flex items-center gap-3">
        <div class="relative h-14 w-14 shrink-0">
          <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90" aria-hidden="true">
            <!-- 底环用深色半透明压暗，白色进度弧在上面更突出 -->
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" stroke-width="4" class="progress-track" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              stroke-width="4"
              stroke-linecap="round"
              class="text-sf-theme-text"
              :stroke-dasharray="`${ringDash} ${RING_LENGTH}`"
            />
          </svg>
          <!-- 百分比数字放大、百分号缩小上标，与参考稿的层次一致 -->
          <span class="absolute inset-0 flex items-center justify-center gap-px">
            <span class="text-base font-bold leading-none tabular-nums text-sf-theme-text">{{ displayProgress }}</span>
            <span class="text-[10px] leading-none text-sf-theme-text opacity-70">%</span>
          </span>
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="truncate text-[13px] font-bold leading-4 text-sf-theme-text">{{ $t("progressCardTitle") }}</p>
          <p class="truncate text-[11px] leading-4 text-sf-theme-text opacity-80">{{ progressSubtitle }}</p>
        </div>
      </div>
      <!-- 还差：缺失必填项与建议检查的模块逐行展示（缺失优先），行底用白色半透明叠加，不触发卡片打开详情 -->
      <div
        v-if="remainingRows.length"
        class="mt-2 flex min-w-0 flex-col gap-1"
        @click.stop
      >
        <button
          v-for="row in remainingRows"
          :key="row.key"
          type="button"
          class="progress-row flex h-8 min-w-0 w-full cursor-pointer items-center gap-2 rounded-xl px-2 text-left transition-colors"
          @click="goFillRow(row)"
        >
          <!-- 圆点与徽章统一警示色：与参考稿一致，缺失与建议仅靠文字区分 -->
          <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-sf-warning" />
          <span class="min-w-0 flex-1 truncate text-xs leading-4 text-sf-theme-text">{{ row.name }}</span>
          <span class="shrink-0 rounded-md bg-sf-warning px-1.5 py-0.5 text-[10px] font-medium leading-none text-sf-theme-text">
            {{ $t(row.type === "missing" ? "toBeFilled" : "suggestionBadge") }}
          </span>
        </button>
      </div>
      <!-- 智能修复入口收纳在完成度区块内：阻止冒泡避免同时打开详情 -->
      <button
        type="button"
        class="mt-2 flex h-8 min-w-0 w-full cursor-pointer items-center justify-center gap-1 rounded-3xl px-1 text-xs font-semibold text-sf-theme transition-colors disabled:cursor-wait disabled:opacity-60"
        :class="aiActionClass"
        :disabled="isGenerating"
        @click.stop="startAiAction"
      >
        <SfIcon :icon="isGenerating ? 'line-md:loading-twotone-loop' : 'lucide:sparkles'" size="3" />
        <span class="truncate">{{ aiActionLabel }}</span>
      </button>
    </div>
  </div>

  <SfModal v-model="visible" :title="$t('progressDetail')" width="600px" title-class="justify-start! text-lg!">
    <div class="flex flex-col gap-3">
      <!-- 总览：环形进度与分类计数，先给结论再看模块明细 -->
      <div class="flex items-center gap-3 rounded-2xl border border-sf-b bg-sf-bg p-3">
        <div class="relative h-16 w-16 shrink-0">
          <svg viewBox="0 0 36 36" class="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" stroke-width="3" class="text-sf-b" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              :class="needsAdjustment ? 'text-sf-warning' : 'text-sf-success'"
              :stroke-dasharray="`${ringDash} ${RING_LENGTH}`"
            />
          </svg>
          <span class="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-sf-text">
            {{ displayProgress }}%
          </span>
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <p class="text-sm font-medium text-sf-text">
            {{ needsAdjustment ? $t("progressPendingIssues", { count: issueCount }) : $t("progressAllPassed") }}
          </p>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="rounded-full bg-sf-bg-2 px-1.5 py-0.5 text-[11px] leading-4 tabular-nums text-sf-text-2">
              {{ $t("progressRequiredChip", { done: progressData.requiredDone, total: progressData.requiredTotal }) }}
            </span>
          </div>
        </div>
      </div>
      <p class="text-xs leading-5 text-sf-text-3">{{ $t("atsScoreDisclaimer") }}</p>
      <!-- 模块明细：每个模块一张卡片，卡片内先看进度再看问题行 -->
      <SfScrollbar max-height="56vh" flush view-class="flex flex-col gap-1.5" class="h-auto! flex-none!">
        <section
          v-for="item in progressData.list"
          :key="item.key"
          class="flex shrink-0 flex-col rounded-2xl border border-sf-b p-3"
        >
          <header class="flex items-center gap-3 pb-1.5">
            <h3 class="min-w-0 flex-1 truncate text-sm font-medium text-sf-text">{{ item.name }}</h3>
            <span class="shrink-0 text-xs text-sf-text-3">{{ $t("writingWords", { count: resumeStats[item.key]?.total ?? 0 }) }}</span>
            <span class="shrink-0 text-xs tabular-nums text-sf-text-2">{{ item.progress }}%</span>
          </header>
          <!-- 问题行紧贴排列，仅靠内边距区分；图标颜色统一，避免同一列表出现多种状态色 -->
          <button
            v-for="(issue, index) in item.issues"
            :key="index"
            type="button"
            class="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent p-1.5 text-left transition-colors hover:border-sf-b focus-visible:border-sf-theme focus-visible:outline-none"
            @click="goFill(issue)"
          >
            <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sf-warning-2 text-sf-warning">
              <SfIcon :icon="issueIcon(issue)" size="4" />
            </span>
            <span class="min-w-0 flex-1 break-words text-xs leading-5 text-sf-text-2">{{ formatResumeCheckIssue(issue) }}</span>
            <span class="flex shrink-0 items-center gap-1 text-xs text-sf-theme">
              {{ $t("modify") }}
              <SfIcon icon="lucide:chevron-right" size="3" />
            </span>
          </button>
          <!-- 模块无问题时的通过状态 -->
          <p v-if="!item.issues.length" class="flex items-center gap-1.5 px-1 text-xs text-sf-success">
            <SfIcon icon="ph:check-circle-duotone" size="3.5" />
            <span>{{ $t("progressModulePassed") }}</span>
          </p>
        </section>
      </SfScrollbar>
    </div>
  </SfModal>

  <OneKeyIntro
    v-model="introVisible"
    :missing="adjustMissingItems"
    :suggestions="adjustSuggestionItems"
    @confirm="confirmOneKeyIntro"
  />
</template>

<style scoped>
/* 参考稿的白色半透明层次：行底与行悬停用白色叠加，避免在渐变底上垫不透明白面板 */
.progress-row {
  background-color: rgba(255, 255, 255, 0.16);
}

.progress-row:hover {
  background-color: rgba(255, 255, 255, 0.28);
}

/* 圆环底轨用深色半透明压暗，与白色进度弧拉开对比 */
.progress-track {
  background-color: rgba(0, 0, 0, 0.18);
}
</style>
