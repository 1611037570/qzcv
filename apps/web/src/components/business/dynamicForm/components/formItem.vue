<template>
  <!-- 选中边框画在最外层栅格项上，与模块卡片的可见范围保持一致 -->
  <el-col
    :class="[{ 'dynamic-form-muted': hiddenState }, { 'module-selected-blink': selected }]"
    :span="getSpan(currentForm.span)"
  >
    <SfFormItem
      class="w-full"
      :class="{ 'media-form-item': mediaField }"
      :style="mediaField ? mediaFormStyle : undefined"
      :label="currentForm.hideLabel ? '' : currentForm.label"
      :hide-required-asterisk="true"
      :prop="getProp(currentForm)"
      :rules="useRules() ? currentForm.rules : undefined"
    >
      <!-- 无标签或声明隐藏标题的字段不提供标签插槽，避免渲染出空白标签行 -->
      <template v-if="currentForm.label && !currentForm.hideLabel" #label>
        <!-- 只隔离点击冒泡，避免移动端首次点击的默认行为被取消。 -->
        <div class="mb-0.5 flex w-full items-center text-sf-base" @click.stop="">
          <div class="flex flex-1 items-center">
            <!-- 状态：必填未填显示红色星号图标，已填写显示格式/完成圆点 -->
            <span v-if="showStatus" class="flex w-3 shrink-0 items-center justify-center self-center">
              <SfIcon
                v-if="!filled"
                icon="lucide:asterisk"
                size="3"
                class="cursor-default! text-sf-error"
                aria-hidden="true"
              />
              <span
                v-else
                class="h-2 w-2 rounded-full ring-2 ring-sf-primary"
                :class="statusClass"
                aria-hidden="true"
              />
            </span>
            <!-- 标签间距仅在状态标识存在时保留，避免无标识时文字整体缩进 -->
            <span class="pr-1 text-sm text-sf-text" :class="{ 'pl-1': showStatus }">
              {{ currentForm.label }}
            </span>
            <sf-tooltip :content="currentForm.tip" v-if="currentForm.tip" class="text-sf-text" />
            <!-- 设置紧随字段标题，隐藏开关留在标题行最右侧。 -->
            <component v-if="labelActions" :is="labelActions" />
          </div>
          <!-- 行尾操作：拖拽把手排在最前，与个人信息字段保持一致 -->
          <div class="ml-auto flex shrink-0 items-center">
            <SfIcon
              v-if="draggable"
              @click.stop=""
              icon="icon-park-outline:drag"
              :class="dragHandleClass"
              size="4"
              boxSize="6"
              class="cursor-move! rounded-xl hover:bg-sf-theme hover:text-sf-theme-text"
            />
            <!-- 隐藏与删除复用宿主提供的操作图标，统一交互与外观。 -->
            <SfTooltip v-if="currentForm.ui?.hidden" :content="hidden ? $t('show') : $t('hide')">
              <component
                :is="actionIcon || SfIcon"
                @pointerdown.stop.prevent
                @click.stop.prevent="toggleHidden"
                :icon="hidden ? 'lucide:eye' : 'lucide:eye-off'"
                size="4"
                :class="actionIcon ? undefined : 'shrink-0 cursor-pointer hover:text-sf-theme'"
              />
            </SfTooltip>
            <component
              :is="actionIcon || SfIcon"
              v-if="currentForm.ui?.removable"
              @pointerdown.stop.prevent
              @click.stop.prevent="removeField"
              icon="ic:round-delete"
              size="4"
              :class="actionIcon ? undefined : 'cursor-pointer hover:text-sf-theme'"
            />
          </div>
        </div>
      </template>
      <slot />
    </SfFormItem>
  </el-col>
</template>

<script setup lang="ts">
import { computed, inject } from "vue";
import { isEmptyValue } from "@/utils/modules/base/is";
import SfIcon from "@/components/base/icon";
import { getFieldDataPath } from "../code/fieldData";
import { getComponent } from "../code/getComponent";
import { isFieldHidden } from "../code/fieldVisible";
import { isFieldFormatInvalid } from "../code/ruleStatus";
import { DF_ROOT_DATA, DF_USE_RULES } from "../code/injectionKeys";
import type { DataPathContext } from "../code/pathContext";

