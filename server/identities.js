// Templates for means and algebraic identities.
//
// Each one picks small hidden numbers or the answer first and works backwards
// to the question, so answers come out as whole numbers or simple fractions.
import { TOPICS } from '../shared/topics.js';
import { r, pick, gcd, frac, show, until, template } from './numbers.js';

const [PA, AL] = TOPICS;
const RATING = 1000;
const MAX = 10000; // largest whole-number answer
const M = (id, make) => template(id, PA, RATING, make);
const A = (id, make) => template(id, AL, RATING, make);

/** Two different whole numbers, a > b, meeting a condition. */
const two = (lo, hi, ok = () => true) => until(() => [r(lo, hi), r(lo, hi)], ([a, b]) => a > b && ok(a, b));
const simple = (n, d, most = 12) => frac(n, d)[1] <= most;
/** "240/36 = 20/3", or just "11/24" when it is already in lowest terms. */
const reduced = (n, d) => (gcd(n, d) === 1 && d !== 1 ? `${n}/${d}` : `${n}/${d} = ${show(n, d)}`);
const given = (s, p) => `If a + b = ${s} and ab = ${p}`;
const squares = (s, p) => `a² + b² = (a + b)² − 2ab = ${s * s} − ${2 * p} = ${s * s - 2 * p}.`;

const MEANS = [
  M('mean-parts', () => {
    const [k, j, p, q] = until(() => [r(3, 9), r(3, 9), r(12, 60), r(12, 60)], ([a, b, c, d]) => c !== d && (a * c + b * d) % (a + b) === 0);
    const n = k + j, total = k * p + j * q, m = total / n;
    return { text: `The mean of ${n} numbers is ${m}. The mean of the first ${k} is ${p}. What is the mean of the remaining ${j}?`, answer: frac(q),
      solution: `The total is ${n} × ${m} = ${total} and the first ${k} add to ${k} × ${p} = ${k * p}. The rest add to ${j * q}, and ${j * q} ÷ ${j} = ${q}.` };
  }),
  M('mean-combined', () => {
    const [a, b, p, q] = until(() => [r(8, 30), r(8, 30), r(60, 95), r(60, 95)], ([c, d, e, f]) => c !== d && e !== f && (c * e + d * f) % (c + d) === 0);
    const total = a * p + b * q;
    return { text: `A class of ${a} students has a mean score of ${p}. Another class of ${b} students has a mean score of ${q}. What is the combined mean?`, answer: frac(total, a + b),
      solution: `The totals are ${a * p} and ${b * q}. Together that is ${total} for ${a + b} students, and ${total} ÷ ${a + b} = ${total / (a + b)}.` };
  }),
  M('mean-change', () => {
    const n = r(5, 15), d = r(1, 4), right = r(11, 40), wrong = right + n * d, m = r(right + d, right + d + 25);
    return { text: `The mean of ${n} numbers was worked out as ${m}, but one number was recorded as ${wrong} instead of ${right}. What is the correct mean?`, answer: frac(m - d),
      solution: `The recorded total is ${n} × ${m} = ${n * m}. It is ${wrong} − ${right} = ${n * d} too high, so the correct total is ${n * m - n * d} and the mean is ${m - d}.` };
  }),
  M('mean-consecutive', () => {
    const n = pick([5, 7, 9, 11]), m = 2 * r(10, 40) + 1, big = m + n - 1;
    return { text: `${n} consecutive odd integers have a mean of ${m}. What is their sum minus the largest of them?`, answer: frac(n * m - big),
      solution: `The sum is ${n} × ${m} = ${n * m}. The middle integer is ${m}, so the largest is ${m} + ${n - 1} = ${big}, and ${n * m} − ${big} = ${n * m - big}.` };
  }),
  M('mean-count', () => {
    const n = r(5, 20), m = r(20, 70), d = r(1, 4), x = m + d * (n + 1);
    return { text: `The average of a list of numbers is ${m}. When ${x} is added to the list, the average becomes ${m + d}. How many numbers were in the original list?`, answer: frac(n),
      solution: `With n numbers at first, ${m}n + ${x} = ${m + d}(n + 1). So ${d === 1 ? '' : d}n = ${x - m - d} and n = ${n}.` };
  }),
  M('mean-relation', () => {
    const n = r(6, 10), [x, y, p] = until(() => [r(20, 70), r(20, 70), r(12, 40)], ([a, b, c]) => a > b && (a + b + c * (n - 2)) % n === 0);
    const total = x + y + p * (n - 2);
    return { text: `The mean of ${n} numbers is ${total / n}, and the mean of ${n - 2} of them is ${p}. The other two numbers differ by ${x - y}. What is the larger of those two?`, answer: frac(x),
      solution: `The other two add to ${n} × ${total / n} − ${n - 2} × ${p} = ${x + y}. They differ by ${x - y}, so the larger is (${x + y} + ${x - y}) ÷ 2 = ${x}.` };
  }),
  M('mean-overlap', () => {
    const [n, k] = pick([[6, 4], [7, 4], [8, 5], [9, 5], [7, 5]]), j = n + 1 - k;
    const [p, q, m] = until(() => [r(15, 50), r(15, 50), r(15, 50)], ([a, b, c]) => a !== b && k * a + j * b - n * c >= 5 && k * a + j * b - n * c <= 70);
    const x = k * p + j * q - n * m;
    return { text: `The mean of ${n} numbers in a row is ${m}. The mean of the first ${k} is ${p} and the mean of the last ${j} is ${q}. What is the number counted in both groups?`, answer: frac(x),
      solution: `The first ${k} total ${k * p} and the last ${j} total ${j * q}. Together they count one number twice, so it is ${k * p} + ${j * q} − ${n} × ${m} = ${x}.` };
  }),
];

