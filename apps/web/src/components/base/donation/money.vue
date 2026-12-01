<script setup>
import { computed } from "vue";
import i18n, { $t } from "@/locales";
// 导入支付图片
import aliPay from "@/assets/images/aliPay.webp";
import weChatPay from "@/assets/images/weChatPay.webp";

// 支付方式列表
const list = computed(() => {
  i18n.global.locale.value;
  return [
    { name: $t("core.donation.alipay"), value: aliPay },
    { name: $t("core.donation.wechatPay"), value: weChatPay },
  ];
});
</script>

<template>
  <!-- 赞助说明与收款码同属一个信息块，纵向间距由本组件统一控制，外层不再叠加留白 -->
  <div class="flex flex-col gap-3">
    <!-- 说服文案用正文字号与正文色，避免被当成可跳过的灰字 -->
    <p class="text-base leading-7 text-sf-text">{{ $t("core.donation.donationImpact") }}</p>

    <!-- 收款码：二维码与名称收进同一张紧凑卡片，两枚整体居中，作为赞助的主体 -->
    <div class="flex flex-wrap items-start justify-center gap-3">
      <figure
        v-for="item in list"
        :key="item.name"
        class="flex flex-col items-center gap-1.5 rounded-xl border border-sf-b bg-sf-primary p-1.5"
      >
        <SfImg :src="item.value" :alt="item.name" fit="contain" class="aspect-square w-30" />
        <figcaption class="pb-1.5 text-base font-medium text-sf-text">{{ item.name }}</figcaption>
      </figure>
    </div>

    <!-- 与上方说服文案保持同字号同文字色，避免被当成可跳过的灰字 -->
    <p class="text-center text-base leading-7 text-sf-text">{{ $t("core.donation.donationScanTip") }}</p>
  </div>
</template>

<style lang="scss" scoped></style>
