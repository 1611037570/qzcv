<script setup>
import { TransitionPresets, useDebounceFn, useResizeObserver, useTransition } from "@vueuse/core";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import i18n, { $t } from "@/locales";
import eventBus from "@/utils/modules/eventBus";
import { useResumeStore } from "@/stores";
import { resolvePaperSize } from "@/domain/resume/theme/paperSize";
import SettingPill from "./toolbar/settingPill.vue";
import PrintMode from "./toolbar/printMode.vue";
import SmartOnePage from "./toolbar/smartOnePage.vue";

defineOptions({ name: "ScaleContainer" });

const props = defineProps({
  /** 是否显示缩放操作栏 */
  showToolbar: { type: Boolean, default: true },
  /** 不参与纸张缩放的批注列屏幕宽度 */
  commentWidth: { type: Number, default: 0 },
  /** 初始缩放模式：onePage 单页 / auto 自适应 / a4 标准 / manual 手动 */
  scaleMode: { type: String, default: "onePage" },
  /** 初始手动缩放比例 */
  manualScale: { type: Number, default: 1 },
  /** 当前纸张尺寸，缺省使用 A4 */
  pageSize: { type: Object, default: undefined },
});

const emit = defineEmits(["fullscreen", "scale-change", "update:scaleMode", "update:manualScale"]);
// 工具栏仅切换批注展示，状态由预览容器持有。
const commentsVisible = defineModel("commentsVisible", { type: Boolean, default: true });

const containerRef = ref(null);
const resumeStore = useResumeStore();
const { system, selectedModule } = storeToRefs(resumeStore);
// 清空选中模块：直接调用 store 操作
const { clearSelectedModules } = resumeStore;
const contentRef = ref(null);
const contentSize = ref({ width: 0, height: 0 });
const availableSize = ref({ width: 0, height: 0 });
const showBackTop = ref(false);
const scaleDropdownVisible = ref(false); // 缩放下拉展开时保持入口高亮
// 缩放模式与手动比例以 props 为初值，变化时通知父组件随简历保存
const scaleMode = ref(props.scaleMode);
const manualScale = ref(props.manualScale);
// 父组件恢复其他简历的状态时同步回内部
watch(() => props.scaleMode, (value) => (scaleMode.value = value));
watch(() => props.manualScale, (value) => (manualScale.value = value));
// 内部切换后通知父组件写回
watch(scaleMode, (value) => emit("update:scaleMode", value));
watch(manualScale, (value) => emit("update:manualScale", value));
const maxScale = ref(1);

const PADDING = 20;
const BACK_TOP_THRESHOLD = 200;
const MIN_SCALE = 0.5;
// 当前纸张宽高：缩放适配与标准尺寸都按实际纸张计算
const paperMetrics = computed(() => props.pageSize ?? resolvePaperSize());
// 批注占用固定屏幕宽度，只用剩余空间计算纸张比例，避免反向补偿导致循环缩放。
const widthScale = (width) => Math.max(0.1, (width - PADDING - props.commentWidth) /
  (props.commentWidth ? paperMetrics.value.widthPx + 12 : Math.max(paperMetrics.value.widthPx, contentSize.value.width)));
const percent = (value) => `${Math.round(value * 100)}%`;
const SCALE_LIST = computed(() => {
  i18n.global.locale.value;
  return [
    // 一页模式默认展示，并同时根据当前可用宽高计算页面缩放比例
    {
      value: "onePage",
      name: $t("adaptiveOnePage"),
      active: scaleMode.value === "onePage",
    },
    // 自适应选项
    {
      value: "auto",
      name: $t("adaptiveMax"),
      active: scaleMode.value === "auto",
    },
    // 标准尺寸使用页面原始尺寸，不随容器宽高自动缩小。
    {
      value: "a4", // 标准尺寸缩放模式标识，兼容历史保存值。
      name: paperMetrics.value.cssPageSize === "letter" ? $t("standardLetter") : $t("standardA4"), // 下拉选项按当前纸张显示名称。
      active: scaleMode.value === "a4", // 当前模式选中状态。
    },
    { divider: true },
    ...[0.5, 0.6, 0.7, 0.8, 0.9, 1].map((value) => {
      const name = percent(value);
      const isSelected = scaleMode.value === "manual" && manualScaleText.value === name;
      return {
        value,
        name,
        // 超出最大缩放比例的项禁用
        disabled: value > maxScale.value,
        // 选中项高亮并显示勾选
        active: isSelected,
      };
    }),
  ];
});

