<script setup>
import { defineAsyncComponent, ref } from "vue";
import ModuleSearch from "./moduleSearch/index.vue";
import SortByTime from "./sortByTime.vue";

// 学习中心按需加载，浏览指引不打断编辑。
const LearningCenterModal = defineAsyncComponent(
  () => import("@/views/resume/editor/components/header/learningCenter/learningCenterModal.vue"),
);
// 学习中心弹窗显隐
const learningVisible = ref(false);
</script>

<template>
  <!-- 操作列表固定展示，行规格及主文字色与模块树一致。 -->
  <div class="flex flex-col gap-1.5">
    <button
      type="button"
      class="rail-action flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-3xl p-1 text-[12px] text-sf-text transition-colors select-none hover:bg-sf-bg"
      @click="learningVisible = true"
    >
      <SfIcon icon="mdi:book-open-page-variant" size="4" />
      <span>{{ $t("learningCenterTitle") }}</span>
    </button>
    <ModuleSearch />
    <SortByTime />
    <LearningCenterModal v-if="learningVisible" v-model="learningVisible" />
  </div>
</template>
