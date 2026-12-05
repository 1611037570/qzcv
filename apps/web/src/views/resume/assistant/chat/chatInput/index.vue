<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { $t } from "@/locales";
import AiNotice from "../aiNotice.vue";
import ResumeSkillDownloadModal from "@/views/resume/components/skillDownloadModal.vue";
import SkillPlatformLogos from "@/views/resume/components/skillPlatformLogos.vue";
import DesensitizeMode from "./desensitizeMode.vue";
import ModuleSelect from "./moduleSelect.vue";
import ModelSelect from "./modelSelect.vue";

// 是否正在生成回复，由父组件（index.vue）控制
const props = defineProps({
  isGenerating: {
    type: Boolean,
    default: false,
  },
});

// 发送 / 停止事件
const emit = defineEmits(["send", "stop"]);

// 输入框绑定的值
const modelValue = ref("");
const inputRef = ref(null);

// 计算是否可以发送消息
const canSend = computed(() => !!modelValue.value.trim() && !props.isGenerating);

// 动态动作按钮配置
const actionButtonConfig = computed(() => {
  if (props.isGenerating) {
    return {
      icon: "ph:stop-circle-fill",
      title: $t("aiChat_stopGenerate"),
      class:
        "bg-sf-error-2 text-sf-error shadow-sm hover:bg-sf-error hover:text-white active:scale-95",
      handler: () => emit("stop"),
      disabled: false,
    };
  }
  return {
    icon: "mdi:arrow-up",
    title: $t("aiChat_sendMessage"),
    class: canSend.value
      ? "cursor-pointer bg-sf-theme text-white  hover:-translate-y-0.5  active:translate-y-0 active:scale-95"
      : "cursor-not-allowed bg-sf-bg-3 text-sf-text opacity-50",
    handler: () => handleSend(),
    disabled: !canSend.value,
  };
});

/**
 * 处理发送消息：清空输入框并通知父组件发送
 */
const handleSend = () => {
  const content = modelValue.value.trim();
  // 确保输入内容不为空，且当前没有正在发送的消息
  if (!content || props.isGenerating) return;
  // 清空输入框并聚焦，发送逻辑交由父组件处理
  modelValue.value = "";
  nextTick(() => inputRef.value?.focus());
  emit("send", content);
};

const handleKeydown = (e) => {
  // 仅支持 Enter 发送，Shift + Enter 换行
  const isSendKey = !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;

  if (isSendKey) {
    e.preventDefault();
    if (canSend.value) {
      handleSend();
    }
  }
};

// 暴露 focus 方法给父组件调用
const focus = () => {
  inputRef.value?.focus();
};
// 暴露 setValue 方法，供父组件撤回消息时回填内容
const setValue = (val) => {
  modelValue.value = val;
};
defineExpose({ focus, setValue });

onMounted(() => {
  focus();
});

</script>

<template>
  <footer class="relative flex w-full flex-col items-center px-3 pt-3">
    <div class="relative z-10 w-full max-w-4xl">
      <!-- 输入区上方：左侧为技能包入口，右侧保留简历读取范围与脱敏设置。 -->
      <div class="mb-1 flex flex-wrap items-center justify-end gap-1">
        <ResumeSkillDownloadModal class="mr-auto shrink-0">
          <template #trigger="{ open }">
            <button
              type="button"
              class="inline-flex h-6 cursor-pointer items-center gap-3 rounded-full border border-sf-b bg-sf-primary px-3 text-[11px] font-medium text-sf-text-2 transition-colors hover:border-sf-theme hover:text-sf-text"
              @click="open"
            >
              <SkillPlatformLogos :size="3" />
              {{ $t("resumeSkillKitEntry") }}
            </button>
          </template>
        </ResumeSkillDownloadModal>
        <ModuleSelect />
        <DesensitizeMode />
      </div>
      <!-- 主输入容器：增强阴影与圆角细节 -->
      <div
        class="group hover:border-sf-b-hover relative flex flex-col rounded-3xl border border-sf-b bg-sf-bg p-1 transition-all duration-500"
      >
        <!-- 输入框区域：统一走项目的 SfInput 封装。 -->
        <SfInput
          ref="inputRef"
          v-model="modelValue"
          type="textarea"
          :rows="1"
          :autosize="{ minRows: 1, maxRows: 5 }"
          :placeholder="$t('aiChat_inputPlaceholder')"
          class="ai-input"
          resize="none"
          @keydown.enter="handleKeydown"
        />

        <!-- 底部保留简历模型选择与发送操作。 -->
        <div class="flex items-center justify-end gap-1 px-3 pb-1">
          <ModelSelect />
          <!--动态动作按钮 (发送/停止) -->
          <button
            class="flex h-[30px] w-8 items-center justify-center rounded-xl transition-all duration-500 ease-out"
            :class="actionButtonConfig.class"
            :disabled="actionButtonConfig.disabled"
            @click="actionButtonConfig.handler"
          >
            <SfIcon
              :icon="actionButtonConfig.icon"
              size="4"
              class="transition-all duration-500"
              :class="{
                'group-focus-within:scale-110 ': canSend,
                'cursor-not-allowed!': !canSend,
              }"
            />
          </button>
        </div>
      </div>

      <AiNotice />
    </div>
  </footer>
</template>

<style scoped>
/* 输入区透出外层主题底色，避免组件默认背景形成白色条带。 */
:deep(.ai-input .el-textarea__inner) {
  background-color: transparent;
}

:deep(.ai-input .el-textarea__inner::placeholder) {
  color: var(--color-sf-text-3);
}
</style>
