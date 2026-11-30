<script setup>
// ATS 检测入口：挂在完成度下方，展示最近一次得分并打开检测面板
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useResumeStore } from "@/stores";
import { $t } from "@/locales";
import { runAtsCheck } from "./analyzer";

const GOOD_SCORE = 80; // 达到该分数视为通过情况良好
const WARN_SCORE = 60; // 低于该分数视为存在明显问题
const RING_RADIUS = 30; // 评分环半径
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS; // 评分环周长

const resumeStore = useResumeStore();
const { currentItem } = storeToRefs(resumeStore);

const visible = ref(false);
const jd = ref("");
const running = ref(false);
const stage = ref("exporting");
const report = ref(null);
const stale = ref(false);
const error = ref("");

// 检测阶段文案：导出、解析、评分依次提示
const stageText = computed(() =>
  $t(
    stage.value === "exporting"
      ? "atsStageExporting"
      : stage.value === "parsing"
        ? "atsStageParsing"
        : "atsStageScoring",
  ),
);

// 评分环进度：总分越高，剩余描边越短
const ringOffset = computed(() => {
  const total = report.value?.total ?? 0;
  return RING_CIRCUMFERENCE * (1 - total / 100);
});

const totalClass = computed(() => {
  if (!report.value) return "text-sf-text";
  if (report.value.total >= GOOD_SCORE) return "text-sf-success";
  if (report.value.total >= WARN_SCORE) return "text-sf-warning";
  return "text-sf-error";
});

// 入口卡片的分数徽标底色随分数档位变化
const scoreBadgeClass = computed(() => {
  if (!report.value) return "";
  if (report.value.total >= GOOD_SCORE) return "bg-sf-success-2 text-sf-success";
  if (report.value.total >= WARN_SCORE) return "bg-sf-warning-2 text-sf-warning";
  return "bg-sf-error-2 text-sf-error";
});

const scoreBarClass = (score) =>
  score >= GOOD_SCORE ? "bg-sf-success" : score >= WARN_SCORE ? "bg-sf-warning" : "bg-sf-error";

const severityDotClass = (severity) =>
  severity === "error" ? "bg-sf-error" : severity === "warning" ? "bg-sf-warning" : "bg-sf-text-3";

// 识别结果为空时统一显示占位文案
const joinRecognized = (values) =>
  values.length ? values.join($t("enumSeparator")) : $t("atsNotRecognized");

// 识别字段按姓名、邮箱、电话固定顺序展示
const recognizedRows = computed(() => {
  const extracted = report.value?.extracted;
  if (!extracted) return [];
  return [
    { key: "name", label: $t("atsRecognizedName"), value: extracted.name || $t("atsNotRecognized") },
    { key: "emails", label: $t("atsRecognizedEmails"), value: joinRecognized(extracted.emails) },
    { key: "phones", label: $t("atsRecognizedPhones"), value: joinRecognized(extracted.phones) },
  ];
});

// 可展开的识别原文：按简历常见模块顺序展示，空片段自动隐藏
const recognizedSections = computed(() => {
  const extracted = report.value?.extracted;
  if (!extracted) return [];
  return [
    { key: "work", label: $t("atsRecognizedWork"), content: extracted.work },
    { key: "internship", label: $t("atsRecognizedInternship"), content: extracted.internship },
    { key: "project", label: $t("atsRecognizedProject"), content: extracted.project },
    { key: "education", label: $t("atsRecognizedEducation"), content: extracted.education },
    { key: "skill", label: $t("atsRecognizedSkill"), content: extracted.skill },
    { key: "honor", label: $t("atsRecognizedHonor"), content: extracted.honor },
    { key: "summary", label: $t("atsRecognizedSummary"), content: extracted.summary },
    { key: "text", label: $t("atsRecognizedText"), content: extracted.text || $t("atsNoRecognizedText") },
  ].filter((section) => section.key === "text" || Boolean(section.content));
});

// 问题按严重程度排序，错误优先展示
const sortedIssues = computed(() => {
  const order = { error: 0, warning: 1, info: 2 };
  return [...(report.value?.issues || [])].sort((left, right) => order[left.severity] - order[right.severity]);
});

const issueCounts = computed(() => {
  const issues = report.value?.issues || [];
  return {
    error: issues.filter((issue) => issue.severity === "error").length,
    warning: issues.filter((issue) => issue.severity === "warning").length,
  };
});

const open = () => {
  visible.value = true;
};

// 开始检测：真实导出当前简历 PDF，失败时保留错误提示供重试
const start = async () => {
  if (running.value || !currentItem.value) return;
  running.value = true;
  error.value = "";
  stale.value = false;
  try {
    const result = await runAtsCheck(currentItem.value, jd.value.trim(), (next) => {
      stage.value = next;
    });
    if (result) report.value = result;
    else error.value = $t("atsFailed");
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : $t("atsFailed");
  } finally {
    running.value = false;
  }
};

