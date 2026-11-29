<script setup>
import { $t } from "@/locales";
import { getCurrentInstance } from "vue";
import { useFormContext } from "@/components/business/dynamicForm/api";
import Icon from "../icon.vue";
import UrlInput from "../field/urlInput.vue";

const { proxy } = getCurrentInstance();

// 社交账号列表数据
const name = defineModel("name", {
  type: String,
  default: "",
});
const url = defineModel("url", {
  type: String,
  default: "",
});
// 当前社交账号的隐藏状态
const hidden = defineModel("hidden", {
  type: Boolean,
  default: false,
});
const { removeCurrent } = useFormContext();

// 删除社交账号
const removeAccount = () => {
  proxy.$confirm($t("deleteCurrentContent"), $t("deleteConfirm")).then(() => {
    removeCurrent();
  });
};
</script>

<template>
  <!-- 参考个人信息字段：标题在上、输入框在下，平台与网址保持同一行 -->
  <div class="flex w-full items-end gap-1 pb-1">
    <div class="w-27 shrink-0">
      <SfFormItem :label="$t('platform')">
        <template #label>
          <div class="mb-0.5 flex w-full items-center text-sf-base">
            <!-- 平台必填：未填显示红色星号，已填显示完成圆点 -->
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
            <span class="pl-1 text-sm text-sf-text">{{ $t("platform") }}</span>
          </div>
        </template>
        <SfInput v-model="name" :placeholder="$t('platform')" clearable />
      </SfFormItem>
    </div>
    <div class="min-w-0 flex-1">
      <SfFormItem :label="$t('website')">
        <template #label>
          <div class="mb-0.5 flex w-full items-center text-sf-base">
            <!-- 网址必填：未填显示红色星号，已填显示完成圆点 -->
            <span class="flex w-3 shrink-0 items-center justify-center self-center">
              <SfIcon
                v-if="!url"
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
            <span class="pl-1 text-sm text-sf-text">{{ $t("website") }}</span>
            <!-- 操作区固定在首行标题右侧 -->
            <div class="ml-auto flex shrink-0 items-center gap-1">
              <Icon icon="icon-park-outline:drag" class="item-drag cursor-move! shrink-0" />
              <SfTooltip :content="hidden ? $t('show') : $t('hide')">
                <Icon
                  :icon="hidden ? 'lucide:eye' : 'lucide:eye-off'"
                  @click.stop="hidden = !hidden"
                  :class="hidden ? 'text-sf-theme' : ''"
                  class="shrink-0"
                />
              </SfTooltip>
              <Icon icon="ic:round-delete" @click="removeAccount" class="shrink-0" />
            </div>
          </div>
        </template>
        <UrlInput v-model="url" :placeholder="$t('website')" />
      </SfFormItem>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
