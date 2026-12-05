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
  <!-- 德式表列页眉：两格表头加底部刻度线，强调表格式履历的秩序感 -->
  <div
    class="flex h-[74px] w-full min-w-0 flex-col justify-end pb-2"
    aria-hidden="true"
    :style="{ paddingLeft: horizontalPadding, paddingRight: horizontalPadding }"
  >
    <div class="flex items-stretch border-b" :style="{ borderColor: themeColorLine }">
      <div
        class="flex flex-1 items-center border-r pb-2 pr-3"
        :style="{ borderColor: themeColorLine }"
      >
        <span
          class="text-[10px] leading-none uppercase tracking-[0.4em]"
          :style="{ color: themeColor }"
          >Lebenslauf</span
        >
      </div>
      <div class="flex items-center pb-2 pl-3">
        <span
          class="text-[9px] leading-none uppercase tracking-[0.28em] opacity-60"
          :style="{ color: themeColor }"
          >Tabellarisch</span
        >
      </div>
    </div>
    <div class="mt-2 flex items-end gap-2">
      <span
        v-for="tick in 5"
        :key="tick"
        class="h-[1px] w-[16px]"
        :style="{ backgroundColor: themeColorLine }"
      />
    </div>
  </div>
</template>
