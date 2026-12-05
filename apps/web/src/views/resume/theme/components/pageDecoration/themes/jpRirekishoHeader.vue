<script setup>
import { computed } from "vue";
import { useResumePreviewContext } from "@/views/resume/editor/preview/shared/previewContext";

const {
  ui,
  theme: { themeColor, themeColorLine },
} = useResumePreviewContext();
// 页眉左右留白跟随页面边距，与正文保持同一条边界
const horizontalPadding = computed(() => `${Number(ui.value?.page?.padding?.horizontal) || 0}px`);
</script>

<template>
  <!-- 日式履历页眉：左侧竖排标签框，右侧粗细双线，贴近履历书的页眉结构 -->
  <div
    class="flex h-[88px] w-full min-w-0 items-stretch pt-6"
    aria-hidden="true"
    :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
  >
    <div
      class="flex h-[64px] w-[32px] shrink-0 items-center justify-center border"
      :style="{ borderColor: themeColorLine }"
    >
      <span
        class="text-[12px] leading-none tracking-[0.3em]"
        :style="{ color: themeColor, writingMode: 'vertical-rl', textOrientation: 'upright' }"
        >履歴書</span
      >
    </div>
    <div class="ml-3 flex min-w-0 flex-1 flex-col justify-center gap-[3px]">
      <span class="h-[3px] w-full" :style="{ backgroundColor: themeColor }" />
      <span class="h-[1px] w-full" :style="{ backgroundColor: themeColorLine }" />
    </div>
  </div>
</template>
