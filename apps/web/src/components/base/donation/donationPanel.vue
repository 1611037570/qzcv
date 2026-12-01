<template>
  <!-- 赞助面板：收款码与其他支持方式统一在此维护，工具栏赞助弹窗与导出成功弹窗共用同一份内容 -->
  <div class="flex flex-col gap-3">
    <Money />

    <!-- 其他支持方式：带副标题的次级入口，浅底胶囊让人看得出可点击 -->
    <section class="flex flex-col gap-3">
      <header class="flex items-center justify-between gap-3">
        <h3 class="text-lg font-medium text-sf-text">{{ $t("core.donation.otherWays") }}</h3>
        <p class="text-base text-sf-text-3">{{ $t("core.donation.thanks") }}</p>
      </header>
      <div class="flex flex-wrap items-center gap-3">
        <button
          type="button"
          class="flex h-9 cursor-pointer items-center gap-1.5 rounded-3xl bg-sf-bg px-3 text-base text-sf-text-2 transition-colors hover:bg-sf-bg-2 hover:text-sf-theme"
          @click="goGitHub"
        >
          <SfIcon icon="mdi:github" size="4" class="shrink-0" />
          <span>{{ $t("core.donation.githubStars") }}</span>
        </button>
        <button
          type="button"
          class="flex h-9 cursor-pointer items-center gap-1.5 rounded-3xl bg-sf-bg px-3 text-base text-sf-text-2 transition-colors hover:bg-sf-bg-2 hover:text-sf-theme"
          @click="goShare"
        >
          <SfIcon icon="lucide:copy" size="4" class="shrink-0" />
          <span>{{ $t("core.donation.recommendProject") }}</span>
        </button>
        <button
          type="button"
          class="flex h-9 cursor-pointer items-center gap-1.5 rounded-3xl bg-sf-bg px-3 text-base text-sf-text-2 transition-colors hover:bg-sf-bg-2 hover:text-sf-theme"
          @click="goFeedback"
        >
          <SfIcon icon="ph:chat-teardrop-dots-duotone" size="4" class="shrink-0" />
          <span>{{ $t("core.donation.suggestion") }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useCopy } from "@/hooks";
import Money from "./money.vue";

defineOptions({ name: "DonationPanel" });

// 在新窗口打开仓库地址
function goGitHub() {
  urlNavigation("https://github.com/1611037570/qzcv");
}

// 复制当前页面地址，用户可自行分享给朋友
function goShare() {
  useCopy(window.location.href);
}

// 与顶栏反馈入口指向同一个问题收集地址
function goFeedback() {
  urlNavigation("https://github.com/1611037570/qzcv/issues");
}
</script>
