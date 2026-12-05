// 从包根目录下的 Markdown 技能包生成项目使用的目录与正文模块。
// Markdown 是唯一内容源；本脚本只做解析与校验，不参与内容编写。
import { access, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generatedDir = path.join(packageDir, "src", "generated");
const bodiesDir = path.join(generatedDir, "bodies");
const templateBodiesDir = path.join(generatedDir, "templateBodies");
// 包内基础设施目录不参与技能扫描，其余含 SKILL.md 的目录即一个技能包。
const IGNORED_DIRS = new Set(["src", "scripts", "dist", "node_modules"]);
// 技能标识直接用作生成模块的文件名与导入路径，只允许小写字母开头的小写字母、数字与下划线。
const ID_PATTERN = /^[a-z][a-z0-9_]*$/;
// SKILL.md 自身必须声明的字段，缺失时上传到 WorkBuddy 的技能包无法被正确识别。
const SKILL_REQUIRED_FIELDS = ["name", "description", "version"];
// 参考文件必须声明的字段，缺失时目录摘要无法生成。
const REFERENCE_REQUIRED_FIELDS = ["id", "kind", "name", "description"];
// 模板必须声明的字段。
const TEMPLATE_REQUIRED_FIELDS = ["id", "name", "description"];
const REFERENCE_KINDS = ["task", "reference"];

// 值的写法必须能被标准 YAML 解析，否则上传技能包时平台会直接拒绝。
// 未加引号的值里出现「冒号加空白」会被 YAML 当成嵌套映射，必须整体加引号。
const assertYamlValueSafe = (key, value, label) => {
  if (!value) return;
  const quoted = /^"(?:[^"\\]|\\.)*"$/.test(value) || /^'(?:[^']|'')*'$/.test(value);
  if (quoted) return;
  if (/:(\s|$)/.test(value)) {
    throw new Error(`frontmatter 值必须加引号（含冒号加空白会被解析成嵌套映射）：${label} / ${key}: ${value}`);
  }
  if (/^[&*!|>%@`{[\]},#]/.test(value)) {
    throw new Error(`frontmatter 值必须加引号（以下特殊字符开头）：${label} / ${key}: ${value}`);
  }
};

// 去掉包裹值的单双引号，避免把引号写进生成的目录摘要。
const unquote = (value) => {
  const match = value.match(/^"([\s\S]*)"$|^'([\s\S]*)'$/);
  if (!match) return value;
  // 双引号内的转义序列按 YAML 常见写法还原，保证摘要与字面值一致。
  if (match[1] !== undefined) return match[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  return match[2].replace(/''/g, "'");
};

// frontmatter 只支持本仓库使用的单行键值，避免引入额外解析依赖。
// 统一把 CRLF 规范成 LF，本地编辑引入的换行差异不应导致解析失败。
// allowList 用于 SKILL.md：它的示例字段是列表，列表项不参与键值解析。
const parseFrontmatter = (source, label, { allowList = false } = {}) => {
  const normalized = source.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) throw new Error(`缺少 frontmatter：${label}`);
  const fields = {};
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    if (allowList && trimmed.startsWith("- ")) continue;
    const item = trimmed.match(/^([\w-]+):\s*(.*)$/);
    // 解析不了的行说明写法超出了单行键值约定，直接报错而不是静默丢弃。
    if (!item) throw new Error(`frontmatter 存在无法解析的行：${label} / ${trimmed}`);
    // 先按原始值校验 YAML 安全性，再剥离引号写入目录摘要。
    assertYamlValueSafe(item[1], item[2].trim(), label);
    fields[item[1]] = unquote(item[2].trim());
  }
  return { fields, body: normalized.slice(match[0].length).trim() };
};

// 平台对 SKILL.md 的示例条数有上限，超出会导致上传解析失败，这里在生成阶段先拦下。
const EXAMPLE_LIMIT = 3;
const assertExampleLimit = (source, label) => {
  const frontmatter = source.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?/)?.[1] ?? "";
  for (const key of ["examples_zh", "examples_en"]) {
    const block = frontmatter.match(new RegExp(`^${key}:\\n((?:[ \\t]*-[ \\t].*\\n?)*)`, "m"))?.[1] ?? "";
    const count = (block.match(/^[ \t]*-[ \t]/gm) ?? []).length;
    if (count > EXAMPLE_LIMIT) throw new Error(`${key} 最多 ${EXAMPLE_LIMIT} 条示例，当前 ${count} 条：${label}`);
  }
};

// 模板目录可能不存在，缺失时返回空列表；子目录会让上传校验报层级超限，这里直接拦下。
const listTemplateFiles = async (dir) => {
  const items = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const subDir = items.find((entry) => entry.isDirectory());
  if (subDir) throw new Error(`技能包只允许两级目录，templates 下不能嵌套子目录：${subDir.name}`);
  return items.filter((entry) => entry.name.endsWith(".md")).map((entry) => entry.name);
};

// 列出参考文件，统一使用相对 references 目录的路径；目录不存在时返回空列表。
// 平台只支持「技能包目录/子目录/文件」两级结构，同类多文件用统一文件名前缀分组，不得再嵌套。
const listReferenceFiles = async (dir) => {
  const items = await readdir(dir, { withFileTypes: true }).catch(() => []);
  const subDir = items.find((entry) => entry.isDirectory());
  if (subDir) throw new Error(`技能包只允许两级目录，references 下不能嵌套子目录：${subDir.name}`);
  return items.filter((entry) => entry.name.endsWith(".md")).map((entry) => entry.name);
};

// 索引里的路径必须落在目标目录内，拒绝 ../ 越界与绝对路径。
const resolveInside = (baseDir, relative, label) => {
  const target = path.resolve(baseDir, relative);
  const relativeToBase = path.relative(baseDir, target);
  if (!relativeToBase || relativeToBase.startsWith("..") || path.isAbsolute(relativeToBase)) {
    throw new Error(`索引路径越界：${label}`);
  }
  return target;
};

// 索引顺序即提示词注入顺序；索引与正文可能重复提到同一文件，去重后按首次出现顺序解析。
// 官方引用语法是 @references/xxx.md，历史写法 @/references/xxx.md 一并兼容。
const collectIndex = (document, folder) => {
  const pattern = new RegExp(`@/?${folder}/([\\w\\-./]+\\.md)`, "g");
  return [...new Set([...document.matchAll(pattern)].map((match) => match[1]))];
};

// 校验标识命名，标识会直接成为生成模块的文件名与导入路径。
const assertId = (id, label) => {
  if (!ID_PATTERN.test(id)) throw new Error(`标识命名不合法（只允许小写字母开头的小写字母、数字与下划线）：${label} / ${id}`);
};

// 校验必填字段，缺失时给出文件位置，避免生成出空摘要。
const assertFields = (fields, required, label) => {
  for (const key of required) {
    if (!fields[key]) throw new Error(`缺少 ${key}：${label}`);
  }
};

// 只把包含 SKILL.md 的目录视为技能包，避免把工具目录当成技能。
const hasSkillDocument = async (dir) => access(path.join(dir, "SKILL.md")).then(() => true, () => false);
const skillNames = [];
for (const entry of await readdir(packageDir, { withFileTypes: true })) {
  if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) continue;
  if (await hasSkillDocument(path.join(packageDir, entry.name))) skillNames.push(entry.name);
}
// 排序保证多技能包时生成产物稳定，重复构建不产生无意义差异。
skillNames.sort();
if (!skillNames.length) throw new Error("包根目录下没有技能包");

const entries = [];
const templates = [];
// 技能总纲：SKILL.md 正文的路由、底线与自检，项目侧此前完全拿不到，单独生成一份正文模块。
const overviews = [];
// 先完成全部解析与校验，再统一写文件：校验失败时不应留下半成品产物。
const pendingBodies = [];

for (const skillName of skillNames) {
  const skillDir = path.join(packageDir, skillName);
  const skillLabel = `${skillName} / SKILL.md`;
  const skillDocument = await readFile(path.join(skillDir, "SKILL.md"), "utf8");
  const { fields: skillFields, body: skillBody } = parseFrontmatter(skillDocument, skillLabel, { allowList: true });
  assertFields(skillFields, SKILL_REQUIRED_FIELDS, skillLabel);
  assertExampleLimit(skillDocument, skillLabel);
  // 平台要求技能名称在同类资产中唯一，name 因此可以与仓库目录名不同；目录名只作为项目内标识使用。
  if (!/^[a-z][a-z0-9-]*$/.test(skillFields.name)) {
    throw new Error(`SKILL.md 的 name 命名不合法（小写字母开头，只含小写字母、数字与连字符）：${skillLabel} / ${skillFields.name}`);
  }
  // 总纲标识固定加 overview_ 前缀，避免与参考文件的标识撞名。
  overviews.push({ skill: skillName, name: skillFields.display_name || skillName, body: skillBody });
  pendingBodies.push({ dir: bodiesDir, id: `overview_${skillName.replace(/-/g, "_")}`, body: skillBody, label: skillLabel });

  const referencesDir = path.join(skillDir, "references");
  const listed = collectIndex(skillDocument, "references");
  const files = await listReferenceFiles(referencesDir);
  const unlisted = files.filter((file) => !listed.includes(file));
  if (unlisted.length) throw new Error(`SKILL.md 索引缺少参考文件：${skillName} / ${unlisted.join("、")}`);

  for (const file of listed) {
    const label = `${skillName} / references/${file}`;
    const target = resolveInside(referencesDir, file, label);
    const source = await readFile(target, "utf8").catch(() => {
      throw new Error(`索引中的参考文件不存在：${label}`);
    });
    const { fields, body } = parseFrontmatter(source, label);
    assertFields(fields, REFERENCE_REQUIRED_FIELDS, label);
    assertId(fields.id, label);
    if (!REFERENCE_KINDS.includes(fields.kind)) throw new Error(`未知 kind：${label} / ${fields.kind}`);
    entries.push({ ...fields, skill: skillName, file: `references/${file}` });
    pendingBodies.push({ dir: bodiesDir, id: fields.id, body, label });
  }

  // 模板与参考文件同源：Markdown 带 frontmatter，索引同样写在 SKILL.md 里。
  const templatesDir = path.join(skillDir, "templates");
  const templateFiles = await listTemplateFiles(templatesDir);
  const listedTemplates = collectIndex(skillDocument, "templates");
  const missingTemplates = templateFiles.filter((file) => !listedTemplates.includes(file));
  if (missingTemplates.length) throw new Error(`SKILL.md 索引缺少模板：${skillName} / ${missingTemplates.join("、")}`);

  const skillTemplateStart = templates.length;
  for (const file of listedTemplates) {
    const label = `${skillName} / templates/${file}`;
    const target = resolveInside(templatesDir, file, label);
    const source = await readFile(target, "utf8").catch(() => {
      throw new Error(`索引中的模板文件不存在：${label}`);
    });
    const { fields, body } = parseFrontmatter(source, label);
    assertFields(fields, TEMPLATE_REQUIRED_FIELDS, label);
    assertId(fields.id, label);
    templates.push({ ...fields, skill: skillName, file: `templates/${file}` });
    pendingBodies.push({ dir: templateBodiesDir, id: fields.id, body, label });
  }

  console.log(`已解析技能 ${skillName}：${listed.length} 份参考文件、${templates.length - skillTemplateStart} 份模板`);
}

// 标识唯一性在写文件之前校验，避免报错时产物已被覆盖。
const assertUniqueIds = (items, kind) => {
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item.id)) throw new Error(`${kind}标识重复：${item.id}（${seen.get(item.id)} 与 ${item.file}）`);
    seen.set(item.id, item.file);
  }
};
assertUniqueIds(entries, "技能");
assertUniqueIds(templates, "模板");

await rm(bodiesDir, { recursive: true, force: true });
await rm(templateBodiesDir, { recursive: true, force: true });
await mkdir(bodiesDir, { recursive: true });
await mkdir(templateBodiesDir, { recursive: true });
for (const item of pendingBodies) {
  await writeFile(path.join(item.dir, `${item.id}.ts`), `// 由 scripts/buildSkillContent.mjs 生成，请勿手改。\nexport default ${JSON.stringify(item.body)};\n`, "utf8");
}

const catalog = [
  "// 由 scripts/buildSkillContent.mjs 从技能包 Markdown 生成，请勿手改。",
  'import type { SkillCatalogEntry, SkillOverviewEntry } from "../types";',
  "",
  "// 技能目录：摘要来自参考文件 frontmatter，正文由动态导入按需加载。",
  "export const resumeSkillCatalog: SkillCatalogEntry[] = [",
  ...entries.map((entry) => [
    "  {",
    `    id: ${JSON.stringify(entry.id)},`,
    `    kind: ${JSON.stringify(entry.kind)},`,
    `    skill: ${JSON.stringify(entry.skill)},`,
    `    name: ${JSON.stringify(entry.name)},`,
    `    description: ${JSON.stringify(entry.description)},`,
    `    file: ${JSON.stringify(entry.file)},`,
    `    load: async () => (await import("./bodies/${entry.id}")).default,`,
    "  },",
  ].join("\n")),
  "];",
  "",
  "// 任务能力目录，供任务规划使用。",
  'export const taskSkillEntries = resumeSkillCatalog.filter((entry) => entry.kind === "task");',
  "",
  "// 行业资料目录，供参考资料工具使用。",
  'export const industrySkillEntries = resumeSkillCatalog.filter((entry) => entry.kind === "reference");',
  "",
  "// 技能总纲目录：SKILL.md 正文，项目侧按需注入路由与底线。",
  "export const skillOverviews: SkillOverviewEntry[] = [",
  ...overviews.map((overview) => [
    "  {",
    `    skill: ${JSON.stringify(overview.skill)},`,
    `    id: ${JSON.stringify(`overview_${overview.skill.replace(/-/g, "_")}`)},`,
    `    name: ${JSON.stringify(overview.name)},`,
    `    load: async () => (await import("./bodies/overview_${overview.skill.replace(/-/g, "_")}")).default,`,
    "  },",
  ].join("\n")),
  "];",
  "",
].join("\n");

const templateCatalog = [
  "// 由 scripts/buildSkillContent.mjs 从技能包 templates/ 生成，请勿手改。",
  'import type { SkillTemplate } from "../types";',
  "",
  "// 可复用模板：摘要来自 frontmatter，正文由动态导入按需加载。",
  "export const skillTemplates: SkillTemplate[] = [",
  ...templates.map((template) => [
    "  {",
    `    id: ${JSON.stringify(template.id)},`,
    `    skill: ${JSON.stringify(template.skill)},`,
    `    name: ${JSON.stringify(template.name)},`,
    `    description: ${JSON.stringify(template.description)},`,
    `    file: ${JSON.stringify(template.file)},`,
    `    load: async () => (await import("./templateBodies/${template.id}")).default,`,
    "  },",
  ].join("\n")),
  "];",
  "",
].join("\n");

await writeFile(path.join(generatedDir, "catalog.ts"), catalog, "utf8");
await writeFile(path.join(generatedDir, "templates.ts"), templateCatalog, "utf8");
console.log(`已生成目录与 ${entries.length} 份正文模块、${templates.length} 份模板：src/generated`);
