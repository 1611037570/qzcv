import { computed, nextTick, ref } from "vue";
import { storeToRefs } from "pinia";
import { useResumeStore } from "@/stores";
import { CUSTOM_MODULE_ICON, DEFAULT_MODULE_NAMES } from "@/stores/modules/resume/config/defaultConfig";
import eventBus from "@/utils/modules/eventBus";
import {
  getFieldLabel,
  getModelBindings,
  unwrapField,
  walkFormFields,
} from "@/components/business/dynamicForm/api";
import { stripHtml } from "./useResumeStats";
import { useProgress } from "./useProgress";
import { useScrollEditorTo } from "./useScrollEditorTo";
import type { ResumeCheckTarget } from "./resumeChecks";

// 搜索命中项：携带定位所需的层级信息
export interface ResumeSearchHit {
  // 命中内容所属模块
  moduleKey: string;
  // 数组模块的记录下标，对象模块无此信息
  itemIndex?: number;
  // 命中字段标识
  fieldKey: string;
  // 命中字段标签，缺失时回落字段标识
  label: string;
  // 数组模块的记录标题，用于在结果中区分第几段
  recordTitle: string;
  // 命中字段的纯文本内容
  text: string;
}

// 搜索忽略字段：媒体与界面状态不参与内容搜索
const SKIP_FIELDS = ["avatar", "img", "collapsed", "hidden"];

// 字段标签映射：模块内字段标识对应中文标签，供搜索结果展示
function buildLabelMap(fields: any[]) {
  const labels = new Map<string, string>();
  walkFormFields(fields, (field: any) => {
    // 标签由包裹组声明、数据绑定在内层字段，需先解包再取标识
    const target = unwrapField(field) ?? field;
    const binding = getModelBindings(target).find(
      (item: any) => !item.raw && item.source?.[0] === "data",
    );
    const key = binding?.source?.[binding.source.length - 1];
    const label = getFieldLabel(field) || getFieldLabel(target);
    if (key && label && !labels.has(key)) labels.set(key, label);
  });
  return labels;
}

// 收集值的文本：富文本剥离标签，嵌套结构递归展开
function collectTexts(value: unknown, result: string[]) {
  if (typeof value === "string") {
    const text = stripHtml(value);
    if (text) result.push(text);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectTexts(item, result));
    return;
  }
  if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => {
      if (SKIP_FIELDS.includes(key)) return;
      collectTexts(child, result);
    });
  }
}

// 字段值的搜索文本：同一字段的嵌套内容合并为一项，避免结果行过碎
function fieldText(value: unknown) {
  const texts: string[] = [];
  collectTexts(value, texts);
  return texts.join(" ");
}

// 构建搜索索引：按模块 → 记录 → 字段三层收集实际填写的内容
function buildSearchIndex(moduleFields: any[], data: any): ResumeSearchHit[] {
  const hits: ResumeSearchHit[] = [];

  moduleFields.forEach((moduleField: any) => {
    const moduleKey = moduleField?.key;
    const moduleData = moduleKey ? data?.[moduleKey] : undefined;
    if (!moduleKey || !moduleData || typeof moduleData !== "object") return;

    const labels = buildLabelMap(moduleField.fields ?? []);
    const pushHit = (fieldKey: string, value: unknown, itemIndex?: number, recordTitle = "") => {
      if (SKIP_FIELDS.includes(fieldKey)) return;
      const text = fieldText(value);
      if (!text) return;
      hits.push({
        moduleKey,
        itemIndex,
        fieldKey,
        label: labels.get(fieldKey) || fieldKey,
        recordTitle,
        text,
      });
    };

    // 数组模块：每条记录单独成层，记录内字段各自成项
    if (Array.isArray(moduleData.list)) {
      moduleData.list.forEach((record: any, index: number) => {
        const recordData = record?.data;
        if (!recordData || typeof recordData !== "object") return;
        // 记录标题取名称与职位，缺失时由展示侧回落为序号
        const recordTitle = String(recordData.name || recordData.post || "");
        Object.entries(recordData).forEach(([key, value]) => pushHit(key, value, index, recordTitle));
      });
      return;
    }

    // 对象模块：字段值直接成项
    if (moduleData.data && typeof moduleData.data === "object") {
      Object.entries(moduleData.data).forEach(([key, value]) => pushHit(key, value));
    }
  });

  return hits;
}

