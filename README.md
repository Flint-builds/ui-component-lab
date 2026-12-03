# UI Component Lab · Ant Design vs Semi Design

同一份业务需求、同一份模拟数据，用 **Ant Design 6.7.2** 和 **Semi Design 2.105.2** 各实现一个调度管理后台，连同两套官方 Agent 工具链（Skill / MCP / CLI）一起做对照测试。

> 不是组件库的"审美评比"。想回答的是：**在真实项目里长期使用，哪一套的工程护栏更可靠。**

## 结论（先看这个）

**Ant Design.** 三条依据都能复现：

1. **官方 CLI 能抓看不见的错**——`antd lint` 在 909 行自认为写完的代码里揪出 6 处已废弃 API（`Alert.message`、`Statistic.valueStyle`、`Drawer.width`、`Space.direction`、`Select.optionFilterProp`×2）。这类问题运行时不报错、TypeScript 也不报错，只会等升级时炸。改完复跑：0 问题。
2. **官方 MCP 全离线且版本自洽**——8 个工具全部实调成功，1–20 ms，返回结构化 JSON，错误带 `code`；`serverInfo` 报 6.7.2 与安装版本一致。
3. **无障碍开箱可用**——`Drawer` 有 `role="dialog"`、自动移入焦点、Esc 后焦点回到触发按钮；Semi 的 `SideSheet` 三者都没有。

Semi 并非没有优势：它的 MCP 提供**源码查询**（`get_component_file_list` / `get_file_code`），antd 没有对应能力。但三处硬伤要还利息：

| 缺陷 | 实测 |
|---|---|
| `get_function_code` 稳定 60 s 超时 | 复现 2 次 |
| 指定 `version: 2.105.2` 静默回退到 2.89.2-alpha.3 | 不报错，Agent 会拿旧文档当新版用 |
| `SideSheet` 无 `role="dialog"`、无焦点陷阱 | 抽屉打开后 Tab 卡在原按钮 |

## 仓库结构

```
docs/                    五份测试报告
  Ant Design vs Semi Design 对照结论.md   ← 建议先读
  Ant Design 官方工具链测试报告.md
  Semi Design 官方工具链测试报告.md
  环境与版本盘点.md
  回滚说明与已知缺陷.md
packages/
  antd-dispatch-demo/     React 19 + Vite 6 + antd 6.7.2
  semi-dispatch-demo/     React 19 + Vite 6 + semi-ui 2.105.2
evidence/                MCP 探针脚本、原始返回、lint 前后对比、交互测试结果
screenshots/             两套实现的 3 视口 + 空态/抽屉/失败/深色
```

两个项目**共用一份字节级相同的模拟数据层**（`src/data/dispatch.ts`），所以视觉与行为差异只来自组件库本身。

## 跑起来

```bash
cd packages/antd-dispatch-demo && npm install && npm run dev
cd packages/semi-dispatch-demo && npm install && npm run dev
```

## 关于数据

全部为前端模拟：46 条调度任务、8 名司机、6 台车辆。**不连接任何生产系统、真实乘客或司机数据。**

## 复现证据

`evidence/` 里的两个探针脚本可以独立重跑：

```bash
node evidence/probe-matrix.mjs antd
node evidence/probe-matrix.mjs semi
```

它们会以 stdio 启动对应的官方 MCP 服务（`npx -y @ant-design/cli@6.7.2 mcp` / `npx -y @douyinfe/semi-mcp@1.0.22`），跑完整工具矩阵并把输入、耗时、返回体积、错误写进 JSON。

## 许可

本仓库内容为测试产物，代码可随意参考。第三方库版权归各自作者（antd / Semi Design 均为 MIT）。
