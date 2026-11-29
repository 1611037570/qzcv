<script setup>
import { inject, unref } from "vue";
import { $t } from "@/locales";
import { EXPANDED } from "@/stores/modules/resume/config/formConfig";
import { useFormContext } from "@/components/business/dynamicForm/api";
import { DF_CURRENT_PATH_CONTEXT } from "@/components/business/dynamicForm/code/injectionKeys";
import Icon from "../icon.vue";
import { useResumeStore } from "@/stores";
import { cloneDeep } from "lodash-es";

const { proxy } = getCurrentInstance();
// 记录折叠状态：复用展开常量，随记录数据持久化
const collapsed = defineModel("collapsed", {
  type: Array,
  default: () => EXPANDED,
});
const name = defineModel("name", {
  type: String,
  default: "",
});
// 当前经历项的隐藏状态
const hidden = defineModel("hidden", {
  type: Boolean,
  default: false,
});
const { removeCurrent } = useFormContext();
const resumeStore = useResumeStore();

// 标题：统一走 name 数据源，空值占位符兜底
const displayTitle = computed(() => name.value || $t("notFilled"));

// 当前记录序号：数组容器通过路径上下文下发记录下标，用于标题前的圆形序号
const pathContext = inject(DF_CURRENT_PATH_CONTEXT, undefined);
const recordIndex = computed(() => {
  const index = unref(pathContext)?.index;
  return typeof index === "number" ? index + 1 : null;
});

function del() {
  proxy.$confirm($t("deleteItemMessage", { name: name.value }), $t("deleteConfirm")).then(() => {
    removeCurrent();
  });
}

// 按当前记录位置复制完整数据，副本紧接原记录且不共享嵌套引用。
function copyItem(event) {
  const target = event.target;
  const moduleKey = target.closest("[data-module-key]")?.dataset.moduleKey;
  const itemIndex = target.closest("[data-item-index]")?.dataset.itemIndex;
  if (!moduleKey || itemIndex == null) return;
  const index = Number(itemIndex);
  const records = resumeStore.currentData?.[moduleKey]?.list;
  if (!Array.isArray(records) || !Number.isInteger(index) || index < 0 || !records[index]) return;
  records.splice(index + 1, 0, cloneDeep(records[index]));
}
</script>

<template>
  <SfCollapse v-model="collapsed" :border="false">
    <SfCollapseItem name="1" lazy class="resume-record-box">
      <template #title>
        <div
          class="group flex h-full w-full items-center justify-between text-sf-text transition-colors hover:text-sf-theme"
        >
          <!-- 子记录标题适度加重，操作图标保留清晰度并区分层级。 -->
          <div class="flex min-w-0 flex-1 items-center gap-3 text-[15px] font-semibold">
            <!-- 记录序号圆点：直观区分同一模块下的多条记录，使用中性色避免与主题色冲突 -->
            <span
              v-if="recordIndex !== null"
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sf-bg-2 text-xs font-semibold text-sf-text-2"
            >
              {{ recordIndex }}
            </span>
            <!-- 隐藏状态通过名称删除线表达，操作图标保持统一颜色。 -->
            <span class="truncate" :class="{ 'line-through': hidden }">{{ displayTitle }}</span>
          </div>
          <div class="flex shrink-0 items-center text-sf-text-2">
            <!-- 拖拽把手位于右侧操作区第一位，与其他卡片保持一致 -->
            <Icon
              icon="icon-park-outline:drag"
              class="item-drag shrink-0 cursor-move! text-sf-text-2 hover:text-sf-text"
            />
            <SfTooltip :content="$t('copyRecord')">
              <Icon @click.stop="copyItem" icon="ph:copy-duotone" class="hover:text-sf-text" />
            </SfTooltip>
            <SfTooltip :content="hidden ? $t('show') : $t('hide')">
              <Icon
                :icon="hidden ? 'lucide:eye' : 'lucide:eye-off'"
                @click.stop="hidden = !hidden"
                class="hover:text-sf-text"
              />
            </SfTooltip>

            <Icon @click.stop="del" icon="ic:round-delete" class="hover:text-sf-error" />
          </div>
        </div>
      </template>
      <template #default>
        <slot />
      </template>
    </SfCollapseItem>
  </SfCollapse>
</template>

<style lang="scss" scoped>
@reference "@/styles/tailwind.css";

/* 记录标题保持轻量，仅用分隔线明确展开内容范围。 */
.resume-record-box > :deep(.el-collapse-item__header) {
  @apply -mx-3 px-3;
}
.resume-record-box > :deep(.el-collapse-item__header.is-active) {
  @apply border-b! border-sf-b!;
}
/* 折叠箭头与操作图标保持同级颜色，取消正文默认底部留白。 */
.resume-record-box > :deep(.el-collapse-item__header .el-collapse-item__arrow) {
  @apply text-sf-text-2;
}
.resume-record-box > :deep(.el-collapse-item__wrap > .el-collapse-item__content) {
  padding-bottom: 0;
}
</style>
