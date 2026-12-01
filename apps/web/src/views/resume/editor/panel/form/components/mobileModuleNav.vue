<script setup>
import { computed, ref, watch } from "vue";
import {
  activeModuleKey,
  getAdjacentModule,
  jumpToModuleNav,
  moduleList,
} from "../../../hooks/useModuleNav";

// 移动端编辑标签顶部的模块横滑导航：只展示模块名称，点击定位编辑区与预览区
// 模块列表、高亮规则与跳转动作统一取自 useModuleNav，与桌面模块树共用同一套

// 上一个 / 下一个模块：为 null 表示已到边界，箭头据此置灰
const prevModule = computed(() => getAdjacentModule(activeModuleKey.value, -1));
const nextModule = computed(() => getAdjacentModule(activeModuleKey.value, 1));

// 左右箭头切换相邻模块：边界已由箭头置灰拦住，这里只做空值兜底
function handleModuleStep(target) {
  if (target) jumpToModuleNav(target.key);
}

// 模块按钮引用：切换后把高亮项滚回横滑行视野内
const chipRefs = ref({});
watch(activeModuleKey, (key) => {
  chipRefs.value[key]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
});

// 筛选行滚轮横移：滚动条已隐藏，纵向滚轮与触控板横滑都能移动选项行
const onNavWheel = (event) => {
  const row = event.currentTarget;
  // 无横向溢出时不拦截，滚轮继续滚动表单本身
  if (!row || row.scrollWidth <= row.clientWidth) return;
  const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  if (!delta) return;
  event.preventDefault();
  row.scrollLeft += delta;
};
</script>

<template>
  <!-- 外层包装承载分割线与背景 -->
  <div class="shrink-0 border-b border-sf-bg-3 bg-sf-primary">
    <div class="flex items-center gap-3 px-3 py-1.5">
      <!-- 左箭头：切到上一个模块，已是首个模块时置灰 -->
      <button
        type="button"
        class="flex h-7 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-sf-b text-sf-text-2 transition-colors select-none hover:border-sf-theme hover:text-sf-text disabled:pointer-events-none disabled:opacity-40"
        :aria-label="$t('previousModule')"
        :disabled="!prevModule"
        @click="handleModuleStep(prevModule)"
      >
        <SfIcon icon="mdi:chevron-left" size="4" />
      </button>
      <!-- 模块行内横向滚动：与模板面板筛选行同一实现，隐藏滚动条 -->
      <div
        class="module-nav-row flex min-w-0 flex-1 flex-nowrap items-center gap-1.5"
        @wheel="onNavWheel"
      >
        <button
          v-for="item in moduleList"
          :key="item.key"
          :ref="(el) => (chipRefs[item.key] = el)"
          type="button"
          class="h-7 shrink-0 cursor-pointer rounded-full border px-2 text-[12px] whitespace-nowrap transition-colors select-none"
          :class="
            item.key === activeModuleKey
              ? 'border-sf-theme bg-sf-primary font-medium text-sf-text'
              : item.hidden
                ? 'border-sf-b bg-sf-primary text-sf-text-3 hover:border-sf-theme'
                : 'border-sf-b bg-sf-primary text-sf-text-2 hover:border-sf-theme hover:text-sf-text'
          "
          @click="jumpToModuleNav(item.key)"
        >
          {{ item.name }}
        </button>
      </div>
      <!-- 右箭头：切到下一个模块，已是最后一个模块时置灰 -->
      <button
        type="button"
        class="flex h-7 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-sf-b text-sf-text-2 transition-colors select-none hover:border-sf-theme hover:text-sf-text disabled:pointer-events-none disabled:opacity-40"
        :aria-label="$t('nextModule')"
        :disabled="!nextModule"
        @click="handleModuleStep(nextModule)"
      >
        <SfIcon icon="mdi:chevron-right" size="4" />
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 模块行内横向滚动：隐藏滚动条，触控板或按住滚轮横移，宽度不足时不撑开布局 */
.module-nav-row {
  overflow-x: auto;
  scrollbar-width: none;
}
.module-nav-row::-webkit-scrollbar {
  display: none;
}
</style>
