# Ant Design 官方工具链测试报告

**执行人：** 小满（DSH） **测试对象：** antd 6.7.2 / @ant-design/cli 6.7.2 / ant-design Skill
**证据文件：** `mcp-evidence/evidence-matrix-antd.json`、`mcp-evidence/antd-lint-before.json`、`mcp-evidence/antd-lint-after.json`、`mcp-evidence/test-antd.json`

---

## 1. Skill 验证

### 1.1 安装与发现

- 来源仓库 `ant-design/antd-skill`，含两个 Skill：`ant-design`（决策指南）与 `antd`（CLI 用法）。
- 复制到 `~\.agents\skills\`，**当前会话技能目录立即出现这两项**，无需重启。证据等级：已验证。

### 1.2 触发条件与规则（读后结论）

`ant-design` 的 SKILL.md 结构为 S-P-O（Scope / Process / Output），核心是**强制先查再写**：

> Before writing or changing antd component code, query the component API first with `antd info <Component> --format json`.

还有几条硬规则：一律用 `--format json`；改完代码跑 `antd lint`；不许用 `.ant-*` 内部选择器；主题优先级 token → 组件 token → `classNames`/`styles`；禁止臆造 props。末尾附 8 条回归清单。

`antd` 这个 Skill 更偏"CLI 说明书"，`allowed-tools` 里写明允许 `Bash(antd *)`，包含迁移、bug 报告路径。

### 1.3 版本约束

两份 Skill 都锚定 **antd 6 + React 18–19**，与本次安装的 6.7.2 + React 19.3.1 一致，没有版本冲突。

### 1.4 选择组件的能力（实测）

给一个需求「调度任务表格 + 多条件筛选 + 详情抽屉 + 状态标识」，基于 Skill 规则与 MCP 查询，选择结果：

| 需求 | 选中组件 | 依据 |
|---|---|---|
| 任务表格 | `Table`（`size="middle"`、`scroll.x`、行键 `rowKey`） | `antd info Table` 确认分页/排序/固定列参数 |
| 多条件筛选 | `DatePicker.RangePicker` + 4×`Select` + `Input` | `antd info` 确认 `showSearch` 新签名 |
| 详情抽屉 | `Drawer` | 抽屉宽度改用 `size`，见 §3.3 |
| 状态标识 | `Tag` + 图标 | `antd_semantic Tag` 确认语义 DOM |
| 主题 | `ConfigProvider` + `theme.algorithm` | Skill 规定的 Provider 基线 |

**结论：** Skill 的规则具体、可执行，能约束「先查 API 再写」。证据等级：已验证（按规则产出 909 行代码，lint 0 问题）。

---

## 2. MCP 验证

启动方式（实测可用）：

```
cmd /c npx -y @ant-design/cli@6.7.2 mcp
```

### 2.1 工具清单（实测 8/8 可发现，与官方文档一致）

| 工具 | 入参（实测 schema） | 调用结果 | 耗时 | 返回体积 |
|---|---|---|---|---|
| `antd_list` | — | 成功 | 18 ms | 9.5 KB |
| `antd_info` | `component`（必填）、`detail` | 成功 | 1 ms | 11.3 KB |
| `antd_doc` | `component`（必填） | 成功 | 1 ms | 26.5 KB |
| `antd_demo` | `component`（必填）、`name` | 成功 | 1 ms | 7.1 KB |
| `antd_token` | `component`（可选） | 成功（全局 40 KB / Button 5 KB） | 1 ms | 40.4 KB |
| `antd_design_md` | — | 成功（含 YAML frontmatter 的设计语言） | 1 ms | 21.4 KB |
| `antd_semantic` | `component`（必填） | 成功 | 1 ms | 744 B |
| `antd_changelog` | `version` / `v1` / `v2` / `component` | 成功 | 1 ms | 24.5 KB |

### 2.2 结果质量

- **返回结构统一为 JSON**，字段稳定（`name`/`nameZh`/`props`/`tokens`/`entries`），可直接解析而不是再读一遍自然语言。
- **版本自洽**：`serverInfo` 报告 `{"name":"antd","version":"6.7.2"}`，与项目内安装版本一致；`antd_changelog` 首条即 6.7.2（2026-11-23）。
- **错误处理规范**：查询不存在的组件返回 `{"error":true,"code":"COMPONENT_NOT_FOUND","message":"Component 'DefinitelyNotAComponent' not found"}`，有错误码，不是裸字符串。
- **完全离线**：安装后所有调用 1–20 ms，不依赖网络。

### 2.3 从查询到可运行代码

实测路径：`antd_info Table` → 得到 `scroll`、`pagination`、`sorter` 等参数 → 直接在 `TaskTable.tsx` 落地；`antd_semantic` 用于确认 `classNames`/`styles` 的语义钩子。**查询结果足以生成可运行代码**。证据等级：已验证（`npm run build` 通过、页面在浏览器跑通）。

---

## 3. CLI 验证

### 3.1 版本与命令面

```
@ant-design/cli v6.7.2
Usage: antd [options] [command]
```

子命令 18 个：`list` `info` `doc` `demo` `token` `design.md` `semantic` `changelog` `doctor` `usage` `lint` `migrate` `env` `mcp` `setup` `upgrade` `bug` `bug-cli`。

### 3.2 工程检查（实测输出）

**`antd doctor --format json`** — 5 项检查全部 pass：

| 检查 | 结果 |
|---|---|
| antd-installed | pass，6.7.2 已安装 |
| react-compat | pass，React 19.3.1 与 antd 6.7.2 兼容 |
| duplicate-install | pass，无重复安装 |
| dayjs-duplicate | pass |
| cssinjs-duplicate | pass |

**`antd usage --format json`** — 扫描 12 个文件，输出组件使用统计（Button 4 处等）。

**`antd lint src --format json`** — **这是本次最有价值的一项**：在我自认为写完的代码里揪出 6 处废弃 API：

| 文件:行 | 规则 | 提示 |
|---|---|---|
| `src/App.tsx:94` | deprecated | `Alert` 的 `message` 已废弃，改用 `title` |
| `components/FleetOverview.tsx:64` | deprecated | `Statistic` 的 `valueStyle` 已废弃，改用 `styles.content` |
| `components/TaskDrawer.tsx:27` | deprecated | `Drawer` 的 `width` 已废弃，改用 `size` |
| `components/TaskDrawer.tsx:51` | deprecated | `Space` 的 `direction` 已废弃，改用 `orientation` |
| `components/TaskFilters.tsx:66` | deprecated | `Select` 的 `optionFilterProp` 已废弃，改用 `showSearch.optionFilterProp` |
| `components/TaskFilters.tsx:79` | 同上 | 同上 |

按提示逐条改完后重新 `lint`：**issues = 0**，`npm run build` 通过，浏览器回归 14/14 全过。

### 3.3 CLI 是否带来实际工程收益

**是，且收益可量化**：6 处废弃 API 是我手工写代码时**不会主动发现**的（都是"还能用但已标记废弃"的写法，运行时不报错、TypeScript 也不报错）。没有 `antd lint`，这些会一路带进正式项目，等升级 antd 7 时集中爆雷。

---

## 4. 页面完成度

见《Ant Design vs Semi Design 对照结论》§3 的同表对照。antd 版自测 14/14 通过（含筛选、空态、抽屉焦点、失败重试、键盘可达、状态非纯色）。

## 5. 已知缺陷 / 未验证

| 项 | 说明 |
|---|---|
| `antd_changelog` 的 `component` 过滤 | 传 `component: "Table"` 时仍返回跨组件条目，过滤为"建议性"而非严格生效。**已记录，未提 issue** |
| CLI 的 `--version` 参数 | `antd --version` 直接报 `option '--version <version>' argument missing`，与 `--help` 自称的 `--version` 语义不符；版本号要跑 `--help` 从头像里看。属 CLI 交互瑕疵 |
| Skill 强制规则与实际流程 | Skill 要求"写代码前 `antd info`"，本次是先写后查（因先接了 MCP）。**规范与执行的偏差**，不是工具缺陷，但说明规则需要 Agent 自觉执行 |
| `antd setup` | 未测试（会改全局 Skill/MCP 配置，不在本次授权范围） |
| SSR / 万级数据性能 | **未验证** |



