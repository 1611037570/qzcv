<script setup>
import { useResumeStore } from "@/stores";
import { useFormContext } from "@/components/business/dynamicForm/api";
import { jumpPreview } from "../../../../hooks/useModuleNav";
import { useScrollEditorTo } from "../../../../hooks/useScrollEditorTo";
import eventBus from "@/utils/modules/eventBus";
import {
  CUSTOM_MODULE_ICON,
  DEFAULT_MODULE_NAMES,
} from "@/stores/modules/resume/config/defaultConfig";
import { EXPANDED } from "@/stores/modules/resume/config/formConfig";
import Icon from "../icon.vue";
import EditableTitle from "./editableTitle.vue";
import SkillDropdown from "./skillDropdown.vue";
import HonorDropdown from "./honorDropdown.vue";
import JobIntentDropdown from "./jobIntentDropdown.vue";
import HelpCenter from "./helpCenter.vue";
import { $t } from "@/locales";
const { proxy } = getCurrentInstance();

const props = defineProps({
  add: {
    type: Boolean,
    default: true,
  },
  addWhenLayout: {
    type: String, // 指定显示新增入口时模块所需的布局值。
    default: "",
  },
  drag: {
    type: Boolean,
    default: true,
  },
  tip: {
    type: String,
    default: "",
  },
});
const title = defineModel("title", {
  type: String,
  default: "",
});
const { currentForm, addItem } = useFormContext();
const resumeStore = useResumeStore();
// 帮助弹窗独立于模块折叠状态，仅在用户打开时挂载。
const helpVisible = ref(false);
// 仅在配置指定的布局下显示列表新增入口，正文布局保持原有编辑区。
const showAdd = computed(() => {
  if (!props.add) return false;
  if (!props.addWhenLayout) return true;
  return (resumeStore.currentUI?.skill?.layout ?? "proficiency") === props.addWhenLayout;
});
// 仅列表尚无记录时展示引导，新增首条记录后立即收起。
const showEmptyState = computed(
  () => showAdd.value && !resumeStore.currentData?.[currentForm.value?.key]?.list?.length,
);
const emptyModule = computed(() =>
  DEFAULT_MODULE_NAMES.find((module) => module.key === currentForm.value?.key),
);
// 模块文案标识：说明行与空态引导共用，未登记的模块回退到自定义模块文案。
const moduleTextKey = computed(() => emptyModule.value?.key ?? "custom");
// 展开状态：单模块模式固定展开，任何收起操作都立即恢复
const collapsed = defineModel("collapsed", {
  type: Array,
  default: () => [...EXPANDED],
});
watch(
  () => collapsed.value,
  (value) => {
    if (value?.[0] !== "1") collapsed.value = [...EXPANDED];
  },
  { immediate: true },
);

// 隐藏状态：控制模块在简历预览中显示/隐藏
const hidden = defineModel("hidden", {
  type: Boolean,
  default: false,
});

function del() {
  // 求职意向删除后回迁资料，在确认中明确保留内容。
  const message = currentForm.value.key === "jobIntent" ? $t("deleteJobIntentConfirm") : $t("deleteModuleConfirm", { name: title.value });
  proxy.$confirm(message, $t("deleteConfirm")).then(() => {
    resumeStore.removeModule(currentForm.value.key);
  });
}

function toggleHidden() {
  resumeStore.setModuleHidden(currentForm.value.key, !hidden.value);
}

// 从编辑模块定位到预览区对应模块
function handlePreviewJump() {
  jumpPreview(currentForm.value.key);
}

// 新增记录追加到列表末尾，同步定位编辑区与预览区
function locateAddedItem(index) {
  if (index == null) return;
  nextTick(() => {
    const moduleKey = currentForm.value?.key;
    useScrollEditorTo(
      document.querySelector(`[data-module-key="${moduleKey}"] [data-item-index="${index}"]`),
    );
    // 选中落到新增的那条记录，而不是整个模块
    eventBus.emit("df-select-module", { key: moduleKey, index });
    // 新增模块记录后定位预览区对应模块
    jumpPreview(moduleKey);
  });
}

function handleAdd() {
  // 新增一条子项：引擎内部深拷贝 itemSchema 后 push，避免多个子项共享同一份引用
  const index = addItem();
  locateAddedItem(index);
}
</script>

