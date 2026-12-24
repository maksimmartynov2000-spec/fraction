// ===================== Генераторы заданий =====================
// Тема — тип задания одного уровня. Генератор возвращает задание:
//   { q: формулировка (по-английски), x: выражение (html), x2: строка под выражением,
//     opts: [6 вариантов {h, ok}], chk: данные для независимой проверки в tests/gen.js }
// Решения владельца (19.12.2026): только положительные дроби; знаменатели в условии до 20, целая часть смешанного числа до 10;
// ответ — в несократимом виде, больше 1 — смешанным числом (в условии: «Give your answer in its simplest form»);
// среди неверных вариантов бывает несокращённый верный ответ (так теряют балл на экзамене),
// но никогда — тот же ответ неправильной дробью. Неверные варианты — типичные ошибки, потом правдоподобные соседние.

// ---------- случайные числа ----------
let RND = Math.random;
function seedRnd(seed) { // mulberry32 — для тестов и для примеров в списке тем
  let a = seed >>> 0;
  RND = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ri = (a, b) => a + Math.floor(RND() * (b - a + 1));
const pick = (arr) => arr[Math.floor(RND() * arr.length)];
const chance = (p) => RND() < p;
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(RND() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const fail = (why) => { throw new Error(why); };

const MAXD = 20; // знаменатель в условии
const MAXW = 10; // целая часть смешанного числа в условии
const MAXAD = 60; // знаменатель ответа (после сокращения)
const SIMPLE = 'Give your answer in its simplest form.';

const dIn = () => (chance(0.75) ? ri(2, 12) : ri(13, MAXD)); // знаменатель: чаще до 12
function numFor(d) { for (;;) { const n = ri(1, d - 1); if (gcd(n, d) === 1) return n; } } // числитель несократимой правильной дроби
const prop = (d) => Q(numFor(d), d);
const fracPart = (q) => Q(q.n % q.d, q.d);
const ansOk = (q) => q.n > 0 && q.d <= MAXAD && q.n / q.d < 100;

// ---------- шесть вариантов-дробей ----------
// form: 'mix' — несократимый вид, больше 1 — смешанное число; 'imp' — неправильная дробь (тема «в неправильную дробь»).
// inOrder — брать ошибки в том порядке, в котором даны (сначала важные), а не вперемешку.
// cands — типичные ошибки: значения {n, d} или записи {w, n, d} (запись — как её написал бы ученик, может быть несокращённой).
function sixFr(correct, cands, form, inOrder) {
  form = form || 'mix';
  const right = form === 'imp' ? Wf(correct.n, correct.d) : canon(correct);
  const opts = [right], keys = new Set([wKey(right)]), vals = [correct];
  let uns = 0;
  const add = (c) => {
    if (opts.length >= 6 || !c) return;
    let x = c.w !== undefined ? c : form === 'imp' ? Wf(c.n, c.d) : canon(c);
    if (![x.w, x.n, x.d].every(Number.isInteger) || x.w < 0 || x.n < 0 || x.d < 1) return;
    if (form !== 'imp' && x.n >= x.d && x.n) x = canon(wVal(x)); // неправильная дробь — только в теме «в неправильную дробь»
    if (!x.n) x = W(x.w, 0, 1);
    if (!x.n && !x.w) return;
    if (form === 'imp' ? x.w || x.d < 2 || x.n <= x.d : x.n && (x.d < 2 || x.n >= x.d)) return;
    if (x.d > Math.max(MAXAD, correct.d) || x.w > 300 || x.n > 2000) return; // без громоздких чисел
    const k = wKey(x);
    if (keys.has(k)) return;
    const v = wVal(x);
    if (qEq(v, correct)) { if (form === 'imp' || simplest(x) || uns) return; uns++; } // несокращённый верный ответ — не больше одного
    else if (vals.some((y) => qEq(y, v))) return;
    else vals.push(v);
    keys.add(k); opts.push(x);
  };
  (inOrder ? cands : shuffle(cands)).forEach(add);
  for (let i = 0; opts.length < 6 && i < 500; i++) {
    const k = ri(1, 3) * pick([-1, 1]);
    if (form === 'imp') add(chance(0.6) ? Q(correct.n + k, correct.d) : Q(correct.n, correct.d + k));
    else if (correct.d === 1) add(chance(0.5) ? Q(correct.n + k) : qAdd(correct, Q(k, pick([2, 3, 4]))));
    else {
      const r = pick([0, 0, 0, 1, 2]);
      if (r === 0) add(qAdd(correct, Q(k, correct.d)));
      else if (r === 1) add(qAdd(correct, Q(Math.sign(k))));
      else if (correct.d + k >= 2) add(qAdd(Q(Math.floor(correct.n / correct.d)), Q(correct.n % correct.d, correct.d + k)));
    }
  }
  if (opts.length < 6) fail('не набралось шести вариантов');
  return shuffle(opts).map((x) => ({ h: wH(x), ok: x === right }));
}
// шесть вариантов-чисел (целые положительные)
function sixInt(correct, cands) {
  const vals = [correct];
  const add = (v) => { if (vals.length < 6 && Number.isInteger(v) && v > 0 && v <= 2000 && !vals.includes(v)) vals.push(v); };
  shuffle(cands).forEach(add);
  const step = correct > 30 ? 10 : 3;
  for (let i = 0; vals.length < 6 && i < 300; i++) add(correct + pick([-1, 1]) * ri(1, step));
  if (vals.length < 6) fail('не набралось шести вариантов');
  return shuffle(vals).map((v) => ({ h: String(v), v, ok: v === correct }));
}
// задание «Work out … Give your answer in its simplest form»
function workOut(node, cands, inOrder) {
  const v = ev(node);
  if (!ansOk(v)) fail('ответ не подходит');
  return { q: 'Work out', x: render(node), x2: SIMPLE, opts: sixFr(v, cands, 'mix', inOrder), chk: { t: 'fr', form: 'mix' } };
}
const DQ = (q) => Fr(q.n, q.d); // узел-дробь из значения

// =============== Уровень 1 · Запись дробей ===============

// ---------- 1. Неправильная дробь → смешанное число: 11/4 = 2 3/4 ----------
function genToMixed() {
  const d = dIn(), q = ri(1, MAXW), r = numFor(d), n = q * d + r;
  const cands = [W(q, d - r, d), W(q + 1, r, d), W(q - 1, r, d), W(r, q, d), W(q, r, n), W(q + 1, d - r, d), W(q, r + 1, d), W(q, r - 1, d)];
  return { q: 'Write as a mixed number', x: frH(n, d), opts: sixFr(Q(n, d), cands, 'mix'), chk: { t: 'fr', form: 'mix' } };
}

// ---------- 2. Смешанное число → неправильная дробь: 2 3/4 = 11/4 ----------
function genToImp() {
  const d = dIn(), w = ri(1, MAXW), n = numFor(d);
  const cands = [Wf(w * n + d, d), Wf(w + n, d), Wf(w * d, d), Wf(n * d + w, d), Wf(w * d - n, d), Wf(w * d + n, w * d), Wf(w * d + n + d, d)];
  return { q: 'Write as an improper fraction', x: wH(W(w, n, d)), opts: sixFr(Q(w * d + n, d), cands, 'imp'), chk: { t: 'fr', form: 'imp' } };
}

// ---------- 3. Сокращение: 12/18 = 2/3 ----------
const divisors = (n) => { const a = []; for (let i = 2; i < n; i++) if (n % i === 0) a.push(i); return a; };
function genSimplify() {
  for (let t = 0; t < 300; t++) {
    const b = ri(2, 12), a = numFor(b), g = pick([2, 3, 4, 4, 5, 6, 6, 8, 9, 10, 12]);
    const n = a * g, d = b * g;
    if (d > 60) continue;
    const cands = [];
    const part = divisors(g);
    if (part.length) { const h = pick(part); cands.push(Wf(n / h, d / h)); } // сократили не до конца
    for (const e of divisors(d)) if (e !== g && d / e > a) cands.push(Wf(a, d / e)); // числитель и знаменатель разделили на разные числа
    for (const e of divisors(n)) if (e !== g && n / e < b) cands.push(Wf(n / e, b));
    cands.push(Wf(a, b + 1), Wf(a + 1, b), Wf(n - g, d - g));
    return { q: 'Write in its simplest form', x: frH(n, d), opts: sixFr(Q(a, b), cands, 'mix'), chk: { t: 'fr', form: 'mix' } };
  }
  fail('не подобралось');
}

// ---------- 4. Новый знаменатель: 3/4 = ?/20 ----------
function genMissing() {
  for (let t = 0; t < 300; t++) {
    const b = ri(2, 12), a = numFor(b), k = ri(2, 10), N = a * k, D = b * k;
    if (D > 60) continue;
    const form = pick(['num', 'num', 'num', 'den', 'down', 'downN']);
    let x, ans, cands;
    if (form === 'num') { x = frH(a, b) + ' = ' + frH(BOX, D); ans = N; cands = [a + D - b, k, a * D, D - b, N + a, N - a]; }
    else if (form === 'den') { x = frH(a, b) + ' = ' + frH(N, BOX); ans = D; cands = [b + N - a, k, b * N, D + b, D - b, N + b]; }
    else if (form === 'down') { x = frH(N, D) + ' = ' + frH(a, BOX); ans = b; cands = [D - (N - a), k, D - k, b + 1, b - 1, a * k]; }
    else { x = frH(N, D) + ' = ' + frH(BOX, b); ans = a; cands = [N - (D - b), k, N - k, a + 1, a - 1, D / b === k ? b - 1 : 0]; }
    return { q: 'Find the missing number', x, opts: sixInt(ans, cands), chk: { t: 'int' } };
  }
  fail('не подобралось');
}

// =============== Уровень 2 · Сложение и вычитание ===============
const flip = (op) => (op === '+' ? '-' : '+');

// ---------- 5. Одинаковые знаменатели: 2/7 + 3/7, 5/9 − 2/9 ----------
function genSameDen() {
  for (let t = 0; t < 300; t++) {
    const d = ri(3, chance(0.75) ? 12 : MAXD), op = pick(['+', '+', '-']);
    const a = numFor(d), c = numFor(d);
    if (op === '-' && a <= c) continue;
    const s = op === '+' ? a + c : a - c;
    if (s % d === 0) continue;
    const cands = [raw(s, d), op === '+' ? Wf(a + c, 2 * d) : null, Q(op === '+' ? Math.abs(a - c) : a + c, d), Q(s, d + 1), Q(s + 1, d)];
    return workOut(B(op, Fr(a, d), Fr(c, d)), cands.filter(Boolean));
  }
  fail('не подобралось');
}

// ---------- 6. Один знаменатель кратен другому: 1/2 + 3/8, 5/6 − 1/3 ----------
function genMultDen() {
  for (let t = 0; t < 300; t++) {
    const b = ri(2, 10), k = pick([2, 2, 3, 3, 4, 5]), D = b * k;
    if (D > MAXD) continue;
    const p = prop(b), r = prop(D), op = pick(['+', '+', '-']);
    let [x, y] = chance(0.5) ? [p, r] : [r, p];
    if (op === '-' && !qLess(y, x)) [x, y] = [y, x];
    if (op === '-' && qEq(x, y)) continue;
    const node = B(op, DQ(x), DQ(y));
    const v = ev(node);
    if (!ansOk(v) || v.d === 1) continue;
    const big = (q) => (q.d === b ? q.n * k : q.n); // числитель над общим знаменателем D
    const sn = op === '+' ? big(x) + big(y) : big(x) - big(y);
    const cands = [
      raw(sn, D), // не сократили
      op === '+' ? Wf(x.n + y.n, x.d + y.d) : null, // сложили числители и знаменатели
      Q(Math.max(1, op === '+' ? x.n + y.n : x.n - y.n), D), // знаменатель поменяли, числитель — нет
      ev(B(flip(op), DQ(x), DQ(y))),
      Q(sn, D * 2),
    ];
    return workOut(node, cands.filter((c) => c && c.n > 0));
  }
  fail('не подобралось');
}

// ---------- 7. Разные знаменатели: 2/3 + 1/4, 3/4 − 2/5 ----------
function genDiffDen() {
  for (let t = 0; t < 300; t++) {
    const b = dIn(), d = chance(0.8) ? ri(2, 12) : dIn();
    if (b === d || b % d === 0 || d % b === 0 || lcm(b, d) > MAXAD) continue;
    const op = pick(['+', '+', '-']);
    let x = prop(b), y = prop(d);
    if (op === '-' && qLess(x, y)) [x, y] = [y, x];
    const node = B(op, DQ(x), DQ(y));
    const v = ev(node);
    if (!ansOk(v) || v.d === 1) continue;
    const P = x.d * y.d, sn = op === '+' ? x.n * y.d + y.n * x.d : x.n * y.d - y.n * x.d;
    const cands = [
      op === '+' ? Wf(x.n + y.n, x.d + y.d) : x.n > y.n && x.d > y.d ? Wf(x.n - y.n, x.d - y.d) : null, // числители и знаменатели отдельно
      Q(op === '+' ? x.n + y.n : Math.max(1, x.n - y.n), P), // знаменатели перемножили, числители — нет
      P !== lcm(b, d) ? raw(sn, P) : null, // общий знаменатель — произведение, не сократили
      ev(B(flip(op), DQ(x), DQ(y))),
      Q(op === '+' ? x.n * y.n + 1 : sn + 1, P),
    ];
    return workOut(node, cands.filter((c) => c && c.n > 0));
  }
  fail('не подобралось');
}

// пара знаменателей для смешанных чисел: одинаковые, кратные или разные (общий не больше 36)
function dPair() {
  for (;;) {
    const kind = pick(['same', 'mult', 'mult', 'diff']);
    const a = ri(2, 12);
    if (kind === 'same') return [a, a];
    if (kind === 'mult') { const b = a * pick([2, 3, 4]); if (b <= 12) return chance(0.5) ? [a, b] : [b, a]; continue; }
    const b = ri(2, 12);
    if (a !== b && a % b && b % a && lcm(a, b) <= 36) return [a, b];
  }
}
// дробные части в общем знаменателе: «как записал бы ученик»
function mixedParts(x, y) {
  const L = lcm(x.d, y.d);
  return { L, xn: x.n * (L / x.d), yn: y.n * (L / y.d) };
}

// ---------- 8. Смешанные числа без перехода через единицу: 3 2/3 + 1 1/4, 4 5/6 − 1 1/3 ----------
function genMixedEasy() {
  for (let t = 0; t < 400; t++) {
    const [d1, d2] = dPair(), op = pick(['+', '-']);
    const f1 = prop(d1), f2 = prop(d2);
    let w1 = ri(1, MAXW), w2 = ri(1, MAXW);
    const { L, xn, yn } = mixedParts(f1, f2);
    if (op === '+' ? xn + yn >= L : xn <= yn) continue;
    if (op === '-') { if (w1 === w2) continue; if (w1 < w2) [w1, w2] = [w2, w1]; }
    else if (w1 + w2 > 15) continue;
    const node = B(op, Mx(w1, f1.n, f1.d), Mx(w2, f2.n, f2.d));
    const v = ev(node);
    if (!ansOk(v) || v.d === 1) continue;
    const ws = op === '+' ? w1 + w2 : w1 - w2, fn = op === '+' ? xn + yn : xn - yn;
    const cands = [
      W(ws, fn, L), // не сократили
      op === '+' ? W(ws, f1.n + f2.n, f1.d + f2.d) : f1.d > f2.d && f1.n > f2.n ? W(ws, f1.n - f2.n, f1.d - f2.d) : null, // дроби — числители и знаменатели отдельно
      qAdd(v, Q(1)), ws > 1 ? qSub(v, Q(1)) : null,
      op === '-' ? qAdd(Q(ws), qAdd(Q(f1.n, f1.d), Q(f2.n, f2.d))) : null, // целые вычли, дроби сложили
    ];
    return workOut(node, cands.filter(Boolean));
  }
  fail('не подобралось');
}

// ---------- 9. Смешанные числа с переходом через единицу: 4 1/6 − 1 2/3, 2 3/4 + 1 1/2, 5 − 2 1/3 ----------
function genMixedCarry() {
  for (let t = 0; t < 400; t++) {
    const form = pick(['add', 'sub', 'sub', 'whole']);
    let node, cands = [];
    if (form === 'whole') { // 5 − 2 1/3: занимаем единицу у целого
      const d = ri(2, 12), f = prop(d), w1 = ri(2, MAXW), w2 = ri(1, w1 - 1);
      node = B('-', Mx(w1, 0, 1), Mx(w2, f.n, f.d));
      cands = [qAdd(Q(w1 - w2), f), W(w1 - w2, d - f.n, d), qAdd(Q(w1 - w2 - 1), f)];
    } else {
      const [d1, d2] = dPair(), f1 = prop(d1), f2 = prop(d2);
      let w1 = ri(1, MAXW), w2 = ri(1, MAXW);
      const { L, xn, yn } = mixedParts(f1, f2);
      if (form === 'add') {
        if (xn + yn <= L || w1 + w2 > 15) continue;
        node = B('+', Mx(w1, f1.n, f1.d), Mx(w2, f2.n, f2.d));
        const v = ev(node);
        cands = [qSub(v, Q(1)), // единицу из дробной части потеряли
          W(w1 + w2, xn + yn - L, L), // не сократили
          W(w1 + w2, f1.n + f2.n, f1.d + f2.d), qAdd(v, Q(1))];
      } else {
        if (xn >= yn) continue;
        if (w1 === w2) continue;
        if (w1 < w2) [w1, w2] = [w2, w1];
        node = B('-', Mx(w1, f1.n, f1.d), Mx(w2, f2.n, f2.d));
        const v = ev(node);
        cands = [W(w1 - w2, yn - xn, L), // из большей дроби вычли меньшую
          qAdd(v, Q(1)), // заняли единицу, но целую часть не уменьшили
          W(w1 - w2 - 1, xn + L - yn, L), // не сократили
          qAdd(Q(w1 - w2), Q(yn - xn, L))];
      }
    }
    const v = ev(node);
    if (!ansOk(v) || v.d === 1) continue;
    return workOut(node, cands.filter((c) => c && (c.w === undefined || c.w >= 0)));
  }
  fail('не подобралось');
}

// =============== Уровень 3 · Умножение и деление ===============

// ---------- 10. Дробь × целое: 3/4 × 8, 5 × 2/3 ----------
function genFracInt() {
  for (let t = 0; t < 300; t++) {
    const d = dIn(), p = prop(d), k = ri(2, 12);
    if (k % d === 0 && chance(0.6)) continue; // чаще ответ не целый
    const node = chance(0.6) ? B('*', DQ(p), Mx(k, 0, 1)) : B('*', Mx(k, 0, 1), DQ(p));
    const v = ev(node);
    if (!ansOk(v)) continue;
    const cands = [
      Wf(p.n * k, p.d * k), // умножили и числитель, и знаменатель
      Q(p.n, p.d * k), // умножили знаменатель
      raw(p.n * k, p.d), // не сократили
      Q(p.n + k, p.d), // прибавили
      qAdd(v, Q(1, p.d)),
    ];
    return workOut(node, cands);
  }
  fail('не подобралось');
}

// ---------- 11. Дробь × дробь: 2/3 × 9/10 ----------
function genFracFrac() {
  for (let t = 0; t < 300; t++) {
    const b = dIn(), d = dIn(), x = prop(b), y = prop(d);
    const canCancel = gcd(x.n, y.d) > 1 || gcd(y.n, x.d) > 1;
    if (!canCancel && chance(0.7)) continue;
    const node = B('*', DQ(x), DQ(y));
    const v = ev(node);
    if (!ansOk(v)) continue;
    const cands = [
      Wf(x.n * y.n, x.d * y.d), // перемножили, но не сократили
      Q(x.n * y.d, x.d * y.n), // «крест-накрест»
      Wf(x.n + y.n, x.d + y.d), // сложили
      Q(x.n * y.n, x.d + y.d),
      Q(x.n * y.n, lcm(x.d, y.d)),
    ];
    return workOut(node, cands);
  }
  fail('не подобралось');
}

// ---------- 12. Деление: 3/4 ÷ 2/5, 4/5 ÷ 2, 6 ÷ 3/4 ----------
function genDivide() {
  for (let t = 0; t < 300; t++) {
    const form = pick(['ff', 'ff', 'ff', 'fk', 'kf']);
    let node, cands;
    if (form === 'ff') {
      const x = prop(dIn()), y = prop(chance(0.8) ? ri(2, 12) : dIn());
      if (qEq(x, y)) continue;
      node = B('/', DQ(x), DQ(y));
      cands = [Q(x.n * y.n, x.d * y.d), // не перевернули
        Q(x.d * y.n, x.n * y.d), // перевернули первую
        Q(x.d * y.d, x.n * y.n), // перевернули обе
        raw(x.n * y.d, x.d * y.n), // не сократили
        Q(x.n * y.d, x.d * y.n + 1)];
    } else if (form === 'fk') {
      const x = prop(ri(2, 12)), k = ri(2, 9);
      node = B('/', DQ(x), Mx(k, 0, 1));
      cands = [Q(x.n * k, x.d), Q(x.d, x.n * k), Q(x.n, x.d + k), Wf(x.n, x.d * k)];
    } else {
      const x = prop(ri(2, 12)), k = ri(2, 10);
      node = B('/', Mx(k, 0, 1), DQ(x));
      cands = [Q(k * x.n, x.d), Q(x.n, k * x.d), raw(k * x.d, x.n), Q(k * x.d, x.n + 1)];
    }
    const v = ev(node);
    if (!ansOk(v) || v.n / v.d > 30) continue;
    return workOut(node, cands);
  }
  fail('не подобралось');
}

// ---------- 13. Смешанные числа: 2 1/2 × 1 1/3, 3 1/3 ÷ 1 1/4, 1 3/4 × 6 ----------
function genMixedMulDiv() {
  for (let t = 0; t < 400; t++) {
    const form = pick(['mm', 'mm', 'mk', 'dm', 'dm']);
    const d1 = ri(2, 10), f1 = prop(d1), w1 = ri(1, 5);
    const A = qAdd(Q(w1), f1);
    let node, cands;
    if (form === 'mk') {
      const k = ri(2, 9);
      node = chance(0.6) ? B('*', Mx(w1, f1.n, f1.d), Mx(k, 0, 1)) : B('*', Mx(k, 0, 1), Mx(w1, f1.n, f1.d));
      cands = [qAdd(Q(w1 * k), f1), // умножили только целую часть
        qAdd(Q(w1 * k), Q(f1.n * k, f1.d * k)), raw(A.n * k, A.d), qMul(Q(w1 + f1.n, f1.d), Q(k))];
    } else {
      const d2 = ri(2, 10), f2 = prop(d2), w2 = ri(1, 4), Bq = qAdd(Q(w2), f2);
      if (form === 'mm') {
        node = B('*', Mx(w1, f1.n, f1.d), Mx(w2, f2.n, f2.d));
        cands = [qAdd(Q(w1 * w2), qMul(f1, f2)), // целые на целые, дроби на дроби
          raw(A.n * Bq.n, A.d * Bq.d), qAdd(Q(w1 * w2), qAdd(f1, f2)), qMul(Q(w1 * f1.d + f1.n, f1.d), Q(w2 + f2.n, f2.d))];
      } else {
        if (qEq(A, Bq)) continue;
        node = B('/', Mx(w1, f1.n, f1.d), Mx(w2, f2.n, f2.d));
        cands = [qMul(A, Bq), // не перевернули
          qMul(Q(A.d, A.n), Bq), // перевернули первое
          raw(A.n * Bq.d, A.d * Bq.n), // не сократили
          w1 % w2 === 0 ? qAdd(Q(w1 / w2), qDiv(f1, f2)) : qDiv(qAdd(Q(w1), f1), Q(w2))];
      }
    }
    const v = ev(node);
    if (!ansOk(v) || v.d > 24 || v.n / v.d > 30) continue; // смешанные числа — без громоздких знаменателей в ответе
    return workOut(node, cands);
  }
  fail('не подобралось');
}

// =============== Уровень 4 · Всё вместе ===============

// ---------- 14. Доля от числа: 3/5 of 40 ----------
function genOfAmount() {
  for (let t = 0; t < 300; t++) {
    const b = chance(0.85) ? ri(2, 12) : ri(13, MAXD), a = numFor(b), m = ri(2, chance(0.7) ? 12 : 25), A = b * m;
    if (A > 200) continue;
    const cands = [m, A * a, A - a * m, a + m, A % a === 0 ? (A / a) * b : 0, a * m + m, A / b + a].filter((v) => v <= 3 * A);
    return { q: 'Work out', x: frH(a, b) + ' of ' + A, opts: sixInt(a * m, cands), chk: { t: 'int' } };
  }
  fail('не подобралось');
}

// ---------- 15. Порядок действий: 1/2 + 1/3 × 3/4, (2/3 − 1/2) × 6/5, 3/4 ÷ (1/2 + 1/4) ----------
// Решение владельца (24.12.2026): неверные варианты — результаты типичных ошибок, а не соседние числа (соседние — только если ошибок не хватило).
// Ошибки в одном действии: [обычные, послабее]
function opSlips(op, a, b) {
  const L = lcm(a.d, b.d), n = op === '+' ? a.n + b.n : a.n - b.n;
  if (op === '*') return [[qDiv(a, b), // перевернули вторую дробь, как при делении
    Q(a.n * b.n, a.d + b.d)], // знаменатели сложили
  [Q(a.n * (L / a.d) * b.n * (L / b.d), L)]]; // привели к общему знаменателю и оставили его: число выходит заметно большим
  if (op === '/') return [[qMul(a, b), // не перевернули
    qDiv(b, a)], // перевернули не ту дробь
  [Q(a.d * b.d, a.n * b.n)]]; // перевернули обе: тоже большое
  const d = op === '+' ? a.d + b.d : a.d - b.d;
  return [[n > 0 && d > 0 ? Q(n, d) : null, // числители и знаменатели отдельно
    n > 0 ? Q(n, L) : null], // общий знаменатель нашли, числители не домножили
  [op2(flip(op), a, b)]]; // перепутали + и −
}
// Ошибки в примере на два действия: сначала — must (порядок действий, скобки), потом — ошибка в одном из действий, в конце — те, что послабее
function orderSlips(node, must) {
  const left = node.a.k === 'par', inner = left ? node.a.a : node.b.k === 'par' ? node.b.a : node.b;
  const x = ev(left ? node.b : node.a), a = ev(inner.a), b = ev(inner.b), mid = ev(inner);
  const last = (v) => (v && v.n > 0 ? op2(node.op, left ? v : x, left ? x : v) : null);
  const one = opSlips(inner.op, a, b), two = opSlips(node.op, left ? mid : x, left ? x : mid);
  const usual = one[0].map(last).concat(two[0]);
  if (node.b.k === 'par') usual.push(node.op === '*' ? op2(inner.op, a, qMul(x, b)) : op2(inner.op, qDiv(x, a), qDiv(x, b))); // умножили только второе число; разделили на каждое число отдельно
  return must.concat(shuffle(usual), shuffle(one[1].map(last).concat(two[1], mid))).filter((v) => v && v.n > 0); // mid — остановились после первого действия
}
// Со скобками — половина примеров, скобки — и слева, и справа (решение владельца, 24.12.2026; до версии 6 они не появлялись вовсе).
function genOrder() {
  const f = () => DQ(prop(ri(2, 9)));
  const par = chance(0.5) ? pick(['(a+b)c', '(a-b)c', '(a+b)/c', 'c(a+b)', 'c(a-b)', 'c/(a+b)']) : '';
  for (let t = 0; t < 2000; t++) {
    let node;
    switch (par || pick(['a+bc', 'a-bc', 'a+b/c'])) {
      case 'a+bc': node = B('+', f(), B('*', f(), f())); break;
      case 'a-bc': node = B('-', f(), B('*', f(), f())); break;
      case 'a+b/c': node = B('+', f(), B('/', f(), f())); break;
      case '(a+b)c': node = B('*', Par(B('+', f(), f())), f()); break;
      case '(a-b)c': node = B('*', Par(B('-', f(), f())), f()); break;
      case '(a+b)/c': node = B('/', Par(B('+', f(), f())), f()); break;
      case 'c(a+b)': node = B('*', f(), Par(B('+', f(), f()))); break;
      case 'c(a-b)': node = B('*', f(), Par(B('-', f(), f()))); break;
      default: node = B('/', f(), Par(B('+', f(), f())));
    }
    const v = ev(node);
    if (!ansOk(v) || v.d > 40 || v.n / v.d > 10) continue;
    const must = [par ? evNoPar(node) : ev(node, 'lr')]; // не заметили скобок; считали слева направо
    // умножили (разделили) только первое число в скобках; если скобки справа, это то же самое, что не заметить их
    if (par && node.a.k === 'par') { const s = node.a.a; must.push(op2(s.op, op2(node.op, ev(s.a), ev(node.b)), ev(s.b))); }
    if (must.some((w) => qEq(w, v) || w.n <= 0)) continue; // скобки или порядок ничего не меняют
    if (par && (must.some((w) => w.d > MAXAD) || (must[1] && qEq(must[0], must[1])))) continue; // эти ошибки среди вариантов есть всегда
    return workOut(node, orderSlips(node, must), true);
  }
  fail('не подобралось');
}

// ---------- темы ----------
// id — постоянный номер (по нему в коде прогресса узнаётся тема): только дописывать, не менять.
const LEVELS = [
  { lv: 1, name: 'Уровень 1 · Запись дробей', sub: 'Смешанные и неправильные дроби, сокращение, новый знаменатель', en: 'Writing fractions' },
  { lv: 2, name: 'Уровень 2 · Сложение и вычитание', sub: 'Одинаковые и разные знаменатели, смешанные числа', en: 'Add and subtract' },
  { lv: 3, name: 'Уровень 3 · Умножение и деление', sub: 'Дробь на целое и на дробь, деление, смешанные числа', en: 'Multiply and divide' },
  { lv: 4, name: 'Уровень 4 · Всё вместе', sub: 'Доля от числа, порядок действий', en: 'Mixed problems' },
];
const LV_IDS = LEVELS.map((L) => L.lv);
const TOPICS = [
  { id: 1, lv: 1, t: 'В смешанное число', d: 'Неправильную дробь — в смешанное число', g: genToMixed },
  { id: 2, lv: 1, t: 'В неправильную дробь', d: 'Смешанное число — в неправильную дробь', g: genToImp },
  { id: 3, lv: 1, t: 'Сокращение', d: 'Записать дробь в несократимом виде', g: genSimplify },
  { id: 4, lv: 1, t: 'Новый знаменатель', d: 'Найти пропущенное число в равных дробях', g: genMissing },
  { id: 5, lv: 2, t: 'Одинаковые знаменатели', d: 'Сложение и вычитание', g: genSameDen },
  { id: 6, lv: 2, t: 'Знаменатель кратен другому', d: 'Один знаменатель делится на другой', g: genMultDen },
  { id: 7, lv: 2, t: 'Разные знаменатели', d: 'Приводим к общему знаменателю', g: genDiffDen },
  { id: 8, lv: 2, t: 'Смешанные числа', d: 'Без перехода через единицу', g: genMixedEasy },
  { id: 9, lv: 2, t: 'Смешанные числа: займ и перенос', d: 'Занимаем единицу у целой части или переносим в неё', g: genMixedCarry },
  { id: 10, lv: 3, t: 'Дробь × целое', d: 'Умножение дроби на целое число', g: genFracInt },
  { id: 11, lv: 3, t: 'Дробь × дробь', d: 'Умножение с сокращением', g: genFracFrac },
  { id: 12, lv: 3, t: 'Деление', d: 'Делим — значит умножаем на перевёрнутую', g: genDivide },
  { id: 13, lv: 3, t: 'Смешанные числа × и ÷', d: 'Сначала — в неправильные дроби', g: genMixedMulDiv },
  { id: 14, lv: 4, t: 'Доля от числа', d: 'Найти дробь от числа', g: genOfAmount },
  { id: 15, lv: 4, t: 'Порядок действий', d: 'Сначала скобки, потом × и ÷, потом + и −', g: genOrder },
];
const TOPIC = {}; TOPICS.forEach((t) => { TOPIC[t.id] = t; });

// одно задание по теме; recent — ключи последних заданий, чтобы не повторяться
function genTask(topicId, recent) {
  const topic = TOPIC[topicId];
  let task = null;
  for (let i = 0; i < 40; i++) {
    try { task = topic.g(); } catch (e) { if (i === 39) throw e; continue; }
    task.key = task.q + '|' + task.x;
    if (!recent || !recent.includes(task.key)) break;
  }
  task.topic = topicId;
  task.wide = task.opts.some((x) => plain(x.h).length > 12);
  return task;
}
