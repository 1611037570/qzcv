<script setup>
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import { exportMarkdown } from "@/views/resume/editor/preview/resumePages/export/useMarkdownExport";
// 技能包随前端构建打包，下载地址带构建指纹，随版本更新。
import skillZipUrl from "@/assets/skills/resume-copilot.zip?url";
import SkillPlatformLogos from "./skillPlatformLogos.vue";

// 技能下载弹窗：触发入口由调用方通过 trigger 插槽自定义，弹窗内容由本组件统一维护。
defineOptions({ name: "ResumeSkillDownloadModal" });

const visible = ref(false);
// 打开弹窗；插槽通过 slot props 调用，调用方不必自己维护显隐状态。
const open = () => {
  visible.value = true;
};

defineExpose({ open });

const { currentItem } = storeToRefs(useResumeStore());
// 只有当前存在简历数据时才允许导出 Markdown，避免下载空文件。
const hasResume = computed(() => Boolean(currentItem.value?.data && Object.keys(currentItem.value.data).length));

// 复用编辑器导出链路，保持与「导出 Markdown」入口一致。
const handleExportResume = () => {
  if (!hasResume.value) return;
  exportMarkdown();
};

// 通用导入方式：下载后按目标工具的项目或技能导入流程添加。
const steps = [
  {
    label: "resumeSkillKitStepUpload", // 第一步文案键。
    icon: "material-symbols:download", // 下载步骤图标标识。
  },
  {
    label: "resumeSkillKitStepInstall", // 第二步文案键。
    icon: "fa6-solid:file-import", // 导入步骤图标标识。
  },
  {
    label: "resumeSkillKitStepUse", // 第三步文案键。
    icon: "ph:chat-teardrop-dots-duotone", // 使用步骤图标标识。
  },
];

// 技能包支持的工具，图标与名称一一对应。
const platforms = [
  {
    icon: "local:workbuddy", // WorkBuddy 平台图标标识。
    label: "resumeSkillKitPlatformWorkbuddy", // WorkBuddy 平台名称文案键。
  },
  {
    icon: "local:doubao", // 豆包平台图标标识。
    label: "resumeSkillKitPlatformDoubao", // 豆包平台名称文案键。
  },
  {
    icon: "local:codex", // Codex 平台图标标识。
    label: "resumeSkillKitPlatformCodex", // Codex 平台名称文案键。
  },
];

// 能力与行业只做概览，详细方法在技能包内按需读取。
const capabilities = [
  "resumeSkillKitCapWriting",
  "resumeSkillKitCapOptimization",
  "resumeSkillKitCapMatch",
  "resumeSkillKitCapScore",
  "resumeSkillKitCapTranslate",
  "resumeSkillKitCapGreeting",
  "resumeSkillKitCapCareer",
  "resumeSkillKitCapSummary",
];
</script>

