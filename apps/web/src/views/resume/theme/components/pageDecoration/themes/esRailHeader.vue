<script setup>
import { computed } from "vue";
import { useResumePreviewContext } from "@/views/resume/editor/preview/shared/previewContext";

const {
  ui,
  theme: { themeColor },
} = useResumePreviewContext();
// 页眉左右留白跟随页面边距，与正文保持同一条边界
const horizontalPadding = computed(() => `${Number(ui.value?.page?.padding?.horizontal) || 0}px`);
</script>

<template>
  <!-- 西语细栏页眉：贴顶暖色带配一排圆点，节奏轻快，不带英文副标题 -->
  <div class="flex h-[70px] w-full min-w-0 flex-col" aria-hidden="true">
    <span class="h-[6px] w-full shrink-0" :style="{ backgroundColor: themeColor }" />
    <div
      class="flex flex-1 items-center justify-between gap-3"
      :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
    >
      <div class="flex items-center gap-[6px]">
        <span
          v-for="dot in 5"
          :key="dot"
          class="h-[4px] w-[4px] rounded-full"
          :style="{ backgroundColor: themeColor, opacity: dot === 1 ? 1 : 0.5 }"
        />
      </div>
      <span
        class="text-[10px] leading-none uppercase tracking-[0.3em]"
        :style="{ color: themeColor }"
        >Currículum Vitae</span
      >
    </div>
  </div>
</template>
