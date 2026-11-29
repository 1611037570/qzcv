<script setup>
import { useFormContext } from "@/components/business/dynamicForm/api";
import FormSectionTitle from "@/components/business/dynamicForm/components/formSectionTitle.vue";
import { useResumeStore } from "@/stores";
import {
  hasUserFieldContent,
  setUserSubtitleOrder,
} from "@/stores/modules/resume/hooks/useUserSubtitle";
import { storeToRefs } from "pinia";

// 副标题分区：承载置顶到姓名下方的更多字段，支持独立拖拽排序
const { currentForm } = useFormContext();
const { currentData } = storeToRefs(useResumeStore());

// 分区内出现有内容的字段才渲染，避免空分区只留下一个标题
const renderable = computed(() =>
  (currentForm.value?.fields ?? []).some((field) =>
    hasUserFieldContent(currentData.value, field.key),
  ),
);
// 分区内字段顺序：拖拽结束后写回顺序数组，顺序数组是唯一来源
const fieldKeys = computed(() =>
  (currentForm.value?.fields ?? []).map((field) => field.key).join(","),
);

watch(fieldKeys, () => {
  setUserSubtitleOrder(
    currentData.value,
    (currentForm.value?.fields ?? []).map((field) => field.key),
  );
});
</script>

<template>
  <!-- 副标题分区使用标题区分内容，取消外层卡片边框 -->
  <div v-if="renderable" class="w-full">
    <FormSectionTitle :label="$t('subtitle')" class="mb-1.5" />
    <slot />
  </div>
</template>

<style lang="scss" scoped></style>
