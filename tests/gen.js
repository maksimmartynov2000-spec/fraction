// Проверка заданий: каждая тема, тысячи случайных заданий. Ответ пересчитывается независимо от генератора:
// запись условия (как её видит ученик: «2 3/4 + 1/2», «3/4 = ?/20», «3/5 of 40») разбирается заново своим разборщиком
// с порядком действий (скобки, × и ÷ раньше + и −) и считается точно (целые числа, без плавающей запятой). Проверяется:
//   ровно один верный вариант, он равен пересчитанному ответу и записан в несократимом виде
//   (больше 1 — смешанным числом; в теме «в неправильную дробь» — несократимой неправильной дробью);
//   остальные варианты — другие числа; исключение — один несокращённый верный ответ (типичная потеря балла);
//   тот же ответ неправильной дробью среди вариантов не появляется; записи не повторяются;
//   формулировки как на экзамене; знаменатели в условии до 20 (в сокращении и новом знаменателе — до 60),
//   целая часть смешанного числа до 10, знаменатель ответа до 60;
//   «Порядок действий»: неверные варианты — результаты ошибок ученика, ошибки пересчитываются здесь заново (slips).
// Запуск: node tests/gen.js [число заданий на тему, по умолчанию 3000]   --show — показать примеры
const { load } = require('./load');
const G = load();
const N = +(process.argv.filter((a) => /^\d+$/.test(a))[0] || 3000);
let fails = 0, total = 0;
const bad = (msg) => { fails++; if (fails <= 40) console.log('  ✗ ' + msg); };

