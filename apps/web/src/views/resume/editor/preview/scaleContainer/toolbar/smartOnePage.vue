<script setup>
// 预览工具栏「智能一页」：在可读范围内压缩字号与间距，尽量把内容收进一页
import { storeToRefs } from "pinia";
import { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import eventBus from "@/utils/modules/eventBus";

const resumeStore = useResumeStore();
const { isFittingOnePage } = storeToRefs(resumeStore);

// 试算期间禁用入口，避免重复触发同一轮压缩
const fitOnePage = () => {
  if (isFittingOnePage.value) return;
  eventBus.emit("resume-smart-one-page");
};
</script>

<template>
  <SfTooltip :content="$t('smartOnePageTip')">
    <button
      type="button"
      class="flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-[11px] transition-colors"
      :class="
        isFittingOnePage
          ? 'cursor-wait text-sf-text-3'
          : 'cursor-pointer text-sf-text-2 hover:bg-sf-bg'
      "
      :disabled="isFittingOnePage"
      :aria-busy="isFittingOnePage"
      :aria-label="$t('smartOnePage')"
      @click="fitOnePage"
    >
      <SfIcon
        :icon="isFittingOnePage ? 'line-md:loading-twotone-loop' : 'mdi:file-document-outline'"
        size="4"
      />
      <span class="whitespace-nowrap">{{
        isFittingOnePage ? $t("compressingOnePage") : $t("smartOnePage")
      }}</span>
    </button>
  </SfTooltip>
</template>
