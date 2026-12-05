<script setup lang="ts">
import { computed } from "vue";

// 未打开弹窗时的技能入口标识：三个平台 logo 从左到右半叠加展示。
defineOptions({ name: "SkillPlatformLogos" });

interface Props {
  /** 单个平台 logo 尺寸，沿用 SfIcon 的四像素刻度。 */
  size?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 4,
});

// 按展示顺序叠加，后一个 logo 盖住前一个 logo 的右侧一小部分。
const platforms = [
  {
    icon: "local:workbuddy", // WorkBuddy 平台 logo 标识。
    layer: "z-10", // WorkBuddy 的叠放层级。
  },
  {
    icon: "local:doubao", // 豆包平台 logo 标识。
    layer: "z-20", // 豆包的叠放层级。
  },
  {
    icon: "local:codex", // Codex 平台 logo 标识。
    layer: "z-30", // Codex 的叠放层级。
  },
];

// 叠加约半个图标刻度，保证三个 logo 都能辨认。
const overlapStyle = computed(() => ({ marginLeft: `-${Math.round(props.size / 2)}px` }));
</script>

<template>
  <span class="inline-flex items-center" aria-hidden="true">
    <SfIcon
      v-for="(platform, index) in platforms"
      :key="platform.icon"
      :icon="platform.icon"
      :size="size"
      class="shrink-0 rounded-full bg-sf-primary ring-1 ring-sf-b"
      :class="platform.layer"
      :style="index ? overlapStyle : undefined"
    />
  </span>
</template>
