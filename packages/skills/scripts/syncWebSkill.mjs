// 同步技能包到 Web 源码资源目录，由 Vite 作为静态资源打包后供页面下载。
import { access, copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(packageDir, "..", "..");
// 技能包作为站点静态资源参与前端构建，不使用 public 目录的裸文件。
const assetDir = path.join(repoRoot, "apps", "web", "src", "assets", "skills");
const zipSource = path.join(packageDir, "dist", "resume-copilot.zip");

// 只接受打包产物，避免把过期内容复制进前端资源。
await access(zipSource).catch(() => {
  throw new Error("缺少技能包 zip：请先执行 pnpm --filter @snowflake/skills package 打包，再同步");
});

await mkdir(assetDir, { recursive: true });
await copyFile(zipSource, path.join(assetDir, "resume-copilot.zip"));
console.log("已同步：apps/web/src/assets/skills/resume-copilot.zip");