/**
 * 简历内容搜索：把实际填写的内容摊平成可搜索项，供模块导航按内容查找
 * 索引随简历数据自动重建，数据量小无需缓存策略
 */
export function useResumeSearch() {
  const resumeStore = useResumeStore();
  const { currentData, runtimeFields } = storeToRefs(resumeStore);

  const searchIndex = computed<ResumeSearchHit[]>(() =>
    buildSearchIndex(runtimeFields.value || [], currentData.value),
  );

  return { searchIndex };
}

// store 为全局单例：模块列表与跳转逻辑无组件级状态，抽为模块级共享，避免各组件重复创建 hook
const resumeStore = useResumeStore();
const { currentData, runtimeFields, currentUI } = storeToRefs(resumeStore);
const { searchIndex } = useResumeSearch();

// 编辑器共享的完成度结果：模块树勾选与完成度入口消费同一份数据，内容变化只计算一次
export const editorProgress = computed(() =>
  useProgress(runtimeFields.value || [], currentData.value, currentUI.value),
);

const PREVIEW_HIGHLIGHT_DELAY = 10;
// 定位重试帧数：模块折叠内容与表单节点可能晚于本次定位才挂载
const EDITOR_LOCATE_RETRY_FRAMES = 4;
// 鼠标进入事件可能由滚动触发，等滚动停止后再允许清除定位高亮
const PREVIEW_SCROLL_SETTLE_DELAY = 150;
const PREVIEW_SCROLL_FALLBACK_DELAY = 2000;
let previewHighlightTimer: number | null = null;
let previewHighlightLock = false;
let previewScrollTarget: EventTarget | null = null;
let previewScrollSettleTimer: number | null = null;
// 编辑标签未激活时暂存预览点击的定位动作，待表单挂载后执行。
let pendingEditorLocation: (() => boolean) | null = null;
// 左侧搜索定位使用独立状态，不写入预览选择按钮使用的 selectedModule
export const previewSelectedModule = ref<string | null>(null);

const releasePreviewHighlightLock = () => {
  if (previewScrollTarget) {
    previewScrollTarget.removeEventListener("scroll", settlePreviewScroll);
    previewScrollTarget.removeEventListener("scrollend", settlePreviewScroll);
    previewScrollTarget = null;
  }
  if (previewScrollSettleTimer !== null) window.clearTimeout(previewScrollSettleTimer);
  previewScrollSettleTimer = null;
  previewHighlightLock = false;
};

const settlePreviewScroll = () => {
  if (previewScrollSettleTimer !== null) window.clearTimeout(previewScrollSettleTimer);
  previewScrollSettleTimer = window.setTimeout(
    releasePreviewHighlightLock,
    PREVIEW_SCROLL_SETTLE_DELAY,
  );
};

// 鼠标进入定位模块后清除预览边框
export const clearPreviewSelection = (key: string) => {
  // 滚动定位尚未结束时忽略鼠标进入，避免边框刚出现就被清除
  if (previewHighlightLock) return;
  if (previewSelectedModule.value === key) previewSelectedModule.value = null;
};

// 模块锚点列表：全部模块（含隐藏模块，便于搜索定位）；预览分页仍按显隐协议过滤
// 桌面模块树、移动端横滑导航与内容搜索共用这一份列表，名称与显隐只在这里推导
export const moduleList = computed(() => {
  const data = currentData.value;
  const fields = runtimeFields.value || [];
  return (
    fields
      // 跳过无 key 字段（历史/导入数据可能缺失，无 key 无法作为导航锚点）
      .filter((field) => field?.key)
      .map((field) => {
        // 图标统一查默认模块元数据表，自定义模块前缀单独走 puzzle 图标
        const icon =
          DEFAULT_MODULE_NAMES.find((item) => item.key === field.key)?.icon ||
          (field.key.startsWith("custom") ? CUSTOM_MODULE_ICON : "ic:round-add");
        return {
          key: field.key,
          name:
            resumeStore.getModel(field.key)?.name ||
            field.model?.find((item: any) => item?.prop === "title")?.defaultValue ||
            field.key,
          icon,
          hidden: data?.[field.key]?.ui?.hidden === true,
          field, // 原始字段配置，用于恢复隐藏模块
        };
      })
  );
});