const PAIRS = [
  A('sum-squares', () => {
    const [a, b] = two(2, 20), s = a + b, p = a * b;
    return { text: `${given(s, p)}, what is a² + b²?`, answer: frac(s * s - 2 * p), solution: squares(s, p) };
  }),
  A('find-product', () => {
    const [x, y] = two(2, 20), q = x * x + y * y, plus = pick([true, false]), s = plus ? x + y : x - y, twice = 2 * x * y;
    return { text: `If x ${plus ? '+' : '−'} y = ${s} and x² + y² = ${q}, what is xy?`, answer: frac(x * y),
      solution: plus ? `2xy = (x + y)² − (x² + y²) = ${s * s} − ${q} = ${twice}, so xy = ${x * y}.` : `2xy = (x² + y²) − (x − y)² = ${q} − ${s * s} = ${twice}, so xy = ${x * y}.` };
  }),
  A('sum-cubes', () => {
    const [a, b] = two(2, 16), s = a + b, p = a * b, v = a ** 3 + b ** 3;
    return { text: `${given(s, p)}, what is a³ + b³?`, answer: frac(v),
      solution: `a³ + b³ = (a + b)³ − 3ab(a + b) = ${s ** 3} − 3 × ${p} × ${s} = ${v}.` };
  }),
  A('diff-cubes', () => {
    const [a, b] = two(2, 20), d = a - b, p = a * b, v = a ** 3 - b ** 3;
    return { text: `If a − b = ${d} and ab = ${p}, what is a³ − b³?`, answer: frac(v),
      solution: `a³ − b³ = (a − b)³ + 3ab(a − b) = ${d ** 3} + 3 × ${p} × ${d} = ${v}.` };
  }),
  A('sum-fourths', () => {
    const [x, y] = two(1, 9), q = x * x + y * y, p = x * y, v = x ** 4 + y ** 4;
    return { text: `If x² + y² = ${q} and xy = ${p}, what is x⁴ + y⁴?`, answer: frac(v),
      solution: `x⁴ + y⁴ = (x² + y²)² − 2(xy)² = ${q * q} − ${2 * p * p} = ${v}.` };
  }),
  A('square-of-sum', () => {
    const [a, b] = two(2, 20), d = a - b, p = a * b, v = (a + b) ** 2;
    return { text: `If a − b = ${d} and ab = ${p}, what is (a + b)²?`, answer: frac(v),
      solution: `(a + b)² = (a − b)² + 4ab = ${d * d} + ${4 * p} = ${v}.` };
  }),
  A('sum-product', () => {
    const [a, b] = two(2, 15), s = a + b, p = a * b;
    return { text: `${given(s, p)}, what is a²b + ab²?`, answer: frac(p * s), solution: `Factor: a²b + ab² = ab(a + b) = ${p} × ${s} = ${p * s}.` };
  }),
  A('sum-product-3', () => {
    const [a, b] = two(2, 12, (x, y) => x * y * (x * x + y * y) <= MAX), s = a + b, p = a * b, q = a * a + b * b;
    return { text: `${given(s, p)}, what is a³b + ab³?`, answer: frac(p * q),
      solution: `Factor: a³b + ab³ = ab(a² + b²). ${squares(s, p)} So the answer is ${p} × ${q} = ${p * q}.` };
  }),
  A('sum-reciprocals', () => {
    const [a, b] = two(2, 24, (x, y) => simple(x + y, x * y)), s = a + b, p = a * b;
    return { text: `${given(s, p)}, what is 1/a + 1/b?`, answer: frac(s, p), solution: `Over a common denominator, 1/a + 1/b = (a + b)/(ab) = ${reduced(s, p)}.` };
  }),
  A('sum-ratios', () => {
    const [a, b] = two(2, 24, (x, y) => simple(x * x + y * y, x * y)), s = a + b, p = a * b, q = a * a + b * b;
    return { text: `${given(s, p)}, what is a/b + b/a?`, answer: frac(q, p), solution: `a/b + b/a = (a² + b²)/(ab). ${squares(s, p)} So the answer is ${reduced(q, p)}.` };
  }),
  A('square-diff-squared', () => {
    const [a, b] = two(2, 20, (x, y) => (x * x - y * y) ** 2 <= MAX), s = a + b, p = a * b, d2 = (a - b) ** 2;
    return { text: `${given(s, p)}, what is (a² − b²)²?`, answer: frac(s * s * d2),
      solution: `(a² − b²)² = (a + b)²(a − b)². Here (a − b)² = (a + b)² − 4ab = ${s * s} − ${4 * p} = ${d2}, so the answer is ${s * s} × ${d2} = ${s * s * d2}.` };
  }),
  A('product-from-cubes', () => {
    const [a, b] = two(2, 14), s = a + b, p = a * b, c = a ** 3 + b ** 3;
    return { text: `If a + b = ${s} and a³ + b³ = ${c}, what is ab?`, answer: frac(p),
      solution: `3ab(a + b) = (a + b)³ − (a³ + b³) = ${s ** 3} − ${c} = ${s ** 3 - c}, so ab = ${s ** 3 - c} ÷ ${3 * s} = ${p}.` };
  }),
  A('sum-high', () => {
    const [a, b] = two(1, 6), s = a + b, p = a * b, q = a * a + b * b, c = a ** 3 + b ** 3, v = a ** 5 + b ** 5;
    return { text: `${given(s, p)}, what is a⁵ + b⁵?`, answer: frac(v),
      solution: `a² + b² = ${s * s} − ${2 * p} = ${q} and a³ + b³ = ${s ** 3} − 3 × ${p} × ${s} = ${c}. Then a⁵ + b⁵ = (a² + b²)(a³ + b³) − (ab)²(a + b) = ${q} × ${c} − ${p * p} × ${s} = ${v}.` };
  }),
];