<template>
  <span class="inline-flex">
    <!-- 触发处由调用方渲染，插槽参数 open 用于打开弹窗 -->
    <slot name="trigger" :open="open">
      <button
        type="button"
        class="inline-flex cursor-pointer items-center gap-3 rounded-full border border-sf-b bg-sf-bg-2 px-3 py-3 text-xs font-medium text-sf-text-2 transition-colors hover:border-sf-theme hover:text-sf-text"
        @click="open"
      >
        <SkillPlatformLogos :size="4" />
        {{ $t("resumeSkillKitEntry") }}
      </button>
    </slot>

    <SfModal v-model="visible" :title="$t('resumeSkillKitTitle')" width="min(92vw, 640px)">
      <!-- 弹窗外壳自带留白，滚动只由项目滚动条承接 -->
      <SfScrollbar flush max-height="70vh">
        <div class="flex flex-col gap-3">
          <!-- 能力概览：放在弹窗最上面，先说明这套技能能做什么 -->
          <section class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <span class="h-3 w-3 rounded-full bg-sf-theme"></span>
              <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitCapabilityTitle") }}</h3>
            </div>
            <div class="flex flex-wrap gap-3">
              <span
                v-for="capability in capabilities"
                :key="capability"
                class="inline-flex h-6 items-center gap-3 rounded-full border border-sf-b bg-sf-primary px-3 text-[11px] text-sf-text-2"
              >
                <SfIcon icon="lucide:check" size="3" class="text-sf-theme" />
                {{ $t(capability) }}
              </span>
            </div>
          </section>

          <!-- 概览区：平台 logo 与说明同放一张卡，先看清能用在哪些工具 -->
          <section class="flex flex-col gap-3 rounded-3xl border border-sf-b bg-sf-theme-3 p-3">
            <div class="flex items-start gap-3">
              <SkillPlatformLogos :size="5" />
              <p class="min-w-0 flex-1 text-sm leading-6 text-sf-text-2">{{ $t("resumeSkillKitIntro") }}</p>
            </div>
            <div class="flex flex-wrap items-center gap-3 border-t border-sf-b pt-3">
              <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitPlatformsTitle") }}</h3>
              <span
                v-for="platform in platforms"
                :key="platform.icon"
                class="inline-flex h-6 items-center gap-3 rounded-full border border-sf-b bg-sf-primary px-3 text-[11px] text-sf-text-2"
              >
                <SfIcon :icon="platform.icon" size="3" class="shrink-0" />
                {{ $t(platform.label) }}
              </span>
            </div>
          </section>

          <!-- 使用步骤：三列并列，编号与图标分列两端，减少阅读负担 -->
          <section class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <span class="h-3 w-3 rounded-full bg-sf-theme"></span>
              <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitStepsTitle") }}</h3>
            </div>
            <ol class="grid gap-3 sm:grid-cols-3">
              <li
                v-for="(step, index) in steps"
                :key="step.label"
                class="flex flex-col gap-3 rounded-2xl border border-sf-b bg-sf-primary p-3"
              >
                <div class="flex items-center justify-between">
                  <span
                    class="flex h-6 w-6 items-center justify-center rounded-full bg-sf-theme-3 text-[11px] font-semibold text-sf-theme"
                  >
                    {{ index + 1 }}
                  </span>
                  <SfIcon :icon="step.icon" size="4" class="text-sf-theme" />
                </div>
                <p class="text-xs leading-5 text-sf-text-2">{{ $t(step.label) }}</p>
              </li>
            </ol>
          </section>

          <!-- 底部操作：主次入口都带图标与说明，保持在同一视觉层级 -->
          <section class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <span class="h-3 w-3 rounded-full bg-sf-theme"></span>
              <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitActionTitle") }}</h3>
            </div>
            <div class="flex flex-col gap-3">
              <!-- 技能包：随前端构建打包的 zip，下载后按目标工具导入 -->
              <a
                :href="skillZipUrl"
                download="resume-copilot.zip"
                class="group flex items-center gap-3 rounded-3xl border border-sf-theme bg-sf-primary px-3 py-3 text-sf-text transition-colors duration-300 hover:bg-sf-theme-3"
              >
                <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sf-theme text-sf-theme-text">
                  <SfIcon icon="ph:brain-duotone" size="6" />
                </span>
                <span class="flex min-w-0 flex-1 flex-col gap-1">
                  <span class="text-sm font-semibold">{{ $t("resumeSkillKitDownloadSkill") }}</span>
                  <span class="text-[11px] leading-4 text-sf-text-2">{{ $t("resumeSkillKitDownloadSkillDesc") }}</span>
                </span>
                <span class="rounded-full bg-sf-theme-3 px-3 py-3 text-[11px] font-semibold text-sf-theme">ZIP</span>
                <SfIcon icon="material-symbols:download" size="4" class="shrink-0 text-sf-theme" />
              </a>

              <!-- 简历 Markdown：把当前简历转成 Markdown，方便直接交给 AI 继续改 -->
              <button
                type="button"
                class="flex items-center gap-3 rounded-3xl border border-sf-b bg-sf-primary px-3 py-3 text-left transition-colors"
                :class="hasResume ? 'cursor-pointer hover:border-sf-theme' : 'cursor-not-allowed'"
                :aria-disabled="!hasResume"
                @click="handleExportResume"
              >
                <span
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-transparent bg-sf-theme-3"
                  :class="hasResume ? 'text-sf-theme' : 'bg-sf-bg-2 text-sf-text-disabled'"
                >
                  <SfIcon icon="mdi:language-markdown" size="6" />
                </span>
                <span class="flex min-w-0 flex-1 flex-col gap-1">
                  <span class="text-sm font-semibold" :class="hasResume ? 'text-sf-text' : 'text-sf-text-disabled'">
                    {{ $t("resumeSkillKitExportResume") }}
                  </span>
                  <span class="text-[11px] leading-4 text-sf-text-2">
                    {{ hasResume ? $t("resumeSkillKitExportResumeDesc") : $t("resumeSkillKitExportResumeEmpty") }}
                  </span>
                </span>
                <SfIcon
                  icon="material-symbols:download"
                  size="4"
                  class="shrink-0"
                  :class="hasResume ? 'text-sf-theme' : 'text-sf-text-disabled'"
                />
              </button>
            </div>
          </section>
        </div>
      </SfScrollbar>
    </SfModal>
  </span>
</template>