const onePageScale = computed(() => {
  const { width, height } = availableSize.value;
  if (width <= PADDING || height <= PADDING) return 0.1;
  // 为固定尺寸批注预留空间，仅缩放简历纸张。
  return Math.min(widthScale(width), (height - PADDING) / paperMetrics.value.heightPx);
});

const scale = computed(() => {
  // 标准尺寸使用当前纸张的原始尺寸，不随容器缩放。
  if (scaleMode.value === "a4") return 1;
  if (scaleMode.value === "auto") return maxScale.value;
  if (scaleMode.value === "onePage") return onePageScale.value;
  return manualScale.value;
});
// 将实际纸张比例交给批注层抵消缩放，字号与按钮始终保持屏幕原始尺寸。
watch(scale, (value) => emit("scale-change", value), { immediate: true });
watch(() => props.commentWidth, () => {
  maxScale.value = widthScale(availableSize.value.width);
  manualScale.value = clampScale(manualScale.value);
});
const transitionScale = useTransition(scale, {
  duration: 200,
  transition: TransitionPresets.easeOutCubic,
});
const scaleLabel = computed(() =>
  scaleMode.value === "auto"
    ? $t("adaptive")
    : scaleMode.value === "onePage"
      ? $t("onePage")
      : scaleMode.value === "a4"
        ? paperMetrics.value.cssPageSize === "letter" ? $t("standardLetter") : $t("standardA4")
        : percent(transitionScale.value),
);
const minScale = computed(() => Math.min(MIN_SCALE, maxScale.value));
const manualScaleText = computed(() => percent(manualScale.value));

const clampScale = (value) => {
  return Math.min(Math.max(value, minScale.value), maxScale.value);
};

const setManualScale = (value) => {
  scaleMode.value = "manual";
  manualScale.value = clampScale(value);
};

const setAutoScale = () => {
  scaleMode.value = "auto";
};

const setOnePageScale = () => {
  scaleMode.value = "onePage";
};

// 标准尺寸：使用当前纸张的原始尺寸展示，供样式疑问入口确认后切换
const setStandardA4 = () => {
  scaleMode.value = "a4";
};

// 滚动超过指定距离时显示回到顶部按钮
const handleScroll = () => {
  const wrap = containerRef.value?.wrapRef;
  showBackTop.value = Boolean(wrap && wrap.scrollTop > BACK_TOP_THRESHOLD);
};

// 平滑滚动到预览容器顶部
const handleBackTop = () => {
  containerRef.value?.wrapRef?.scrollTo({ top: 0, behavior: "smooth" });
};

const handleScaleSelect = (item) => {
  // 原尺寸显示不受自适应最大缩放比例限制。
  if (item.value === "a4") {
    scaleMode.value = "a4";
    return;
  }
  if (item.value === "auto") {
    setAutoScale();
    return;
  }
  if (item.value === "onePage") {
    setOnePageScale();
    return;
  }
  // 禁用项不响应选择
  if (item.value > maxScale.value) return;
  setManualScale(item.value);
};

const updateScale = useDebounceFn(([entry]) => {
  const { width, height } = entry.contentRect;
  availableSize.value = { width, height };

  // 容器过小或尺寸无效时，退化为最小缩放
  if (width <= PADDING || height <= PADDING) {
    maxScale.value = 0.1;
    return;
  }

  // 只根据宽度计算缩放比例，让内容在垂直方向可以滚动
  maxScale.value = widthScale(width);
  manualScale.value = clampScale(manualScale.value);
}, 50);

