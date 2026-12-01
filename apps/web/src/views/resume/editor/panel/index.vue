<script setup>
import { useResumeStore } from "@/stores";
import {
  computed,
  defineAsyncComponent,
  inject,
  markRaw,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import { storeToRefs } from "pinia";
import eventBus from "@/utils/modules/eventBus";
import { $t } from "@/locales";
import { DEFAULT_EDITOR } from "@/stores/modules/resume/config/defaultConfig";
import BuilderEditorComponent from "./form/index.vue";
import SaveStatus from "./saveStatus.vue";
import LocalBackup from "../components/header/localBackup.vue";
import HistoryNav from "../components/header/historyNav.vue"; // 撤回入口贴近编辑区，缩短编辑时的操作路径
// 编辑标签页外壳同步加载，动态表单在首帧后异步挂载
const BuilderEditor = markRaw(BuilderEditorComponent);
const AsyncAi = markRaw(defineAsyncComponent(() => import("../../assistant/chat/index.vue")));
// 进入简历编辑器时默认打开编辑标签。
const activeIndex = ref(0);
// 外部入口待启动的 AI 流程由面板暂存，异步助手挂载后再消费。
const pendingAssistantFlow = ref("");
provide("resumeAssistantPendingFlow", pendingAssistantFlow);
// 同步明确的标签标识，区分普通编辑、智能助手和模板场景。
const activeEditorTab = inject("resumeEditorTab", ref("edit"));
activeEditorTab.value = "edit";
// 切换方向：索引增大为 right（新内容从右侧滑入），减小为 left
const direction = ref("right");
watch(activeIndex, (val, old) => {
  direction.value = val > old ? "right" : "left";
  activeEditorTab.value = ["edit", "ai"][val] ?? "edit";
});
provide("bg", "bg-sf-bg");

// 监听模块导航跳转，切换回编辑标签
const switchTab = (index) => {
  activeIndex.value = index;
};
// 完成度入口先切换到 AI 标签，再由助手组件启动指定流程。
const startAssistantFlow = (flow) => {
  if (typeof flow !== "string" || !flow) return;
  pendingAssistantFlow.value = flow;
  activeIndex.value = 1;
};
onMounted(() => {
  eventBus.on("switch-builder-tab", switchTab);
  eventBus.on("resume-start-assistant-flow", startAssistantFlow);
});
onBeforeUnmount(() => {
  eventBus.off("switch-builder-tab", switchTab);
  eventBus.off("resume-start-assistant-flow", startAssistantFlow);
});

const resumeStore = useResumeStore();
const { editorWidth, isGenerating } = storeToRefs(resumeStore);
// 模块树改为加宽列表后需要最小横向空间，旧配置过窄时提升到默认宽度
if (editorWidth.value < 560) editorWidth.value = DEFAULT_EDITOR.editorWidth;

// 菜单配置：模板入口已迁至左侧模块树抽屉
const menuList = computed(() => [
  {
    name: $t("edit"),
    icon: "lucide:file-text",
    component: BuilderEditor,
  },
  {
    name: $t("ai"),
    icon: "lucide:sparkles",
    component: AsyncAi,
  },
]);

const activeMenu = computed(() => menuList.value[activeIndex.value] || menuList.value[0]);
</script>

<template>
  <SfResizable
    v-model:size="editorWidth"
    :min="560"
    :max="800"
    position="right"
    class="mobile-resume-builder relative flex h-full flex-col border-r border-sf-b"
  >
    <!-- 栏头：与预览区视图条同高，左侧为落库状态与本地备份，右侧为编辑/AI/模板标签 -->
    <div class="flex h-10 shrink-0 items-center gap-1.5 border-b border-sf-b bg-sf-primary px-3">
      <!-- 保存状态区：迁自顶部文件栏，落库状态与本地备份并排 -->
      <div class="flex shrink-0 items-center">
        <SaveStatus />
        <LocalBackup />
      </div>
      <!-- 撤回/前进贴近编辑区，与状态展示分区放置。 -->
      <div class="h-5 w-px shrink-0 bg-sf-b"></div>
      <HistoryNav />
      <SfTab
        :list="menuList"
        v-model:index="activeIndex"
        v-model:disabled="isGenerating"
        class="ml-auto h-8 min-w-0 w-60"
      />
    </div>
    <div class="relative flex min-h-0 w-full flex-1 flex-col text-sf-base">
      <div class="flex min-h-0 w-full flex-1 flex-col">
        <Transition :name="`tab-slide-${direction}`" mode="out-in">
          <!-- 模板页离开后卸载并释放缩略图实例，其他标签保留原有缓存。 -->
          <KeepAlive exclude="BuilderTemplate">
            <component :is="activeMenu.component" class="h-full w-full" />
          </KeepAlive>
        </Transition>
      </div>
    </div>
  </SfResizable>
</template>

<style lang="scss" scoped>
/* 内容切换滑动动画：向右切换（right）/ 向左切换（left） */
.tab-slide-right-enter-active,
.tab-slide-right-leave-active,
.tab-slide-left-enter-active,
.tab-slide-left-leave-active {
  transition:
    transform 0.1s ease,
    opacity 0.1s ease;
}

.tab-slide-right-enter-from {
  transform: translateX(24px);
  opacity: 0;
}

.tab-slide-right-leave-to {
  transform: translateX(-24px);
  opacity: 0;
}

.tab-slide-left-enter-from {
  transform: translateX(-24px);
  opacity: 0;
}

.tab-slide-left-leave-to {
  transform: translateX(24px);
  opacity: 0;
}
</style>

<style scoped>
@media (max-width: 767px) {
  :global(.mobile-resume-builder) {
    width: 100% !important;
  }

  :global(.mobile-resume-builder > div:last-child) {
    display: none;
  }
}
</style>
