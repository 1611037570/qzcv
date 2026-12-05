<script setup>
import { computed } from "vue";
import { useResumePreviewContext } from "@/views/resume/editor/preview/shared/previewContext";

const {
  ui,
  theme: { themeColor, themeColorContrast },
} = useResumePreviewContext();
// 页眉左右留白跟随页面边距，与正文保持同一条边界
const horizontalPadding = computed(() => `${Number(ui.value?.page?.padding?.horizontal) || 0}px`);
// 色块右端做了切角，右侧文字需要在页面留白之外再让出切角空间
const bandPaddingRight = computed(
  () => `${(Number(ui.value?.page?.padding?.horizontal) || 0) + 28}px`,
);
</script>

<template>
  <!-- 韩式分块页眉：全宽主题色块、右端切角，块下补一条细线收口 -->
  <div class="flex h-[74px] w-full min-w-0 flex-col" aria-hidden="true">
    <div
      class="flex h-[54px] w-full items-center justify-between"
      :style="{
        backgroundColor: themeColor,
        paddingLeft: horizontalPadding,
        paddingRight: bandPaddingRight,
        clipPath: 'polygon(0 0, 100% 0, 96% 100%, 0 100%)',
      }"
    >
      <span
        class="text-[13px] leading-none tracking-[0.32em]"
        :style="{ color: themeColorContrast }"
        >이력서</span
      >
      <span
        class="text-[9px] leading-none uppercase tracking-[0.4em] opacity-70"
        :style="{ color: themeColorContrast }"
        >Resume</span
      >
    </div>
    <div
      class="mt-3 h-[1px]"
      :style="{
        marginLeft: horizontalPadding,
        marginRight: horizontalPadding,
        backgroundColor: themeColor,
      }"
    />
  </div>
</template>
