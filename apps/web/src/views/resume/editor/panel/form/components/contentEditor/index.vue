<script setup>
import { getResumeJobField, richTextToPlainText } from "@snowflake/resume-core";
// 求职方向跟随独立模块或个人信息的实际数据。
import { computed, ref } from "vue";
import WangEditor from "@/components/business/wangEditor";
import { useResumeStore } from "@/stores";
import { storeToRefs } from "pinia";
import TemplateExamplePicker from "./templateExamplePicker.vue";
import AiResultPanel from "./aiResultPanel.vue";
import { loadResumeExamples } from "@/views/resume/template/data/resumeExamples";
import { useFormContext } from "@/components/business/dynamicForm/api";
import { useResumeContentAi } from "./useResumeContentAi";
import { CONTENT_AI_GROUPS, CONTENT_AI_LABELS } from "./contentAiActions";
import ResumeSkillDownloadModal from "@/views/resume/components/skillDownloadModal.vue";
import SkillPlatformLogos from "@/views/resume/components/skillPlatformLogos.vue";
import { $t } from "@/locales";

defineOptions({ name: "ResumeContentEditor" });

// 只有工作经历、教育经历、项目经历与专业技能提供模板范例，其余正文使用不带范例入口的普通编辑器。
const TEMPLATE_EXAMPLE_KINDS = ["work", "education", "project", "skill"];

const content = defineModel("modelValue", {
  type: String,
  default: "",
});
const props = defineProps({
  kind: { type: String, default: "work" },
});
const { getFieldDataKey } = useFormContext();
// 使用表单公开路径定位当前字段，重复正文不会影响记录定位
const {
  loading: aiLoading,
  candidates: aiCandidates,
  activeIndex: aiActiveIndex,
  activeAction: aiAction,
  runAiContent,
  applyResult: applyAiResult,
  discardResult: discardAiResult,
  setActiveIndex: setAiActiveIndex,
} = useResumeContentAi(
  content,
  () =>
    getFieldDataKey({
      // 普通输入字段
      type: "object",
      // 当前富文本编辑组件
      component: "resumeContentEditor",
      // 当前容器内的正文数据绑定
      model: {
        // 正文字段路径
        source: ["data", "content"],
        // 编辑组件的双向绑定属性
        prop: "modelValue",
      },
    }),
  // 字段类型：决定正文写法与篇幅
  () => props.kind,
);
// 生成中或已有候选时展示结果卡片
const aiVisible = computed(() => aiLoading.value || aiCandidates.value.length > 0);
// 本次生成的候选数量，一次请求多份供挑选
const aiCount = ref(1);
// 数量选项
const aiCountOptions = [1, 2, 3];

const resumeStore = useResumeStore();
const { currentData } = storeToRefs(resumeStore);
// 所有范例按简历的求职岗位匹配，兼容独立求职意向模块。
const targetPosition = computed(() => getResumeJobField(currentData.value, "position"));
const examples = ref([]);
const recommendedHot = ref(false);
const isLoading = ref(false);
// 当前字段是否属于提供模板范例的四类正文。
const supportsTemplateExample = computed(() => TEMPLATE_EXAMPLE_KINDS.includes(props.kind));
// 正文是否存在可处理文本：空富文本标签不视为有内容
const hasContent = computed(() => Boolean(richTextToPlainText(content.value ?? "").trim()));
// 当前选中的操作分组，切换标签只更换下方可选动作
const activeGroupKey = ref(CONTENT_AI_GROUPS[0]?.label ?? "");
// 分组标签数据，供统一标签组件渲染
const aiTabList = computed(() =>
  CONTENT_AI_GROUPS.map((group) => ({ name: $t(group.label), value: group.label })),
);
// 当前分组下可用的动作
const currentActions = computed(
  () => CONTENT_AI_GROUPS.find((group) => group.label === activeGroupKey.value)?.actions ?? [],
);
// 连续输入时只采用最后一次岗位匹配结果。
let latestRequestId = 0;

const loadExamples = async (position) => {
  const requestId = ++latestRequestId;
  isLoading.value = true;
  // 新搜索开始时清除上一轮的热门推荐提示。
  recommendedHot.value = false;
  try {
    const result = await loadResumeExamples(props.kind, String(position ?? ""));
    if (requestId === latestRequestId) {
      examples.value = result.examples;
      recommendedHot.value = result.recommendedHot;
    }
  } finally {
    if (requestId === latestRequestId) isLoading.value = false;
  }
};

const appendExample = (example) => {
  // 选择范例时保留当前编辑内容，并追加对应字段的富文本。
  const currentContent = String(content.value ?? "").trim();
  content.value = `${currentContent}${example.content}`;
};
</script>

