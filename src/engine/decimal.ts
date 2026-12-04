import Decimal from 'decimal.js';

// 全局精度：内部 40 位有效数字，四舍五入（ROUND_HALF_UP）。
// 四则运算全部走 Decimal，禁止 JS 原生 number 直接参与运算。
Decimal.set({
  precision: 40,
  rounding: Decimal.ROUND_HALF_UP,
});

// 高精度 π（100 位），实际取用时按 precision 舍入。
export const PI = new Decimal(
  '3.1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679',
);

export { Decimal };
