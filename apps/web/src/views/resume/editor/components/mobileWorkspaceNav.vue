<script setup>
const props = defineProps({
  activePanel: {
    type: String,
    default: "preview",
  },
});
const emit = defineEmits(["select"]);
const panelOptions = [
  { value: "edit", label: "edit", icon: "lucide:file-text" },
  {
    value: "template", // 模板面板标识。
    label: "template", // 底部按钮使用简短的模板文案。
    icon: "lucide:layout-template", // 模板按钮图标，与模块树入口一致。
  },
  {
    value: "style", // 样式面板标识。
    label: "resumePanelStyle", // 底部按钮使用简短的样式文案。
    icon: "lucide:palette", // 样式按钮图标。
  },
  {
    value: "preview", // 预览面板标识。
    label: "resumePanelPreview", // 底部按钮使用简短的预览文案。
    icon: "lucide:eye", // 预览按钮图标。
  },
];
</script>

<template>
  <!-- :style="{ marginBottom: 'max(0.75rem,env(safe-area-inset-bottom))' }" -->
  <!-- 底栏不设背景，仅保留顶部分割线；z-50 保证高于面板动画层与右侧工具栏收起态 -->
  <nav class="relative z-50 w-full shrink-0" data-tour="editor-mobile-nav">
    <div
      class="flex w-full items-center justify-center gap-1 border-t border-sf-bg-3 p-1"
      :aria-label="$t('resumePreview')"
    >
      <!-- 底栏铺满宽度，按钮等分空间；选中项由上方短线指示，不使用背景块与主题色。 -->
      <button
        v-for="option in panelOptions"
        :key="option.value"
        type="button"
        class="relative flex h-8 min-w-0 flex-1 items-center justify-center gap-1 px-2 text-xs whitespace-nowrap transition-colors"
        :class="
          props.activePanel === option.value
            ? 'font-medium text-sf-text before:absolute before:-top-1 before:left-1/2 before:h-1 before:w-14 before:-translate-x-1/2 before:rounded-full before:bg-sf-base'
            : 'text-sf-text-2'
        "
        :aria-pressed="props.activePanel === option.value"
        @click="emit('select', option.value)"
      >
        <SfIcon :icon="option.icon" size="4" />
        <span>{{ $t(option.label) }}</span>
      </button>
    </div>
  </nav>
</template>

<style scoped></style>
