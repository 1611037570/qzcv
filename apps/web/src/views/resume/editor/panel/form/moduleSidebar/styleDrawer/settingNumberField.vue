<script setup>
// 数值设置项：上方为名称与步进器，下方为滑杆，参照样式面板的控件排版
const props = defineProps({
  label: { type: String, required: true }, // 数值设置项名称
  modelValue: { type: Number, required: true }, // 当前数值
  min: { type: Number, required: true }, // 允许的最小值
  max: { type: Number, required: true }, // 允许的最大值
  step: { type: Number, required: true }, // 单次调整步长
  unit: { type: String, default: "" }, // 数值单位
});

const emit = defineEmits(["update:modelValue", "reset"]);

// 步进器按范围与步长调整，保留一位小数避免行高出现浮点误差
function stepBy(direction) {
  const next = Math.min(
    props.max,
    Math.max(props.min, Number((props.modelValue + direction * props.step).toFixed(2))),
  );
  emit("update:modelValue", next);
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-1.5 text-sm text-sf-text">
        <span class="truncate">{{ label }}</span>
        <SfIcon
          icon="material-symbols:restart-alt"
          size="4"
          class="shrink-0 cursor-pointer text-sf-text-2 transition-colors hover:text-sf-theme"
          @click="$emit('reset')"
        />
      </div>
      <!-- 步进器：减号、当前数值与单位、加号同处一个胶囊内 -->
      <div class="flex h-8 shrink-0 items-center gap-1 rounded-full bg-sf-bg px-1">
        <button
          type="button"
          class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sf-text-2 transition-colors hover:bg-sf-primary hover:text-sf-theme disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="modelValue <= min"
          :aria-label="`${label} -`"
          @click="stepBy(-1)"
        >
          <SfIcon icon="lucide:minus" size="3" />
        </button>
        <span class="min-w-8 text-center text-sm font-bold tabular-nums text-sf-text">{{
          modelValue
        }}</span>
        <span v-if="unit" class="text-xs text-sf-text-2">{{ unit }}</span>
        <button
          type="button"
          class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sf-text-2 transition-colors hover:bg-sf-primary hover:text-sf-theme disabled:cursor-not-allowed disabled:opacity-40"
          :disabled="modelValue >= max"
          :aria-label="`${label} +`"
          @click="stepBy(1)"
        >
          <SfIcon icon="lucide:plus" size="3" />
        </button>
      </div>
    </div>
    <!-- 滑杆放在普通块容器内，避免复用带 flex-1 的组件在纵向布局中被拉伸 -->
    <div class="w-full">
      <SfSlider
        :model-value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        size="small"
        @update:model-value="$emit('update:modelValue', $event)"
      />
    </div>
  </div>
</template>
