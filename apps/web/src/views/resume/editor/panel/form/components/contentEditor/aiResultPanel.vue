<script setup lang="ts">
import { computed } from "vue";
import { $t } from "@/locales";
import type { ContentAiAction } from "@snowflake/resume-agent";
import { CONTENT_AI_LABELS } from "./contentAiActions";

// 单个候选的展示状态
type Candidate = {
  // 已清洗的候选正文
  html: string;
  // 该候选的失败信息
  error: string;
};

// 字段级正文 AI 结果卡片：流式展示多个候选，由用户确认后写入编辑器
const props = defineProps<{
  // 本次操作类型，与共用正文能力保持一致。
  action: ContentAiAction;
  // 是否正在生成
  loading: boolean;
  // 候选列表，数量与生成数一致
  candidates: Candidate[];
  // 当前展示的候选下标
  activeIndex: number;
}>();

const emit = defineEmits(["apply", "regenerate", "discard", "select"]);

// 结果标题与工具栏共用同一份操作文案。
const actionName = computed(() => $t(CONTENT_AI_LABELS[props.action]));
// 当前展示的候选
const activeCandidate = computed(() => props.candidates[props.activeIndex]);
// 多个候选时显示切换
const hasMultiple = computed(() => props.candidates.length > 1);
</script>

<template>
  <!-- 结果直接展开在编辑器底部，不再套独立卡片，避免与编辑器圆角叠层 -->
  <div class="border-t border-sf-b" aria-live="polite">
    <div class="flex flex-wrap items-center gap-1.5 px-3 pt-3">
      <SfIcon
        :icon="props.loading ? 'eos-icons:loading' : 'lucide:sparkles'"
        size="3"
        class="shrink-0 cursor-default text-sf-theme"
      />
      <span class="shrink-0 text-xs font-medium text-sf-text">
        {{ $t("resumeContentResultTitle", { action: actionName }) }}
      </span>
      <span class="min-w-0 flex-1 truncate text-[11px] text-sf-text-3">
        {{ $t("resumeContentAiReviewNote") }}
      </span>
      <!-- 多候选时切换当前查看的版本 -->
      <div v-if="hasMultiple" class="flex shrink-0 items-center gap-1.5">
        <button
          v-for="(candidate, index) in props.candidates"
          :key="index"
          type="button"
          class="inline-flex h-7 cursor-pointer items-center rounded-full px-3 text-xs transition-colors"
          :class="
            index === props.activeIndex
              ? 'bg-sf-primary font-medium text-sf-text'
              : 'text-sf-text-3 hover:text-sf-text'
          "
          @click="emit('select', index)"
        >
          {{ $t("resumeContentCandidate", { index: index + 1 }) }}
        </button>
      </div>
    </div>

    <div class="px-3 pt-3">
      <p
        v-if="activeCandidate?.error"
        class="rounded-3xl bg-sf-error-2 p-3 text-sm leading-relaxed text-sf-error"
      >
        {{ activeCandidate.error }}
      </p>
      <!-- 流式正文实时渲染，内容已由调用方清洗；超出高度由统一滚动条承载 -->
      <SfScrollbar v-else max-height="168px" class="overflow-hidden rounded-3xl bg-sf-primary">
        <div v-if="props.loading && !activeCandidate?.html" class="flex flex-col gap-1.5 py-3">
          <div class="h-3 w-4/5 animate-pulse rounded-full bg-sf-b"></div>
          <div class="h-3 w-full animate-pulse rounded-full bg-sf-b"></div>
          <div class="h-3 w-2/3 animate-pulse rounded-full bg-sf-b"></div>
        </div>
        <div
          v-else
          class="resume-ai-preview py-3 text-sm leading-relaxed text-sf-text select-text"
          :class="{ 'is-loading': props.loading }"
          v-html="activeCandidate?.html || ''"
        ></div>
      </SfScrollbar>
    </div>

    <!-- 按钮保持内容宽度，空间不足时整块换行，避免中文被逐字竖排 -->
    <div class="flex flex-wrap items-center justify-end gap-3 px-3 py-3">
      <SfButton
        v-if="props.loading"
        type="bg"
        border
        class="h-7! shrink-0 px-3! text-xs! whitespace-nowrap"
        @click="emit('discard')"
      >
        {{ $t("resumeContentStop") }}
      </SfButton>
      <template v-else>
        <SfButton
          type="bg"
          border
          class="h-7! shrink-0 px-3! text-xs! whitespace-nowrap"
          @click="emit('discard')"
        >
          {{ $t("resumeContentDiscard") }}
        </SfButton>
        <SfButton
          type="bg"
          border
          class="h-7! shrink-0 px-3! text-xs! whitespace-nowrap"
          @click="emit('regenerate')"
        >
          {{ $t("resumeContentRegenerate") }}
        </SfButton>
        <SfButton
          class="h-7! shrink-0 px-3! text-xs! whitespace-nowrap"
          :disabled="!activeCandidate?.html || !!activeCandidate?.error"
          @click="emit('apply')"
        >
          {{ $t("resumeContentApply") }}
        </SfButton>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* 预览正文沿用编辑器段间距与列表符号，避免 Tailwind 重置后结构不可见 */
.resume-ai-preview :deep(p) {
  margin: 0 0 10px;
}

.resume-ai-preview :deep(p:last-child) {
  margin-bottom: 0;
}

.resume-ai-preview :deep(ul),
.resume-ai-preview :deep(ol) {
  margin: 0 0 10px;
  padding-left: 18px;
}

.resume-ai-preview :deep(ul) {
  list-style: disc;
}

.resume-ai-preview :deep(ol) {
  list-style: decimal;
}

.resume-ai-preview :deep(li) {
  margin: 2px 0;
}

/* 流式生成时在正文末尾显示闪烁光标 */
.resume-ai-preview.is-loading::after {
  content: "";
  display: inline-block;
  width: 2px;
  height: 1em;
  margin-left: 2px;
  vertical-align: -0.1em;
  background: var(--sf-theme);
  animation: ai-cursor-blink 0.9s steps(2, start) infinite;
}

@keyframes ai-cursor-blink {
  to {
    visibility: hidden;
  }
}
</style>
