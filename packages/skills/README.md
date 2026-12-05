# 简历技能库

本包以 Markdown 技能包为唯一内容源，同时供给两个使用方：

- WorkBuddy：包根目录的 `resume-copilot/` 就是可直接上传的技能包，含 `SKILL.md` 与 `references/`。
- 项目内：`pnpm --filter @snowflake/skills build` 解析 Markdown 生成 `src/generated/`，智能体通过 `@snowflake/skills` 读取同一份内容。

## 目录结构

```
packages/skills/
├── resume-copilot/              # 技能包本体，也是唯一内容源（上传这个目录）
│   ├── SKILL.md                 # 技能定义：frontmatter + 执行步骤 + 参考文件与模板索引
│   ├── references/              # 按需读取的参考知识
│   │   ├── writing.md
│   │   ├── optimization.md
│   │   ├── job-match.md
│   │   ├── score.md
│   │   ├── translate.md
│   │   ├── greeting.md
│   │   ├── cover-letter.md
│   │   ├── career-planning.md
│   │   ├── life-summary.md
│   │   └── industry-*.md        # 10 份垂直行业知识 + 1 份通用兜底，统一前缀平铺
│   └── templates/               # 可复用输出模板
│       ├── resume-outline.md
│       ├── evaluation-report.md
│       ├── job-match-report.md
│       ├── greeting-set.md
│       ├── cover-letter-set.md
│       ├── career-plan.md
│       ├── life-summary.md
│       └── translation-checklist.md
├── index.ts                     # 项目出口：技能目录、总纲、模板、行业资料
├── src/
│   ├── types.ts                 # 技能目录项、总纲、完整技能与模板类型
│   ├── loader.ts                # 目录项装载为技能，并提供按 id 读取模板与总纲
│   ├── industryKnowledge.ts     # 行业资料的只读注册项，简历与面试共用
│   ├── writing/index.ts         # 编辑器字段操作的写作语义（项目代码，不是技能正文）
│   └── generated/               # 由 scripts/buildSkillContent.mjs 生成，不手改
└── scripts/
    ├── buildSkillContent.mjs    # Markdown → src/generated
    ├── checkSkillContent.mjs    # 校验产物与 Markdown 同步
    ├── packageSkill.mjs         # 打包 dist/resume-copilot.zip
    └── syncWebSkill.mjs         # 同步 zip 到 Web 静态资源
```

包根目录下任何含 `SKILL.md` 的目录都会被识别为一个技能包，`src`、`scripts`、`dist`、`node_modules` 不参与扫描；扫描结果按目录名排序，保证重复构建产物稳定。

## 内容约定

- 技能内容只写在技能包的 Markdown 里，改正文改这里，项目与上传包同时生效。
- 技能包最多两级目录（`references/`、`templates/`），不得再嵌套子目录；同类多文件用统一文件名前缀分组，行业库统一为 `industry-<行业>.md`，与文件夹归组等效，上传时不会触发目录层级校验。
- `SKILL.md` frontmatter 字段：`name`、`display_name`、`display_name_en`、`description`、`description_zh`、`description_en`、`examples_zh`、`examples_en`、`version`、`author`，可选 `allowed-tools`。
- `SKILL.md` 的参考文件索引顺序就是项目里的提示词注入顺序；新增参考文件必须写进索引，否则生成会直接报错。
- 每份参考文件 frontmatter 声明 `id`（项目稳定标识）、`kind`（`task` 参与任务规划，`reference` 只作参考资料）、`name`、`description`，正文写具体方法。
- 模板放 `templates/`，frontmatter 声明 `id`、`name`、`description`，正文是可复用的输出骨架，占位符统一用 `{{变量}}`；模板同样必须写进 `SKILL.md` 索引，否则生成报错。
- 技能正文不写具体宿主工具名与表单字段结构；项目差异在 `packages/resume-agent/skills/hostNotes.ts` 里按标识追加。
- 编辑器字段按钮的操作语义（生成、续写、更专业、更凝练、更详细）属于项目运行时代码，维护在 `src/writing/index.ts`，与技能正文各管一层。

## 生成脚本门禁

`scripts/buildSkillContent.mjs` 只做解析与校验，全部校验通过后才写 `src/generated/`，失败时不会留下半成品产物。

