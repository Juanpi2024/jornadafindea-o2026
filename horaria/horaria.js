/* Distribución de la jornada docente · material de consulta (UATP, SLEP Los Álamos).
   Cada lámina es un bloque de HTML; no hay nada que calcular ni guardar. */
(function () {
  var F = function (pie) { return '<p class="fuente">' + pie + '</p>'; };
  var fila = function (a) { return '<tr><td><b>' + a[0] + '</b></td>' + a.slice(1).map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; };
  var cab = '<tr><th>Contrato (h cron.)</th><th>Horas aula de 45 min</th><th>Lectivas cronológicas</th><th>Recreos</th><th>No lectivas</th><th>Mín. 50% no lectivas</th></tr>';
  var t65 = [['44','38','28 h 30','3 h 00','12 h 30','6 h 15'],['40','35','26 h 15','2 h 44','11 h 01','5 h 30'],['38','33','24 h 45','2 h 35','10 h 40','5 h 20'],['36','31','23 h 15','2 h 27','10 h 18','5 h 09'],['32','28','21 h 00','2 h 11','8 h 49','4 h 24'],['30','26','19 h 30','2 h 03','8 h 27','4 h 13'],['25','22','16 h 30','1 h 42','6 h 48','3 h 24'],['20','17','12 h 45','1 h 22','5 h 53','2 h 56']];
  var t60 = [['44','35','26 h 15','3 h 00','14 h 45','7 h 22'],['40','32','24 h 00','2 h 44','13 h 16','6 h 38'],['38','30','22 h 30','2 h 35','12 h 55','6 h 27'],['36','29','21 h 45','2 h 27','11 h 48','5 h 54'],['32','25','18 h 45','2 h 11','11 h 04','5 h 32'],['30','24','18 h 00','2 h 03','9 h 57','4 h 58'],['25','20','15 h 00','1 h 42','8 h 18','4 h 09'],['20','16','12 h 00','1 h 22','6 h 38','3 h 19']];
  var tab = function (t) { return '<div class="tabla"><table>' + cab + t.map(fila).join('') + '</table></div>'; };
  var cards = function (cls, items) { return '<div class="grid ' + cls + '">' + items.map(function (c) { return '<div class="card ' + (c[0] || '') + '">' + c[1] + '</div>'; }).join('') + '</div>'; };

  var L = [
    '<section class="lam osc"><p class="eyebrow">SLEP Los Álamos · UATP · Consejo de Profesores 2026</p><h1>Distribución de la jornada docente</h1><p>Horas lectivas y no lectivas, recreos, colación y desarrollo profesional docente.</p><span class="fecha">Lunes 14 de diciembre · Material informativo para docentes</span></section>',

    '<section class="lam"><p class="eyebrow">Lo esencial en 4 cifras</p><h2>Las cuatro reglas que ordenan el horario</h2>' + cards('g4', [
      ['tint', '<p class="num">65/35</p><h3>Regla general</h3><p>Máximo de horas de aula frente al tiempo no lectivo.</p>'],
      ['', '<p class="num">60/40</p><h3>Primer ciclo básico</h3><p>En establecimientos con la condición legal de alumnos prioritarios.</p>'],
      ['', '<p class="num">50%</p><h3>Mínimo resguardado</h3><p>Del tiempo no lectivo, para preparar clases y evaluar.</p>'],
      ['', '<p class="num">4 min</p><h3>Recreo</h3><p>Por cada hora docente de aula, contabilizados aparte.</p>']
    ]) + '<div class="nota"><p>En una jornada de 44 horas, el aula no puede exceder 28 h 30 min cronológicos, sin contar recreos. En jornadas menores, el máximo es proporcional al 65%.</p></div></section>',

    '<section class="lam"><p class="eyebrow">1 · Regla general de jornada</p><h2>Tres componentes de la jornada semanal</h2>' + cards('g3', [
      ['', '<p class="num">01</p><h3>Horas de aula</h3><p>Máximo 28 h 30 min cronológicos en jornada de 44 horas, sin recreos.</p>'],
      ['', '<p class="num">02</p><h3>Actividades curriculares no lectivas</h3><p>Tiempo profesional para sostener y mejorar la enseñanza.</p>'],
      ['', '<p class="num">03</p><h3>Recreos</h3><p>Forman parte de la jornada, pero se contabilizan separadamente.</p>']
    ]) + '<div class="nota"><p>Jornadas menores a 44 horas: el máximo de aula se calcula proporcionalmente al 65% de la jornada contratada.</p></div>' + F('Decreto N.º 453 de 1991, art. 129 · Ley N.º 19.070 · Ley N.º 20.903') + '</section>',

    '<section class="lam"><p class="eyebrow">2 · Tabla de distribución</p><h2>Regla general 65/35</h2>' + tab(t65) + F('Extracto de las jornadas más frecuentes. La tabla oficial cubre de 1 a 44 horas cronológicas.') + '</section>',

    '<section class="lam"><p class="eyebrow">2 · Tabla de distribución</p><h2>Primer ciclo básico 60/40</h2>' + tab(t60) + '<div class="nota"><p>Aplica a docentes de primer ciclo en establecimientos con la condición legal de concentración de estudiantes prioritarios.</p></div>' + F('Extracto de las jornadas más frecuentes. La tabla oficial cubre de 1 a 44 horas cronológicas.') + '</section>',

    '<section class="lam"><p class="eyebrow">3 · Criterios de organización</p><h2>Recreos, colación y ajuste de minutos</h2>' + cards('g3', [
      ['tint', '<p class="num">4 min</p><h3>Recreos</h3><p>Por hora docente de aula. Se pueden acumular para armar el horario diario. Se registran como componente aparte.</p>'],
      ['', '<h3>Colación</h3><p>Con jornada de 43 horas o más (Ley N.º 19.070), el período de colación se usa dentro de la jornada y con cargo a ella. Dictamen N.º 25.303 CGR (2018) y ORD. N.º 704 DT (2019).</p>'],
      ['', '<h3>Ajuste de minutos</h3><p>Si la proporción genera diferencias, se resguardan los máximos de aula y los mínimos no lectivos. Prioridad: no reducir el tiempo de preparación y evaluación.</p>']
    ]) + '<div class="nota"><p>La colación concreta se define según la jornada contractual y el régimen jurídico de cada profesional.</p></div>' + F('Decreto N.º 453 de 1991, art. 129, modificado por el Decreto N.º 390 de 2016') + '</section>',

    '<section class="lam"><p class="eyebrow">4.1 · Uso pedagógico de las horas no lectivas</p><h2>Al menos el 50% va a preparar y evaluar</h2><div class="grid" style="grid-template-columns:1fr 2fr"><div class="card navy"><p class="num">50%</p><h3>del tiempo no lectivo</h3><p>Preparación de clases y evaluación.</p></div>' + cards('g2', [
      ['', '<p>Planificación y preparación de clases</p>'], ['', '<p>Elaboración y análisis de instrumentos de evaluación</p>'],
      ['', '<p>Análisis de resultados y evidencias de aprendizaje</p>'], ['', '<p>Recursos y materiales pedagógicos</p>'],
      ['', '<p>Retroalimentación de la enseñanza y el aprendizaje</p>'], ['', '<p>Otras actividades vinculadas al proceso pedagógico</p>']
    ]) + '</div><div class="nota"><p>Lo determina el director o directora, previa consulta al Consejo de Profesores. Se favorecen bloques de tiempo suficientes, evitando la distribución fragmentada.</p></div></section>',

    '<section class="lam osc"><p class="eyebrow">4.2 · Sistema Único de Evaluación Docente</p><h2>Un tercio para preparar los instrumentos</h2><p>Quienes participan de la evaluación de desarrollo profesional disponen de un tercio del mínimo del 50% no lectivo para preparar los instrumentos.</p><br>' + cards('g3', [
      ['navy', '<p class="num">2 h 05</p><h3>Jornada de 44 h</h3><p>Regla 65/35</p>'],
      ['navy', '<p class="num">2 h 27</p><h3>Jornada de 44 h</h3><p>Regla 60/40</p>'],
      ['navy', '<p class="num">1 h 50</p><h3>Jornada de 40 h</h3><p>Regla 65/35</p>']
    ]) + F('Ley N.º 21.625 · Cada jornada tiene su valor exacto en la columna “1/3 eval. docente” de las tablas oficiales.') + '</section>',

    '<section class="lam"><p class="eyebrow">4.3 · Formación local y desarrollo profesional</p><h2>El Plan Local de Formación</h2><p>Aprendizaje profesional situado, trabajo colaborativo y retroalimentación, articulado con el PME, el PEI y los referentes profesionales vigentes.</p><br>' + cards('g3', [
      ['', '<h3>01 Comunidades profesionales de aprendizaje</h3>'], ['', '<h3>02 Trabajo colaborativo entre pares</h3>'], ['', '<h3>03 Estudio y análisis de clases</h3>'],
      ['', '<h3>04 Observación colaborativa y visitas al aula</h3>'], ['', '<h3>05 Retroalimentación de prácticas pedagógicas</h3>'], ['', '<h3>06 Co-docencia, mentoría y acompañamiento</h3>']
    ]) + F('Orientaciones CPEIP sobre horas no lectivas y Formación Local para el Desarrollo Profesional Docente') + '</section>',

    '<section class="lam"><p class="eyebrow">5 · Artículo 20 del Decreto N.º 453</p><h2>Actividades curriculares no lectivas reconocidas</h2>' + cards('g2', [
      ['', '<p><b>1</b> · Planes y programas: reforzamiento, academias, talleres, investigación y elaboración de planes</p>'],
      ['', '<p><b>5</b> · Actividades coprogramáticas, culturales y extraescolares</p>'],
      ['', '<p><b>2</b> · Administración de la educación</p>'],
      ['', '<p><b>6</b> · Organismos y acciones propias del quehacer escolar</p>'],
      ['', '<p><b>3</b> · Actividades anexas a la función docente</p>'],
      ['', '<p><b>7</b> · Asociaciones gremiales de profesores legalmente constituidas</p>'],
      ['tint', '<p><b>4</b> · Jefatura de curso: apoderados, estudiantes, consejos de profesores, informes y orientación</p>']
    ]) + '</section>',

    '<section class="lam"><p class="eyebrow">6 · Jefatura de curso y acompañamiento</p><h2>Qué puede considerar el tiempo no lectivo</h2>' + cards('g3', [
      ['', '<h3>Monitoreo</h3><p>Del desarrollo académico, formativo y socioeducativo de los estudiantes.</p>'],
      ['', '<h3>Familias</h3><p>Entrevistas y comunicación con madres, padres y apoderados.</p>'],
      ['', '<h3>Apoyos específicos</h3><p>Seguimiento de estudiantes que los requieren.</p>'],
      ['', '<h3>Coordinación</h3><p>Con docentes, equipos de apoyo y otros profesionales.</p>'],
      ['', '<h3>Consejos de curso</h3><p>Orientación y acciones de convivencia.</p>'],
      ['', '<h3>Registro</h3><p>Análisis de antecedentes relevantes para acompañar al curso.</p>']
    ]) + F('Coherente con el art. 20 del Decreto N.º 453 y los Estándares Indicativos de Desempeño') + '</section>',

    '<section class="lam"><p class="eyebrow">7 · Orientaciones para confeccionar horarios</p><h2>Lista de verificación</h2>' + cards('g2', [
      ['tint', '<p><b>1</b> · Respetar el máximo de aula y el mínimo no lectivo de cada contrato</p>'],
      ['tint', '<p><b>2</b> · Registrar los recreos aparte: 4 min por hora de aula</p>'],
      ['tint', '<p><b>3</b> · Resguardar al menos el 50% del tiempo no lectivo para preparar y evaluar</p>'],
      ['tint', '<p><b>4</b> · Reservar el tercio legal a quienes participan del Sistema Único de Evaluación Docente</p>'],
      ['tint', '<p><b>5</b> · Favorecer bloques de tiempo útiles, sin fragmentar en exceso</p>'],
      ['tint', '<p><b>6</b> · Articular parte del tiempo no lectivo con el Plan Local de Formación, el PME y el PEI</p>'],
      ['tint', '<p><b>7</b> · Distinguir en la programación: aula, recreos, no lectivas, colación y otras funciones</p>']
    ]) + '</section>',

    '<section class="lam osc"><p class="eyebrow">8 · Marco normativo y referencias</p><h2>En qué se funda este criterio</h2>' + cards('g2', [
      ['navy', '<h3>DFL N.º 1 / 1996</h3><p>Estatuto Docente (Ley N.º 19.070): jornada, aula y no lectivas.</p>'],
      ['navy', '<h3>Ley N.º 20.903</h3><p>Desarrollo Profesional Docente: proporción lectiva y no lectiva.</p>'],
      ['navy', '<h3>Ley N.º 21.625</h3><p>Sistema Único de Evaluación Docente y tiempo para los instrumentos.</p>'],
      ['navy', '<h3>Decreto N.º 453 / 1991</h3><p>Arts. 20, 128 y 129 (modificado por el Decreto N.º 390 de 2016).</p>'],
      ['navy', '<h3>Contraloría y DT</h3><p>Dictamen N.º 25.303 (2018) y ORD. N.º 704 (2019) sobre colación.</p>'],
      ['navy', '<h3>CPEIP</h3><p>Orientaciones sobre horas no lectivas y Formación Local.</p>']
    ]) + '<div class="nota" style="border-color:#FFF00F"><p style="color:#fff">Documento orientador: considerar siempre la jornada contractual y las funciones asignadas. Consultas y revisión de horarios: UATP, SLEP Los Álamos.</p></div></section>'
  ];

  var i = 0, main = document.getElementById('lamina'), cuenta = document.getElementById('cuenta'),
      ant = document.getElementById('ant'), sig = document.getElementById('sig'), pts = document.getElementById('puntos');
  L.forEach(function (_, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pt'; b.setAttribute('aria-label', 'Lámina ' + (k + 1));
    b.onclick = function () { ir(k); }; pts.appendChild(b);
  });
  function ir(n) {
    i = Math.max(0, Math.min(L.length - 1, n));
    main.innerHTML = L[i];
    cuenta.textContent = (i + 1) + ' / ' + L.length;
    ant.disabled = i === 0; sig.disabled = i === L.length - 1;
    Array.prototype.forEach.call(pts.children, function (p, k) { p.classList.toggle('on', k === i); });
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
    window.scrollTo(0, 0);
  }
  ant.onclick = function () { ir(i - 1); }; sig.onclick = function () { ir(i + 1); };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') ir(i + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') ir(i - 1);
  });
  document.getElementById('imprimir').onclick = function () {
    main.innerHTML = L.join(''); window.print(); ir(i);
  };
  ir(parseInt(location.hash.slice(1), 10) - 1 || 0);
})();