useResizeObserver(() => containerRef.value?.wrapRef, updateScale);

// 纸张数量：从预览节点统计，避免依赖分页引擎的内部状态
const pageCount = ref(1);
const syncPageCount = () => {
  const count = contentRef.value?.querySelectorAll?.(".resume-page-item")?.length ?? 0;
  pageCount.value = Math.max(1, count);
};

// 测量未缩放内容的实际宽高，用于补偿 transform: scale() 不改变布局尺寸的问题
useResizeObserver(contentRef, ([entry]) => {
  contentSize.value = {
    width: entry.contentRect.width,
    height: entry.contentRect.height,
  };
  // 添加或删除批注改变画布宽度时，同步自适应缩放上限。
  if (availableSize.value.width > PADDING) {
    maxScale.value = widthScale(availableSize.value.width);
    manualScale.value = clampScale(manualScale.value);
  }
  // 页面数量随内容高度变化一并更新
  syncPageCount();
});

// QA 弹窗里的样式疑问入口通过事件切换标准尺寸，避免跨组件逐层传递
onMounted(() => {
  eventBus.on("resume-standard-a4", setStandardA4);
  // 首帧渲染完成后先统计一次纸张数量
  syncPageCount();
});
onUnmounted(() => eventBus.off("resume-standard-a4", setStandardA4));
</script>

<template>
  <div class="group relative flex h-full flex-col self-stretch overflow-hidden">
    <!-- 设置项已迁至左侧样式抽屉，这里只保留预览相关的缩放、批注、智能一页与视图操作，统一为一行 -->
    <div
      class="toolbar-row flex h-10 shrink-0 items-center justify-end gap-3 overflow-x-auto border-b border-sf-b bg-sf-primary px-3 select-none"
      v-show="showToolbar"
    >
      <div class="flex shrink-0 items-center">
        <SfDropdown
          trigger="hover"
          placement="bottom-start"
          :show-arrow="false"
          @visible-change="scaleDropdownVisible = $event"
        >
          <SettingPill
            :label="$t('toolbarZoom')"
            :value="scaleLabel"
            :active="scaleDropdownVisible"
          />
          <template #dropdown>
            <SfList
              :list="SCALE_LIST"
              class="w-[140px]"
              :border="false"
              :auto-close="false"
              @onClick="handleScaleSelect"
            >
            </SfList>
          </template>
        </SfDropdown>
        <!-- 批注入口与模块树一致：用眼睛图标反馈显示状态，文字固定为「批注」 -->
        <SfTooltip :content="$t(commentsVisible ? 'resumeCommentsHide' : 'resumeCommentsShow')">
          <button
            type="button"
            class="flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[11px] transition-colors hover:bg-sf-bg"
            :class="commentsVisible ? 'text-sf-theme' : 'text-sf-text-2'"
            :aria-pressed="commentsVisible"
            @click="commentsVisible = !commentsVisible"
          >
            <SfIcon :icon="commentsVisible ? 'lucide:eye-off' : 'lucide:eye'" size="4" />
            <span class="whitespace-nowrap">{{ $t("resumeCommentsTitle") }}</span>
          </button>
        </SfTooltip>
        <PrintMode />
        <!-- 全屏入口与配色切换归为预览操作，写法与灰度打印一致：Tooltip 包裹保证热区完整。 -->
        <SfTooltip :content="$t('fullscreen')">
          <button
            type="button"
            class="flex h-6 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2 text-[11px] text-sf-text-2 transition-colors hover:bg-sf-bg"
            @click="$emit('fullscreen')"
          >
            <SfIcon icon="lucide:maximize" size="4" />
            <span class="whitespace-nowrap">{{ $t("fullscreen") }}</span>
          </button>
        </SfTooltip>
        <!-- 智能一页从样式抽屉上移到预览工具栏，紧邻页数展示排版结果 -->
        <SmartOnePage />
        <SfTooltip v-if="selectedModule.length" :content="$t('clearSelection')">
          <SfIcon
            icon="lucide:circle-slash"
            size="4"
            boxSize="6"
            class="cursor-pointer rounded-full text-sf-text-2 transition-colors hover:bg-sf-bg"
            @click="clearSelectedModules"
          />
        </SfTooltip>
        <!-- 页数信息放到工具栏末尾 -->
        <span class="px-3 text-[11px] whitespace-nowrap text-sf-text-3">{{
          $t("paperPageCount", { count: pageCount })
        }}</span>
      </div>
    </div>
    <!-- 预览滚动区外层：画布比面板低一档，纸张靠阴影浮起 -->
    <div class="preview-canvas relative min-h-0 flex-1 bg-sf-bg">
      <!-- 滚动区紧贴顶部工具栏，顶部留白放入滚动内容，避免固定空隙截断预览。 -->
      <SfScrollbar
        ref="containerRef"
        :data-resume-preview-scroll="showToolbar ? '' : undefined"
        class="relative min-h-0 flex-1"
        :style="{
          marginRight: 'var(--resume-toolbar-width, 0px)',
          width: 'calc(100% - var(--resume-toolbar-width, 0px))',
        }"
        view-class="relative min-h-full w-full"
        @scroll="handleScroll"
      >
        <!-- 顶部留白随内容滚动；标准尺寸超出容器宽度时靠左。 -->
        <div
          class="absolute top-3"
          :class="
            scaleMode === 'a4' && contentSize.width > availableSize.width
              ? 'left-0'
              : 'left-1/2 -translate-x-1/2'
          "
          :style="{
            width: `${contentSize.width * scale}px`,
            height: `${contentSize.height * scale}px`,
          }"
        >
          <div
            ref="contentRef"
            class="w-fit pb-3!"
            :class="{ grayscale: system.printMode }"
            :style="{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }"
          >
            <slot></slot>
          </div>
        </div>
      </SfScrollbar>
    </div>
    <SfTooltip
      v-if="showBackTop"
      :content="$t('backToTop')"
      class="absolute right-12 bottom-12 z-10"
    >
      <SfIcon
        @click="handleBackTop"
        icon="mingcute:up-line"
        size="8"
        boxSize="10"
        class="cursor-pointer rounded-full bg-sf-theme text-sf-theme-text"
      />
    </SfTooltip>
  </div>