// 模块导航高亮项：未定位时回落到首个模块（编辑区默认也只渲染首个模块）。
// 桌面模块树与移动端横滑导航共用这一条规则，不在组件内各写一份判断。
export const activeModuleKey = computed<string | null>(() => {
  const key = resumeStore.editingModuleKey;
  if (key && moduleList.value.some((item) => item.key === key)) return key;
  return moduleList.value[0]?.key ?? null;
});

// 相邻模块：step 为 1 取下一个、-1 取上一个，越界返回 null，导航箭头据此置灰
export const getAdjacentModule = (key: string | null, step: number) => {
  const index = moduleList.value.findIndex((item) => item.key === key);
  return index < 0 ? null : (moduleList.value[index + step] ?? null);
};

// 跳转预览区：滚动定位并激活当前模块边框
export const jumpPreview = (key: string) => {
  if (previewHighlightTimer !== null) window.clearTimeout(previewHighlightTimer);
  releasePreviewHighlightLock();
  previewSelectedModule.value = null;
  // 滚动动画期间锁住鼠标进入的清除行为
  previewHighlightLock = true;
  // 延迟添加边框，避开查找滚动触发的鼠标进入事件
  previewHighlightTimer = window.setTimeout(() => {
    previewSelectedModule.value = key;
    previewHighlightTimer = null;
  }, PREVIEW_HIGHLIGHT_DELAY);
  nextTick(() => {
    // 仅在编辑器右侧预览中查找，避免命中模板缩略图的同名模块。
    const previewWrap = document.querySelector<HTMLElement>(
      "[data-resume-preview-scroll] .el-scrollbar__wrap",
    );
    const target = previewWrap?.querySelector<HTMLElement>(
      `.resume-page-item .resume-module-wrapper[data-module="${key}"]`,
    );
    const scrollTarget = useScrollEditorTo(target);
    if (!scrollTarget) {
      releasePreviewHighlightLock();
      return;
    }
    previewScrollTarget = scrollTarget;
    previewScrollTarget.addEventListener("scroll", settlePreviewScroll, { passive: true });
    previewScrollTarget.addEventListener("scrollend", settlePreviewScroll, { passive: true });
    previewScrollSettleTimer = window.setTimeout(
      releasePreviewHighlightLock,
      PREVIEW_SCROLL_FALLBACK_DELAY,
    );
  });
};

// 展开模块折叠面板：定位类跳转的公共前置动作
const activateModule = (key: string) => {
  // 切换到编辑标签，避免停留设计/模板标签时编辑区不可见
  eventBus.emit("switch-builder-tab", 0);
  // 展开模块折叠面板
  const moduleData = currentData.value?.[key];
  if (moduleData) {
    moduleData.ui ??= {};
    moduleData.ui.collapsed = ["1"];
  }
};

// 模块外圈锚点：命中字段时优先字段所在模块，缺失时回退目标模块
const findEditorModuleAnchor = (key: string, fieldKey?: string) =>
  document.querySelector<HTMLElement>(`[data-module-key="${fieldKey ?? key}"]`) ??
  document.querySelector<HTMLElement>(`[data-module-key="${key}"]`);

// 记录外圈锚点：模块折叠时折叠内容不渲染（懒加载），该锚点此时不存在
const findEditorRecordAnchor = (key: string, itemIndex: number) =>
  document.querySelector<HTMLElement>(
    `[data-module-key="${key}"] [data-item-index="${itemIndex}"]`,
  );

