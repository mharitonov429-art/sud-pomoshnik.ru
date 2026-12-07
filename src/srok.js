// Калькулятор срока по ГПК: отсчёт со следующего дня, нерабочие дни в срок не включаются (ч. 3 ст. 107 ГПК РФ).
(function (root) {
  var FIX = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,23],[2,8],[4,1],[4,9],[5,12],[10,4]]; // [месяц с 0, день]
  var cache = {};
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function key(d) { return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }
  function offSet(y) {
    if (cache[y]) return cache[y];
    var s = {};
    FIX.forEach(function (f) { s[key(new Date(y, f[0], f[1], 12))] = 1; });
    return (cache[y] = s);
  }
  function isOff(d) { var w = d.getDay(); return w === 0 || w === 6 || !!offSet(d.getFullYear())[key(d)]; }
  function calc(received, n) {
    var d = received, c = 0;
    while (c < n) { d = add(d, 1); if (!isOff(d)) c++; }
    return { first: add(received, 1), end: d, safe: add(received, n) };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { calc: calc }; return; }
  var go = document.getElementById('go'); if (!go) return;
  var fmt = function (d) { return d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
  go.addEventListener('click', function () {
    var v = document.getElementById('r').value, out = document.getElementById('out');
    out.hidden = false;
    if (!v) { out.textContent = 'Укажите дату получения копии.'; return; }
    var p = v.split('-'), r = new Date(+p[0], +p[1] - 1, +p[2], 12), n = +document.getElementById('t').value, x = calc(r, n);
    out.textContent = 'Первый день срока: ' + fmt(x.first) + '. Выходные и праздники в срок не включаются, поэтому ' + n + '-й рабочий день, то есть последний день подачи по закону: ' + fmt(x.end) +
      '. Чтобы подстраховаться, подайте документ до ' + fmt(x.safe) + ' (это ' + n + ' календарных дней после получения). Почтой документ нужно сдать до 24:00 выбранного дня. ' +
      'Расчёт ориентировочный: он не учитывает переносы выходных по решению Правительства, проверьте производственный календарь.';
    document.dispatchEvent(new Event('calc:used'));
  });
})(this);
