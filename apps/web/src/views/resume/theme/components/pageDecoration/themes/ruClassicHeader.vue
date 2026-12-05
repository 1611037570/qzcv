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
  <!-- 俄式经典页眉：俄文标签配实心方块，底部双横线强调结构感 -->
  <div
    class="flex h-[64px] w-full min-w-0 flex-col justify-end pb-2"
    aria-hidden="true"
    :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
  >
    <div class="flex items-end justify-between gap-3">
      <span
        class="text-[10px] leading-none uppercase tracking-[0.42em]"
        :style="{ color: themeColor }"
        >Резюме</span
      >
      <span class="h-[8px] w-[8px] shrink-0" :style="{ backgroundColor: themeColor }" />
    </div>
    <div class="mt-[6px] flex flex-col gap-[3px]">
      <span class="h-[2px] w-full" :style="{ backgroundColor: themeColor }" />
      <span class="h-[1px] w-full" :style="{ backgroundColor: themeColorLine }" />
    </div>
  </div>
</template>
