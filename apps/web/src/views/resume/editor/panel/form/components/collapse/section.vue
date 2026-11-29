<script setup>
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
    <!-- 分区标题与「更多」折叠头保持同一高度与字号，避免视觉跳动 -->
    <div class="flex h-6 items-center">
      <span class="truncate text-[15px] text-sf-text">{{ label }}</span>
    </div>
    <div class="w-full">
      <slot />
    </div>
  </div>
</template>
