<template>
  <ElTour
    v-model="visible"
    class="sf-tour"
    :type="type"
    :mask="mask"
    :gap="gap"
    :z-index="zIndex"
    :placement="placement"
    :append-to="appendTo"
    :show-arrow="showArrow"
    :show-close="showClose"
    :close-on-press-escape="closeOnPressEscape"
    :target-area-clickable="targetAreaClickable"
    :scroll-into-view-options="scrollIntoViewOptions"
    v-bind="$attrs"
    @finish="emit('finish')"
    @close="emit('close', $event)"
    @change="emit('change', $event)"
  >
    <!-- 指示器改为项目自绘：左侧展示进度圆点，右侧提供与翻页同款的跳过按钮 -->
    <template #indicators="{ current, total }">
      <div class="flex items-center justify-between gap-3">
        <span class="flex items-center gap-1.5">
          <span
            v-for="index in total"
            :key="index"
            class="size-1.5 rounded-full transition-colors"
            :class="index - 1 === current ? 'bg-sf-theme' : 'bg-sf-bg-3'"
          />
        </span>
        <ElButton v-if="skippable" size="small" class="mr-3" @click="onSkip">
          {{ skipText }}
        </ElButton>
      </div>
    </template>
    <ElTourStep
      v-for="(step, index) in steps"
      :key="index"
      :target="step.target"
      :title="step.title"
      :description="step.description"
      :placement="step.placement"
      :show-arrow="step.showArrow"
      :mask="step.mask"
      :content-style="step.contentStyle"
    />
  </ElTour>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ElButton, ElTour, ElTourStep } from "element-plus";
import type { SfTourStep, TourPlacement } from "./types";

defineOptions({ name: "SfTour", inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    /** 是否显示引导，配合 v-model 使用 */
    modelValue?: boolean;
    /** 引导步骤列表，按数组顺序依次展示 */
    steps?: SfTourStep[];
    /** 气泡主题：primary 使用主题色背景 */
    type?: "" | "primary";
    /** 是否显示遮罩，传对象时可自定义遮罩颜色与样式 */
    mask?: boolean | Record<string, unknown>;
    /** 目标与遮罩之间的间隙：offset 为偏移量，radius 为高亮区域圆角 */
    gap?: { offset?: number | [number, number]; radius?: number };
    /** 气泡层级，留空时使用 Element Plus 递增层级 */
    zIndex?: number;
    /** 气泡默认方位，步骤未单独设置时使用 */
    placement?: TourPlacement;
    /** 引导内容挂载节点，默认挂到 body */
    appendTo?: string | HTMLElement;
    /** 是否显示气泡箭头 */
    showArrow?: boolean;
    /** 是否显示关闭按钮 */
    showClose?: boolean;
    /** 是否允许按 ESC 关闭 */
    closeOnPressEscape?: boolean;
    /** 是否允许点击目标元素，仅开启遮罩时生效 */
    targetAreaClickable?: boolean;
    /** 目标进入视野时的滚动方式 */
    scrollIntoViewOptions?: boolean | ScrollIntoViewOptions;
    /** 是否在指示器右侧展示跳过入口 */
    skippable?: boolean;
    /** 跳过入口文案 */
    skipText?: string;
  }>(),
  {
    modelValue: false,
    steps: () => [],
    skippable: false,
    skipText: "跳过",
    type: "",
    mask: true,
    gap: () => ({ offset: 6, radius: 8 }),
    placement: "bottom",
    appendTo: "body",
    showArrow: true,
    showClose: true,
    closeOnPressEscape: true,
    targetAreaClickable: true,
    scrollIntoViewOptions: () => ({ block: "center" }),
  },
);

const emit = defineEmits<{
  /** 引导显示状态变化 */
  "update:modelValue": [value: boolean];
  /** 主动关闭引导，携带当前步骤下标 */
  close: [current: number];
  /** 完成全部步骤 */
  finish: [];
  /** 步骤切换，携带当前步骤下标 */
  change: [current: number];
  /** 点击跳过入口，直接结束整段引导 */
  skip: [];
}>();

// 双向绑定显示状态，同时向使用方回传 Element Plus 触发的关闭
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

// 跳过先关闭浮层，是否记录已看由使用方在 skip 中决定
function onSkip() {
  visible.value = false;
  emit("skip");
}
</script>

<style lang="scss">
/* 引导气泡统一使用项目主题变量，避免走 Element Plus 默认的浅色/深色固定值 */
.el-tour.sf-tour {
  --el-tour-width: min(320px, calc(100vw - 48px)); /* 气泡宽度：窄屏自动收窄并留出两侧安全间距 */
  --el-tour-border-radius: 16px; /* 圆角与项目卡片保持一致 */
  --el-tour-padding-primary: 12px; /* 内边距沿用项目 3 的倍数间距 */
  --el-tour-title-font-size: 15px; /* 步骤标题字号 */
  --el-tour-font-size: 13px; /* 步骤说明字号 */
}

/* 普通模式跟随主题底色与文字色；primary 模式保留 Element Plus 的反白样式 */
.el-tour.sf-tour:not(.el-tour--primary) {
  --el-tour-bg-color: var(--sf-primary); /* 气泡底色 */
  --el-tour-title-text-color: var(--sf-text); /* 步骤标题颜色 */
  --el-tour-text-color: var(--sf-text-2); /* 步骤说明颜色 */
  --el-tour-close-color: var(--sf-text-3); /* 关闭按钮颜色 */
}

.el-tour.sf-tour .el-tour__content {
  border: 1px solid var(--sf-border); /* 边框与项目卡片统一 */
  box-shadow: 0 12px 32px rgb(0 0 0 / 12%); /* 引导浮层需要高于普通卡片的阴影 */
}

.el-tour.sf-tour .el-tour__footer {
  padding-top: 12px; /* 操作区与正文间距 */
}

.el-tour.sf-tour .el-tour__indicators {
  display: flex; /* 自绘指示器与右侧按钮区保持垂直居中对齐 */
  align-items: center;
}

.el-tour.sf-tour .el-tour__footer .el-button {
  border-radius: 999px; /* 按钮圆角与项目按钮一致 */
}
</style>
