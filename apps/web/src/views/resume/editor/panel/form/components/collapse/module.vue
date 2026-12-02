<script setup>
import { storeToRefs } from "pinia";
import { useResumeStore } from "@/stores";
import { useFormContext } from "@/components/business/dynamicForm/api";
import { editorProgress, jumpPreview, jumpToCheckTarget } from "../../../../hooks/useModuleNav";
import { useResumeStats } from "../../../../hooks/useResumeStats";
import { useScrollEditorTo } from "../../../../hooks/useScrollEditorTo";
import ModuleDetail from "../../moduleSidebar/progress/moduleDetail.vue";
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
const { currentData, currentUI } = storeToRefs(resumeStore);
// 模块写作字数与完成度弹窗共用同一套统计口径
const resumeStats = useResumeStats(computed(() => currentData.value || {}), currentUI);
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
// 折叠状态沿用配置绑定：单模块模式已不支持折叠，保留 prop 避免该字段变成透传属性
defineModel("collapsed", {
  type: Array,
  default: () => [...EXPANDED],
});

// 隐藏状态：控制模块在简历预览中显示/隐藏
const hidden = defineModel("hidden", {
  type: Boolean,
  default: false,
});

function del() {
  // 求职意向删除后回迁资料，在确认中明确保留内容。
  const message =
    currentForm.value.key === "jobIntent"
      ? $t("deleteJobIntentConfirm")
      : $t("deleteModuleConfirm", { name: title.value });
  proxy.$confirm(message, $t("deleteConfirm")).then(() => {
    resumeStore.removeModule(currentForm.value.key);
  });
}

function toggleHidden() {
  resumeStore.setModuleHidden(currentForm.value.key, !hidden.value);
}

// 当前模块的完成度与问题清单，与顶部完成度卡片共用同一份计算结果
const moduleProgress = computed(() =>
  editorProgress.value.list.find((item) => item.key === currentForm.value?.key),
);
// 必填项未填完或存在检查问题时使用警示色，全部通过时使用成功色
const needsAttention = computed(
  () =>
    (moduleProgress.value?.progress ?? 100) < 100 ||
    (moduleProgress.value?.issues.length ?? 0) > 0,
);
// 悬浮明细行点击：定位到对应问题，与完成度弹窗复用同一套跳转
function handleIssueSelect(issue) {
  if (!moduleProgress.value?.issues.includes(issue)) return;
  jumpToCheckTarget(issue.target);
}
// 点击头部进度：定位到该模块第一处问题所在记录，无问题时仅闪烁模块边框
function handleProgressJump() {
  const key = currentForm.value?.key;
  if (!key) return;
  const firstIssue = moduleProgress.value?.issues[0];
  if (!firstIssue) {
    eventBus.emit("df-select-module", { key });
    return;
  }
  jumpToCheckTarget(firstIssue.target);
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
  <!-- 单模块模式固定展开，不再使用折叠组件 -->
  <div class="resume-module-box bg-sf-primary">
    <header class="flex w-full flex-col gap-1 border-b border-sf-b px-3 py-3">
      <!-- 标题行：图标色块、标题与操作图标 -->
      <div class="group flex w-full items-center justify-between">
        <div class="flex min-w-0 flex-1 items-center">
          <!-- 模块图标用浅主题底色块承载，作为模块标识 -->
          <span
            class="mr-3 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sf-theme-3 text-sf-theme"
          >
            <SfIcon
              :icon="emptyModule?.icon ?? CUSTOM_MODULE_ICON"
              size="6"
              class="cursor-default!"
            />
          </span>
          <div
            class="flex min-w-0 flex-1 items-center truncate text-lg font-bold text-sf-text transition-colors group-hover:text-sf-theme"
          >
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
        </div>
        <div class="ml-3 flex shrink-0 items-center">
          <!-- 头部进度：始终展示模块完成度，悬停查看待完善项，点击定位并闪烁目标边框 -->
          <SfTooltip v-if="moduleProgress" placement="bottom-end">
            <button
              type="button"
              class="mr-1.5 flex h-6 cursor-pointer items-center gap-1 rounded-xl px-1.5 text-[10px] font-medium tabular-nums transition-opacity hover:opacity-80"
              :class="needsAttention ? 'bg-sf-warning-2 text-sf-warning' : 'bg-sf-success-2 text-sf-success'"
              :aria-label="needsAttention ? $t('moduleProgressAction') : $t('progressModulePassed')"
              @click.stop="handleProgressJump"
            >
              <span class="relative h-1 w-6 overflow-hidden rounded-full bg-sf-bg-2">
                <span
                  class="absolute inset-y-0 left-0 rounded-full"
                  :class="needsAttention ? 'bg-sf-warning' : 'bg-sf-success'"
                  :style="{ width: `${moduleProgress.progress}%` }"
                />
              </span>
              <span>{{ moduleProgress.progress }}%</span>
            </button>
            <template #content>
              <!-- 复用完成度弹窗的模块明细；浮层内去掉自身卡片外框，避免双层边框嵌套 -->
              <SfScrollbar class="w-80" max-height="320px" flush>
                <ModuleDetail
                  plain
                  :item="moduleProgress"
                  :words="resumeStats[moduleProgress.key]?.total ?? 0"
                  @select="handleIssueSelect"
                />
              </SfScrollbar>
            </template>
          </SfTooltip>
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
          />
        </div>
      </div>
      <!-- 模块说明：跟随标题行展示，点击打开完整帮助；空态已单独引导时不重复 -->
      <button
        v-if="!showEmptyState"
        type="button"
        class="flex w-full cursor-pointer items-start gap-3 text-left text-xs leading-6 text-sf-text-2 transition-colors hover:text-sf-text"
        @click.stop="helpVisible = true"
      >
        <span class="line-clamp-2 min-w-0 flex-1">{{ $t(`moduleIntro_${moduleTextKey}`) }}</span>
        <!-- 行尾箭头提示可进入帮助，与首行文字共用行高 -->
        <span class="flex h-6 shrink-0 items-center">
          <SfIcon icon="lucide:chevron-right" size="3" class="text-sf-text-3" />
        </span>
      </button>
    </header>
    <!-- 模块内容：单模块模式下始终展开 -->
    <div>
      <div v-if="tip" class="mb-2">{{ tip }}</div>
      <slot />
      <!-- 空态只补充功能说明：模块名与图标已在标题行，避免重复 -->
      <div v-if="showEmptyState" class="mx-3 mt-3 px-3 text-center">
        <p class="text-sm leading-6 text-sf-text-2">
          {{ $t(`moduleIntro_${moduleTextKey}`) }}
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
  </div>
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
/* 模块内部字段与记录保持统一纵向间距，与 gap-3 对齐。 */
.resume-module-box :deep(.el-row) {
  row-gap: 0.75rem;
}
</style>
