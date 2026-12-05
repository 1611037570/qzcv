<script setup>
import { useRouter } from "vue-router";
import { useResumeStore } from "@/stores";
import { trackResumeAction } from "@/hooks";
import { $t } from "@/locales";
import { createResumeStyleUi, getCurrentResumeLanguage, resumeStyleTemplateList } from "@/views/resume/theme";
import { loadResumeTemplateData } from "@/views/resume/template/data/resumeData";
import { expandConfigModules, initializeDefaultAddedFields } from "@/stores/modules/resume/hooks/useConfigTemplate";
import ThumbPreview from "@/views/resume/editor/preview/modes/thumb.vue";
import ResumePreviewSkeleton from "@/views/resume/components/resumePreviewSkeleton.vue";
import ResumeCardContainer from "./resumeCardContainer.vue";
import { useResumeCapacity } from "../../hooks/useResumeCapacity";

const resumeStore = useResumeStore();
const router = useRouter();
const { ensureCapacity } = useResumeCapacity();

// 全部主题卡片共用同一份通用范本作内容，样式由各自主题预设提供。
const PREVIEW_BASE_FILE = "xiaoZhou.ts";

const visible = ref(false);
// 通用范本正文只用于展示缩略图，标记非响应式避免整份简历被深层代理。
const baseItem = shallowRef(null);
const baseLoading = ref(false);

// 弹窗打开后再取范本正文：草稿列表本身不依赖这份数据。
const ensureBaseItem = async () => {
  if (baseItem.value) return;
  baseLoading.value = true;
  try {
    baseItem.value = markRaw(await loadResumeTemplateData(PREVIEW_BASE_FILE));
  } catch {
    ElMessage.error($t("resumeCreateTemplateLoadFailed"));
  } finally {
    baseLoading.value = false;
  }
};

const open = () => {
  if (!ensureCapacity()) return;
  visible.value = true;
  ensureBaseItem();
};

// 推荐档之外的版式去模板库看，先关弹窗再跳转
const goAllTemplates = () => {
  visible.value = false;
  router.push("/resume/template");
};

// AI 生成：关闭弹窗后进入独立生成页，由生成页完成内容生成与简历创建
const goAiGenerate = () => {
  visible.value = false;
  router.push("/resume/generate");
};

// 画廊卡片：只放「推荐」档的主题，名称与说明取自语言文案，内容沿用通用范本。
// 推荐档固定顺序：与模板页推荐排序一致（template/index.vue 的 recommendedTemplateIds）。
const RECOMMENDED_ORDER = ["blueAngleHeader", "blueProfileBand", "default", "minimal"];
const cards = computed(() => {
  const base = baseItem.value;
  if (!base) return [];
  const rank = (id) => {
    const index = RECOMMENDED_ORDER.indexOf(id);
    return index === -1 ? Number.MAX_SAFE_INTEGER : index;
  };
  return resumeStyleTemplateList
    .filter((style) => style.design.includes("recommended"))
    .map((style) => ({
      id: style.id, // 主题编号，用作列表 key
      name: $t(`resumeTemplateStyle_${style.localeId}_name`), // 模板显示名
      ui: style.ui, // 套用时采用的界面配置
      item: { data: base.data, config: base.config, ui: style.ui }, // 缩略预览所需的简历项
    }))
    .sort((left, right) => rank(left.id) - rank(right.id));
});

// 深拷贝：套用模板时隔离示例数据，避免与缩略预览共享引用。
const deepClone = (value) => JSON.parse(JSON.stringify(value));

// 新建卡固定套用的主题：蓝色折角
const NEW_RESUME_STYLE_ID = "blueAngleHeader";

// 创建简历并直接进入编辑器：新建流程只保留选版式一步。
const createAndEnter = (item) => {
  // 新建成功后上报一次简历创建动作
  if (!resumeStore.addResume(item)) return;
  trackResumeAction({ eventType: "create", fileType: "none" });
  visible.value = false;
};