// 滚动到编辑区锚点：记录命中取该条记录外圈，字段命中取字段外圈，其余回退模块外圈
const scrollEditorTarget = (
  key: string,
  hit?: Pick<ResumeSearchHit, "itemIndex" | "fieldKey">,
) => {
  const target =
    (hit?.itemIndex != null ? findEditorRecordAnchor(key, hit.itemIndex) : null) ??
    findEditorModuleAnchor(key, hit?.fieldKey);
  if (!target) return false;
  // 编辑面板在移动端是另一个互斥面板：隐藏时锚点没有可见矩形，量到的位置不可信，留给后续重试
  if (target.getClientRects().length === 0) return false;
  useScrollEditorTo(target);
  return true;
};

// 编辑表单可见后完成暂存的定位，找不到模块时继续等待表单渲染。
export const flushPendingEditorLocation = () => {
  if (!pendingEditorLocation?.()) return false;
  pendingEditorLocation = null;
  return true;
};

// 定位锚点可能晚于本次调用才挂载（折叠展开、表单异步就绪），连续重试几帧再放弃。
const retryEditorLocation = (remaining: number) => {
  if (flushPendingEditorLocation() || remaining <= 0) return;
  requestAnimationFrame(() => retryEditorLocation(remaining - 1));
};

// 跳转编辑区并保留模块当前的折叠状态
export const jumpEditor = (key: string) => {
  locateEditor(key);
};

// 单模块模式下编辑区只渲染当前定位的模块：定位到其他模块前先切换展示目标
const syncEditingModule = (key: string) => {
  if (resumeStore.editingModuleKey === key) return;
  resumeStore.editingModuleKey = key;
  resumeStore.editingItemIndex = null;
};

// 定位到搜索命中行：展开模块与命中记录，滚动到最精确的锚点
export const jumpToHit = (moduleKey: string, hit?: ResumeSearchHit) => {
  syncEditingModule(moduleKey);
  activateModule(moduleKey);
  // 数组模块：展开命中所在的记录，记录处于折叠状态时看不到命中内容
  const record =
    hit?.itemIndex != null ? currentData.value?.[moduleKey]?.list?.[hit.itemIndex] : undefined;
  if (record) {
    record.ui ??= {};
    record.ui.collapsed = ["1"];
  }
  nextTick(() => scrollEditorTarget(moduleKey, hit));
};

// 预览区定位编辑区：切换模块并展开，滚动到对应位置
export const locateEditor = (key: string, hit?: Pick<ResumeSearchHit, "itemIndex">) => {
  syncEditingModule(key);
  // 展开模块并切回编辑标签
  activateModule(key);
  pendingEditorLocation = () => {
    // 模块收起时即使子记录节点曾经挂载，也应回退到大模块定位。
    const moduleCollapsed = currentData.value?.[key]?.ui?.collapsed;
    const moduleExpanded = !Array.isArray(moduleCollapsed) || moduleCollapsed.includes("1");
    const recordAnchor = hit?.itemIndex != null ? findEditorRecordAnchor(key, hit.itemIndex) : null;
    const recordVisible =
      moduleExpanded && recordAnchor !== null && recordAnchor.getClientRects().length > 0;
    const targetHit = recordVisible ? hit : undefined;
    if (!scrollEditorTarget(key, targetHit)) return false;
    return true;
  };
  // 锚点可能晚于本次调用才挂载，重试几帧后再交给后续 flush 继续等待
  nextTick(() => retryEditorLocation(EDITOR_LOCATE_RETRY_FRAMES));
};

// 跳转编辑区（含隐藏恢复）：供进度条等复用
export const jumpToEditor = (key: string) => {
  const item = moduleList.value.find((m) => m.key === key);
  // 复用恢复能力：隐藏模块置为可见，使编辑区与预览区重新渲染该模块
  if (item?.hidden) {
    resumeStore.setModuleHidden(key, false);
  }
  jumpEditor(key);
};

