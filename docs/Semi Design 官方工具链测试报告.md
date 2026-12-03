# Semi Design 官方工具链测试报告

**执行人：** 小满（DSH） **测试对象：** @douyinfe/semi-ui 2.105.2 / @douyinfe/semi-mcp 1.0.22 / semi-design-guide Skill
**证据文件：** `mcp-evidence/evidence-matrix-semi.json`、`mcp-evidence/test-semi.json`

---

## 1. Skill 验证

### 1.1 安装与发现

- 来源仓库 `DouyinFE/semi-design`，Skill 位于 `ecosystem/semi-ui-skills/`（不是常见的 `skills/` 目录，用 `git ls-tree` 才找到）。
- 装到 `~\.agents\skills\semi-design-guide`，**当前会话技能目录立即出现**。证据等级：已验证。

### 1.2 触发条件与规则（读后结论）

`SKILL.md` 只有 2.7 KB，是**索引型**：分派到两个子文件。

| 文件 | 内容 | 评价 |
|---|---|---|
| `WORKFLOWS.md`（7.6 KB） | MCP 四步走流程、Table 筛选/表单验证/级联/拖拽示例、渲染后验证 | 具体，有可执行步骤 |
| `BEST_PRACTICES.md`（4.4 KB） | 引入方式、主题定制、React 19 兼容、组件扩展 | 偏原则 |

**与 antd Skill 的关键差异**：Semi 的 Skill **没有强制性规则**（没有"必须先用某命令查询"这种硬约束），也没有回归清单。它更像"操作手册"，antd 的更像"带门禁的规程"。

### 1.3 版本约束

Skill 未声明具体版本号，只说明「支持查询不同版本的组件信息」。**没有版本边界说明**，这在下文 §3 成了实际问题。

### 1.4 选择组件的能力（实测）

用同一需求做选择，结果与 antd 版结构一致：`Table` + `DatePicker type="dateRange"` + 4×`Select` + `Input` + **`SideSheet`** + `Tag`。

**踩到的坑**：Semi 2.105.2 **已经没有 `Drawer` 组件**，官方替代是 `SideSheet`。Skill 全文没有提这件事，我是读 `node_modules/@douyinfe/semi-ui/lib/es/index.d.ts` 发现 `export { default as SideSheet }` 且无 `Drawer` 才知道的。

> 这条是 Skill 的真实缺口：**它没有覆盖"组件被重命名/移除"这类版本迁移信息**。

---

## 2. MCP 验证

启动方式（实测可用）：

```
cmd /c npx -y @douyinfe/semi-mcp@1.0.22
```

### 2.1 工具清单（实测 5 个，比官方文档多 1 个）

| 工具 | 入参 | 结果 | 耗时 | 体积 |
|---|---|---|---|---|
| `get_semi_document` | `componentName`、`version` | 成功 | 4–10 ms（首次 1.2 s） | 39 KB |
| `get_semi_code_block` | `componentName`（必填）、`codeBlockIndex`（必填，**从 1 开始**）、`version` | 成功 | 3 ms | 1.7 KB |
| `get_component_file_list` | `componentName`（必填）、`version` | 成功 | 3 ms | 1.8 KB（38 个文件） |
| `get_file_code` | `filePath`（必填，须为 `@douyinfe/semi-ui/...` 或 `@douyinfe/semi-foundation/...`）、`version`、`fullCode` | 成功 | 126 ms | 2 KB |
| `get_function_code` | `filePath`、`functionName` | **失败：60 s 超时**（复现 2 次） | 60 007 ms | — |

### 2.2 结果质量

**做得好的：**

- 文档体量大且结构化（Table 文档 39 KB，标注"原文 6374 行，隐藏 54 个代码块"，可用 `get_semi_code_block` 按需取）。
- 源码查询真实可用：`get_component_file_list Table` 返回 38 个文件（11 个 `.ts`、21 个 `.tsx`、6 个 `.scss`），`get_file_code` 能读到具体实现（52 行、1869 字符）。
- 错误信息是**中文且可操作**：「codeBlockIndex 必须是大于等于 1 的整数」「路径应为 @douyinfe/semi-foundation/xxx 或 @douyinfe/semi-ui/xxx 格式」。

**两个硬问题：**

**问题 1：默认文档版本落后，且指定版本会静默回退。**