// 选中一套版式：内容取模板示例，点一下即创建并进入编辑器
const chooseCard = (card) => {
  createAndEnter(buildFromCard(card));
};
// 新建：与随机卡同一套交互，只是主题固定为蓝色折角，内容从零开始
const chooseNew = () => {
  const card = cards.value.find((item) => item.id === NEW_RESUME_STYLE_ID);
  if (card) createAndEnter(buildBlank(card));
};
// 随机挑一套推荐版式，内容从零开始
const chooseRandom = () => {
  const list = cards.value;
  if (!list.length) return;
  createAndEnter(buildBlank(list[Math.floor(Math.random() * list.length)]));
};

// 套用主题：内容取通用范本，界面配置按主题预设展开栏位。
const buildFromCard = (card) => {
  const base = baseItem.value;
  const moduleKeys = expandConfigModules(base.config?.modules || [], base.data)
    .map((field) => field.key)
    .filter(Boolean);
  return {
    data: deepClone(base.data), // 与预览隔离的简历内容
    config: deepClone(base.config), // 与预览隔离的模块配置
    ui: createResumeStyleUi(card.ui, moduleKeys, getCurrentResumeLanguage()), // 当前主题的完整界面配置，语言跟随界面
  };
};

// 空白内容：与 addResume() 的空白初始化保持同一口径，版式取随机到的那套
const buildBlank = (card) => {
  const data = {};
  initializeDefaultAddedFields(data);
  if (!card) return { data };
  // 空白内容只有个人信息模块，栏位按这一份配置展开
  const moduleKeys = expandConfigModules([{ key: "user" }], data)
    .map((field) => field.key)
    .filter(Boolean);
  return { data, ui: createResumeStyleUi(card.ui, moduleKeys, getCurrentResumeLanguage()) }; // 空白简历的语言同样跟随界面
};
</script>