const { pathContext, currentForm, selected, draggable, dragClass } = defineProps<{
  currentForm: any;
  selected?: boolean;
  pathContext?: DataPathContext;
  draggable?: boolean;
  dragClass?: string;
}>();
const emit = defineEmits<{
  remove: [];
}>();
// 头像与校徽沿用姓名卡片的左右结构：预览占左列，标题与操作留在右列
const mediaField = computed(() =>
  ["imageUpload", "schoolLogo"].includes(currentForm.component),
);
// 图片字段左列固定为预览位，右列放标题与操作条
const mediaFormStyle = {
  display: "grid",
  gridTemplateColumns: "70px minmax(0, 1fr)",
  gridTemplateRows: "auto auto",
  alignItems: "center",
  columnGap: "6px",
  rowGap: "4px",
};
const rootData: any = inject(DF_ROOT_DATA);
const useRules = inject(DF_USE_RULES, () => true);
// 标题操作与输入控件共用实例组件注册机制，不在表单中写业务特例。
const labelActions = computed(() => getComponent(currentForm.ui?.labelActions));
// 操作图标由宿主注册，未提供时沿用通用图标。
const actionIcon = getComponent("formActionIcon");
const hiddenBinding = computed(() => currentForm?.ui?.hidden);
// 表单项直接读取自身的隐藏绑定，避免把 UI 状态传给实际输入组件
const hidden = computed(() => {
  const binding = hiddenBinding.value;
  if (!binding || typeof binding !== "object" || !binding.source?.length) return false;
  return rootData.getDataProxy(binding, pathContext).hidden ?? false;
});
// 表单项根据自身配置判断置灰状态
const hiddenState = computed(() => isFieldHidden(rootData.data, currentForm, pathContext));
const dragHandleClass = computed(() => {
  const value = dragClass?.trim();
  return value?.startsWith(".") ? value.slice(1) : value || "item-drag";
});
// 当前字段值：按完整数据路径从表单数据中读取
const fieldValue = computed(() => {
  const path = getFieldDataPath(currentForm, pathContext);
  if (!path) return undefined;
  return path.reduce<any>((data, key) => (data == null ? undefined : data[key]), rootData.data);
});
// 是否已填写：用于状态圆点判断
const filled = computed(() => !isEmptyValue(fieldValue.value));
// 格式是否错误：已填写内容不符合 pattern 或 ats 规则时为 true
const formatInvalid = computed(
  () => filled.value && isFieldFormatInvalid(fieldValue.value, currentForm.rules),
);
// 状态圆点颜色：格式错误黄色，其余已完成绿色
const statusClass = computed(() => (formatInvalid.value ? "bg-sf-warning" : "bg-sf-success"));
// 状态标识展示条件：已填写或必填未填，非必填且为空时不显示
const showStatus = computed(() => filled.value || currentForm.required === true);
const DEFAULT_SPAN = 24;
// 切换表单项隐藏状态并写回数据
const toggleHidden = () => {
  const binding = hiddenBinding.value;
  if (!binding || typeof binding !== "object" || !binding.source?.length) return;
  rootData.setDataProxy(binding, pathContext)["update:hidden"]?.(!hidden.value);
};
// 删除当前可添加字段
const removeField = () => emit("remove");
// 由当前上下文中的完整数据路径推导表单校验属性
const getProp = (field: any) => getFieldDataPath(field, pathContext)?.join(".");
// 处理span值
const getSpan = (span: number | string | undefined) => {
  // 转换为数字
  const num = Number(span);
  // 无效值返回默认值
  if (isNaN(num)) return DEFAULT_SPAN;
  // 小于1返回默认值
  if (num < 1) return DEFAULT_SPAN;
  // 超出范围则取最大24
  if (num > DEFAULT_SPAN) return DEFAULT_SPAN;
  return num;
};
</script>

<style scoped>
/* 顶部标签占满整行，避免按内容收缩导致隐藏按钮仍挤在标题旁。 */
:deep(.el-form-item--label-top > .el-form-item__label) {
  width: 100%;
}

/* 表单控制项置灰时统一应用灰度效果 */
.dynamic-form-muted {
  filter: grayscale(1);
}

.dynamic-form-muted :deep(.el-collapse),
.dynamic-form-muted :deep(.el-collapse-item__header),
.dynamic-form-muted :deep(.el-collapse-item__wrap) {
  color: var(--color-sf-text-3) !important;
}
/* 选中模块：边框持续闪烁提示 */
.module-selected-blink {
  position: relative;
}
.module-selected-blink::after {
  position: absolute;
  inset: 0;
  z-index: 1;
  box-sizing: border-box;
  border: 2px dashed var(--color-sf-theme);
  pointer-events: none;
  content: "";
}
</style>

<style>
/* 图片字段按姓名卡片对齐：inline style 已固定两列，这里只负责把标题与内容放进右列 */
.media-form-item.el-form-item > .el-form-item__label {
  grid-column: 2;
  grid-row: 1;
  width: auto !important;
  margin-bottom: 0 !important;
  padding-bottom: 0 !important;
  line-height: 24px;
}

.media-form-item.el-form-item > .el-form-item__content {
  display: contents !important;
  margin-left: 0 !important;
}

.media-form-item.el-form-item .media-preview {
  grid-column: 1;
  grid-row: 1 / 3;
  align-self: center;
}

.media-form-item.el-form-item .media-actions {
  grid-column: 2;
  grid-row: 2;
  min-width: 0;
}

/* SfIcon 根节点自带 cursor-pointer，禁用时要同时覆盖内部图标 */
.media-form-item.el-form-item .media-actions .media-disabled-action:disabled,
.media-form-item.el-form-item .media-actions .media-disabled-action:disabled * {
  cursor: not-allowed !important;
}

.media-form-item.el-form-item .media-actions .media-disabled-loading:disabled,
.media-form-item.el-form-item .media-actions .media-disabled-loading:disabled * {
  cursor: wait !important;
}

.media-form-item.el-form-item > .el-form-item__error {
  grid-column: 2;
}
</style>
