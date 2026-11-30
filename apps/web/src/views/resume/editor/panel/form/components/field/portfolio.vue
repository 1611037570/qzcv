<script setup>
import { useImageUpload } from "@/hooks";
import { PAPER_SIZES } from "@/domain/resume/theme/paperSize";
import UrlInput from "./urlInput.vue";

// 作品集字段：name 作品名称、url 作品链接、desc 作品描述、img 作品图片、size 图片显示大小百分比
const name = defineModel("name", {
  type: String,
  default: "",
});
// 作品链接适用于任何作品，可与图片同时填写。
const url = defineModel("url", {
  type: String,
  default: "",
});
const img = defineModel("img", {
  type: String,
  default: "",
});
const desc = defineModel("desc", {
  type: String,
  default: "",
});
const size = defineModel("size", {
  type: Number,
  default: 50,
});

// 图片上传 hook：不裁切，保持原比例压缩为完整图片 Data URL
const { openPicker, loading } = useImageUpload({
  crop: false,
  maxWidth: PAPER_SIZES.letter.widthPx, // 按最宽纸张保留图片清晰度，避免 Letter 被额外压缩
  quality: 1, // 使用最高质量导出，避免图片质量损失
  onResult: (base64) => {
    img.value = base64;
  },
});
</script>

<template>
  <div class="flex w-full flex-col gap-3 pb-3">
    <!-- 作品名称与链接地址都支持直接清空。 -->
    <div class="flex items-center gap-3">
      <div class="w-[100px] min-w-0">
        <SfFormItem :label="$t('portfolioName')">
          <!-- 作品名称必填：未填显示红色星号，已填显示完成圆点 -->
          <template #label>
            <div class="mb-0.5 flex w-full items-center text-sf-base">
              <span class="flex w-3 shrink-0 items-center justify-center self-center">
                <SfIcon
                  v-if="!name"
                  icon="lucide:asterisk"
                  size="3"
                  class="cursor-default! text-sf-error"
                  aria-hidden="true"
                />
                <span
                  v-else
                  class="h-2 w-2 rounded-full bg-sf-success ring-2 ring-sf-primary"
                  aria-hidden="true"
                />
              </span>
              <span class="pl-1 text-sm text-sf-text">{{ $t("portfolioName") }}</span>
            </div>
          </template>
          <SfInput v-model="name" :placeholder="$t('portfolioNamePlaceholder')" clearable />
        </SfFormItem>
      </div>
      <div class="min-w-0 flex-1">
        <SfFormItem :label="$t('portfolioLink')">
          <!-- 作品链接可选：已填显示完成圆点，未填不占位 -->
          <template #label>
            <div class="mb-0.5 flex w-full items-center text-sf-base">
              <span v-if="url" class="flex w-3 shrink-0 items-center justify-center self-center">
                <span
                  class="h-2 w-2 rounded-full bg-sf-success ring-2 ring-sf-primary"
                  aria-hidden="true"
                />
              </span>
              <span class="text-sm text-sf-text" :class="{ 'pl-1': url }">{{ $t("portfolioLink") }}</span>
            </div>
          </template>
          <UrlInput v-model="url" :placeholder="$t('portfolioLinkPlaceholder')" />
        </SfFormItem>
      </div>
    </div>
    <SfFormItem :label="$t('portfolioDescription')">
      <!-- 作品描述可选：已填显示完成圆点，未填不占位 -->
      <template #label>
        <div class="mb-0.5 flex w-full items-center text-sf-base">
          <span v-if="desc" class="flex w-3 shrink-0 items-center justify-center self-center">
            <span
              class="h-2 w-2 rounded-full bg-sf-success ring-2 ring-sf-primary"
              aria-hidden="true"
            />
          </span>
          <span class="text-sm text-sf-text" :class="{ 'pl-1': desc }">{{ $t("portfolioDescription") }}</span>
        </div>
      </template>
      <SfInput v-model="desc" :placeholder="$t('portfolioDescriptionPlaceholder')" />
    </SfFormItem>
    <!-- 图片与大小控制：左右布局，编辑器内图片固定宽度不随滑杆变化 -->
    <div class="flex items-center gap-3">
      <!-- 图片预览或上传入口：固定宽度 -->
      <div
        class="group border-sf-border relative flex w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-dashed text-sf-text-3 transition-colors hover:border-sf-theme hover:text-sf-theme"
        @click="openPicker"
      >
        <img v-if="img" :src="img" :alt="$t('editorMisc_imageAlt')" class="h-auto w-full object-cover" />
        <!-- 已上传时鼠标悬停显示"重新上传"遮罩提示 -->
        <div
          v-if="img"
          class="absolute inset-0 flex items-center justify-center bg-black/50 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
        >
          {{ $t("reuploadImage") }}
        </div>
        <div v-else class="flex h-24 w-full flex-col items-center justify-center gap-3">
          <SfIcon v-if="loading" icon="line-md:loading-twotone-loop" size="6" />
          <SfIcon v-else icon="mdi:image-plus" size="6" />
          <span class="text-xs">{{ loading ? $t("processing") : $t("uploadImage") }}</span>
        </div>
      </div>
      <!-- 显示大小：百分比滑杆控制，不用输入框 -->
      <div v-if="img" class="flex min-w-0 flex-1 items-center gap-3">
        <SfSlider v-model="size" :min="25" :max="100" :step="1" class="flex-1" size="small" />
        <span class="w-12 shrink-0 text-right text-sm">{{ size }}%</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
