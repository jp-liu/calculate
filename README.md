# calculate

苹果桌面（macOS）计算器风格的精确计算器，工程化为 Vite + React + TypeScript + Tailwind CSS。

## 技术栈
- Vite + React + TypeScript
- Tailwind CSS（手写苹果风格 UI，不引入 UI/图标库）
- decimal.js 做高精度十进制运算（内部精度 40 位，四则运算全程使用 Decimal，禁止 JS number 参与运算）

## 运行
```bash
npm install      # 安装依赖
npm run dev      # 本地开发
npm run build    # 类型检查 + 生产构建（输出 dist/）
npm run preview  # 预览构建产物
```

## 测试
```bash
npm test         # vitest，覆盖精度/百分号/错误态/显示/交互边界
```

## 功能
- 基本 / 科学 两种计算模式切换（切换保留当前计算状态）
- 苹果上下文百分号语义：100×10%=10、100+10%=110、100−10%=90、100÷10%=1000、独立 10%=0.1
- 运算符优先级、连续等号、正负号、退格（⌫）、AC、错误态锁定
- 科学模式：sin/cos/tan、log/ln、√、x^y、n!、π、DEG/RAD
- 键盘支持：数字/运算符、Enter＝＝、Esc=AC、Backspace=⌫、%=百分号
- 显示最多 12 位有效数字（仅显示层舍入，不回写内部值）；超大数转科学计数
- 双行显示：上方灰色表达式行 + 下方大号结果，支持多步优先级连续输入；按 = 后保留完整表达式（带「=」）并显示结果；任何情况无横向滚动条
- 视觉：深色圆角卡片 + 圆形按钮（iOS 风格），橙色运算符；右上 BASIC/SCIENTIFIC、左下「模式」菜单、左上 AC/⌫ 切换（有输入显示 ⌫ 可退格、空闲显示 AC 可清空；键盘 Esc/Backspace 亦可用）

## 精度示例（显示值）
- `0.1 + 0.2 = 0.3`
- `1.005 × 100 = 100.5`
- `1 ÷ 3 × 3 = 1`
- `2 ÷ 3 = 0.666666666667`

## 项目结构
```
calculate/
├── index.html                 # Vite 入口
├── src/
│   ├── main.tsx               # React 挂载
│   ├── App.tsx
│   ├── index.css              # Tailwind 指令
│   ├── engine/                # 纯计算引擎（可独立单测）
│   │   ├── decimal.ts         # decimal.js 配置（precision=40 / HALF_UP）与 π
│   │   ├── types.ts
│   │   ├── format.ts          # 12 位有效数字显示格式化
│   │   ├── evaluate.ts        # 优先级求值（全程 Decimal）
│   │   ├── calculator.ts      # 计算器状态机 reducer
│   │   └── __tests__/engine.test.ts
│   ├── hooks/useCalculator.ts
│   └── components/            # Calculator / Display / ModeBar / Keypad / Key
├── docs/acceptance/           # v1.0 QA 验收证据截图与索引
├── docs/acceptance-v11/       # v1.1 双行显示自检截图
├── docs/acceptance-v12/       # v1.2 视觉重做真机截图 + 参照图并排对照
├── vite.config.ts / tsconfig.json / tailwind.config.js / postcss.config.js
└── package.json
```

## 验收证据
- v1.0：阶段3 QA 对照《需求确认稿 v1.0》验收 **PASS**（A–G 无 FAIL/BLOCKED），截图见 [`docs/acceptance/`](docs/acceptance/README.md)，被测 `@89caccc`。
- v1.1：双行表达式 + 去滚动条，功能复验 PASS，截图见 [`docs/acceptance-v11/`](docs/acceptance-v11/README.md)。
- v1.2：视觉重做对齐参照图（深色圆角卡片/圆形按钮/橙运算符/右上 BASIC/左下模式/左上 AC⌫），独立评审 PASS，真机截图与参照图并排见 [`docs/acceptance-v12/`](docs/acceptance-v12/README.md)。
