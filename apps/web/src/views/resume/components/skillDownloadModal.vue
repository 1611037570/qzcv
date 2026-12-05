<script setup>
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { $t } from "@/locales";
import { useResumeStore } from "@/stores";
import { exportMarkdown } from "@/views/resume/editor/preview/resumePages/export/useMarkdownExport";
import SkillPlatformLogos from "./skillPlatformLogos.vue";

// 技能包下载地址：产物由 skills 包打包脚本生成，Vite 作为静态资源处理并附带构建指纹
const skillZipUrl = new URL("../../../../../../packages/skills/dist/resume-copilot.zip", import.meta.url).href;
// 构建期注入的技能包版本号，用户可确认拿到的是最新包
const skillVersion = __RESUME_SKILL_VERSION__;
// 下载文件名带版本号，便于用户留存与排查版本
const skillFileName = `resume-copilot-v${skillVersion}.zip`;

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

          <!-- 平台介绍：先单独说明 WorkBuddy 安装路径，再介绍豆包与 Codex -->
          <section class="flex flex-col gap-3 rounded-3xl border border-sf-b bg-sf-theme-3 p-3">
            <div class="flex items-start gap-3">
              <SfIcon icon="local:workbuddy" size="6" class="shrink-0" />
              <div class="flex min-w-0 flex-1 flex-col gap-1">
                <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitPlatformWorkbuddy") }}</h3>
                <p class="text-xs leading-5 text-sf-text-2">{{ $t("resumeSkillKitIntro") }}</p>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-3 border-t border-sf-b pt-3">
              <div class="flex items-center gap-3">
                <SfIcon icon="local:doubao" size="4" class="shrink-0" />
                <SfIcon icon="local:codex" size="4" class="shrink-0" />
              </div>
              <div class="flex min-w-0 flex-1 flex-col gap-1">
                <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitPlatformsTitle") }}</h3>
                <p class="text-xs leading-5 text-sf-text-2">{{ $t("resumeSkillKitOtherPlatformsIntro") }}</p>
              </div>
              <a
                :href="skillZipUrl"
                :download="skillFileName"
                class="inline-flex h-6 shrink-0 cursor-pointer items-center gap-3 rounded-full border border-sf-b bg-sf-primary px-3 text-[11px] font-medium text-sf-theme transition-colors hover:bg-sf-theme-3"
              >
                <SfIcon icon="material-symbols:download" size="3" class="shrink-0" />
                {{ $t("resumeSkillKitDownloadSkill") }} · v{{ skillVersion }}
              </a>
            </div>
          </section>

          <!-- 开始使用：导出入口与使用提示采用同款卡片 -->
          <section class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <span class="h-3 w-3 rounded-full bg-sf-theme"></span>
              <h3 class="text-sm font-semibold text-sf-text">{{ $t("resumeSkillKitActionTitle") }}</h3>
            </div>
            <div class="flex flex-col gap-3">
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

              <!-- 使用提示：与导出入口同款卡片样式 -->
              <div class="flex items-center gap-3 rounded-3xl border border-sf-b bg-sf-primary px-3 py-3">
                <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sf-theme-3 text-sf-theme">
                  <SfIcon icon="ph:chat-teardrop-dots-duotone" size="6" />
                </span>
                <p class="min-w-0 flex-1 text-xs leading-5 text-sf-text-2">{{ $t("resumeSkillKitStepUse") }}</p>
              </div>
            </div>
          </section>
        </div>
      </SfScrollbar>
    </SfModal>
  </span>
</template>
