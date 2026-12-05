<script setup>
import { computed } from "vue";
import { useResumePreviewContext } from "@/views/resume/editor/preview/shared/previewContext";

const {
  ui,
  theme: { themeColor, themeColorLine },
} = useResumePreviewContext();
// 页眉左右留白跟随页面边距，保证页眉文字与正文处在同一条竖线
const horizontalPadding = computed(() => `${Number(ui.value?.page?.padding?.horizontal) || 0}px`);
</script>

<template>
  <!-- 美式极简页眉：贴顶细线、极小字号字距标签与方块标记，不引用简历数据 -->
  <div
    class="relative flex h-[68px] w-full min-w-0 flex-col justify-end pb-3"
    aria-hidden="true"
    :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
  >
    <!-- 贴纸张顶边的细线，作为页眉起始位置 -->
    <span class="absolute inset-x-0 top-0 h-[1px]" :style="{ backgroundColor: themeColor }" />
    <div
      class="flex items-end justify-between gap-3 border-b pb-2"
      :style="{ borderColor: themeColorLine }"
    >
      <span class="flex items-center gap-2">
        <span class="flex items-center gap-[4px]">
          <span
            v-for="mark in 3"
            :key="mark"
            class="h-[4px] w-[4px] shrink-0"
            :style="{ backgroundColor: themeColor }"
          />
        </span>
        <span
          class="text-[10px] leading-none uppercase tracking-[0.45em]"
          :style="{ color: themeColor }"
          >Resume</span
        >
      </span>
      <span
        class="text-[9px] leading-none uppercase tracking-[0.3em] opacity-50"
        :style="{ color: themeColor }"
        >Curriculum Vitae</span
      >
    </div>
  </div>
</template>