<template>
  <div class="w-full">
    <!-- 论文研究内容直接使用一行起步的多行文本框保存纯文本。 -->
    <SfInput
      v-if="props.kind === 'publication'"
      v-model="content"
      type="textarea"
      :autosize="{ minRows: 1, maxRows: 4 }"
      class="[&_.el-textarea__inner]:text-[10px]"
    />
    <WangEditor v-else v-model="content">
      <template v-if="supportsTemplateExample" #toolbar>
        <TemplateExamplePicker
          :examples="examples"
          :kind="props.kind"
          :recommended-hot="recommendedHot"
          :search-term="targetPosition"
          :loading="isLoading"
          @search="loadExamples"
          @select="appendExample"
        />
      </template>
      <template #bottom>
        <!-- 底部 AI 工具区沿用原底栏配色，圆角跟随使用方编辑器外框 -->
        <div
          class="overflow-hidden rounded-b-[4px] border-t border-sf-b bg-sf-module-header text-sf-text"
        >
          <!-- 分组标签：切换后展示对应动作，点击动作直接触发 -->
          <div class="flex flex-wrap items-center gap-1.5 px-3 pt-3 pb-1.5">
            <!-- 左侧统一标识 AI 助手，分组标签不再重复 AI 前缀 -->
            <span class="flex shrink-0 items-center gap-1.5 text-xs font-medium text-sf-text">
              <SfIcon icon="lucide:sparkles" size="3" class="text-sf-theme" />
              {{ $t("resumeContentAiLabel") }}
            </span>

            <div class="w-40 shrink-0">
              <SfTab
                v-model="activeGroupKey"
                :list="aiTabList"
                :disabled="aiLoading"
                class="ai-action-tabs h-8!"
              />
            </div>

            <div class="ml-auto flex shrink-0 items-center gap-1.5">
              <span class="text-[11px] text-sf-text-3">{{ $t("resumeContentAiCount") }}</span>
              <div
                class="inline-flex items-center rounded-full border border-sf-b bg-sf-primary p-[3px]"
              >
                <button
                  v-for="option in aiCountOptions"
                  :key="option"
                  type="button"
                  class="inline-flex h-6 w-7 cursor-pointer items-center justify-center rounded-full text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                  :class="
                    option === aiCount
                      ? 'bg-sf-base text-sf-primary'
                      : 'text-sf-text-2 hover:bg-sf-bg-2 hover:text-sf-text'
                  "
                  :disabled="aiLoading"
                  @click="aiCount = option"
                >
                  {{ option }}
                </button>
              </div>
            </div>
          </div>

          <!-- 当前分组的动作：点击即按该操作生成 -->
          <div class="flex flex-wrap items-center gap-1.5 px-3 pb-3">
            <button
              v-for="item in currentActions"
              :key="item.action"
              type="button"
              class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-sf-primary px-3 text-xs font-medium text-sf-text transition-colors hover:bg-sf-bg-2 disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="aiLoading || (item.action !== 'generate' && !hasContent)"
              @click="runAiContent(item.action, aiCount)"
            >
              <SfIcon :icon="item.icon" size="3" class="text-sf-theme" />
              {{ $t(CONTENT_AI_LABELS[item.action]) }}
            </button>
          </div>

          <!-- 站内 AI 与技能包同源：在 AI 区域底部说明可导入多个 AI 工具，入口复用下载弹窗 -->
          <div
            class="flex flex-wrap items-center gap-3 border-t border-sf-b px-3 py-3 text-[11px] text-sf-text-3"
          >
            <SkillPlatformLogos :size="3" />
            <span class="min-w-0 flex-1">{{ $t("resumeSkillKitEditorHint") }}</span>
            <ResumeSkillDownloadModal class="shrink-0">
              <template #trigger="{ open }">
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-3 font-medium text-sf-theme hover:underline"
                  @click="open"
                >
                  {{ $t("resumeSkillKitDownloadSkill") }}
                  <SfIcon icon="mingcute:arrow-right-line" size="3" />
                </button>
              </template>
            </ResumeSkillDownloadModal>
          </div>

          <!-- 结果直接展开在工具区底部，由面板自身承担分隔线 -->
          <Transition name="ai-panel">
            <AiResultPanel
              v-if="aiVisible"
              :action="aiAction"
              :loading="aiLoading"
              :candidates="aiCandidates"
              :active-index="aiActiveIndex"
              @apply="applyAiResult"
              @regenerate="runAiContent(aiAction, aiCount)"
              @discard="discardAiResult"
              @select="setAiActiveIndex"
            />
          </Transition>
        </div>
      </template>
    </WangEditor>
  </div>
</template>

<style scoped>
/* AI 分组标签沿用份数选择器的配色：白底描边，选中深底白字 */
.ai-action-tabs :deep(.bg-sf-bg) {
  background-color: var(--color-sf-primary);
}

.ai-action-tabs :deep(.bg-sf-theme) {
  background-color: var(--color-sf-base);
}

.ai-action-tabs :deep(.text-sf-theme-text) {
  color: var(--color-sf-primary);
}

/* 按钮保持胶囊圆角 */
.ai-action-tabs :deep(.rounded-3xl),
.ai-action-tabs :deep(.rounded-2xl) {
  border-radius: 9999px;
}

/* 未选中的标签悬停时给出浅色背景，与份数按钮保持一致 */
.ai-action-tabs :deep(.tab-item:not(.font-medium):hover) {
  background-color: var(--color-sf-bg-2);
}

/* AI 结果卡片出现时轻微上浮，避免直接撑开编辑器 */
.ai-panel-enter-active,
.ai-panel-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.ai-panel-enter-from,
.ai-panel-leave-to {
  opacity: 0;
  transform: translateY(6px);
}
</style>
