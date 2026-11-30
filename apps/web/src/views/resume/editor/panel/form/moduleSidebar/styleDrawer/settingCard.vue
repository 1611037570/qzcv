<script setup>
// 样式抽屉的分组卡片：标题、重置入口与内容区统一排版
defineProps({
  title: { type: String, required: true }, // 分组标题
  resetLabel: { type: String, required: true }, // 重置按钮的无障碍说明
});

defineEmits(["reset"]);
</script>

<template>
  <section class="flex flex-col gap-3 rounded-2xl border border-sf-b bg-sf-primary p-3">
    <header class="flex items-center justify-between gap-3 border-b border-dashed border-sf-b pb-3">
      <h3 class="text-base font-bold text-sf-text">{{ title }}</h3>
      <div class="flex items-center gap-3">
        <slot name="right" />
        <button
          type="button"
          class="flex cursor-pointer items-center text-sf-text-2 transition-colors hover:text-sf-theme"
          :aria-label="resetLabel"
          @click="$emit('reset')"
        >
          <SfIcon icon="material-symbols:restart-alt" size="4" />
        </button>
      </div>
    </header>
    <slot />
  </section>
</template>
