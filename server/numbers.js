// Number helpers shared by the problem templates.

export const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (list) => list[r(0, list.length - 1)];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
export const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
export const choose = (n, k) => Math.round(fact(n) / (fact(k) * fact(n - k)));
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = (n) => String(n).replace(/./g, (c) => SUP[c]);
export const signed = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
export const neg = (n) => String(n).replace('-', '−');
export const ordinal = (n) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');

export function frac(n, d = 1) {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
}
export function showAnswer([n, d, k]) {
  const top = k ? `${neg(n).replace(/^(−?)1$/, '$1')}√${k}` : neg(n);
  return d === 1 ? top : `${top}/${d}`;
}
export const show = (n, d) => showAnswer(frac(n, d));

// Keep generating until the numbers satisfy a condition.
export function until(make, ok) {
  for (;;) {
    const v = make();
    if (ok(v)) return v;
  }
}

/** One kind of problem. `rating` is on the player scale; make() returns { text, answer, solution }. */
export const template = (id, topic, rating, make) => ({ id, kind: id, topic, rating, make });
