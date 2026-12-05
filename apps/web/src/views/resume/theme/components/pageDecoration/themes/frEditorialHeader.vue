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
  <!-- 法式编辑页眉：居中字距标题夹在两个菱形之间，下方再压一条细线 -->
  <div
    class="flex h-[76px] w-full min-w-0 flex-col justify-end pb-2"
    aria-hidden="true"
    :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
  >
    <div class="flex items-center gap-3">
      <span class="h-[1px] flex-1" :style="{ backgroundColor: themeColorLine }" />
      <span class="h-[5px] w-[5px] shrink-0 rotate-45" :style="{ backgroundColor: themeColor }" />
      <span
        class="shrink-0 text-[10px] leading-none uppercase tracking-[0.32em]"
        :style="{ color: themeColor }"
        >Curriculum Vitae</span
      >
      <span class="h-[5px] w-[5px] shrink-0 rotate-45" :style="{ backgroundColor: themeColor }" />
      <span class="h-[1px] flex-1" :style="{ backgroundColor: themeColorLine }" />
    </div>
    <span class="mt-[5px] h-[1px] w-full" :style="{ backgroundColor: themeColorLine }" />
  </div>
</template>