// 切换简历清空旧报告；同一份简历内容变化后标记过期，避免展示与内容不符的分数
watch(
  currentItem,
  (item, previous) => {
    if (item?.id !== previous?.id) {
      report.value = null;
      stale.value = false;
      error.value = "";
      return;
    }
    if (report.value && !running.value) stale.value = true;
  },
  { deep: true },
);
</script>

<template>
  <!-- 入口：单行按钮，与 AI 面试入口保持同一形态 -->
  <div class="mb-1.5 w-full shrink-0">
    <button
      type="button"
      class="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-3xl border border-sf-b bg-sf-primary px-3 text-xs text-sf-text transition-colors select-none hover:border-sf-theme hover:text-sf-theme"
      @click="open"
    >
      <SfIcon icon="lucide:scan-text" size="4" />
      <span class="min-w-0 flex-1 truncate text-left">{{ $t("atsCheck") }}</span>
      <span
        v-if="report"
        class="shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums"
        :class="scoreBadgeClass"
      >{{ report.total }}</span>
      <span v-if="stale && report" class="h-1.5 w-1.5 shrink-0 rounded-full bg-sf-warning" />
      <SfIcon icon="mdi:chevron-right" size="3" class="shrink-0 text-sf-text-3" />
    </button>
  </div>

  <SfModal v-model="visible" :title="$t('atsCheckTitle')" width="640px" title-class="justify-start! text-base!">
    <div class="flex flex-col gap-3">
      <p class="text-xs leading-5 text-sf-text-3">{{ $t("atsCheckIntro") }}</p>
      <label class="flex flex-col gap-1.5 text-xs font-medium text-sf-text">
        {{ $t("atsJdLabel") }}
        <SfInput
          v-model="jd"
          class="ats-jd-input"
          type="textarea"
          :rows="5"
          maxlength="15000"
          :disabled="running"
          :placeholder="$t('atsJdPlaceholder')"
        />
      </label>
      <div class="flex flex-wrap items-center gap-3">
        <SfButton
          type="theme"
          :icon="running ? 'line-md:loading-twotone-loop' : 'lucide:scan-text'"
          :disabled="running"
          @click="start"
        >
          {{ running ? stageText : report ? $t("atsRerun") : $t("atsStart") }}
        </SfButton>
        <span v-if="stale" class="text-xs text-sf-warning">{{ $t("atsStale") }}</span>
      </div>
      <p v-if="error" class="text-xs text-sf-error">{{ error }}</p>

      <!-- 未检测时的空状态，避免弹窗只剩输入框 -->
      <div
        v-if="!report && !running"
        class="flex flex-col items-center gap-1.5 rounded-2xl border border-dashed border-sf-b px-3 py-3 text-center"
      >
        <SfIcon icon="lucide:scan-text" size="6" class="text-sf-text-3" />
        <p class="text-[11px] leading-4 text-sf-text-3">{{ $t("atsEmptyHint") }}</p>
      </div>

      <!-- 检测结果：所有内容均来自实际导出的 PDF 文本层 -->
      <SfScrollbar v-if="report" max-height="52vh" flush view-class="flex flex-col gap-3 px-3" class="h-auto! flex-none!">
        <!-- 总分与维度：评分环突出总分，右侧展示各维度进度 -->
        <div class="rounded-2xl border border-sf-b p-3">
          <div class="flex items-center gap-3">
            <div class="relative h-[72px] w-[72px] shrink-0">
              <svg viewBox="0 0 72 72" class="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="36" cy="36" :r="RING_RADIUS" fill="none" stroke="currentColor" stroke-width="6" class="text-sf-bg" />
                <circle
                  cx="36"
                  cy="36"
                  :r="RING_RADIUS"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="6"
                  stroke-linecap="round"
                  class="transition-[stroke-dashoffset] duration-700"
                  :class="totalClass"
                  :stroke-dasharray="RING_CIRCUMFERENCE"
                  :stroke-dashoffset="ringOffset"
                />
              </svg>
              <span class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-lg font-bold leading-none tabular-nums" :class="totalClass">{{ report.total }}</span>
                <span class="mt-0.5 text-[10px] leading-none text-sf-text-3">{{ $t("atsTotalScore") }}</span>
              </span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-right text-[11px] leading-4 text-sf-text-3">
                {{ $t("atsPagesInfo", { pages: report.pages, chars: report.chars }) }}
              </p>
              <div class="mt-1.5 flex flex-col gap-1.5">
                <div
                  v-for="dimension in report.dimensions"
                  :key="dimension.key"
                  class="flex items-center gap-1.5"
                >
                  <span class="w-16 shrink-0 text-[11px] leading-4 text-sf-text-2">{{ $t(`atsDimension_${dimension.key}`) }}</span>
                  <div class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-sf-bg">
                    <div
                      class="h-full rounded-full transition-[width] duration-500"
                      :class="dimension.enabled ? scoreBarClass(dimension.score) : 'bg-sf-bg-2'"
                      :style="{ width: `${dimension.enabled ? dimension.score : 0}%` }"
                    />
                  </div>
                  <span
                    class="w-10 shrink-0 text-right text-[11px] tabular-nums"
                    :class="dimension.enabled ? 'text-sf-text-2' : 'text-sf-text-3'"
                  >
                    {{ dimension.enabled ? dimension.score : $t("atsDimensionOff") }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <p v-if="!report.jdUsed" class="px-1 text-[11px] leading-4 text-sf-text-3">{{ $t("atsJdSkipped") }}</p>

        <!-- 识别内容：展示 PDF 文本层中实际读到的字段与原文，便于核对识别效果 -->
        <div class="rounded-2xl border border-sf-b p-3">
          <div class="flex items-center gap-1.5">
            <SfIcon icon="lucide:file-text" size="3.5" class="text-sf-text-3" />
            <h3 class="text-xs font-medium text-sf-text">{{ $t("atsRecognizedTitle") }}</h3>
            <span class="ml-auto text-[10px] leading-4 text-sf-text-3">{{ $t("atsRecognizedSubtitle") }}</span>
          </div>
          <div class="mt-1.5 flex flex-col divide-y divide-sf-b">
            <div
              v-for="row in recognizedRows"
              :key="row.key"
              class="flex items-start gap-3 py-1.5 first:pt-0 last:pb-0"
            >
              <span class="w-8 shrink-0 text-[11px] leading-5 text-sf-text-3">{{ row.label }}</span>
              <span class="min-w-0 flex-1 break-words text-[11px] leading-5 text-sf-text-2">{{ row.value }}</span>
            </div>
          </div>
          <div class="mt-1.5 flex flex-col gap-1.5 border-t border-sf-b pt-1.5">
            <details
              v-for="section in recognizedSections"
              :key="section.key"
              class="group"
            >
              <summary class="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-1 py-0.5 text-[11px] font-medium text-sf-text-2 transition-colors hover:text-sf-theme">
                <span>{{ section.label }}</span>
                <SfIcon icon="mdi:chevron-right" size="3" class="shrink-0 text-sf-text-3 transition-transform group-open:rotate-90" />
              </summary>
              <pre class="mt-1.5 whitespace-pre-wrap break-words rounded-lg bg-sf-bg p-3 text-[11px] leading-5 text-sf-text-2">{{ section.content }}</pre>
            </details>
          </div>
        </div>

        <!-- 关键词命中：命中词显示次数，缺失词单独列出 -->
        <div v-if="report.keywords" class="flex flex-col gap-1.5 rounded-2xl border border-sf-b p-3">
          <div class="flex flex-wrap items-center gap-3">
            <h3 class="text-xs font-medium text-sf-text">{{ $t("atsKeywordsTitle") }}</h3>
            <span class="ml-auto text-[11px] leading-4 text-sf-text-3">
              {{
                $t("atsKeywordsSummary", {
                  hit: report.keywords.hits.length,
                  total: report.keywords.hits.length + report.keywords.misses.length,
                })
              }}
            </span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <span
              v-for="hit in report.keywords.hits"
              :key="`hit-${hit.keyword}`"
              class="rounded-full bg-sf-success-2 px-2 py-0.5 text-[11px] leading-4 text-sf-success"
            >{{ hit.keyword }} ×{{ hit.count }}</span>
            <span
              v-for="miss in report.keywords.misses"
              :key="`miss-${miss}`"
              class="rounded-full bg-sf-error-2 px-2 py-0.5 text-[11px] leading-4 text-sf-error"
            >{{ miss }}</span>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex flex-wrap items-center gap-3 px-1">
            <h3 class="text-xs font-medium text-sf-text">{{ $t("atsIssues") }}</h3>
            <span v-if="issueCounts.error" class="text-[11px] leading-4 text-sf-error">
              {{ $t("atsIssueErrorCount", { count: issueCounts.error }) }}
            </span>
            <span v-if="issueCounts.warning" class="text-[11px] leading-4 text-sf-warning">
              {{ $t("atsIssueWarningCount", { count: issueCounts.warning }) }}
            </span>
          </div>
          <p v-if="!report.issues.length" class="px-1 text-xs text-sf-success">{{ $t("atsNoIssues") }}</p>
          <div
            v-for="issue in sortedIssues"
            :key="issue.id"
            class="flex gap-3 rounded-xl border border-sf-b p-3"
          >
            <span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" :class="severityDotClass(issue.severity)" />
            <div class="min-w-0">
              <p class="break-words text-xs leading-5 text-sf-text">{{ issue.title }}</p>
              <p class="break-words text-[11px] leading-4 text-sf-text-3">{{ issue.detail }}</p>
            </div>
          </div>
        </div>
      </SfScrollbar>
    </div>
  </SfModal>
</template>

<style scoped>
@reference "@/styles/tailwind.css";

/* 岗位描述输入框补上与业务表单一致的主题边框 */
.ats-jd-input :deep(.el-textarea__inner) {
  @apply rounded-xl border border-sf-b bg-sf-bg text-sf-text shadow-none;
}

.ats-jd-input :deep(.el-textarea__inner:hover),
.ats-jd-input :deep(.el-textarea__inner:focus) {
  @apply border-sf-theme;
}
</style>
