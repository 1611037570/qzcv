<script setup>
// 模板抽屉：由左侧模块树入口触发，面板从屏幕最左缘滑出
import { computed, defineAsyncComponent } from "vue";
import { storeToRefs } from "pinia";
import { $t } from "@/locales";
import { useResumeStore, useSystemStore } from "@/stores";

// 模板面板沿用原标签页组件，打开时才异步加载
const AsyncTemplate = defineAsyncComponent(() => import("../../template/index.vue"));

const resumeStore = useResumeStore();
const { editorWidth } = storeToRefs(resumeStore);
const { isMobile } = storeToRefs(useSystemStore());

// 抽屉显隐由模块树入口控制
const visible = defineModel("visible", { type: Boolean, default: false });

// embedded：作为移动端底部导航的独立页面内嵌展示，不再使用浮层与遮罩
const props = defineProps({
  embedded: {
    type: Boolean, // 是否为移动端内嵌页面形态
    default: false,
  },
});

// 抽屉宽度与左侧编辑区一致，移动端占满预览区
const drawerStyle = computed(() => ({
  width: isMobile.value ? "100%" : `${editorWidth.value}px`,
}));
</script>

<template>
  <!-- 抽屉浮层挂到 body：避免被模块树的位移容器影响定位；内嵌页面时保留在当前位置 -->
  <Teleport to="body" :disabled="props.embedded">
    <!-- 遮罩在抽屉打开期间常驻：点击空白收起；内嵌页面不显示遮罩 -->
    <Transition v-if="!props.embedded" name="template-drawer-mask">
      <div
        v-if="visible"
        class="fixed inset-0 z-60 bg-sf-text"
        style="opacity: 0.2"
        @click="visible = false"
      />
    </Transition>
    <Transition name="template-drawer">
      <div
        v-if="props.embedded || visible"
        :class="
          props.embedded
            ? 'flex h-full min-h-0 w-full flex-col bg-sf-primary'
            : 'fixed inset-y-0 left-0 z-70'
        "
        :style="props.embedded ? undefined : drawerStyle"
      >
        <div
          :class="
            props.embedded
              ? 'flex h-full min-h-0 flex-col'
              : 'flex h-full min-h-0 flex-col border-r border-sf-b bg-sf-primary shadow-xl'
          "
        >
          <!-- 顶部栏：标题与关闭入口独立于模板列表；内嵌页面由底部导航切换，不显示关闭按钮 -->
          <div class="flex h-12 shrink-0 items-center justify-between px-4">
            <span class="text-sm font-medium text-sf-text">{{ $t("template") }}</span>
            <button
              v-if="!props.embedded"
              type="button"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sf-text transition-colors hover:bg-sf-bg-2"
              :aria-label="$t('template')"
              @click="visible = false"
            >
              <SfIcon icon="lucide:x" size="4" />
            </button>
          </div>
          <AsyncTemplate class="min-h-0 w-full flex-1" />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 抽屉滑入滑出：从屏幕最左缘平移 */
.template-drawer-enter-active,
.template-drawer-leave-active {
  transition: transform 0.3s ease-out;
}

.template-drawer-enter-from,
.template-drawer-leave-to {
  transform: translateX(-100%);
}

/* 遮罩淡入淡出 */
.template-drawer-mask-enter-active,
.template-drawer-mask-leave-active {
  transition: opacity 0.3s ease-out;
}

.template-drawer-mask-enter-from,
.template-drawer-mask-leave-to {
  opacity: 0 !important;
}
</style>