// ---------- своя точная арифметика ----------
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const fr = (n, d) => { if (d === 0) throw new Error('деление на ноль'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return [n / g, d / g]; };
const add = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

// ---------- разбор записи ----------
// числа: «7», «3/4», «2 3/4» (целое, пробел, дробь); «?» — пропущенное число; «of» — умножение
function tokens(text) {
  const re = /\s*(?:(\d+) (\d+)\/(\d+)|(\d+|\?)\/(\d+|\?)|(\d+)|(of)|([+−×÷()=]))/y;
  const out = [];
  let m;
  re.lastIndex = 0;
  while (re.lastIndex < text.length && (m = re.exec(text))) {
    if (m[1]) out.push({ num: true, w: +m[1], n: +m[2], d: +m[3], txt: m[0].trim() });
    else if (m[4]) out.push({ num: true, w: 0, n: m[4] === '?' ? '?' : +m[4], d: m[5] === '?' ? '?' : +m[5], frac: true, txt: m[0].trim() });
    else if (m[6]) out.push({ num: true, w: +m[6], n: 0, d: 1, txt: m[0].trim() });
    else if (m[7]) out.push({ op: '×' });
    else out.push({ op: m[8] });
    if (!m[0].length) break;
  }
  if (re.lastIndex < text.trimEnd().length) throw new Error('непонятная запись «' + text + '» с ' + re.lastIndex);
  return out;
}
const valOf = (t) => fr(t.w * t.d + t.n, t.d);
function calc(text) {
  const ts = tokens(text);
  let i = 0;
  const err = (m) => { throw new Error(m + ' в «' + text + '»'); };
  function expr() {
    let v = term();
    while (ts[i] && (ts[i].op === '+' || ts[i].op === '−')) { const op = ts[i++].op; const b = term(); v = op === '+' ? add(v, b) : sub(v, b); }
    return v;
  }
  function term() {
    let v = prim();
    while (ts[i] && (ts[i].op === '×' || ts[i].op === '÷')) { const op = ts[i++].op; const b = prim(); v = op === '×' ? mul(v, b) : div(v, b); }
    return v;
  }
  function prim() {
    const t = ts[i++];
    if (!t) err('оборвано');
    if (t.op === '(') { const v = expr(); if (!ts[i] || ts[i++].op !== ')') err('нет «)»'); return v; }
    if (t.num && t.n !== '?' && t.d !== '?') return valOf(t);
    return err('непонятный знак');
  }
  const v = expr();
  if (i !== ts.length) err('лишнее');
  return v;
}
// «a/b = c/?» — найти пропущенное число
function missing(text) {
  const ts = tokens(text);
  if (ts.length !== 3 || ts[1].op !== '=' || !ts[0].frac || !ts[2].frac) throw new Error('не равенство дробей: ' + text);
  const [l, r] = ts[0].n === '?' || ts[0].d === '?' ? [ts[2], ts[0]] : [ts[0], ts[2]];
  if ([l.n, l.d].includes('?') || [r.n, r.d].filter((x) => x === '?').length !== 1) throw new Error('пропусков не один: ' + text);
  const v = fr(l.n, l.d);
  if (r.n === '?') { const n = (v[0] * r.d) / v[1]; if (!Number.isInteger(n)) throw new Error('не целое'); return { ans: n, dens: [l.d, r.d] }; }
  const d = (r.n * v[1]) / v[0]; if (!Number.isInteger(d)) throw new Error('не целое'); return { ans: d, dens: [l.d, d] };
}
// вариант ответа — запись числа
function optW(text) {
  let m;
  if ((m = text.match(/^(\d+)$/))) return { w: +m[1], n: 0, d: 1 };
  if ((m = text.match(/^(\d+)\/(\d+)$/))) return { w: 0, n: +m[1], d: +m[2] };
  if ((m = text.match(/^(\d+) (\d+)\/(\d+)$/))) return { w: +m[1], n: +m[2], d: +m[3] };
  return null;
}
const canonOk = (o) => (o.n === 0 ? o.w > 0 : o.n < o.d && gcd(o.n, o.d) === 1); // несократимый вид, больше 1 — смешанное

function checkText(t, where) {
  if (/undefined|NaN|null|object|Infinity/.test(t)) return where + ': мусор в записи «' + t + '»';
  if (/[+−×÷]\s*[+−×÷]/.test(t)) return where + ': два знака подряд «' + t + '»';
  if (/-/.test(t)) return where + ': дефис вместо минуса «' + t + '»';
  if (/\(\s*\)/.test(t)) return where + ': пустые скобки';
  if (/\d\.\d/.test(t)) return where + ': десятичная дробь «' + t + '»';
  if (/\/0\b|\b0\//.test(t)) return where + ': ноль в дроби «' + t + '»';
  return null;
}
const QTEXT = { 1: 'Write as a mixed number', 2: 'Write as an improper fraction', 3: 'Write in its simplest form', 4: 'Find the missing number' };

// ---------- «Порядок действий»: ошибки ученика, посчитанные заново по записи условия ----------
function slips(text) {
  const ts = tokens(text), out = [];
  const put = (why, f) => { try { const v = f(); if (v && v[0] > 0) out.push({ why, v: v.join('/') }); } catch (e) { /* такой ошибки здесь не сделать */ } };
  const DO = { '+': add, '−': sub, '×': mul, '÷': div };
  const nums = ts.filter((t) => t.num).map(valOf), ops = ts.filter((t) => t.op && !'()'.includes(t.op)).map((t) => t.op), par = ts[0].op === '(', right = !par && ts.some((t) => t.op === '(');
  const [p, q, r] = nums;
  const [a, b, o1, o2] = par ? [p, q, ops[0], ops[1]] : [q, r, ops[1], ops[0]]; // o1 — первое по порядку действие, o2 — второе
  const end = (v) => (par ? DO[o2](v, r) : DO[o2](p, v));
  const one = (op, x, y) => { // ошибки в одном действии
    const res = [], w = (why, f) => { try { const v = f(); if (v && v[0] > 0) res.push([why, v]); } catch (e) { /* нет */ } };
    const L = (x[1] * y[1]) / gcd(x[1], y[1]);
    if (op === '×') { w('перевернули вторую дробь при умножении', () => div(x, y)); w('знаменатели сложили вместо умножения', () => fr(x[0] * y[0], x[1] + y[1])); w('при умножении привели к общему знаменателю и оставили его', () => fr((x[0] * L / x[1]) * (y[0] * L / y[1]), L)); }
    else if (op === '÷') { w('не перевернули дробь при делении', () => mul(x, y)); w('перевернули не ту дробь', () => div(y, x)); w('перевернули обе дроби', () => fr(x[1] * y[1], x[0] * y[0])); }
    else {
      const s = op === '+' ? 1 : -1, n = x[0] + s * y[0], d = x[1] + s * y[1];
      const name = op === '+' ? 'сложили' : 'вычли';
      if (d > 0) w(name + ' и числители, и знаменатели', () => fr(n, d));
      w('общий знаменатель нашли, числители не домножили', () => fr(n, L));
      w('перепутали + и −', () => (op === '+' ? sub(x, y) : add(x, y)));
    }
    return res;
  };
  const only = (o2 === '×' ? 'умножили' : 'разделили') + (o2 === '÷' && right ? ' только на первое число в скобках' : ' только первое число в скобках');
  if (par || right) put('не заметили скобок' + (right ? ' = ' + only : ''), () => calc(text.replace(/[()]/g, '')));
  else put('не тот порядок действий', () => DO[ops[1]](DO[ops[0]](p, q), r));
  if (par) put(only, () => DO[o1](DO[o2](p, r), q));
  for (const [why, v] of one(o1, a, b)) put(why, () => end(v));
  const mid = DO[o1](a, b);
  for (const [why, v] of par ? one(o2, mid, r) : one(o2, p, mid)) put(why, () => v);
  if (right && o2 === '×') put('умножили только второе число в скобках', () => DO[o1](q, mul(p, r)));
  if (right && o2 === '÷') put('разделили на каждое число в скобках отдельно', () => DO[o1](div(p, q), div(p, r)));
  put('остановились после первого действия', () => mid);
  return out;
}
const order = { n: 0, left: 0, right: 0, by: [0, 0, 0, 0, 0, 0], shown: [], pos: [0, 0, 0, 0, 0, 0] };
function verifyOrder(task, texts, right, show) {
  const vals = texts.map((t) => { const w = optW(t); return fr(w.w * w.d + w.n, w.d).join('/'); });
  const all = slips(G.plain(task.x)), R = right.join('/');
  if (vals.filter((v) => v === R).length !== 1) return bad('тема 15: верный ответ не один (в том числе несокращённый): ' + show());
  if (new Set(vals).size !== 6) return bad('тема 15: варианты равны: ' + show());
  // её нет, только если её ответ — громоздкая дробь (знаменатель больше 60) или он случайно верный
  if (all[0].why === 'не тот порядок действий' && +all[0].v.split('/')[1] <= 60 && !vals.includes(all[0].v)) return bad('тема 15: нет ошибки в порядке действий: ' + show());
  const xt = G.plain(task.x), br = xt.includes('(');
  if (br) {
    order[xt[0] === '(' ? 'left' : 'right']++;
    if (same(calc(xt.replace(/[()]/g, '')), right)) return bad('тема 15: скобки ничего не меняют: ' + show());
    const need = all.filter((x) => /не заметили скобок|только первое/.test(x.why));
    if (need.length !== (xt[0] === '(' ? 2 : 1) || need.some((x) => !vals.includes(x.v))) return bad('тема 15: нет ошибки «без скобок» или «только первое число»: ' + show());
  }
  // соседние числа — только если подходящих ошибок меньше пяти (знаменатель до 60 — без громоздких чисел)
  const fit = new Set(all.map((x) => x.v).filter((v) => v !== R && +v.split('/')[1] <= 60));
  const typical = vals.filter((v) => fit.has(v)).length;
  if (typical !== Math.min(5, fit.size)) return bad(`тема 15: типичных ошибок ${typical}, а можно ${Math.min(5, fit.size)}: ` + show());
  order.n++; order.by[typical]++; order.pos[task.opts.findIndex((x) => x.ok)]++;
  if (order.shown.length < 60) order.shown.push(G.plain(task.x) + '\n' + texts.map((t, k) => '     ' + t + ' — ' + (vals[k] === R ? 'ВЕРНО' : (all.find((x) => x.v === vals[k]) || { why: 'соседнее число' }).why)).join('\n'));
}

function verify(task, label, id) {
  const o = task.opts;
  if (!o || o.length !== 6) return bad(label + ': вариантов ' + (o && o.length));
  if (o.filter((x) => x.ok).length !== 1) return bad(label + ': верных вариантов ' + o.filter((x) => x.ok).length);
  const texts = o.map((x) => G.plain(x.h));
  if (new Set(texts).size !== 6) return bad(label + ': одинаковая запись вариантов');
  const xt = G.plain(task.x || '');
  const show = () => task.q + ' ' + xt + ' → ' + o.map((x, k) => (x.ok ? '[' : '') + texts[k] + (x.ok ? ']' : '')).join(' ; ');
  for (const h of [xt].concat(texts)) { const e = checkText(h, label); if (e) return bad(e + ' | ' + show()); }
  const want = QTEXT[id] || 'Work out';
  if (task.q !== want) return bad(label + ': формулировка «' + task.q + '»');
  const c = task.chk;
  try {
    // числа в условии
    const nums = tokens(xt).filter((t) => t.num);
    const maxD = id === 3 || id === 4 ? 60 : 20;
    for (const t of nums) {
      if (t.d !== '?' && t.d > maxD) return bad(label + ': знаменатель ' + t.d + ' больше ' + maxD + ': ' + show());
      if (t.n && t.w > 10) return bad(label + ': целая часть ' + t.w + ' больше 10: ' + show());
      if (!t.n && t.d === 1 && t.w > (id === 14 ? 200 : 12)) return bad(label + ': целое ' + t.w + ' слишком большое: ' + show());
      if (t.frac && t.n !== '?' && t.d !== '?' && id !== 3 && id !== 1 && t.n >= t.d) return bad(label + ': неправильная дробь в условии: ' + show());
      if (t.frac && t.n !== '?' && t.d !== '?' && ![1, 3, 4].includes(id) && gcd(t.n, t.d) !== 1) return bad(label + ': сократимая дробь в условии: ' + show());
    }
    if (c.t === 'int') {
      let right;
      if (id === 4) right = missing(xt).ans;
      else if (id === 14) { if (!/^\d+\/\d+ of \d+$/.test(xt)) return bad(label + ': запись доли ' + xt); const v = calc(xt); if (v[1] !== 1) return bad(label + ': доля не целая: ' + show()); right = v[0]; }
      else return bad(label + ': целый ответ в теме ' + id);
      if (task.x2) return bad(label + ': лишняя строка под условием');
      const vals = texts.map((t) => (/^\d+$/.test(t) ? +t : NaN));
      if (vals.some((v) => !(v > 0))) return bad(label + ': вариант не целое положительное: ' + show());
      o.forEach((x, k) => { if ((vals[k] === right) !== x.ok) throw new Error('верный вариант не тот (ответ ' + right + ')'); });
      total++; return;
    }
    if (c.t !== 'fr') return bad(label + ': неизвестный тип проверки ' + c.t);
    const right = calc(xt);
    if (right[0] <= 0) return bad(label + ': ответ не положительный: ' + show());
    if (right[1] > 60) return bad(label + ': знаменатель ответа ' + right[1] + ': ' + show());
    if (id === 1 && !(nums.length === 1 && nums[0].frac && nums[0].n > nums[0].d && gcd(nums[0].n, nums[0].d) === 1)) return bad(label + ': в условии не несократимая неправильная дробь: ' + show());
    if (id === 2 && !(nums.length === 1 && nums[0].w > 0 && nums[0].n > 0)) return bad(label + ': в условии не смешанное число: ' + show());
    if (id === 3 && !(nums.length === 1 && nums[0].frac && nums[0].n < nums[0].d && gcd(nums[0].n, nums[0].d) > 1)) return bad(label + ': в условии не сократимая дробь: ' + show());
    if (id >= 5 && task.x2 !== 'Give your answer in its simplest form.') return bad(label + ': нет «Give your answer in its simplest form»');
    if (id === 15 && !/[+−]/.test(xt) || id === 15 && !/[×÷]/.test(xt)) return bad(label + ': в порядке действий нет двух видов действий: ' + show());
    const ws = texts.map(optW);
    if (ws.some((x) => !x)) return bad(label + ': вариант не число: ' + show());
    let uns = 0;
    for (let k = 0; k < 6; k++) {
      const w = ws[k], v = fr(w.w * w.d + w.n, w.d), eq = same(v, right);
      if (c.form === 'imp') {
        if (w.w !== 0 || w.n <= w.d) return bad(label + ': вариант не неправильная дробь: ' + show());
        if (o[k].ok !== eq) throw new Error('верный вариант не тот');
        if (eq && gcd(w.n, w.d) !== 1) return bad(label + ': верный ответ сократимый: ' + show());
      } else {
        if (w.n && (w.n >= w.d || w.d < 2)) return bad(label + ': в варианте неправильная дробь: ' + show());
        if (o[k].ok) { if (!eq || !canonOk(w)) return bad(label + ': верный вариант не равен ответу или не в несократимом виде: ' + show()); }
        else if (eq) { if (canonOk(w)) return bad(label + ': верный ответ дважды: ' + show()); uns++; }
      }
    }
    if (uns > 1) return bad(label + ': несокращённых верных ответов ' + uns + ': ' + show());
    if (id === 15) verifyOrder(task, texts, right, show);
    const vals = ws.map((w) => fr(w.w * w.d + w.n, w.d).join('/'));
    if (new Set(vals).size < 6 - uns) return bad(label + ': два неверных варианта равны: ' + show());
  } catch (e) { return bad(label + ': ' + e.message + ' | ' + show()); }
  total++;
}

let seed = 1;
const examples = [];
for (const t of G.TOPICS) {
  const n0 = total;
  for (let i = 0; i < N; i++) {
    G.seedRnd(seed++);
    let task;
    try { task = G.genTask(t.id, null); } catch (e) { bad(`тема ${t.id}: ${e.message}`); continue; }
    verify(task, `тема ${t.id}`, t.id);
    if (i < 4) examples.push(`${t.id}. ${task.q}: ${G.plain(task.x || '')} → ${task.opts.map((x) => (x.ok ? '[' : '') + G.plain(x.h) + (x.ok ? ']' : '')).join(' ; ')}`);
  }
  console.log(`  тема ${String(t.id).padStart(2)} ${G.L10N.dict.ru['t' + t.id]}: ${total - n0} заданий`);
}
// разнообразие: в каждой теме мало повторов
for (const t of G.TOPICS) {
  const keys = new Set();
  G.seedRnd(777 + t.id);
  for (let i = 0; i < 200; i++) keys.add(G.genTask(t.id, null).key);
  if (keys.size < 100) bad(`тема ${t.id}: мало разных заданий (${keys.size} из 200)`);
}
// сам разборщик
const selfTest = [['1/2 + 1/3 × 3/4', [3, 4]], ['(2/3 − 1/2) × 6/5', [1, 5]], ['2 1/2 × 1 1/3', [10, 3]], ['3/4 ÷ 2/5', [15, 8]], ['4 1/6 − 1 2/3', [5, 2]], ['3/5 of 40', [24, 1]], ['6/5 × (2/3 − 1/2)', [1, 5]], ['3/4 ÷ (1/2 + 1/4)', [1, 1]], ['5 − 2 1/3', [8, 3]]];
for (const [e, v] of selfTest) if (!same(calc(e), v)) bad(`разборщик: ${e} = ${calc(e).join('/')}, а не ${v.join('/')}`);
if (missing('3/4 = ?/20').ans !== 15 || missing('15/20 = 3/?').ans !== 4 || missing('2/3 = 10/?').ans !== 15) bad('разборщик: пропущенное число');
// запись на экране: дробь «столбиком» читается как «n/d», смешанное — «w n/d»
if (G.plain(G.render({ k: 'b', op: '+', a: { k: 'q', x: { w: 2, n: 3, d: 4 } }, b: { k: 'q', x: { w: 0, n: 1, d: 2 } } })) !== '2 3/4 + 1/2') bad('запись смешанного числа');
// темы: номера не повторяются, у каждой — уровень
const ids = G.TOPICS.map((t) => t.id);
if (new Set(ids).size !== ids.length) bad('номера тем повторяются');
for (const t of G.TOPICS) if (!G.LV_IDS.includes(t.lv)) bad(`тема ${t.id}: уровень`);
if (process.argv.includes('--show')) console.log(examples.concat(order.shown).join('\n'));
if (order.n) {
  console.log(`  порядок действий: из пяти неверных вариантов типичные ошибки — ${order.by.map((x, k) => (x ? `${k}: ${(100 * x / order.n).toFixed(1)}%` : '')).filter(Boolean).join(', ')}`);
  const br = (order.left + order.right) / order.n, side = order.left / (order.left + order.right || 1);
  console.log(`  порядок действий: со скобками ${(100 * br).toFixed(1)}%, из них скобки слева ${(100 * side).toFixed(1)}%`);
  if (N >= 1000 && (br < 0.4 || br > 0.6)) bad(`тема 15: примеров со скобками ${(100 * br).toFixed(1)}%, а нужно 40–60%`);
  if (N >= 1000 && (side < 0.35 || side > 0.65)) bad(`тема 15: скобки слева — ${(100 * side).toFixed(1)}%`);
  if (N >= 1000 && Math.max(...order.pos) > 1.25 * Math.min(...order.pos)) bad('тема 15: место верного ответа не случайное: ' + order.pos.join(', '));
}
console.log(fails ? `\nНе прошло: ${fails} (проверено ${total})` : `\nВсё прошло: проверено ${total} заданий`);
process.exit(fails ? 1 : 0);
