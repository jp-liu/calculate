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
├── docs/acceptance/           # QA 验收证据截图与索引
├── vite.config.ts / tsconfig.json / tailwind.config.js / postcss.config.js
└── package.json
```

## 验收证据
阶段3 QA 在测试环境对照《需求确认稿 v1.0》验收 **PASS**（A–G 无 FAIL / BLOCKED），截图与索引见 [`docs/acceptance/`](docs/acceptance/README.md)。被测提交 `feat/macos-calculator @ 89caccc`。
