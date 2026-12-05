<script setup>
import { $t } from "@/locales";
import Title from "./title.vue";
import FeedbackAction from "./feedbackAction.vue";
import CloudSync from "./cloudSync/index.vue";
import ExportResume from "./exportResume/index.vue";
import ProjectTitle from "../../../components/projectTitle.vue";
import ResumeSkillDownloadModal from "../../../components/skillDownloadModal.vue";
import SkillPlatformLogos from "../../../components/skillPlatformLogos.vue";
</script>

<template>
  <!-- 文件栏：结构、高度与配色维持原样，仅把在线人数移到右侧工具轨 -->
  <header
    class="flex h-12 shrink-0 items-center justify-between border-b border-sf-b bg-sf-primary pr-3 pl-2 md:pr-6 md:pl-3"
  >
    <div class="flex min-w-0 flex-1 items-center md:gap-3">
      <ProjectTitle />
      <!-- 顶部两处分隔统一使用相同的竖线尺寸与颜色。 -->
      <div class="hidden h-5 w-px shrink-0 bg-sf-b md:block"></div>
      <Title class="min-w-0 flex-1 md:flex-initial" />
    </div>

    <div class="flex shrink-0 items-center gap-3">
      <!-- 技能包入口从编辑器 AI 区移到顶部导航，与其他顶栏工具保持同款胶囊 -->
      <ResumeSkillDownloadModal>
        <template #trigger="{ open }">
          <button
            type="button"
            class="flex h-9 cursor-pointer items-center gap-1 rounded-3xl border border-sf-b bg-sf-page p-1 px-2 text-sm transition-colors hover:bg-sf-theme hover:text-white"
            :aria-label="$t('resumeSkillKitEntry')"
            @click="open"
          >
            <SkillPlatformLogos :size="3" />
            <span class="hidden lg:inline">{{ $t("resumeSkillKitEntry") }}</span>
          </button>
        </template>
      </ResumeSkillDownloadModal>
      <FeedbackAction />
      <CloudSync />
      <ExportResume />
      <div class="hidden h-5 w-px shrink-0 bg-sf-b md:block"></div>
      <div><SfTheme /></div>
      <div><SfLocale /></div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
:deep(.el-button) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
