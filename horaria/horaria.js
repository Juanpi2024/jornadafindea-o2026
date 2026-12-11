/* Distribución de la jornada docente · presentación original de la UATP del
   SLEP Los Álamos (14 láminas; se quitó la de primer ciclo 60/40, que no
   aplica al CEIA). Cada lámina es una imagen; el PDF completo se descarga. */
(function () {
  var N = 14, i = 0;
  var main = document.getElementById('lamina'), cuenta = document.getElementById('cuenta'),
      ant = document.getElementById('ant'), sig = document.getElementById('sig'), pts = document.getElementById('puntos');
  var src = function (k) { return 'laminas/lamina-' + String(k + 1).padStart(2, '0') + '.webp'; };
  for (var k = 0; k < N; k++) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pt';
    b.setAttribute('aria-label', 'Lámina ' + (k + 1));
    b.onclick = (function (n) { return function () { ir(n); }; })(k); pts.appendChild(b);
  }
  function ir(n) {
    i = Math.max(0, Math.min(N - 1, n));
    main.innerHTML = '<img class="lamImg" src="' + src(i) + '" alt="Lámina ' + (i + 1) + ' de ' + N + ' de la presentación Distribución de la jornada docente">';
    cuenta.textContent = (i + 1) + ' / ' + N;
    ant.disabled = i === 0; sig.disabled = i === N - 1;
    Array.prototype.forEach.call(pts.children, function (p, k) { p.classList.toggle('on', k === i); });
    if (i + 1 < N) { var pre = new Image(); pre.src = src(i + 1); }
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
  }
  ant.onclick = function () { ir(i - 1); }; sig.onclick = function () { ir(i + 1); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') ir(i + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') ir(i - 1);
  });
  ir(parseInt(location.hash.slice(1), 10) - 1 || 0);
})();