<template>
  <ResumeCardContainer @click="open">
    <div class="group flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden">
      <div class="flex h-15 w-15 items-center justify-center rounded-full bg-sf-theme-2">
        <SfIcon
          icon="ic:round-add"
          size="8"
          class="text-sf-theme transition-transform duration-300 group-hover:rotate-90"
        />
      </div>
      <span class="text-base font-black text-sf-text">{{ $t("resumeCreateNewResume") }}</span>
      <span class="text-sm text-sf-text-2">{{ $t("resumeCreateSubtitle") }}</span>
    </div>
  </ResumeCardContainer>

  <SfModal v-model="visible" :title="$t('resumeCreateNewResume')" width="min(90vw, 1440px)">
    <!-- 高度取弹窗上限减去标题与内边距，画廊滚动始终落在弹窗内 -->
    <div class="flex h-[calc(90vh-72px)] w-full flex-col gap-3">
      <!-- 推荐档统计与全部模板入口 -->
      <div v-if="cards.length" class="flex flex-wrap items-center justify-between gap-3 text-xs text-sf-text-3">
        <span>{{ $t("resumeCreateRecommendedCount", { count: cards.length }) }}</span>
        <button
          type="button"
          class="cursor-pointer font-bold text-sf-theme hover:underline"
          @click="goAllTemplates"
        >
          {{ $t("resumeCreateViewAll") }}
        </button>
      </div>

      <!-- 范本正文未就绪时按真实卡片尺寸占位，避免弹窗里整片空白 -->
      <div
        v-if="baseLoading"
        class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
      >
        <div
          v-for="index in 10"
          :key="index"
          class="flex flex-col overflow-hidden rounded-2xl border border-sf-b bg-sf-primary"
        >
          <div class="relative aspect-[794/1123] w-full overflow-hidden">
            <ResumePreviewSkeleton />
          </div>
          <div class="flex flex-col gap-3 border-t border-sf-b px-3 py-3">
            <div class="h-3 w-1/2 animate-pulse rounded bg-sf-bg" />
            <div class="h-3 w-5/6 animate-pulse rounded bg-sf-bg" />
          </div>
        </div>
      </div>

      <!-- 范本加载失败时给出可重试的提示 -->
      <div
        v-else-if="!baseItem"
        class="flex h-60 flex-col items-center justify-center gap-3 text-sf-text-2"
      >
        <SfIcon icon="lucide:circle-alert" size="8" class="text-sf-text-3" />
        <span class="text-sm">{{ $t("resumeCreateTemplateLoadFailed") }}</span>
        <SfButton plain @click="ensureBaseItem">{{ $t("resumeCreateRetry") }}</SfButton>
      </div>

      <!-- 模板画廊：点一下直接创建并进入编辑器 -->
      <SfScrollbar v-else class="min-h-0 flex-1" flush>
        <div class="flex min-h-full shrink-0 flex-col">
          <div class="grid grid-cols-2 gap-3 pb-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            <!-- AI 生成：进入独立生成页，由生成页创建简历 -->
            <div
              class="flex aspect-[794/1123] w-full cursor-pointer flex-col overflow-hidden rounded-[4px] border-2 border-dashed border-sf-b bg-sf-primary transition-colors hover:border-sf-theme"
              @click="goAiGenerate"
            >
              <div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-sf-text-2">
                <span class="flex h-15 w-15 items-center justify-center rounded-full bg-sf-bg-2 text-sf-text-2">
                  <SfIcon icon="lucide:wand-sparkles" size="7" />
                </span>
                <span class="text-base font-black">{{ $t("resumeCreateAiTitle") }}</span>
              </div>
              <div class="relative border-t border-sf-b bg-sf-primary p-1">
                <div class="truncate text-center text-base font-black text-sf-text">{{ $t("resumeCreateAiCard") }}</div>
              </div>
            </div>

            <!-- 新建：与随机卡同一套卡片样式，主题固定为蓝色折角，内容从零开始 -->
            <div
              class="flex aspect-[794/1123] w-full cursor-pointer flex-col overflow-hidden rounded-[4px] border-2 border-dashed border-sf-b bg-sf-primary transition-colors hover:border-sf-theme"
              @click="chooseNew"
            >
              <div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-sf-text-2">
                <span class="flex h-15 w-15 items-center justify-center rounded-full bg-sf-bg-2 text-sf-text-2">
                  <SfIcon icon="ph:file-plus-duotone" size="7" />
                </span>
                <span class="text-base font-black">{{ $t("resumeCreateBlankTitle") }}</span>
              </div>
              <div class="relative border-t border-sf-b bg-sf-primary p-1">
                <div class="truncate text-center text-base font-black text-sf-text">{{ $t("resumeCreateBlankCard") }}</div>
              </div>
            </div>

            <!-- 随机选：点一下从推荐档里随机挑一套版式，内容从零开始 -->
            <div
              class="flex aspect-[794/1123] w-full cursor-pointer flex-col overflow-hidden rounded-[4px] border-2 border-dashed border-sf-b bg-sf-primary transition-colors hover:border-sf-theme"
              @click="chooseRandom"
            >
              <div class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-sf-text-2">
                <span class="flex h-15 w-15 items-center justify-center rounded-full bg-sf-bg-2 text-sf-text-2">
                  <SfIcon icon="ph:dice-five-duotone" size="7" />
                </span>
                <span class="text-base font-black">{{ $t("resumeCreateRandomPick") }}</span>
              </div>
              <div class="relative border-t border-sf-b bg-sf-primary p-1">
                <div class="truncate text-center text-base font-black text-sf-text">{{ $t("resumeCreateRandomCard") }}</div>
              </div>
            </div>

            <!-- 主题卡片：缩略图铺满整卡，点一下即按该版式创建并进入编辑器 -->
            <div
              v-for="card in cards"
              :key="card.id"
              class="relative flex aspect-[794/1123] w-full cursor-pointer flex-col overflow-hidden rounded-[4px] border border-sf-b bg-sf-primary transition-colors hover:border-sf-theme"
              @click="chooseCard(card)"
            >
              <!-- 缩略图铺满整卡，信息层浮在它的下半部分之上 -->
              <div class="absolute inset-0">
                <ThumbPreview :item="card.item" />
              </div>
              <div class="relative min-h-0 flex-1" />
              <!-- 信息层浮在卡片底部：纯色背景、高度随内容，名称居中 -->
              <div class="relative border-t border-sf-b bg-sf-primary p-1">
                <div class="truncate text-center text-base font-black text-sf-text">
                  {{ card.name }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SfScrollbar>
    </div>
  </SfModal>
</template>