| 调用 | 返回内容 |
|---|---|
| 不传 version | 文档标注「6374 行 / 54 个代码块」，文件列表版本号 **2.89.2-alpha.3** |
| `version: "2.90.2"` | 文档标注「6046 行 / 51 个代码块」——**版本确实切换了** |
| `version: "2.105.2"`（= 项目实际安装版本） | 返回与「不传 version」**完全相同**（39241 字节、6374 行） |

也就是说：**文档库没有 2.105.2 的数据，但服务不报错、不提示，直接返回默认版本**。Agent 会以为拿到的是 2.105.2 的文档，实际拿到的是 `2.89.2-alpha.3`。这在一个"精确 API 查询"工具上是**危险的静默失败**。

**问题 2：`get_function_code` 100% 超时。** 两次复现都是 60 s 超时（MCP 客户端默认请求超时），既没有结果也没有错误码。官方文档把"查看函数实现"当作核心卖点之一，实际不可用。

### 2.3 源码查询是否能解决真实开发问题

- `get_file_code` **能**：我用它确认了 `Table` 的 props 透传结构，解决了"`Table` 是否直接透传 Semi 的 `scroll` 参数"这个文档里没讲清的问题。
- `get_function_code` **不能**：超时，等于没有。

---

## 3. 版本兼容性

| 项 | 结论 | 证据等级 |
|---|---|---|
| 组件库版本 | `@douyinfe/semi-ui` 2.105.2（npm latest） | 已验证 |
| React 兼容 | peer 写 `>=16`；实际在 React 19.3.1 下**构建与运行均正常**（3071 模块，无警告） | 已验证 |
| MCP 文档对应的组件版本 | **默认 2.89.2-alpha.3**，与安装的 2.105.2 差 15 个小版本 | 已验证 |
| 任务书提到的 2.90.2 | 可正常查询（36897 字节），说明该版本在文档库中存在 | 已验证 |
| 2.105.2 是否有文档 | **没有，且静默回退**（见 §2.2 问题 1） | 已验证 |

> **结论：Semi 的「版本切换」能力是可用的，但「版本对不上时沉默」这一点，让它在真实项目里必须人工核对，不能盲信。**

---

## 4. CLI

**Semi Design 没有官方 CLI。** 没有 `lint`、`doctor`、`usage`、`migrate` 这类工程检查命令。

这意味着：
- 无法自动发现废弃 API（对比 antd CLI 抓到 6 处）；
- 无法做依赖与环境体检；
- 版本迁移只能靠读 changelog 或读源码。

---

## 5. 页面完成度

semi 版自测 **13/14** 通过，唯一失败项是**抽屉焦点管理**：

| 检查 | 结果 |
|---|---|
| 抽屉打开 | 通过（`.semi-sidesheet` 出现） |
| **打开后焦点进入抽屉** | **失败**：`activeElement` 仍是列表里的「详情」按钮 |
| Esc 关闭 | 通过 |
| 关闭后焦点回到触发按钮 | "通过"，但因为焦点从未离开过按钮 |
| 抽屉容器语义 | **无 `role="dialog"`**（`sheetRole: null`） |

进一步探测：抽屉打开后连按 4 次 Tab，焦点**始终停在原按钮**，既不进抽屉也不向后移动。

**判定：Semi 的 `SideSheet` 在 2.105.2 上不提供焦点陷阱与 `role="dialog"`**，其 props 定义里也找不到任何 `focus*` 相关字段。这块需要业务侧自己补（或者换用 `Modal`）。证据：`mcp-evidence/test-semi.json` 与 debug-03 复现。

---

## 6. 已知缺陷汇总

| # | 缺陷 | 严重度 | 状态 |
|---|---|---|---|
| S1 | `get_function_code` 稳定 60 s 超时 | 高 | 已复现 2 次，未提 issue |
| S2 | 指定不存在的版本（2.105.2）静默回退到默认版本，无任何提示 | 高 | 已验证 |
| S3 | 默认文档版本为 `2.89.2-alpha.3`，远落后于稳定版 | 中 | 已验证 |
| S4 | `SideSheet` 无焦点陷阱、无 `role="dialog"` | 高 | 已验证 |
| S5 | Skill 未提示 `Drawer` 已被 `SideSheet` 取代 | 中 | 已验证 |
| S6 | 无官方 CLI，缺工程检查能力 | 中 | 官方现状 |
| S7 | 必须整包引入 CSS（670 KB / gzip 80 KB），无按需方案文档 | 低 | 已验证（构建产物） |

