// 校验技能包与生成产物是否一致，供提交前检查使用。
// 生成脚本在写文件前完成全部校验，因此这里先跑一次生成，再逐份比对产物与 Markdown 正文。
import { execFile } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const generatedDir = path.join(packageDir, "src", "generated");
// 技能包目录名，总纲模块按它命名。
const skillName = "resume-copilot";
const skillDir = path.join(packageDir, skillName);

// 从生成的正文模块里取出字符串字面量，用于和 Markdown 正文比对。
const readGeneratedBody = async (folder, id) => {
  const source = await readFile(path.join(generatedDir, folder, `${id}.ts`), "utf8");
  const literal = source.split("export default ", 2)[1];
  if (!literal) return null;
  return JSON.parse(literal.trim().replace(/;$/, ""));
};

// 按生成脚本同样的方式去掉 frontmatter 并规范化换行。
const readMarkdownBody = (source) => {
  const normalized = source.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n[\s\S]*?\n---\n?/);
  if (!match) return null;
  return normalized.slice(match[0].length).trim();
};

// 递归收集技能包内的 Markdown 文件，返回相对技能目录的 POSIX 路径。
const listMarkdown = async (dir, prefix = "") => {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) result.push(...(await listMarkdown(path.join(dir, entry.name), relative)));
    else if (entry.name.endsWith(".md")) result.push(relative);
  }
  return result;
};

// 先跑一次生成脚本：索引缺失、标识重复、命名不合法等问题会在这里直接报错并阻止提交。
await run(process.execPath, [path.join(packageDir, "scripts", "buildSkillContent.mjs")]);

const stale = [];
for (const relative of await listMarkdown(skillDir)) {
  if (relative === "SKILL.md") continue;
  const source = await readFile(path.join(skillDir, relative), "utf8");
  const id = source.match(/^id:[ \t]*(\S+)$/m)?.[1];
  const body = readMarkdownBody(source);
  if (!id || body === null) {
    stale.push(`${relative}：缺少 id 或 frontmatter`);
    continue;
  }
  // 模板正文存放在 templateBodies，其余（含行业库）都在 bodies。
  const folder = relative.startsWith("templates/") ? "templateBodies" : "bodies";
  const generated = await readGeneratedBody(folder, id).catch(() => null);
  if (generated !== body) stale.push(`${relative}：生成产物未同步`);
}

// SKILL.md 正文单独生成一份总纲模块，同样需要比对。
const skillBody = readMarkdownBody(await readFile(path.join(skillDir, "SKILL.md"), "utf8"));
const overview = await readGeneratedBody("bodies", `overview_${skillName.replace(/-/g, "_")}`).catch(() => null);
if (overview !== skillBody) stale.push("SKILL.md：总纲产物未同步");

// 规则只允许在 rules.md 里定义正文，其他地方只能引用编号，避免同一件事多处写法不一致。
const RULE_DOC = "references/rules.md";
const ruleDoc = await readFile(path.join(skillDir, RULE_DOC), "utf8").catch(() => null);
if (ruleDoc === null) {
  stale.push(`缺少规则文件：${RULE_DOC}`);
} else {
  // 规则正文段落形如「- **F01 只用已有事实**：……」，编号只在字母后带两位数才视为规则。
  // 只把正文里「规则 F01」这种显式引用纳入校验，接口 P99、问题分级 P0/P1/P2、指标 S09 等标记不参与。
  const defined = new Set([...ruleDoc.matchAll(/^- \*\*([A-Z]\d{2}) /gm)].map((match) => match[1]));
  if (!defined.size) stale.push(`${RULE_DOC}：没有解析到任何规则编号`);
  // 正文里「规则 + 编号」算作引用，编号限定为两位且不与其他数字相连，避免与 P0/P1/P2、P99 等标记冲突。
  // 正文里「规则 + 空格 + 编号」算作引用，编号限定两位且不与其他数字相连，避免与 P0/P1/P2、P99 等标记冲突。
  const REFERENCE = /规则[ \t]+([A-Z]\d{2})(?!\d)/g;
  for (const relative of await listMarkdown(skillDir)) {
    if (relative === RULE_DOC) continue;
    const source = await readFile(path.join(skillDir, relative), "utf8");
    for (const match of source.matchAll(REFERENCE)) {
      const ruleId = match[1];
      if (!defined.has(ruleId)) stale.push(`${relative}：引用了不存在的规则 ${ruleId}`);
    }
  }
}