<template>
  <!-- 单模块模式固定展开，不再提供折叠交互 -->
  <SfCollapse v-model="collapsed" :border="false" class="bg-sf-primary!">
    <SfCollapseItem
      name="1"
      lazy
      class="resume-module-box"
    >
      <template #title>
        <div class="group flex h-full w-full items-center justify-between">
          <div
            class="flex flex-1 items-center truncate text-base font-bold text-sf-text transition-colors group-hover:text-sf-theme"
          >
            <!-- 模块图标作为标题标识，说明块不再重复展示图标 -->
            <SfIcon
              :icon="emptyModule?.icon ?? CUSTOM_MODULE_ICON"
              size="5"
              class="mr-3 shrink-0 cursor-default! text-sf-theme"
            />
            <!-- 隐藏模块标题前的拖拽把手：单模块模式下不再支持模块间拖拽排序 -->
            <EditableTitle v-model="title" :strike-through="hidden">
              <template v-if="currentForm.key === 'skill'" #actions>
                <SkillDropdown />
              </template>
              <!-- 荣誉证书提供文本描述、标签、笔记风、清单和详情卡片布局。 -->
              <template v-else-if="currentForm.key === 'honor'" #actions>
                <HonorDropdown />
              </template>
              <!-- 求职意向单独设置图标、文字标签或仅内容。 -->
              <template v-else-if="currentForm.key === 'jobIntent'" #actions>
                <JobIntentDropdown />
              </template>
            </EditableTitle>
          </div>
          <div class="flex items-center">
            <SfTooltip :content="$t('locatePreview')" v-if="!hidden">
              <Icon @click.stop="handlePreviewJump" icon="mdi:map-search-outline" />
            </SfTooltip>
            <SfTooltip :content="hidden ? $t('show') : $t('hide')">
              <Icon @click.stop="toggleHidden" :icon="hidden ? 'lucide:eye' : 'lucide:eye-off'" />
            </SfTooltip>
            <Icon
              v-if="currentForm.key !== 'user'"
              @click.stop="del"
              icon="ic:round-delete"
              size="4"
            />
          </div>
        </div>
      </template>
      <template #default>
        <div v-if="tip" class="mb-2">{{ tip }}</div>
        <div class="">
          <!-- 模块说明：浅底块承载写作要点，点击进入完整帮助；空态已有引导时不重复展示 -->
          <div v-if="!showEmptyState" class="px-3 pt-3">
            <button
              type="button"
              class="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-sf-bg p-3 text-left transition-colors hover:bg-sf-bg-2"
              @click.stop="helpVisible = true"
            >
              <span class="line-clamp-2 min-w-0 flex-1 text-xs leading-6 text-sf-text-2">
                {{ $t(`moduleHelp_${moduleTextKey}_description`) }}
              </span>
              <SfIcon icon="lucide:chevron-right" size="3" class="shrink-0 text-sf-text-3" />
            </button>
          </div>
          <slot />
          <!-- 空态图标与文案居中排列，不使用背景底板。 -->
          <div
            v-if="showEmptyState"
            class="mx-3 mt-3 flex flex-col items-center gap-3 p-3 pb-0! text-center"
          >
            <SfIcon
              :icon="emptyModule?.icon ?? CUSTOM_MODULE_ICON"
              size="7"
              class="text-sf-text-2"
            />
            <p class="text-sm font-semibold text-sf-text">
              {{ $t(`resumeEmpty_${moduleTextKey}_title`) }}
            </p>
            <p class="text-xs leading-relaxed text-sf-text-2">
              {{ $t(`resumeEmpty_${moduleTextKey}_description`) }}
            </p>
          </div>
          <!-- 添加入口居中排列，悬停显示主题色虚线框，上下留白避免贴合分隔线。 -->
          <div class="px-3 py-3" v-if="showAdd">
            <button
              type="button"
              class="flex-c w-full cursor-pointer gap-3 rounded-3xl border border-dashed border-sf-b py-2 text-xs text-sf-text transition-colors hover:border-sf-theme hover:text-sf-theme"
              @click="handleAdd"
            >
              <SfIcon icon="ic:round-add" size="4" />
              <span>{{ $t("addRecord", { name: title }) }}</span>
            </button>
          </div>
        </div>
      </template>
    </SfCollapseItem>
  </SfCollapse>
  <HelpCenter
    v-if="helpVisible"
    v-model="helpVisible"
    :module-key="currentForm.key"
    :module-title="title"
  />
</template>

<style scoped>
@reference "@/styles/tailwind.css";

/* 模块外框包裹头部与内容，悬停时保持原有边框。 */
.resume-module-box {
  @apply overflow-hidden border border-sf-b transition-colors;
}
/* 折叠项经过组件转发，直接命中模块内容节点以清除默认下内边距。 */
:global(.resume-module-box .el-collapse-item__content) {
  padding-bottom: 0 !important;
}
/* 模块内部字段与记录保持统一纵向间距，与 gap-3 对齐。 */
.resume-module-box :deep(.el-collapse-item__content .el-row) {
  row-gap: 0.75rem;
}
/* 模块头部背景跟随明暗主题，并覆盖全局透明背景 */
.resume-module-box > :deep(.el-collapse-item__header) {
  @apply px-3;
}

/* 展开时在底边添加分隔线 */
.resume-module-box > :deep(.el-collapse-item__header.is-active) {
  @apply border-b!  border-sf-b!;
}
/* 单模块模式固定展开，隐藏折叠箭头 */
.resume-module-box > :deep(.el-collapse-item__header .el-collapse-item__arrow) {
  display: none;
}
</style>