| 校验项 | 规则 | 触发报错 |
| --- | --- | --- |
| SKILL.md frontmatter | 必须有 `name`、`description`、`version` | `缺少 <字段>：<技能> / SKILL.md` |
| 示例条数 | `examples_zh`、`examples_en` 各最多 3 条，超出平台解析失败 | `examples_zh 最多 3 条示例，当前 5 条` |
| 技能名称 | `name` 需合法（小写字母开头，只含小写字母、数字与连字符），并在同类型资产中保持唯一；可与仓库目录名不同，目录名只作项目内标识 | `SKILL.md 的 name 命名不合法` |
| frontmatter 写法 | 单行 `键: 值`，允许 `#` 注释与 SKILL.md 的 `- ` 列表项；值可带单双引号，解析时剥离 | `frontmatter 存在无法解析的行` |
| 换行符 | CRLF 与 LF 都接受，统一按 LF 解析 | — |
| 目录层级 | 只允许「技能包目录/子目录/文件」两级，`references/`、`templates/` 下出现子目录直接报错 | `技能包只允许两级目录` |
| 索引完整性 | `references/`、`templates/` 下每个 `.md` 都必须在 SKILL.md 用 `@references/...`、`@templates/...` 登记（历史写法 `@/references/...` 仍兼容） | `SKILL.md 索引缺少参考文件 / 模板` |
| 索引有效性 | 索引里的文件必须存在，且路径不得越出目标目录 | `索引中的参考文件不存在`、`索引路径越界` |
| 索引重复 | 同一文件被引用多次时按首次出现顺序去重 | — |
| 标识命名 | `id` 只允许小写字母开头的小写字母、数字与下划线 | `标识命名不合法` |
| 标识唯一 | 参考文件与模板各自独立命名空间，跨技能包也必须唯一 | `技能标识重复` / `模板标识重复` |
| 必填字段 | 参考文件需 `id`、`kind`、`name`、`description`；模板需 `id`、`name`、`description` | `缺少 <字段>：<文件>` |
| kind 取值 | 只能是 `task` 或 `reference` | `未知 kind` |
| 规则编号 | `references/rules.md` 里 `- **F01 ……**` 形式定义的编号是全部规则的白名单，其他文件写「规则 F05」引用时必须已定义 | `引用了不存在的规则 F05` |
| YAML 安全性 | 未加引号的值里出现「冒号 + 空白」或以 `& * ! \| > % @ \` { [ ] } , #` 开头时必须整体加引号，否则平台解析会报 nested mappings | `frontmatter 值必须加引号` |

生成的目录项与模板项都带 `skill` 字段（所属技能包目录名），多技能包共存时可按包筛选；导出名 `resumeSkillCatalog` 为兼容现有消费方保留。SKILL.md 正文另外生成 `bodies/overview_<技能包名>.ts`，通过 `skillOverviews` 与 `loadSkillOverview(skill)` 供项目侧按需注入总纲。

## 规则唯一出处

所有「该做什么、不该做什么」的规则都只写在 `resume-copilot/references/rules.md`，分七组、每条带稳定编号：

| 分组 | 编号 | 覆盖内容 |
| --- | --- | --- |
| 事实底线 | `F01`~`F05` | 只用已有事实、时间不能编、贡献不升格、缺口如实说、不臆造外部信息 |
| 表述规范 | `W01`~`W05` | 具体优先、一条一问题、术语统一、结构服从用户、占位符统一 |
| 量化口径 | `Q01`~`Q03` | 没口径不写结论、占位不算结论、不为凑数编指标 |
| 敏感信息 | `S01`~`S03` | 默认不写、必要时才确认、不参与判断 |
| 承诺边界 | `P01`~`P04` | 不做结果承诺、不给伪精确、不评价人、不道德评判 |
| 处理边界 | `B01`~`B04` | 只做给定范围、材料不足先推进、能力边界要说清、用户要求优先 |
| 起草与占位 | `C01`~`C06` | 用户事实问、示范内容编、XX 只留真实数值位、交付分开标注、空骨架不算交付 |

写法约定：

- 其他参考文件、模板只在「禁忌 / 红线 / 完成前自检」处写「通用规则见 rules.md（F05、P01）」+ 本任务特有的 2～4 条，不再复述条文。
- 正文引用统一用「规则 F05」或「（F05 ……）」形式，编号固定两位数，与问题分级 `P0/P1/P2`、指标 `P99` 不冲突。
- 新增或修改规则只改 rules.md，其他文件靠编号自动跟随；`check` 会校验引用编号是否已定义。

## 内容编写规范

