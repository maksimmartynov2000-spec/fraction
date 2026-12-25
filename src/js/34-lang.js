// ===================== Языки на этом устройстве =====================
// Язык интерфейса и язык заданий выбираются отдельно, выбор общий для устройства (не для профиля):
//   frc:langUi, frc:langTask — выбранные языки; frc:setup — 'new' → 'done' (экраны первого запуска пройдены).
// Тренажёр без языков (APP.langs = false в 29-app.js): всё по-русски, задания — English (UK), ключей не заводим, выбора нет.
// U(ключ) — фраза на языке интерфейса, T(ключ) — на языке заданий, RU(ключ) — всегда по-русски (отчёт для репетитора).
//
// Задание внутри приложения всегда записано одинаково, как в версии 6: «Work out», «×», «÷», « of ». В таком виде оно лежит
// в хранилище и в appScreen, его же проверяет tests/gen.js. На язык заданий переводится только показ: taskQ, taskX, taskX2.
const LANG = (() => {
  if (!APP.langs) return { device: 'ru', first: false, ui: 'ru', task: 'en-GB', choose() {}, save() {}, done() {} };
  const L = window.L10N, nav = typeof navigator === 'undefined' ? {} : navigator;
  const dev = L.detect(nav.languages && nav.languages.length ? nav.languages : [nav.language || '']);
  let setup = store.get('setup', null);
  if (setup === null) {
    // До версии 7 этих ключей не было. Есть любой другой ключ приложения или страница открылась после обновления в фоне —
    // человек уже занимался: интерфейс русский, задания English (UK), экранов первого запуска нет.
    // Проверяется до заставки: она сама пишет ключи.
    let old = false;
    try { for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i).startsWith(APP.key)) old = true; } catch (e) { /* нет хранилища */ }
    if (old || window.appUpdated) { setup = 'done'; store.set('langUi', 'ru'); store.set('langTask', 'en-GB'); } else setup = 'new';
    store.set('setup', setup);
  }
  const saved = (k) => { const id = store.get(k, null); return L.has(id) ? id : dev; };
  const S = {
    device: dev, first: setup !== 'done', ui: saved('langUi'), task: saved('langTask'),
    choose(which, id) { S[which] = id; if (!S.first) S.save(); },
    save() { store.set('langUi', S.ui); store.set('langTask', S.task); },
    done() { S.first = false; S.save(); store.set('setup', 'done'); },
  };
  return S;
})();

const sayIn = (ui, task, key, p) => window.L10N.say(ui, task, key, Object.assign({ app: APP.name, code: CODE_PREFIX, m: MASTER_N }, p));
const U = (key, p) => sayIn(LANG.ui, LANG.task, key, p);
const T = (key, p) => sayIn(LANG.task, LANG.task, key, p);
const RU = (key, p) => sayIn('ru', 'en-GB', key, p);
const taskLang = () => window.L10N.html(LANG.task);

// ---------- уровни и темы ----------
// знаки в названиях — те же, что в заданиях; «·» и «:» в тексте не прочесть — тогда словами (ключ с «w»)
const signKey = (key, task) => (window.L10N.rules[task].mul !== '×' && window.L10N.dict.ru[key + 'w'] !== undefined ? key + 'w' : key);
const topicName = (id) => U(signKey('t' + id, LANG.task));
const topicSub = (id) => U(signKey('d' + id, LANG.task));
const topicRu = (id) => RU('t' + id);
const levelTitle = (lv) => U('levelLine', { n: lv, t: U('lv' + lv) });

// ---------- задание на языке заданий ----------
const TASK_Q = { 'Work out': 'qWork', 'Write as a mixed number': 'qMixed', 'Write as an improper fraction': 'qImproper', 'Write in its simplest form': 'qSimplify', 'Find the missing number': 'qMissing' };
function taskQ(q, x) {
  const key = q === 'Work out' && / of /.test(x || '') ? 'qOf' : TASK_Q[q];
  return key ? T(key) : q; // незнакомое (задание сохранила другая версия) — как есть
}
function taskX(x) {
  const r = window.L10N.rules[LANG.task], of = String(x).split(' of ');
  if (of.length === 2) return T('of', { a: of[0], n: of[1] });
  return String(x).replace(/ × /g, ' ' + r.mul + ' ').replace(/ ÷ /g, ' ' + r.div + ' ');
}
const taskX2 = (x2) => (x2 === SIMPLE ? T('simplest') : x2);

// ---------- даты и проценты ----------
const dateText = (d, opt) => new Date(d).toLocaleString(LANG.ui === 'ru' ? 'ru-RU' : window.L10N.html(LANG.ui), opt);
const whenText = (ms) => dateText(ms, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const pctText = (a, b) => U('pct', { n: pct(a, b) });
const sentences = (...a) => a.filter(Boolean).join(LANG.ui === 'zh' ? '' : ' ');
