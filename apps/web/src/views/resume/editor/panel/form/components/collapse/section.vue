<script setup>
import FormSectionTitle from "@/components/business/dynamicForm/components/formSectionTitle.vue";

// 经历记录分区：统一「基本信息」「经历」等区块的标题样式，仅负责展示与承载字段
defineProps({
  label: {
    type: String,
    default: "", // 分区标题文案
  },
});
</script>

<template>
  <div class="flex w-full flex-col gap-1.5">
    <!-- 分区标题复用统一标题组件，保持左侧竖条与字号一致 -->
    <FormSectionTitle :label="label" />
    <div class="w-full">
      <slot />
    </div>
  </div>
</template>
