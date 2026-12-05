<script setup lang="ts">
import { nextTick, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useResumeStore } from "@/stores";
import { trackResumeAction } from "@/hooks";
import { $t } from "@/locales";
import { applyCurrentResumeLanguage } from "@/views/resume/theme";
import AiGenerateFlow from "@/views/resume/components/aiGenerate/aiGenerateFlow.vue";
import type { AiGenerateFlowHandle } from "@/views/resume/components/aiGenerate/useAiResumeDraft";
import { useResumeCapacity } from "../hooks/useResumeCapacity";
import CapacityNotice from "../components/aiTask/capacityNotice.vue";

const router = useRouter();
const resumeStore = useResumeStore();
const flow = ref<AiGenerateFlowHandle | null>(null);
const { remainingSlots } = useResumeCapacity();
const ready = ref(false);

// 页面常驻，进入即准备一轮空白生成：不预设模板，由流程组件展示输入表单。
// 数量允许时才进入生成流程；后续容量变化保留已准备的输入与候选。
watch(remainingSlots, async (count) => {
  if (count <= 0 || ready.value) return;
  ready.value = true;
  await nextTick();
  flow.value?.start({});
}, { immediate: true });

// 确认结果后先完成简历添加，再按新简历编号打开编辑器。
const handleConfirm = (item: Record<string, any>) => {
  // 不依赖 addResume 的默认跳转，拿到明确编号后统一跳转，保证生成页确认后一定进入编辑器。
  if (!resumeStore.addResume(applyCurrentResumeLanguage(item), false)) return;
  const resumeId = resumeStore.currentItem?.id || "";
  trackResumeAction({ eventType: "create", fileType: "none" });
  flow.value?.reset();
  if (resumeId) router.push({ path: "/resume/editor", query: { id: resumeId } });
};
</script>

<template>
  <main class="flex h-full min-h-0 w-full flex-col gap-3 overflow-hidden bg-sf-page p-3 text-sf-text">
      <header>
        <h1 class="text-lg font-semibold text-sf-text">{{ $t("resumeGeneratePageTitle") }}</h1>
        <p class="mt-[6px] max-w-3xl text-xs leading-6 text-sf-text-2">
          {{ $t("resumeGeneratePageDescription") }}
        </p>
      </header>
      <CapacityNotice v-if="!ready" />
      <!-- 生成流程与其他入口共用同一组件，页面只提供画布高度与创建简历的动作。 -->
      <section v-if="ready" class="min-h-0 flex-1 overflow-hidden rounded-xl border border-sf-b bg-sf-primary p-3">
        <AiGenerateFlow ref="flow" @confirm="handleConfirm" />
      </section>
  </main>
</template>
