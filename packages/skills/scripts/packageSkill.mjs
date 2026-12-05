// 把技能包目录打成 zip，供 WorkBuddy 技能库上传与站点下载使用。
// 不依赖外部打包工具：用 Node 内置能力按官方目录结构打包，根目录为技能包文件夹名。
import { createHash } from "node:crypto";
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync } from "node:zlib";

const packageDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(packageDir, "dist");
// 技能包目录名，同时作为 zip 内的根目录名。
const skillName = "resume-copilot";
const skillDir = path.join(packageDir, skillName);
const outputFile = path.join(distDir, `${skillName}.zip`);

// 递归收集技能包内的全部文件，返回相对技能目录的 POSIX 路径。
const listFiles = async (dir, prefix = "") => {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) result.push(...(await listFiles(path.join(dir, entry.name), relative)));
    else result.push(relative);
  }
  return result;
};

// ZIP 时间戳固定为 1980-01-01，保证同一份内容重复打包得到相同字节。
const DOS_TIME = 0;
const DOS_DATE = (1 << 5) | 1;

// CRC32 查表，ZIP 本地文件头与中央目录都需要它。
const CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});
const crc32 = (buffer) => {
  let value = 0xffffffff;
  for (const byte of buffer) value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
};

await access(skillDir).catch(() => {
  throw new Error(`技能包目录不存在：${skillDir}`);
});
const files = (await listFiles(skillDir)).sort();
if (!files.includes("SKILL.md")) throw new Error(`技能包缺少 SKILL.md：${skillName}`);
// 平台只接受「技能包目录/子目录/文件」两级结构，打到包里的路径更深会直接上传失败。
const tooDeep = files.find((file) => file.split("/").length > 2);
if (tooDeep) throw new Error(`技能包目录层级超限，只允许两级：${tooDeep}`);

// 解析 SKILL.md 头部 front matter，取技能标识、展示名与版本，供产物元数据与前端展示使用。
const skillMd = await readFile(path.join(skillDir, "SKILL.md"), "utf8");
const frontMatter = skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!frontMatter) throw new Error("SKILL.md 缺少 front matter");
const frontMatterFields = {};
for (const line of frontMatter[1].split(/\r?\n/)) {
  const matched = line.match(/^(name|display_name|version):\s*(.+)$/);
  if (matched) frontMatterFields[matched[1]] = matched[2].replace(/^["']|["']$/g, "").trim();
}
if (!frontMatterFields.version) throw new Error("SKILL.md front matter 缺少 version");
if (!/^\d+\.\d+\.\d+/.test(frontMatterFields.version)) {
  throw new Error(`SKILL.md version 不是语义化版本：${frontMatterFields.version}`);
}

// 校验 SKILL.md 引用的 references / templates 文件都真实存在，避免用户拿到缺文件的包。
const referencedFiles = [...skillMd.matchAll(/\b(?:references|templates)\/[A-Za-z0-9_./-]+\.md/g)].map((item) => item[0]);
const missingFiles = referencedFiles.filter((file) => !files.includes(file));
if (missingFiles.length) throw new Error(`SKILL.md 引用了不存在的文件：${missingFiles.join("、")}`);

const locals = [];
const centrals = [];
let offset = 0;
for (const file of files) {
  const name = Buffer.from(`${skillName}/${file}`, "utf8");
  const content = await readFile(path.join(skillDir, file));
  const compressed = deflateRawSync(content, { level: 9 });
  const crc = crc32(content);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0); // 本地文件头签名。
  local.writeUInt16LE(20, 4); // 解压所需版本。
  local.writeUInt16LE(0x0800, 6); // 文件名使用 UTF-8 编码。
  local.writeUInt16LE(8, 8); // 压缩方式 deflate。
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(content.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28); // 无扩展字段。
  locals.push(local, name, compressed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0); // 中央目录签名。
  central.writeUInt16LE(20, 4); // 创建版本。
  central.writeUInt16LE(20, 6); // 解压所需版本。
  central.writeUInt16LE(0x0800, 8); // 文件名使用 UTF-8 编码。
  central.writeUInt16LE(8, 10); // 压缩方式 deflate。
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(content.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt16LE(0, 30); // 无扩展字段。
  central.writeUInt16LE(0, 32); // 无文件注释。
  central.writeUInt16LE(0, 34); // 起始磁盘号。
  central.writeUInt16LE(0, 36); // 内部属性。
  central.writeUInt32LE(0, 38); // 外部属性。
  central.writeUInt32LE(offset, 42); // 本地文件头偏移。
  centrals.push(central, name);

  offset += local.length + name.length + compressed.length;
}

const centralSize = centrals.reduce((total, item) => total + item.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); // 中央目录结束签名。
end.writeUInt16LE(0, 4); // 当前磁盘号。
end.writeUInt16LE(0, 6); // 中央目录起始磁盘号。
end.writeUInt16LE(files.length, 8); // 本磁盘条目数。
end.writeUInt16LE(files.length, 10); // 总条目数。
end.writeUInt32LE(centralSize, 12); // 中央目录大小。
end.writeUInt32LE(offset, 16); // 中央目录偏移。
end.writeUInt16LE(0, 20); // 无注释。

await mkdir(distDir, { recursive: true });
const zipBuffer = Buffer.concat([...locals, ...centrals, end]);
await writeFile(outputFile, zipBuffer);

// 记录产物元数据，前端据此展示版本号、核对跨端同一版本。
const metaFile = path.join(distDir, "skill-meta.json");
await writeFile(
  metaFile,
  `${JSON.stringify(
    {
      name: frontMatterFields.name ?? skillName, // 技能标识，与 front matter 一致
      displayName: frontMatterFields.display_name ?? "", // 展示名，供界面展示
      version: frontMatterFields.version, // 语义化版本，供界面展示与下载文件名
      fileCount: files.length, // 包内文件数，发布核对用
      bytes: zipBuffer.length, // zip 字节数
      sha256: createHash("sha256").update(zipBuffer).digest("hex"), // 产物摘要，跨端核对同一版本
      builtAt: new Date().toISOString(), // 打包时间
    },
    null,
    2,
  )}\n`,
);
console.log(`已打包 ${files.length} 个文件：dist/${skillName}.zip（v${frontMatterFields.version}）`);
