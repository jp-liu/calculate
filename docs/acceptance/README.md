# 验收证据（阶段3 QA 验收 · PASS）

- 被测：`feat/macos-calculator @ 89caccc`
- 依据：《需求确认稿 v1.0》，A–G 全部通过，无 FAIL / BLOCKED
- 产出方式：QA Tester 在测试环境真实点击产出；研发收尾归档（不放入 src/ 或构建产物）

| 文件 | 验证点 |
|---|---|
| 01-basic-initial.png | 基本模式初始界面（苹果风格、无表达式行） |
| 02-precision-0.1+0.2.png | 精度 `0.1+0.2=0.3` |
| 03-precision-1div3x3.png | 精度 `1÷3×3=1`（内部精度不回写） |
| 04-error-div0.png | 除零错误态「错误」 |
| 05-percent-100+10%.png | 苹果百分号 `100+10%=110` |
| 06-operator-highlight.png | 运算符选中高亮 |
| 07-lastop-fix.png | lastOp 修复：`2+3=5` 后输 `7` 按 `=` 得 `7` |
| 08-font-autosize-16digits.png | 16 位输入字号自适应不裁切 |
| 09-scientific-mode.png | 科学模式布局 |
| 10-keyboard-result.png | 键盘求值结果 |
| 11-sci-domain-error.png | 科学域错误（√负 / log 非正等）→「错误」 |
| 12-final-basic.png | 收尾基本模式 |

> 说明：本机 ego-browser 原生 OS 键盘注入未达页面，F 组键盘以与真实 `keydown` 同构的页面事件派发验证；如需 OS 级实证，建议在真实浏览器手动敲几次复核。
