# v1.1 自检截图（双行显示 / 无滚动条 / 像素级 macOS Basic）

被测：`feat/macos-calculator` 分支上 v1.1 修正提交；真实点击（ego-browser）产出。

| 文件 | 验证点 |
|---|---|
| 01-initial.png | 基础窗口/键位/配色（macOS Basic 像素级：灰显示区、橙运算符、三层灰阶） |
| 02-expression-live.png | 输入中实时表达式 `8888 + 8888 ÷ 88 − 88 ÷ 88` |
| 03-after-equals.png | 按 `=` 后表达式带「=」，结果 `8988`；表达式完整可见无滚动 |
| 04-precision.png | 不回退：`0.1 + 0.2 = 0.3`（表达式 `0.1 + 0.2 =`） |
| 05-mode-menu.png | 左下角模式菜单：Basic/Scientific 可选，Programmer/Converter/Math Notes 置灰 |
| 06-scientific.png | 科学模式布局（sin/cos/tan/ln/log/√/xʸ/n!/π/DEG） |
