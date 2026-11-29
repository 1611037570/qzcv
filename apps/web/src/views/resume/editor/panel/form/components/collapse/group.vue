<script setup>
import FormSectionTitle from "@/components/business/dynamicForm/components/formSectionTitle.vue";

// 字段折叠分组：只负责把分组内的字段收起/展开，不承载模块与记录的操作
defineProps({
  label: {
    type: String,
    default: "",
  },
});
// 展开状态：直接绑定激活项 name 数组（["1"] 展开 / [] 收起），随数据双向绑定
const collapsed = defineModel("collapsed", {
  type: Array,
  default: () => [],
});
</script>

<template>
  <SfCollapse v-model="collapsed" :border="false">
    <SfCollapseItem name="1" lazy class="resume-group-box">
      <template #title>
        <div class="flex h-full w-full items-center">
          <FormSectionTitle :label="label" />
        </div>
      </template>
      <template #default>
        <slot />
      </template>
    </SfCollapseItem>
  </SfCollapse>
</template>

<style scoped>
/* 折叠头与分区标题统一为 24px 行高，避免「更多」上方出现额外留白 */
.resume-group-box.resume-group-box > :deep(.el-collapse-item__header) {
  height: 24px !important;
  min-height: 24px !important;
  line-height: 24px !important;
}
/* 「更多」位于记录末尾，补充底部呼吸空间，避免标题贴住卡片底边 */
.resume-group-box {
  padding-bottom: 12px;
}
/* 折叠内容顶部间距与分区头到字段的间距保持一致；底部留白交给记录卡片统一处理 */
.resume-group-box > :deep(.el-collapse-item__wrap > .el-collapse-item__content) {
  padding-top: 6px !important;
  padding-bottom: 0 !important;
}
/* 箭头弱化处理，减少与主题色的竞争 */
.resume-group-box > :deep(.el-collapse-item__header .el-collapse-item__arrow) {
  color: var(--sf-text-2);
}
</style>
