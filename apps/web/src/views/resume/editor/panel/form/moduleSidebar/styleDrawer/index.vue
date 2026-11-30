<script setup>
// 样式抽屉：由左侧模块树入口触发，面板从屏幕最左缘滑出
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import { useResumeStore, useSystemStore } from "@/stores";
import PageSettings from "./pageSettings.vue";
import TextSettings from "./textSettings.vue";
import ThemeSettings from "./themeSettings.vue";
import LayoutSettings from "./layoutSettings.vue";
import DetailSettings from "./detailSettings.vue";

defineOptions({ name: "StyleDrawer" });

// 抽屉显隐由模块树入口控制
const visible = defineModel("visible", { type: Boolean, default: false });

// embedded：作为移动端底部导航的独立页面内嵌展示，不再使用浮层与遮罩
const props = defineProps({
  embedded: {
    type: Boolean,
    default: false,
  },
});

const { editorWidth } = storeToRefs(useResumeStore());
const { isMobile } = storeToRefs(useSystemStore());

// 抽屉宽度与左侧编辑区一致，移动端占满屏宽
const drawerStyle = computed(() => ({
  width: isMobile.value ? "100%" : `${editorWidth.value}px`,
}));

// 顶部分类标签：默认全部展示，点击快速切换到单个分组
const activeGroup = ref("all");
const groupTabs = computed(() => {
  i18n.global.locale.value;
  return [
    { key: "all", label: $t("styleAllGroup") }, // 全部分组
    { key: "page", label: $t("stylePageGroup") }, // 页面分组
    { key: "text", label: $t("styleTextGroup") }, // 文字分组
    { key: "theme", label: $t("styleThemeGroup") }, // 主题分组
    { key: "layout", label: $t("layout") }, // 布局分组
    { key: "detail", label: $t("designMore") }, // 细节分组
  ];
});
</script>

<template>
  <!-- 抽屉浮层挂到 body：避免被模块树的位移容器影响定位；内嵌页面时保留在当前位置 -->
  <Teleport to="body" :disabled="props.embedded">
    <Transition v-if="!props.embedded" name="style-drawer-mask">
      <div
        v-if="visible"
        class="fixed inset-0 z-60 bg-sf-text"
        style="opacity: 0.2"
        @click="visible = false"
      />
    </Transition>
    <Transition name="style-drawer">
      <div
        v-if="props.embedded || visible"
        :class="
          props.embedded
            ? 'flex h-full min-h-0 w-full flex-col bg-sf-primary'
            : 'style-drawer-root fixed inset-y-0 left-0 z-70'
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
          <!-- 顶部栏：标题与关闭入口独立于设置内容 -->
          <div class="flex h-12 shrink-0 items-center justify-between px-4">
            <span class="text-sm font-medium text-sf-text">{{ $t("styleSettings") }}</span>
            <button
              v-if="!props.embedded"
              type="button"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sf-text transition-colors hover:bg-sf-bg-2"
              :aria-label="$t('styleSettings')"
              @click="visible = false"
            >
              <SfIcon icon="lucide:x" size="4" />
            </button>
          </div>
          <!-- 顶部分类标签：快速切换单个分组，默认全部展示 -->
          <div class="style-tabs flex shrink-0 items-center gap-1 overflow-x-auto px-3 pb-3">
            <button
              v-for="tab in groupTabs"
              :key="tab.key"
              type="button"
              class="h-7 shrink-0 cursor-pointer rounded-full px-3 text-xs whitespace-nowrap transition-colors"
              :class="
                activeGroup === tab.key
                  ? 'bg-sf-base font-medium text-sf-primary'
                  : 'text-sf-text-2 hover:bg-sf-bg'
              "
              :aria-pressed="activeGroup === tab.key"
              @click="activeGroup = tab.key"
            >
              {{ tab.label }}
            </button>
          </div>
          <!-- 设置内容以卡片分组纵向排列，底部保留留白 -->
          <SfScrollbar class="min-h-0 flex-1">
            <div class="flex flex-col gap-3 pb-3">
              <PageSettings v-if="activeGroup === 'all' || activeGroup === 'page'" />
              <TextSettings v-if="activeGroup === 'all' || activeGroup === 'text'" />
              <ThemeSettings v-if="activeGroup === 'all' || activeGroup === 'theme'" />
              <LayoutSettings v-if="activeGroup === 'all' || activeGroup === 'layout'" />
              <DetailSettings v-if="activeGroup === 'all' || activeGroup === 'detail'" />
            </div>
          </SfScrollbar>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 分类标签行横向滚动时不显示滚动条 */
.style-tabs {
  scrollbar-width: none;
}

.style-tabs::-webkit-scrollbar {
  display: none;
}

/* 抽屉滑入滑出：从屏幕最左缘平移 */
.style-drawer-enter-active,
.style-drawer-leave-active {
  transition: transform 0.3s ease-out;
}

.style-drawer-enter-from,
.style-drawer-leave-to {
  transform: translateX(-100%);
}

/* 遮罩淡入淡出 */
.style-drawer-mask-enter-active,
.style-drawer-mask-leave-active {
  transition: opacity 0.3s ease-out;
}

.style-drawer-mask-enter-from,
.style-drawer-mask-leave-to {
  opacity: 0 !important;
}
</style>
