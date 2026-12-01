<script setup>
import { useImageUpload } from "@/hooks";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useResumeStore } from "@/stores";
import { DEFAULT_SCHOOL_LOGO_APPEARANCE, SCHOOL_LOGO_PRESET_WIDTHS } from "@/domain/resume/theme/schoolLogo";
import ImageCropModal from "./imageCropModal.vue";

// 校徽独立保存，仅在确认裁切后写回图片。
const image = defineModel("modelValue", {
  type: String, // 校徽图片地址。
  default: "", // 未上传时不显示校徽。
});
const cropRatio = ref("1:1");
const resumeStore = useResumeStore();
const cropAspectRatio = computed(() => cropRatio.value === "3:1" ? 3 : 1);
const { openPicker, loading, cropVisible, cropSrc, confirmCrop, closeCrop } = useImageUpload({
  crop: true, // 上传后使用与头像相同的裁切流程。
  quality: 1, // 保留校徽细节。
  onResult: (dataUrl) => { image.value = dataUrl; }, // 写回校徽图片。
});
// 再次上传时默认选中此前确认的裁切比例，取消裁切不改写配置。
watch(cropVisible, (visible) => {
  if (visible) cropRatio.value = resumeStore.currentUI?.user?.logo?.ratio ?? DEFAULT_SCHOOL_LOGO_APPEARANCE.ratio;
});
// 按所选比例输出，校徽设置不修改头像的比例或外观。
const handleConfirmCrop = async (cropper) => {
  if (!cropper) return;
  const ratio = cropRatio.value;
  try {
    await confirmCrop(cropper, {
      width: 800, // 校徽裁切输出宽度。
      height: Math.round(800 / (ratio === "3:1" ? 3 : 1)), // 按本次确认的裁切比例计算输出高度。
    });
    if (resumeStore.currentUI) {
      resumeStore.currentUI.user.logo = {
        ...DEFAULT_SCHOOL_LOGO_APPEARANCE,
        ...resumeStore.currentUI.user.logo,
        width: SCHOOL_LOGO_PRESET_WIDTHS[ratio], // 确认上传时按正方形或横版应用对应默认尺寸。
        ratio, // 保存本次确认的裁切比例，展示时保持一致。
      };
    }
  } catch (error) {
    console.error("校徽裁切压缩失败:", error);
  }
};

// 预览框与头像一致为正方形，图片按已保存的裁切比例在框内居中
const PREVIEW_SIZE = 70;
const innerStyle = computed(() => {
  const ratio = resumeStore.currentUI?.user?.logo?.ratio ?? DEFAULT_SCHOOL_LOGO_APPEARANCE.ratio;
  return ratio === "3:1"
    ? { width: `${PREVIEW_SIZE}px`, height: `${Math.round(PREVIEW_SIZE / 3)}px` }
    : { width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` };
});

// 图片查看器显隐
const previewVisible = ref(false);
// 下载当前保存的校徽，并根据图片格式设置文件扩展名。
const exportLogo = () => {
  const format = image.value.match(/^data:image\/([a-zA-Z0-9.+-]+)/)?.[1]?.toLowerCase();
  const extension = format === "jpeg" ? "jpg" : format === "svg+xml" ? "svg" : format || "webp";
  const link = document.createElement("a");
  link.href = image.value;
  link.download = `${$t("schoolLogo")}.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
};

onBeforeUnmount(closeCrop);
</script>

<template>
  <!-- 左侧预览位点击上传；右侧操作条只保留上传、查看、导出 -->
  <button
    type="button"
    class="media-preview flex cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-sf-b bg-sf-bg text-sf-text-3 transition-colors hover:border-sf-theme hover:text-sf-theme disabled:cursor-wait"
    :style="{ width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` }"
    :disabled="loading"
    :aria-label="$t('uploadSchoolLogo')"
    @click="openPicker"
  >
    <img v-if="image" :src="image" :style="innerStyle" class="rounded-lg object-contain" :alt="$t('schoolLogo')" />
    <div v-else class="flex flex-col items-center gap-1">
      <SfIcon icon="mdi:image-plus" size="5" />
      <span class="text-xs">{{ loading ? $t("processing") : $t("uploadSchoolLogo") }}</span>
    </div>
  </button>

  <div class="media-actions flex h-8 w-fit min-w-0 items-center gap-0 rounded-2xl bg-sf-bg px-3 text-sf-text-2">
    <SfTooltip :content="$t('uploadSchoolLogo')">
      <button
        type="button"
        :disabled="loading"
        class="media-disabled-loading flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg transition-colors hover:text-sf-theme disabled:cursor-wait"
        @click="openPicker"
      >
        <SfIcon icon="ic:round-file-upload" size="4" />
      </button>
    </SfTooltip>
    <SfTooltip :content="$t('viewImage')">
      <button
        type="button"
        :disabled="!image"
        class="media-disabled-action flex h-6 w-6 items-center justify-center rounded-lg transition-colors"
        :class="image ? 'cursor-pointer hover:text-sf-theme' : 'cursor-not-allowed text-sf-text-3'"
        @click="previewVisible = true"
      >
        <SfIcon icon="ic:round-zoom-in" size="4" />
      </button>
    </SfTooltip>
    <SfTooltip :content="$t('exportAvatar')">
      <button
        type="button"
        :disabled="!image"
        class="media-disabled-action flex h-6 w-6 items-center justify-center rounded-lg transition-colors"
        :class="image ? 'cursor-pointer hover:text-sf-theme' : 'cursor-not-allowed text-sf-text-3'"
        @click="exportLogo"
      >
        <SfIcon icon="material-symbols:download" size="4" />
      </button>
    </SfTooltip>
  </div>
  <el-image-viewer v-if="previewVisible" :url-list="[image]" @close="previewVisible = false" />

  <ImageCropModal
    :model-value="cropVisible"
    :src="cropSrc"
    :aspect-ratio="cropAspectRatio"
    @update:model-value="closeCrop"
    @confirm="handleConfirmCrop"
  >
    <div class="mt-3 grid grid-cols-2 gap-3">
      <SfButton size="small" border :type="cropRatio === '1:1' ? 'theme' : 'bg'" @click="cropRatio = '1:1'">
        {{ $t("schoolLogoSquareRatio") }}
      </SfButton>
      <SfButton size="small" border :type="cropRatio === '3:1' ? 'theme' : 'bg'" @click="cropRatio = '3:1'">
        {{ $t("schoolLogoWideRatio") }}
      </SfButton>
    </div>
  </ImageCropModal>
</template>