</template>

<style scoped>
/* 两行入口共用同一套横向排布：宽度不足时横向滚动，不显示滚动条 */
.toolbar-row {
  scrollbar-width: none;
}
.toolbar-row::-webkit-scrollbar {
  display: none;
}
/* 入口一律不压缩，超宽交给行内横向滚动接手 */
.toolbar-row > * {
  flex-shrink: 0;
}

:global(.scale-dropdown-popper) {
  z-index: 9999 !important;
}

/* 纸张投影：与画布分层；导出与打印使用各自样式，不受这里影响 */
.preview-canvas {
  --preview-paper-shadow:
    0 1px 3px color-mix(in srgb, var(--sf-base) 8%, transparent),
    0 18px 48px color-mix(in srgb, var(--sf-base) 12%, transparent);
  --preview-grid-color: color-mix(in srgb, var(--sf-text-3) 38%, transparent);
  background-color: color-mix(
    in srgb,
    var(--sf-background) 55%,
    var(--sf-background-2) 45%
  );
  background-image: radial-gradient(
    circle,
    var(--preview-grid-color) 1px,
    transparent 1px
  );
  background-size: 16px 16px; /* 点阵间距，数值越小点越密集 */
}

:global(.dark) .preview-canvas {
  --preview-paper-shadow:
    0 1px 3px color-mix(in srgb, var(--sf-base) 5%, transparent),
    0 18px 48px color-mix(in srgb, var(--sf-base) 8%, transparent);
  --preview-grid-color: color-mix(in srgb, var(--sf-text-3) 46%, transparent);
}

/* 预览纸张保持真实纸张直角，通过描边和投影与画布分层。 */
.preview-canvas :deep(.resume-page-item) {
  box-shadow: var(--preview-paper-shadow);
}

</style>
