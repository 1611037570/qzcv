<template>
  <div class="">
    <Component
      :effect="theme"
      :is="
        h(
          ElTooltip,
          {
            placement: 'top',
            // 使用自定义过渡：仅保留淡入，移出触发区立即收起
            transition: 'sf-tooltip-fade',
            ...$attrs,
            disabled: isMobile || $attrs.disabled,
            ref: changeRef,
          },
          $slots,
        )
      "
    >
      <template #default>
        <slot>
          <SfIcon icon="mingcute:question-line" size="4" />
        </slot>
      </template>
      <template #content>
        <slot name="content"> </slot>
      </template>
    </Component>
  </div>
</template>

<script setup lang="ts">
import { useSystemStore, useThemeStore } from "@/stores";
import { storeToRefs } from "pinia";
import { ElTooltip } from "element-plus";
import type { ComponentInstance } from "vue";
import { getCurrentInstance, h } from "vue";

defineOptions({ name: "SfTooltip" });

const themeStore = useThemeStore();
const { theme } = storeToRefs(themeStore);

// 移动端无悬停交互，直接禁用提示气泡
const systemStore = useSystemStore();
const { isMobile } = storeToRefs(systemStore);

const vm: any = getCurrentInstance();

function changeRef(exports: any) {
  vm.exposed = exports;
}
defineExpose({} as ComponentInstance<typeof ElTooltip>);
</script>

<style lang="scss" scoped></style>

<style lang="scss">
/* 提示气泡淡入保留，移出触发区时不做淡出，立即消失不滞留 */
.sf-tooltip-fade-enter-active {
  transition: opacity 0.15s ease;
}

.sf-tooltip-fade-leave-active {
  transition: none;
}

.sf-tooltip-fade-enter-from,
.sf-tooltip-fade-leave-to {
  opacity: 0;
}
</style>
