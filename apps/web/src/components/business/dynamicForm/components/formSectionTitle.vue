<script setup>
// 动态表单分区标题：统一编辑器内各分区的标题字号、行高与颜色
defineProps({
  label: {
    type: String,
    default: "", // 分区标题文案
  },
});
</script>

<template>
  <div class="flex h-6 items-center gap-2">
    <!-- 中性色竖条：替代主题色描边，统一三个分区标题的左侧标识 -->
    <span class="h-4 w-[3px] shrink-0 rounded-full bg-sf-text-3"></span>
    <span class="truncate text-[15px] text-sf-text">{{ label }}</span>
  </div>
</template>

<style lang="scss" scoped></style>
