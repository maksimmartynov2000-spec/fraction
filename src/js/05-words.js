// ===================== Фразы Fractions =====================
// Только то, чего нет в других тренажёрах: уровни, темы, формулировки заданий, подпись заставки.
//   lv1–4, ls1–4 — уровень и пояснение; t1–15, d1–15 — тема и пояснение (номер — id темы из 10-gen.js);
//   ключ с «w» — тот же текст словами: берётся, когда в языке заданий умножение и деление — «·» и «:» («Дробь · целое» не прочесть).
//   q… , of, simplest, sample, splash — на языке заданий: формулировки учебников страны, спорное — в CLAUDE.md, «Языки».
(function (L) {
  'use strict';
  L.add('ru', {
    lead: 'Тренажёр по дробям: смешанные числа, сокращение, сложение и вычитание, умножение и деление',
    lv1: 'Запись дробей', ls1: 'Смешанные и неправильные дроби, сокращение, новый знаменатель',
    lv2: 'Сложение и вычитание', ls2: 'Одинаковые и разные знаменатели, смешанные числа',
    lv3: 'Умножение и деление', ls3: 'Дробь на целое и на дробь, деление, смешанные числа',
    lv4: 'Всё вместе', ls4: 'Доля от числа, порядок действий',
    t1: 'В смешанное число', d1: 'Неправильную дробь — в смешанное число',
    t2: 'В неправильную дробь', d2: 'Смешанное число — в неправильную дробь',
    t3: 'Сокращение', d3: 'Записать дробь в несократимом виде',
    t4: 'Новый знаменатель', d4: 'Найти пропущенное число в равных дробях',
    t5: 'Одинаковые знаменатели', d5: 'Сложение и вычитание',
    t6: 'Знаменатель кратен другому', d6: 'Один знаменатель делится на другой',
    t7: 'Разные знаменатели', d7: 'Приводим к общему знаменателю',
    t8: 'Смешанные числа', d8: 'Без перехода через единицу',
    t9: 'Смешанные числа: займ и перенос', d9: 'Занимаем единицу у целой части или переносим в неё',
    t10: 'Дробь × целое', t10w: 'Дробь на целое', d10: 'Умножение дроби на целое число',
    t11: 'Дробь × дробь', t11w: 'Дробь на дробь', d11: 'Умножение с сокращением',
    t12: 'Деление', d12: 'Делим — значит умножаем на перевёрнутую',
    t13: 'Смешанные числа × и ÷', t13w: 'Смешанные числа: умножение и деление', d13: 'Сначала — в неправильные дроби',
    t14: 'Доля от числа', d14: 'Найти дробь от числа',
    t15: 'Порядок действий', d15: 'Сначала скобки, потом × и ÷, потом + и −', d15w: 'Сначала скобки, потом умножение и деление, потом сложение и вычитание',
    qMixed: 'Запишите в виде смешанного числа', qImproper: 'Запишите в виде неправильной дроби', qSimplify: 'Запишите в виде несократимой дроби', qMissing: 'Найдите пропущенное число',
    qWork: 'Вычислите', qOf: 'Найдите', of: '{a} от {n}', simplest: 'Ответ дайте в несократимом виде.', sample: '{q}:', splash: 'Сокращение\u00a0· Сложение\u00a0· Умножение\u00a0· Деление'
  });

  var gb = {
    lead: 'Practise fractions: mixed numbers, simplifying, adding and subtracting, multiplying and dividing',
    lv1: 'Writing fractions', ls1: 'Mixed numbers and improper fractions, simplifying, equivalent fractions',
    lv2: 'Adding and subtracting', ls2: 'Same and different denominators, mixed numbers',
    lv3: 'Multiplying and dividing', ls3: 'Fractions, whole numbers and mixed numbers',
    lv4: 'All together', ls4: 'Fractions of amounts, order of operations',
    t1: 'To a mixed number', d1: 'Improper fraction to mixed number',
    t2: 'To an improper fraction', d2: 'Mixed number to improper fraction',
    t3: 'Simplifying', d3: 'Write a fraction in its simplest form',
    t4: 'Equivalent fractions', d4: 'Find the missing number in equal fractions',
    t5: 'Same denominators', d5: 'Adding and subtracting',
    t6: 'One denominator is a multiple', d6: 'One denominator is a multiple of the other',
    t7: 'Different denominators', d7: 'Use a common denominator',
    t8: 'Mixed numbers', d8: 'No carrying or borrowing',
    t9: 'Mixed numbers: carry and borrow', d9: 'Carry a whole, or borrow one from the whole number',
    t10: 'Fraction × whole number', t10w: 'Fraction by whole number', d10: 'Multiplying a fraction by a whole number',
    t11: 'Fraction × fraction', t11w: 'Fraction by fraction', d11: 'Multiply and simplify',
    t12: 'Division', d12: 'To divide, multiply by the reciprocal',
    t13: 'Mixed numbers × and ÷', t13w: 'Multiplying and dividing mixed numbers', d13: 'Change to improper fractions first',
    t14: 'Fraction of an amount', d14: 'Find a fraction of a number',
    t15: 'Order of operations', d15: 'Brackets first, then × and ÷, then + and −', d15w: 'Brackets first, then multiply and divide, then add and subtract',
    qMixed: 'Write as a mixed number', qImproper: 'Write as an improper fraction', qSimplify: 'Write in its simplest form', qMissing: 'Find the missing number',
    qWork: 'Work out', qOf: 'Work out', of: '{a} of {n}', simplest: 'Give your answer in its simplest form.', sample: '{q}:', splash: 'Simplify · Add · Multiply · Divide'
  };
  L.add('en-GB', gb);
  L.add('en-US', gb);
  L.add('en-US', {
    lead: 'Practice fractions: mixed numbers, simplifying, adding and subtracting, multiplying and dividing',
    d3: 'Write a fraction in simplest form', t8: 'Mixed numbers', d8: 'No regrouping',
    t9: 'Mixed numbers with regrouping', d9: 'Regroup a whole as a fraction, or a fraction as a whole',
    ls4: 'Fractions of a number, order of operations', t14: 'Fraction of a number',
    d15: 'Parentheses first, then × and ÷, then + and −', d15w: 'Parentheses first, then multiply and divide, then add and subtract',
    qSimplify: 'Write in simplest form', qWork: 'Evaluate', qOf: 'Find', simplest: 'Write your answer in simplest form.'
  });

  L.add('de', {
    lead: 'Bruchrechnen üben: gemischte Zahlen, Kürzen, Addieren und Subtrahieren, Multiplizieren und Dividieren',
    lv1: 'Brüche schreiben', ls1: 'Gemischte Zahlen und unechte Brüche, Kürzen, Erweitern',
    lv2: 'Addieren und Subtrahieren', ls2: 'Gleiche und verschiedene Nenner, gemischte Zahlen',
    lv3: 'Multiplizieren und Dividieren', ls3: 'Brüche, natürliche Zahlen und gemischte Zahlen',
    lv4: 'Alles zusammen', ls4: 'Bruchteile von Zahlen, Rechenreihenfolge',
    t1: 'In eine gemischte Zahl', d1: 'Unechter Bruch → gemischte Zahl',
    t2: 'In einen unechten Bruch', d2: 'Gemischte Zahl → unechter Bruch',
    t3: 'Kürzen', d3: 'Einen Bruch vollständig kürzen',
    t4: 'Erweitern', d4: 'Die fehlende Zahl in gleichwertigen Brüchen finden',
    t5: 'Gleiche Nenner', d5: 'Addieren und Subtrahieren',
    t6: 'Ein Nenner ist Vielfaches', d6: 'Ein Nenner ist ein Vielfaches des anderen',
    t7: 'Verschiedene Nenner', d7: 'Brüche gleichnamig machen',
    t8: 'Gemischte Zahlen', d8: 'Ohne Übertrag',
    t9: 'Gemischte Zahlen mit Übertrag', d9: 'Ein Ganzes in einen Bruch umwandeln oder umgekehrt',
    t10: 'Bruch × ganze Zahl', t10w: 'Bruch mal natürliche Zahl', d10: 'Einen Bruch mit einer natürlichen Zahl multiplizieren',
    t11: 'Bruch × Bruch', t11w: 'Bruch mal Bruch', d11: 'Multiplizieren und kürzen',
    t12: 'Division', d12: 'Mit dem Kehrwert multiplizieren',
    t13: 'Gemischte Zahlen × und ÷', t13w: 'Gemischte Zahlen: mal und geteilt', d13: 'Zuerst in unechte Brüche umwandeln',
    t14: 'Bruchteil einer Zahl', d14: 'Den Bruchteil einer Zahl berechnen',
    t15: 'Rechenreihenfolge', d15: 'Zuerst Klammern, dann × und ÷, dann + und −', d15w: 'Klammern zuerst, dann Punkt- vor Strichrechnung',
    qMixed: 'Schreibe als gemischte Zahl', qImproper: 'Schreibe als unechten Bruch', qSimplify: 'Kürze vollständig', qMissing: 'Bestimme die fehlende Zahl',
    qWork: 'Berechne', qOf: 'Berechne', of: '{a} von {n}', simplest: 'Gib das Ergebnis vollständig gekürzt an.', sample: '{q}:', splash: 'Kürzen\u00a0· Addieren\u00a0· Multiplizieren\u00a0· Dividieren'
  });

  L.add('fr', {
    lead: 'Entraîne-toi sur les fractions : nombres mixtes, simplification, addition et soustraction, multiplication et division',
    lv1: 'Écrire des fractions', ls1: 'Nombres mixtes, simplification, fractions égales',
    lv2: 'Addition et soustraction', ls2: 'Même dénominateur ou non, nombres mixtes',
    lv3: 'Multiplication et division', ls3: 'Fractions, nombres entiers et nombres mixtes',
    lv4: 'Tout ensemble', ls4: 'Fraction d’un nombre, priorités opératoires',
    t1: 'En nombre mixte', d1: 'Une fraction supérieure à 1 : un entier et une fraction',
    t2: 'En une seule fraction', d2: 'D’un nombre mixte à une seule fraction',
    t3: 'Simplification', d3: 'Écrire une fraction sous forme irréductible',
    t4: 'Fractions égales', d4: 'Trouver le nombre qui manque',
    t5: 'Même dénominateur', d5: 'Addition et soustraction',
    t6: 'Un dénominateur multiple de l’autre', d6: 'Un seul dénominateur à changer',
    t7: 'Dénominateurs différents', d7: 'Mettre au même dénominateur',
    t8: 'Nombres mixtes', d8: 'Sans retenue',
    t9: 'Nombres mixtes avec retenue', d9: 'Transformer une unité en fraction, ou l’inverse',
    t10: 'Fraction × entier', t10w: 'Fraction par un entier', d10: 'Multiplier une fraction par un nombre entier',
    t11: 'Fraction × fraction', t11w: 'Fraction par une fraction', d11: 'Multiplier et simplifier',
    t12: 'Division', d12: 'Diviser, c’est multiplier par l’inverse',
    t13: 'Nombres mixtes : × et ÷', t13w: 'Multiplier et diviser des nombres mixtes', d13: 'D’abord, écrire une seule fraction',
    t14: 'Fraction d’un nombre', d14: 'Calculer une fraction d’un nombre',
    t15: 'Priorités opératoires', d15: 'D’abord les parenthèses, puis × et ÷, puis + et −', d15w: 'D’abord les parenthèses, puis multiplications et divisions, puis additions et soustractions',
    qMixed: 'Écris sous la forme d’un nombre mixte', qImproper: 'Écris sous la forme d’une seule fraction', qSimplify: 'Écris sous forme irréductible', qMissing: 'Trouve le nombre manquant',
    qWork: 'Calcule', qOf: 'Calcule', of: '{a} de {n}', simplest: 'Donne le résultat sous forme irréductible.', sample: '{q} :', splash: 'Simplifier\u00a0· Additionner\u00a0· Multiplier\u00a0· Diviser'
  });

  L.add('es', {
    lead: 'Practica las fracciones: números mixtos, simplificación, suma y resta, multiplicación y división',
    lv1: 'Escribir fracciones', ls1: 'Números mixtos y fracciones impropias, simplificación, fracciones equivalentes',
    lv2: 'Suma y resta', ls2: 'Igual y distinto denominador, números mixtos',
    lv3: 'Multiplicación y división', ls3: 'Fracciones, números naturales y números mixtos',
    lv4: 'Todo junto', ls4: 'Fracción de un número, operaciones combinadas',
    t1: 'A número mixto', d1: 'De fracción impropia a número mixto',
    t2: 'A fracción impropia', d2: 'De número mixto a fracción impropia',
    t3: 'Simplificación', d3: 'Hallar la fracción irreducible',
    t4: 'Fracciones equivalentes', d4: 'Hallar el número que falta',
    t5: 'Igual denominador', d5: 'Suma y resta',
    t6: 'Un denominador es múltiplo', d6: 'Un denominador es múltiplo del otro',
    t7: 'Distinto denominador', d7: 'Reducir a común denominador',
    t8: 'Números mixtos', d8: 'Sin llevar',
    t9: 'Números mixtos: llevando', d9: 'Cambiar una unidad por una fracción, o al revés',
    t10: 'Fracción × número', t10w: 'Fracción por un número', d10: 'Multiplicar una fracción por un número natural',
    t11: 'Fracción × fracción', t11w: 'Fracción por fracción', d11: 'Multiplicar y simplificar',
    t12: 'División', d12: 'Dividir es multiplicar por la fracción inversa',
    t13: 'Números mixtos: × y ÷', t13w: 'Multiplicar y dividir números mixtos', d13: 'Primero, pasar a fracciones impropias',
    t14: 'Fracción de un número', d14: 'Calcular una fracción de un número',
    t15: 'Operaciones combinadas', d15: 'Primero los paréntesis, luego × y ÷, luego + y −', d15w: 'Primero los paréntesis, luego multiplicaciones y divisiones, luego sumas y restas',
    qMixed: 'Escribe en forma de número mixto', qImproper: 'Escribe en forma de fracción impropia', qSimplify: 'Halla la fracción irreducible', qMissing: 'Halla el número que falta',
    qWork: 'Calcula', qOf: 'Calcula', of: '{a} de {n}', simplest: 'Da el resultado como fracción irreducible o número mixto.', sample: '{q}:', splash: 'Simplificar\u00a0· Sumar\u00a0· Multiplicar\u00a0· Dividir'
  });

  L.add('zh', {
    lead: '分数练习：带分数、约分、加减法、乘除法',
    lv1: '分数的写法', ls1: '带分数和假分数、约分、分数的基本性质',
    lv2: '加法和减法', ls2: '同分母分数、异分母分数、带分数',
    lv3: '乘法和除法', ls3: '分数、整数和带分数',
    lv4: '综合练习', ls4: '求一个数的几分之几、混合运算',
    t1: '化成带分数', d1: '把假分数化成带分数',
    t2: '化成假分数', d2: '把带分数化成假分数',
    t3: '约分', d3: '把分数化成最简分数',
    t4: '分数的基本性质', d4: '在相等的分数中填上缺少的数',
    t5: '同分母分数', d5: '加法和减法',
    t6: '分母成倍数关系', d6: '一个分母是另一个分母的倍数',
    t7: '异分母分数', d7: '先通分，再计算',
    t8: '带分数', d8: '不进位、不退位',
    t9: '带分数：进位和退位', d9: '分数部分满 1 进位，不够减时从整数部分退 1',
    t10: '分数 × 整数', t10w: '分数乘整数', d10: '分数乘整数的计算',
    t11: '分数 × 分数', t11w: '分数乘分数', d11: '先约分，再相乘',
    t12: '分数除法', d12: '除以一个数，等于乘这个数的倒数',
    t13: '带分数的 × 和 ÷', t13w: '带分数的乘法和除法', d13: '先化成假分数',
    t14: '求一个数的几分之几', d14: '用乘法计算',
    t15: '混合运算', d15: '先算括号里的，再算 × 和 ÷，最后算 + 和 −', d15w: '先算括号里的，再算乘除，最后算加减',
    qMixed: '化成带分数', qImproper: '化成假分数', qSimplify: '化成最简分数', qMissing: '填上适当的数',
    qWork: '计算', qOf: '计算', of: '{n} 的 {a}', simplest: '结果写成最简分数或带分数。', sample: '{q}：', splash: '约分 · 加法 · 乘法 · 除法'
  });
})(window.L10N);
