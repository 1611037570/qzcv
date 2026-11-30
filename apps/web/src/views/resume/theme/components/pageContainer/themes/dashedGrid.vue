<script setup>
import { computed } from "vue";
import { useResumePreviewContext } from "@/views/resume/editor/preview/shared/previewContext";

const { pageSize } = useResumePreviewContext();
// 当前纸张宽度，换纸后网格仍与页面对齐
const pageWidth = computed(() => pageSize.value.widthPx);
// 页宽均分八列，横向与纵向使用同一边长，页面左右边缘不绘制竖线。
const gridCellSize = computed(() => pageWidth.value / 8);
// 每个方格保持完整的虚线周期，长短划线在交叉处居中衔接。
const gridDashLength = computed(() => gridCellSize.value * 0.055);
const gridGapLength = computed(() => gridCellSize.value * 0.045);
const gridLines = computed(() =>
  Array.from(
    { length: 7 /* 页面内部竖线数量 */ },
    (_, index) => `M${(index + 1) * gridCellSize.value} 0V${gridCellSize.value}`,
  ).join(""),
);

// 虚线网格作为平铺背景绘制，不占用正文空间，也不参与分页测量。
const dashedGridImage = computed(
  () =>
    `url("data:image/svg+xml,${encodeURIComponent(
      // 横线放在每行底部且向内收半个线宽，避免被裁掉，也不在页面顶部生成起始线。
      `<svg xmlns="http://www.w3.org/2000/svg" width="${pageWidth.value}" height="${gridCellSize.value}" viewBox="0 0 ${pageWidth.value} ${gridCellSize.value}"><path d="${gridLines.value}M0 ${gridCellSize.value - 0.75}H${pageWidth.value}" fill="none" stroke="#e9edf0" stroke-width="1.5" stroke-dasharray="${gridDashLength.value} ${gridGapLength.value}" stroke-dashoffset="${gridDashLength.value / 2}"/></svg>`,
    )}")`,
);
</script>

<template>
  <!-- 负层级让纹理压在页面底色之上、正文之下，绝对定位不参与布局 -->
  <div
    aria-hidden="true"
    class="resume-page-pattern pointer-events-none absolute inset-0 -z-10"
    :style="{ backgroundImage: dashedGridImage }"
  />
</template>

<style lang="scss" scoped></style>