const EVALUATE = [
  A('square-diff', () => {
    const c = 50 * r(2, 25), k = r(2, 12), v = 4 * c * k;
    return { text: `Evaluate ${c + k}² − ${c - k}² without a calculator.`, answer: frac(v),
      solution: `Use a² − b² = (a − b)(a + b): ${2 * k} × ${2 * c} = ${v}.` };
  }),
  A('centred-products', () => {
    const c = 100 * r(2, 60), [j, i] = two(1, 9);
    return { text: `Evaluate ${c - i} × ${c + i} − ${c - j} × ${c + j} without a calculator.`, answer: frac(j * j - i * i),
      solution: `Both pairs are centred on ${c}: (${c}² − ${i * i}) − (${c}² − ${j * j}) = ${j * j} − ${i * i} = ${j * j - i * i}.` };
  }),
  A('square-ratio', () => {
    const c = r(1000, 9000), [j, i] = two(1, 9);
    return { text: `Evaluate (${c + i}² − ${c - i}²)/(${c + j}² − ${c - j}²) without a calculator.`, answer: frac(i, j),
      solution: `Factor each difference of squares: (${2 * i} × ${2 * c})/(${2 * j} × ${2 * c}). The factor ${2 * c} cancels, leaving ${reduced(2 * i, 2 * j)}.` };
  }),
];