// 检查定位按记录引用解析最新下标，排序后仍指向原记录，失效目标不继续跳转。
export const jumpToCheckTarget = (target: ResumeCheckTarget): boolean => {
  const item = resumeStore.currentItem;
  const key = target.moduleKey;
  if (!item || !moduleList.value.some((module) => module.key === key)) return false;
  syncEditingModule(key);
  const getRecordIndex = () => {
    const list = target.listPath?.reduce<any>((value, part) => value?.[part], currentData.value);
    return Array.isArray(list) ? list.indexOf(target.record) : -1;
  };
  if (target.record && getRecordIndex() < 0) return false;
  if (moduleList.value.find((module) => module.key === key)?.hidden) {
    resumeStore.setModuleHidden(key, false);
  }
  activateModule(key);
  // 选中反馈：有字段标识时闪烁字段卡片外框，否则闪烁模块或记录边框
  if (target.fieldKey) {
    eventBus.emit("df-select-module", target.fieldKey);
  } else {
    eventBus.emit("df-select-module", {
      key, // 目标模块编号
      index: target.record ? getRecordIndex() : null, // 记录问题取记录下标
    });
  }
  if (target.record) {
    const record = target.record as { ui?: { collapsed?: string[] /* 记录折叠状态 */ } /* 记录展示状态 */ };
    record.ui ??= {};
    record.ui.collapsed = ["1"];
  }
  pendingEditorLocation = () => {
    if (resumeStore.currentItem !== item || !currentData.value?.[key]) return true;
    const itemIndex = getRecordIndex();
    if (target.record && itemIndex < 0) return true;
    // 记录锚点尚未挂载时继续等待，不提前回退模块并结束定位。
    const recordAnchor = target.record ? findEditorRecordAnchor(key, itemIndex) : null;
    if (target.record && !recordAnchor) return false;
    // 字段级定位：先在目标记录内查找字段卡片，未渲染时回退记录或模块
    const fieldAnchor = target.fieldKey
      ? (recordAnchor?.querySelector<HTMLElement>(`[data-module-key="${target.fieldKey}"]`) ??
        findEditorModuleAnchor(key, target.fieldKey))
      : null;
    const scrollTarget = fieldAnchor ?? recordAnchor ?? findEditorModuleAnchor(key);
    if (!scrollTarget) return false;
    useScrollEditorTo(scrollTarget);
    return true;
  };
  nextTick(() => retryEditorLocation(EDITOR_LOCATE_RETRY_FRAMES));
  return true;
};

// 导航点击模块：写入编辑定位并联动编辑区与预览区滚动（移动横滑导航与桌面模块树共用）
export const jumpToModuleNav = (key: string) => {
  resumeStore.editingModuleKey = key;
  resumeStore.editingItemIndex = null;
  jumpEditor(key);
  jumpPreview(key);
};

// 联动跳转：编辑区 + 预览区（模块导航使用）
export const jumpAll = (key: string) => {
  jumpToEditor(key);
  jumpPreview(key);
};

/**
 * 模块导航搜索逻辑：维护搜索关键词状态，供模块导航器使用
 * 同时匹配模块名称与简历内容，跳转函数已抽为模块级纯函数，其他组件无需再创建 hook
 */
export function useModuleNav() {
  // 每个模块查找入口维护独立搜索词
  const keyword = ref("");
  // 搜索结果：模块名命中或内容命中，未输入关键词时等价于模块列表
  const searchResults = computed(() => {
    const kw = keyword.value.trim().toLowerCase();
    if (!kw) {
      return moduleList.value.map((item) => ({
        ...item,
        matchedByName: false,
        hits: [] as ResumeSearchHit[],
      }));
    }
    // 内容命中按模块归组：命中项保留记录下标与字段标识，供精确定位使用
    const hitsByModule = new Map<string, ResumeSearchHit[]>();
    searchIndex.value.forEach((hit) => {
      if (!hit.text.toLowerCase().includes(kw)) return;
      const list = hitsByModule.get(hit.moduleKey);
      if (list) list.push(hit);
      else hitsByModule.set(hit.moduleKey, [hit]);
    });
    return moduleList.value
      .map((item: any) => ({
        ...item,
        matchedByName: item.name.toLowerCase().includes(kw) || item.key.toLowerCase().includes(kw),
        hits: hitsByModule.get(item.key) ?? [],
      }))
      .filter((result: any) => result.matchedByName || result.hits.length);
  });

  return {
    moduleList,
    keyword,
    searchResults,
    jumpAll,
    jumpToEditor,
    jumpPreview,
    jumpEditor,
    jumpToHit,
    locateEditor,
    previewSelectedModule,
  };
}
