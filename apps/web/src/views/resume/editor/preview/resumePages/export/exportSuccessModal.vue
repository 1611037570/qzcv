<script setup>
import { ref } from "vue";
import SendResume from "@/views/resume/components/sendResume/index.vue";
import DonationPanel from "@/components/base/donation/donationPanel.vue";
import eventBus from "@/utils/modules/eventBus";

defineOptions({ name: "ExportSuccessModal" });

// 导出成功弹窗显隐：由外部调用 open 触发
const visible = ref(false);
const deliverResumeRef = ref(null);

// 投递简历：打开投递平台弹窗
const goDeliverResume = () => {
  deliverResumeRef.value?.open();
  visible.value = false;
};

// 关闭成功提示并重新打开导出菜单。
const continueExport = () => {
  visible.value = false;
  eventBus.emit("resume-open-export");
};

// 暴露 open 方法，供父组件在导出成功回调中触发
const open = () => {
  visible.value = true;
};
defineExpose({ open });
</script>

<template>
  <SfModal v-model="visible" :title="$t('exportSuccess')" width="480px">
    <div class="flex max-h-[72vh] min-h-0 flex-col gap-3">
      <!-- 赞助：复用与工具栏赞助弹窗同一份面板，内容只在基础组件里维护 -->
      <SfScrollbar class="min-h-0 flex-1!" view-class="flex flex-col gap-3 pr-3" flush>
        <DonationPanel />
      </SfScrollbar>
      <!-- 操作区：继续导出固定在右端作为主操作，继续编辑与投递简历归到左侧 -->
      <footer class="flex flex-none flex-wrap items-center justify-between gap-3 border-t border-sf-b pt-3">
        <div class="flex items-center gap-3">
          <SfButton type="bg" size="small" @click="visible = false">{{ $t("continueEditing") }}</SfButton>
          <SfButton type="bg" size="small" @click="goDeliverResume">{{ $t("deliverResume") }}</SfButton>
        </div>
        <SfButton type="theme" size="small" @click="continueExport">{{ $t("continueExport") }}</SfButton>
      </footer>
    </div>
  </SfModal>
  <!-- 投递简历弹窗由本组件统一管理 -->
  <SendResume ref="deliverResumeRef">
    <span />
  </SendResume>
</template>

<style scoped></style>
