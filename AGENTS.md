# AGENTS.md（Codex / 通用编码 Agent 规范）

本文件是本仓库的**权威工程约定**，任何 AI 编码 Agent（Codex、Claude Code 等）与人类开发者都必须遵守。

## 项目简介
- 名称：calculate
- 类型：纯前端计算器（Vite + React + TypeScript + Tailwind CSS 工程）
- 计算引擎：`src/engine`（基于 decimal.js，内部精度 40 位，四则运算全程使用 Decimal）
- 目标：苹果桌面（macOS）计算器风格，计算精确，支持 基本 / 科学 两种计算模式切换

## 项目结构
- `src/engine/`：纯计算引擎（`decimal.ts` / `types.ts` / `format.ts` / `evaluate.ts` / `calculator.ts`，含 `__tests__/`）
- `src/components/`：UI（`Calculator` / `Display` / `ModeBar` / `Keypad` / `Key`）
- `src/hooks/useCalculator.ts`：状态机 reducer 接入
- `docs/acceptance/`：v1.0 QA 验收证据截图与索引
- `docs/acceptance-v11/`、`docs/acceptance-v12/`：v1.1 双行显示、v1.2 视觉重做（含参照图并排对照）真机截图
- 配置：`vite.config.ts` / `tsconfig.json` / `tailwind.config.js` / `postcss.config.js` / `package.json`

## 分支规范（团队统一规则）

**核心模型**：一个需求 = 一条需求开发分支（base）。需求确认后第一步就为它建一条开发分支并 push 远端；该需求下的实现、缺陷修复、文档全部基于这条 base 迁出 worktree 开发，做完都合并回这条 base；新需求 = 新开发分支，绝不复用旧 base。

- 主分支：`main`（**受保护，Agent 禁止直接 push、禁止自合并 PR**）
- 需求开发分支（base）：`feat/<需求>`，从 `main` 拉出；本需求 `feat/macos-calculator`（苹果桌面风格精确计算器）所有任务从它迁出 worktree、做完合回它
- **集成分支：`develop`**。项目没有 develop 就**从 main 创建一个**；**CI 构建期间把当前需求分支 `feat/<需求>` 合并进 `develop` 后再构建**（develop 是集成/构建用的集成分支，不作为需求开发 base）
- 任务 worktree 分支：`hifox-agent/<agent>/<任务号>`，只用于向 base 合并，不长期保留、不单独推远端
- 发布：人类基于当前需求 base 拉 `release/<版本>` → PR → `main` 上线 → 打 tag
- type 取值：feat / fix / refactor / perf / docs / test / style / chore / ci / hotfix / release

## 快捷指令
- **开发**：`npm install` 安装依赖，`npm run dev` 启动本地开发服务。
- **构建**：`npm run build`（`tsc --noEmit` 类型检查 + `vite build` 产出 `dist/`）。
- **测试**：`npm test`（vitest 运行 `src/**/*.test.ts`）。
- **上线**：基于当前需求 base 分支创建 `release/vX.Y.Z` 上线分支并 push 远端（只建分支）。
- **PR**：把当前分支 PR 到主分支 main（受本文件约束）。
- **发布**：把当前 release 分支 PR 到主分支（正式上线）。
- **CI 构建**：把 `feat/<需求>` 合并进 `develop`（无 develop 则先 `git checkout -b develop origin/main` 建），在 develop 上构建。

## 提交规范
- 遵循 Conventional Commits：`<type>(<scope>): <描述>`
- 例：`feat(calc): 增加科学计算器模式切换`

## 运行与验证
- 安装依赖：`npm install`
- 本地开发：`npm run dev`
- 构建：`npm run build`（类型检查 + 构建，输出 `dist/`）
- 单元测试：`npm test`（覆盖精度断言、百分号语义、错误态、显示与交互边界）
- 计算逻辑必须与 UI 分离：`src/engine` 为纯逻辑，可独立单测

## 代码风格
- TypeScript + React 函数组件 + Hooks；Tailwind CSS 编写样式
- 四则运算与函数计算一律走 decimal.js 的 Decimal，**禁止用 JS 原生 number 直接参与运算**；仅显示层做舍入
- 不引入 UI 组件库 / 图标库，苹果风格手写实现
- 纯前端、无后端、无数据持久化

## 给 Agent 的说明
- 改动前先读本文件、`src/engine` 与 `src/components`
- 计算相关改动必须补充/运行 `src/engine/__tests__` 单测，并保持 `npm run build`、`npm test` 全绿
- 不要修改本文件的分支/提交规范部分，除非人类明确要求
- 本需求（苹果桌面风格精确计算器 v2）已交付 `develop`；后续需求另起 `feat/<需求>` 分支
