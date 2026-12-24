'use strict';
// ===================== Дроби: точный счёт и запись =====================
// Значение — несократимая дробь {n, d} (целые, d > 0): Q(6, 8) → {n: 3, d: 4}. Плавающей запятой нет.
// Запись — как число написано на экране: {w, n, d} — целая часть и дробь (n = 0 — целое число).
//   {w: 2, n: 3, d: 4} — 2¾, {w: 0, n: 11, d: 4} — 11/4, {w: 0, n: 6, d: 8} — 6/8 (несокращённая), {w: 5, n: 0, d: 1} — 5.
// Условие — дерево выражения (числа — записи): из него получаются и вид на экране (render), и значение (ev).
// Запись как в британских учебниках: «−», «×», «÷», дробь «столбиком», смешанное число — целое и дробь рядом.

const MINUS = '−';
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => (a / gcd(a, b)) * b;

// ---------- значения ----------
function Q(n, d) {
  if (d === undefined) d = 1;
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error('дробь ' + n + '/' + d);
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}
const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qMul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qEq = (a, b) => a.n === b.n && a.d === b.d;
const qLess = (a, b) => a.n * b.d < b.n * a.d;

// ---------- записи ----------
const W = (w, n, d) => (n ? { w, n, d } : { w, n: 0, d: 1 }); // смешанное число или целое
const Wf = (n, d) => ({ w: 0, n, d }); // дробь как есть (может быть неправильной или несокращённой)
const wVal = (x) => Q(x.w * x.d + x.n, x.d);
// несократимая запись значения: меньше 1 — дробь, больше 1 — смешанное число, целое — целое
function canon(q) {
  if (q.d === 1) return W(q.n, 0, 1);
  return W(Math.floor(q.n / q.d), q.n % q.d, q.d);
}
// как ученик записал бы n/d, выделив целую часть, но не сокращая: raw(14, 4) → 3 2/4
const raw = (n, d) => (n % d === 0 ? W(n / d, 0, 1) : W(Math.floor(n / d), n % d, d));
const simplest = (x) => x.n === 0 || (x.n < x.d && gcd(x.n, x.d) === 1);
const wKey = (x) => x.w + ' ' + x.n + '/' + x.d;

// ---------- вид на экране ----------
// дробь «столбиком»; в числитель или знаменатель можно поставить окошко BOX («Find the missing number»)
const BOX = '<span class="bx">?</span>';
const frH = (n, d) => '<span class="fr"><span class="nu">' + n + '</span><span class="de">' + d + '</span></span>';
function wH(x) {
  if (!x.n) return String(x.w);
  if (!x.w) return frH(x.n, x.d);
  return '<span class="mn">' + x.w + frH(x.n, x.d) + '</span>';
}
// текст записи для проверок и списка ошибок: 2¾ → «2 3/4», окошко → «?»
function plain(html) {
  return String(html).replace(/<span class="bx">[^<]*<\/span>/g, '?')
    .replace(/<span class="nu">([^<]*)<\/span><span class="de">([^<]*)<\/span>/g, '$1/$2')
    .replace(/(\d)<span class="fr">/g, '$1 ')
    .replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

// ---------- выражения ----------
const Nm = (x) => ({ k: 'q', x }); // число (запись)
const Fr = (n, d) => Nm(Wf(n, d)); // дробь
const Mx = (w, n, d) => Nm(W(w, n, d)); // смешанное или целое
const B = (op, a, b) => ({ k: 'b', op, a, b }); // op: '+', '-', '*', '/'
const Par = (a) => ({ k: 'par', a });
const OPH = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };

function render(n) {
  switch (n.k) {
    case 'q': return wH(n.x);
    case 'b': return render(n.a) + ' ' + OPH[n.op] + ' ' + render(n.b);
    case 'par': return '<span class="brk">(</span>' + render(n.a) + '<span class="brk">)</span>';
  }
  throw new Error('неизвестный узел');
}
// значение; mode 'lr' — ошибка ученика «слева направо, без порядка действий» (скобки считаются отдельно)
function ev(n, mode) {
  switch (n.k) {
    case 'q': return wVal(n.x);
    case 'par': return ev(n.a, mode);
    case 'b': {
      if (mode === 'lr') {
        const flat = [];
        const walk = (x) => { if (x.k === 'b') { walk(x.a); flat.push(x.op); walk(x.b); } else flat.push(x); };
        walk(n);
        let acc = ev(flat[0], mode);
        for (let i = 1; i < flat.length; i += 2) acc = op2(flat[i], acc, ev(flat[i + 1], mode));
        return acc;
      }
      return op2(n.op, ev(n.a, mode), ev(n.b, mode));
    }
  }
  throw new Error('неизвестный узел');
}
function op2(op, a, b) {
  if (op === '+') return qAdd(a, b);
  if (op === '-') return qSub(a, b);
  if (op === '*') return qMul(a, b);
  return qDiv(a, b);
}
// Значение той же записи, если скобок «не заметить»: (a + b) × c → a + b × c, c × (a + b) → c × a + b.
// Убрать узел par мало — дерево осталось бы прежним; запись раскладывается в строку и считается заново: сначала × и ÷, потом + и −.
function evNoPar(n) {
  const vals = [], ops = [];
  const walk = (x) => { if (x.k === 'par') walk(x.a); else if (x.k === 'b') { walk(x.a); ops.push(x.op); walk(x.b); } else vals.push(wVal(x.x)); };
  walk(n);
  for (const level of ['*/', '+-']) {
    for (let i = 0; i < ops.length;) {
      if (!level.includes(ops[i])) { i++; continue; }
      vals.splice(i, 2, op2(ops[i], vals[i], vals[i + 1])); ops.splice(i, 1);
    }
  }
  return vals[0];
}