// 参考文件都应有自检段（行业库只提供分析角度，规则文件本身就是规则，二者除外）。
const SELF_CHECK = /^##[^\n]*自检/m;
for (const relative of await listMarkdown(skillDir)) {
  if (!relative.startsWith("references/") || relative.startsWith("references/industries/") || relative === RULE_DOC) continue;
  const body = readMarkdownBody(await readFile(path.join(skillDir, relative), "utf8")) ?? "";
  if (!SELF_CHECK.test(body)) stale.push(`${relative}：缺少自检段`);
}

// 参考文件的自检段与模板的填写要求都要指向 rules.md，避免规则抽离后又各写一份。
for (const relative of await listMarkdown(skillDir)) {
  if (relative === RULE_DOC || relative.startsWith("references/industries/")) continue;
  const body = readMarkdownBody(await readFile(path.join(skillDir, relative), "utf8")) ?? "";
  if (!body.includes("rules.md")) stale.push(`${relative}：未引用 rules.md`);
}

// 模板不能只剩占位符：要么给出具体成稿内容，要么给出示例填法，否则模型会把占位符原样换成 XX（rules.md C 组）。
for (const relative of await listMarkdown(skillDir)) {
  if (!relative.startsWith("templates/")) continue;
  // 核对清单类模板是全勾选项，没有内容骨架，不参与此项校验。
  if (relative.includes("checklist")) continue;
  const body = readMarkdownBody(await readFile(path.join(skillDir, relative), "utf8")) ?? "";
  // 具体成稿的标志：出现了示例填法，或者正文里有非占位的具体数值（如 800ms、42 万单）。
  const examples = (body.match(/例：/g) ?? []).length;
  const concrete = (body.match(/\d+(?:\.\d+)?\s*(?:ms|万单|人次|%|小时|分钟|条|篇|家)/g) ?? []).length;
  if (examples < 3 && concrete < 3) {
    stale.push(`${relative}：模板既无示例填法也无具体成稿内容（示例 ${examples} 处、具体数值 ${concrete} 处），容易产出空骨架`);
  }
  if (!/C0\d/.test(body)) stale.push(`${relative}：模板未引用 rules.md C 组（起草与占位）`);
}

// 示例本身不能是空骨架：改写示例（改前/改后）里 XX 太密，等于又给了一份要自己填的模板。
for (const relative of await listMarkdown(skillDir)) {
  if (relative === RULE_DOC) continue;
  const body = readMarkdownBody(await readFile(path.join(skillDir, relative), "utf8")) ?? "";
  // 只看「改后」行，那才是示范读者照抄的目标；改前带 XX 通常是故意的对比。
  const afterLines = body.split("\n").filter((line) => line.includes("改后"));
  if (!afterLines.length) continue;
  const placeholders = afterLines.reduce((total, line) => total + (line.match(/XX/g) ?? []).length, 0);
  if (placeholders > 0) {
    stale.push(`${relative}：改写示例的「改后」里仍有 ${placeholders} 处 XX，示例本身不该是空骨架`);
  }
}

// 参考文件都应给至少一处完整示例（改后、示例段或表格样例），只写抽象要求等于让模型自由发挥。
for (const relative of await listMarkdown(skillDir)) {
  if (!relative.startsWith("references/") || relative.startsWith("references/industries/") || relative === RULE_DOC) continue;
  const body = readMarkdownBody(await readFile(path.join(skillDir, relative), "utf8")) ?? "";
  const hasExample = /##[^\n]*示例/.test(body) || body.includes("改后") || /\|\s*例/.test(body);
  if (!hasExample) stale.push(`${relative}：缺少具体示例，容易产出空泛内容`);
}

if (stale.length) {
  console.error(`技能内容未同步，请执行 pnpm --filter @snowflake/skills build 后重试：\n- ${stale.join("\n- ")}`);
  process.exit(1);
}
console.log("技能内容与生成产物一致");