写参考文件与模板时遵守以下几点，避免把技能写死或写虚：

- **默认路径不是硬约束**：篇幅、条目数、字数区间、评分维度、报告结构都写成默认值，并给出「用户另有要求时按用户要求执行」的出口；除事实与合规底线外，不要用「必须」「只能」「固定」锁死能力。
- **清单不是白名单**：SKILL.md 的任务表只用于定位，诉求不在表内时走通用兜底（见 SKILL.md「八、清单之外怎么办」），不能因为缺少对应文件就降级或拒绝。
- **不写宿主实现**：不出现具体工具名、表单字段结构、接口名；宿主差异在 `hostNotes.ts` 追加。
- **不与 rules.md 重复**：规则只写在 rules.md，其他文件用编号引用；SKILL.md 写总纲与路由，参考文件写具体方法与示例。
- **示例必须标注为示意**：不写真实人物与公司；改写示例要说明「改了什么、为什么」，未知数值用 `XX` 并说明需要用户确认。
- **占位符统一**：正文事实缺口用 `XX`，模板骨架用 `{{变量}}`；交付时列出待确认清单，不留裸占位符。
- **量化必须有口径**：写数字时同时给基数、周期、范围与归属（个人/团队），否则不写数字化结论。
- **引号与术语统一**：中文正文用全角引号“”，术语与模块名在全文保持一致；首次出现的缩写给全称。

## 项目内使用模板与总纲

```ts
import { skillTemplates, loadSkillTemplate, loadSkillOverview } from "@snowflake/skills";

// 需要报告或骨架时按 id 读取，模板正文与上传包完全一致。
const report = await loadSkillTemplate("evaluation_report");

// 需要路由、通用底线与交付自检时，按技能包读取 SKILL.md 总纲。
const overview = await loadSkillOverview("resume-copilot");
```

`resume-agent` 已把总纲注册为 `overview_resume_copilot`（role 为 reference），与数据规范一起进入统一参考工具，项目侧与上传包拿到的是同一份路由与底线。

| 模板 id | 用途 |
| --- | --- |
| `resume_outline` | 四种场景的简历结构骨架 |
| `evaluation_report` | 六维评估报告 |
| `job_match_report` | JD 匹配报告 |
| `greeting_set` | 打招呼语模板集 |
| `cover_letter_set` | 求职信模板集 |
| `career_plan` | 职业规划路线 |
| `life_summary` | 经历梳理总结 |
| `translation_checklist` | 翻译核对清单 |

## 命令

- `pnpm --filter @snowflake/skills build`：从 Markdown 生成 `src/generated/catalog.ts`、`bodies/*.ts`、`templateBodies/*.ts` 与 `templates.ts`；改过 `references/`、`templates/` 或 SKILL.md 后必须执行，否则项目侧与上传包内容不一致。
- `pnpm --filter @snowflake/skills check`：跑一次生成并逐份比对产物与 Markdown，不一致直接失败，可用于提交前检查。
- `pnpm --filter @snowflake/skills package`：打包 `dist/resume-copilot.zip`，根目录为 `resume-copilot`，时间戳固定，内容不变时重复打包字节一致；同时写 `dist/skill-meta.json`（版本、文件数、字节数、sha256），并校验 front matter 版本与 SKILL.md 引用的 references / templates 是否都存在。
- `pnpm --filter @snowflake/skills sync:web`：手动把 zip 拷到 `apps/web/src/assets/skills/`，仅用于临时排查；站点已改为直接引用 `dist/`，正常流程不需要执行。
- 上传：把 `resume-copilot` 目录压缩为 zip（或直接选目录）上传到 WorkBuddy 技能库，无需构建。
- 站点下载包由 web 构建自动触发：`apps/web` 的 dev / build 脚本会先执行 `package`，页面把 `packages/skills/dist/resume-copilot.zip` 当作静态资源引用（地址带构建指纹），版本号由 `vite.config.ts` 读取 `dist/skill-meta.json` 后注入，下载弹窗直接展示。内容改动后执行 `build → check` 再提交即可，`dist/` 不入库。

## 新增技能

1. 在包根目录创建 `<skill-name>/SKILL.md`，按上面的 frontmatter 字段补全，`name` 与目录名保持一致。
2. 参考文件放 `references/`，每份写 frontmatter 并在 `SKILL.md` 索引中登记；模板放 `templates/` 并同样登记。
3. 执行构建命令，项目侧即可按 id 引用。
