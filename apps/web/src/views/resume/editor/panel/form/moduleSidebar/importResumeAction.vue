<script setup>
import { defineAsyncComponent } from "vue";

// 导入简历独立入口：不再收在更多操作列表或折叠下拉中
const ImportResume = defineAsyncComponent(
  () => import("@/views/resume/mine/components/importResume.vue"),
);
</script>

<template>
  <ImportResume jump-after-import>
    <template #trigger="{ open }">
      <button
        type="button"
        class="rail-action flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-3xl p-1 text-[12px] text-sf-text transition-colors select-none hover:bg-sf-bg"
        @click="open"
      >
        <SfIcon icon="fa6-solid:file-import" size="4" />
        <span>{{ $t("resumeImportResume") }}</span>
      </button>
    </template>
  </ImportResume>
</template>