// x + 1/x = t (plus) or x − 1/x = t, and the powers that follow from it.
function powersOf(t, plus) {
  const o = plus ? -1 : 1, s2 = t * t + 2 * o, s3 = t ** 3 + 3 * o * t, s4 = s2 * s2 - 2;
  const sign = plus ? '+' : '−', back = plus ? '−' : '+', undo = plus ? 'subtract' : 'add';
  return { sign, s2, s3, s4, s5: s2 * s3 - t, s6: s3 * s3 + (plus ? -2 : 2), s7: s3 * s4 + o * t,
    two: `Squaring gives x² + 1/x² = ${t * t} ${back} 2 = ${s2}.`,
    three: `Cubing gives x³ ${sign} 1/x³ = ${t ** 3} ${back} 3 × ${t} = ${s3}.`,
    four: `Squaring x² + 1/x² gives x⁴ + 1/x⁴ = ${s2}² − 2 = ${s4}.`, undo, back };
}

const RECIPROCALS = [
  A('recip-root', () => {
    const plus = pick([true, false]), t = plus ? r(3, 20) : r(1, 20), q = t * t + (plus ? -2 : 2), sign = plus ? '+' : '−';
    return { text: `If x > ${plus ? 0 : 1} and x² + 1/x² = ${q}, what is x ${sign} 1/x?`, answer: frac(t),
      solution: `(x ${sign} 1/x)² = ${q} ${sign} 2 = ${t * t}. It is positive, so x ${sign} 1/x = ${t}.` };
  }),
  A('recip-root4', () => {
    const plus = pick([true, false]), t = plus ? r(3, 12) : r(1, 12), q = t * t + (plus ? -2 : 2), sign = plus ? '+' : '−';
    return { text: `If x > ${plus ? 0 : 1} and x⁴ + 1/x⁴ = ${q * q - 2}, what is x ${sign} 1/x?`, answer: frac(t),
      solution: `(x² + 1/x²)² = ${q * q - 2} + 2 = ${q * q}, so x² + 1/x² = ${q}. Then (x ${sign} 1/x)² = ${q} ${sign} 2 = ${t * t}. It is positive, so x ${sign} 1/x = ${t}.` };
  }),
  A('recip-cube', () => {
    const t = r(2, 20), c = powersOf(t, false);
    return { text: `If x − 1/x = ${t}, what is x³ − 1/x³?`, answer: frac(c.s3), solution: c.three };
  }),
  A('recip-fourth', () => {
    if (pick([true, false])) {
      const k = until(() => r(5, 60), (v) => !Number.isInteger(Math.sqrt(v)) && ![4, 9, 25, 49].some((f) => v % f === 0));
      return { text: `If x + 1/x = √${k}, what is x⁴ + 1/x⁴?`, answer: frac((k - 2) ** 2 - 2),
        solution: `Squaring gives x² + 1/x² = ${k} − 2 = ${k - 2}. Squaring again gives x⁴ + 1/x⁴ = ${k - 2}² − 2 = ${(k - 2) ** 2 - 2}.` };
    }
    const plus = pick([true, false]), t = plus ? r(3, 10) : r(1, 9), c = powersOf(t, plus);
    return { text: `If x ${c.sign} 1/x = ${t}, what is x⁴ + 1/x⁴?`, answer: frac(c.s4), solution: `${c.two} ${c.four}` };
  }),
  A('recip-high', () => {
    const [n, t, plus] = until(() => [r(5, 7), r(1, 6), pick([true, false])], ([e, v, p]) => (!p || v > 2) && powersOf(v, p)[`s${e}`] <= MAX);
    const c = powersOf(t, plus), s = c.sign;
    if (n === 6) return { text: `If x ${s} 1/x = ${t}, what is x⁶ + 1/x⁶?`, answer: frac(c.s6), solution: `${c.three} Squaring that gives x⁶ + 1/x⁶ = ${c.s3}² ${c.back} 2 = ${c.s6}.` };
    if (n === 5) return { text: `If x ${s} 1/x = ${t}, what is x⁵ ${s} 1/x⁵?`, answer: frac(c.s5), solution: `${c.two} ${c.three} Multiply these and subtract x ${s} 1/x: ${c.s2} × ${c.s3} − ${t} = ${c.s5}.` };
    return { text: `If x ${s} 1/x = ${t}, what is x⁷ ${s} 1/x⁷?`, answer: frac(c.s7),
      solution: `${c.two} ${c.three} ${c.four} Multiply the third and fourth powers and ${c.undo} x ${s} 1/x: ${c.s3} × ${c.s4} ${c.back} ${t} = ${c.s7}.` };
  }),
];

export const MEANS_AND_IDENTITIES = [...MEANS, ...PAIRS, ...EVALUATE, ...RECIPROCALS];
