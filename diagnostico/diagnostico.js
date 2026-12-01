/* Interactividad Evaluación Diagnóstica en EPJA · UTP CEIA Parral */
(function () {
  'use strict';

  /* 1. Visor de 9 diapositivas */
  const slides = Array.from(document.querySelectorAll('#deckStage .slide'));
  const dotsWrap = document.getElementById('deckDots');
  const posEl = document.getElementById('deckPos');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnTodas = document.getElementById('btnToggleTodas');
  const stage = document.getElementById('deckStage');
  let actual = 0;
  let todas = false;

  if (dotsWrap) {
    dotsWrap.innerHTML = slides.map((_, i) =>
      `<button type="button" class="dot-btn ${i === 0 ? 'activo' : ''}" data-go="${i}">${i + 1}</button>`
    ).join('');
    dotsWrap.querySelectorAll('[data-go]').forEach(b =>
      b.addEventListener('click', () => { todas = false; mostrar(Number(b.dataset.go)); })
    );
  }

  function mostrar(i) {
    actual = Math.max(0, Math.min(slides.length - 1, i));
    stage.classList.toggle('deck-todas', todas);
    slides.forEach((s, idx) => s.classList.toggle('activa', idx === actual));
    if (dotsWrap) {
      dotsWrap.querySelectorAll('[data-go]').forEach((b, idx) => b.classList.toggle('activo', !todas && idx === actual));
    }
    if (posEl) posEl.textContent = todas ? '9 láminas' : `${actual + 1} / ${slides.length}`;
    if (btnPrev) btnPrev.disabled = todas || actual === 0;
    if (btnNext) btnNext.disabled = todas || actual === slides.length - 1;
    if (btnTodas) btnTodas.textContent = todas ? 'Ver de a una' : 'Ver todas juntas';
  }
  if (btnPrev) btnPrev.addEventListener('click', () => mostrar(actual - 1));
  if (btnNext) btnNext.addEventListener('click', () => mostrar(actual + 1));
  if (btnTodas) btnTodas.addEventListener('click', () => { todas = !todas; mostrar(actual); });
  document.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (!todas && e.key === 'ArrowRight') mostrar(actual + 1);
    if (!todas && e.key === 'ArrowLeft') mostrar(actual - 1);
  });
  mostrar(0);

  /* 2. Quiz Docente de Apropiación (4 casos oficiales UTP) */
  const CASOS = [
    {
      num: 1,
      tag: 'Caso 1 · Selección Múltiple — Formación General: Humanista',
      cita: '“Durante los últimos cinco años, el uso de billeteras digitales en el comercio local ha crecido un 65 %. Sin embargo, diversos locatarios de ferias libres señalan que la falta de conectividad estable y el desconocimiento tecnológico de los clientes mayores siguen siendo barreras para reemplazar completamente el efectivo.”<br><br><strong>Pregunta propuesta al estudiante:</strong> A partir del texto, ¿qué se puede concluir sobre el futuro del dinero en efectivo en las ferias libres?',
      preg: '1. ¿Cuál es la habilidad principal que debe registrar el docente en el Libro de Clases para este ítem?',
      ops: [
        'A) Memorizar datos estadísticos sobre economía digital.',
        'B) Extraer información explícita de un texto informativo.',
        'C) Inferir conclusiones a partir de evidencias textuales.',
        'D) Redactar textos argumentativos sobre tecnología.'
      ],
      ok: 2,
      just: 'Respuesta correcta: C) Inferir conclusiones a partir de evidencias textuales. La pregunta exige relacionar dos datos del texto (crecimiento digital vs. barreras de conectividad y edad) para deducir que el efectivo no desaparecerá a corto plazo.'
    },
    {
      num: 2,
      tag: 'Caso 2 · Verdadero o Falso — Especialidad TP: Electricidad',
      cita: 'Un docente de 1° Nivel Medio TP presenta a los estudiantes una ficha técnica real de un motor monofásico (en inglés técnico básico y unidades métricas) y les pide calcular la corriente nominal utilizando una fórmula entregada en la pizarra, además de señalar qué elemento de protección personal (EPP) se requiere antes de intervenirlo.',
      preg: '2. Analiza la afirmación: “Para este ítem diagnóstico, la habilidad que corresponde observar en el estudiante es ‘Dominar la instalación de tableros eléctricos industriales’, ya que el estudiante interactúa con datos de un motor.”',
      ops: ['Verdadero (V)', 'Falso (F)'],
      ok: 1,
      just: 'Respuesta correcta: Falso (F). En un diagnóstico inicial sin módulos previos no se evalúan competencias técnicas complejas aún no enseñadas. Las habilidades observables reales son “Aplicar fórmulas matemáticas básicas en contexto técnico” e “Identificar normas básicas de prevención de riesgos (uso de EPP)”.'
    },
    {
      num: 3,
      tag: 'Caso 3 · Selección Múltiple — Especialidad TP: Atención de Párvulos',
      cita: '“En el patio del jardín infantil, un niño de 3 años comienza a llorar intensamente porque otro compañero le quitó su camión de juguete. La técnico en formación se acerca, se agacha a la altura visual del niño y le dice con voz calmada: ‘Veo que estás muy enojado porque querías seguir jugando con el camión; busquemos juntos una solución’.”<br><br><strong>Pregunta propuesta al estudiante:</strong> ¿Por qué es fundamental la acción de agacharse a la altura del niño y nombrar su emoción antes de buscar el juguete?',
      preg: '3. ¿Qué habilidad observable (vinculada a los OAG y prerrequisitos de la especialidad) permite evaluar esta pregunta?',
      ops: [
        'A) Aplicar estrategias de contención emocional y comunicación empática en contextos de cuidado infantil.',
        'B) Enumerar las etapas del desarrollo psicomotor según las Bases Curriculares de Educación Parvularia.',
        'C) Ejecutar protocolos de primeros auxilios ante accidentes en el patio de juegos.',
        'D) Memorizar el reglamento interno de convivencia escolar del establecimiento.'
      ],
      ok: 0,
      just: 'Respuesta correcta: A) Aplicar estrategias de contención emocional y comunicación empática en contextos de cuidado infantil. Evalúa criterio práctico, empatía y habilidades socioemocionales previas (OAG), sin exigir terminología teórica que el estudiante aún no ha cursado.'
    }
  ];

  const quizWrap = document.getElementById('quizCasos');
  const estado = {};

  function renderQuiz() {
    if (!quizWrap) return;
    const htmlCerrados = CASOS.map((c, idx) => {
      const sel = estado[idx];
      const ok = sel === c.ok;
      return `
        <article class="caso-box ${sel != null ? (ok ? 'bien' : 'mal') : ''}">
          <span class="caso-tag">${c.tag}</span>
          <div class="caso-cita">${c.cita}</div>
          <p style="margin:0;font-weight:700">${c.preg}</p>
          <div class="quiz-ops">
            ${c.ops.map((o, j) => {
              const cls = sel != null ? (j === c.ok ? 'ok' : j === sel ? 'no' : '') : '';
              return `<button type="button" class="quiz-btn ${cls}" data-q="${idx}:${j}">${o}</button>`;
            }).join('')}
          </div>
          ${sel != null ? `<div class="quiz-retro"><strong>${ok ? '¡Correcto!' : 'Revisa la pauta UTP:'}</strong> ${c.just}</div>` : ''}
        </article>`;
    }).join('');

    const devTxt = estado.dev || '';
    const verDev = !!estado.verDev;
    const htmlDev = `
      <article class="caso-box ${verDev ? 'bien' : ''}">
        <span class="caso-tag">Caso 4 · Desarrollo Breve — Formación General: Científico</span>
        <div class="caso-cita">
          En una clase diagnóstica de Matemática, el docente entrega un gráfico de barras con el consumo eléctrico mensual (en kWh) de una vivienda entre enero y junio, y solicita a los estudiantes:
          <strong>“Identifica el mes de mayor consumo y explica dos posibles causas cotidianas que justifiquen ese aumento.”</strong>
        </div>
        <p style="margin:0 0 8px;font-weight:700">4. Formula la habilidad exacta (verbo de acción + objeto + contexto) que el docente debería observar para esta actividad:</p>
        <textarea class="in-dev" id="devHab" rows="3" placeholder="Ej. Verbo de acción + qué analiza + en qué contexto...">${devTxt.replace(/</g, '&lt;')}</textarea>
        <div style="margin-top:10px">
          <button type="button" class="btn pri" id="btnVerDev">Comparar con pauta UTP</button>
        </div>
        ${verDev ? `
          <div class="quiz-retro">
            <strong>Pauta esperada (UTP):</strong><br>
            • <em>“Interpretar información presentada en gráficos estadísticos y relacionarla con situaciones de la vida cotidiana”</em><br>
            • o <em>“Analizar datos cuantitativos en gráficos de barras para explicar fenómenos cotidianos”</em>.<br>
            <small class="muted">Verifica si tu formulación incluye un verbo observable de Bloom + el objeto (gráfico de barras / datos) + el contexto cotidiano.</small>
          </div>` : ''}
      </article>`;

    quizWrap.innerHTML = htmlCerrados + htmlDev;
    quizWrap.querySelectorAll('[data-q]').forEach(b => {
      b.addEventListener('click', () => {
        const [qi, oi] = b.dataset.q.split(':');
        estado[Number(qi)] = Number(oi);
        renderQuiz();
      });
    });
    const devInp = document.getElementById('devHab');
    if (devInp) devInp.addEventListener('input', () => { estado.dev = devInp.value; });
    const btnDev = document.getElementById('btnVerDev');
    if (btnDev) btnDev.addEventListener('click', () => { estado.verDev = true; renderQuiz(); });
  }
  renderQuiz();

  /* 3. Constructor de Tabla de Especificaciones (guardado local) */
  const LS_KEY = 'ceia_diag_spec_v1';
  const specBody = document.getElementById('specBody');
  const btnAddRow = document.getElementById('btnAddRow');
  const BLOOM = ['Recordar', 'Comprender', 'Aplicar', 'Analizar', 'Evaluar', 'Crear'];

  function cargarSpec() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch { return null; }
  }
  const spec = cargarSpec() || {
    docente: '', asig: '', curso: '', mod: 'Formación General (HC)',
    filas: [
      { oa: '', hab: '', ind: '', bloom: 'Comprender', pts: '' },
      { oa: '', hab: '', ind: '', bloom: 'Aplicar', pts: '' },
      { oa: '', hab: '', ind: '', bloom: 'Analizar', pts: '' }
    ]
  };
  function guardarSpec() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(spec)); } catch {}
  }

  ['spDocente:docente', 'spAsig:asig', 'spCurso:curso', 'spMod:mod'].forEach(pair => {
    const [id, k] = pair.split(':');
    const el = document.getElementById(id);
    if (!el) return;
    el.value = spec[k] || '';
    el.addEventListener('input', () => { spec[k] = el.value; guardarSpec(); });
    el.addEventListener('change', () => { spec[k] = el.value; guardarSpec(); });
  });

  function renderSpec() {
    if (!specBody) return;
    specBody.innerHTML = spec.filas.map((f, i) => `
      <tr>
        <td><input type="text" class="in-txt" data-sp="${i}:oa" value="${(f.oa || '').replace(/"/g, '&quot;')}" placeholder="Ej. OA 3 / OAG 1"></td>
        <td><input type="text" class="in-txt" data-sp="${i}:hab" value="${(f.hab || '').replace(/"/g, '&quot;')}" placeholder="Ej. Inferir conclusiones..."></td>
        <td><input type="text" class="in-txt" data-sp="${i}:ind" value="${(f.ind || '').replace(/"/g, '&quot;')}" placeholder="Indicador observable"></td>
        <td><select class="in-sel" data-sp="${i}:bloom">${BLOOM.map(b => `<option ${f.bloom === b ? 'selected' : ''}>${b}</option>`).join('')}</select></td>
        <td><input type="text" class="in-txt" data-sp="${i}:pts" value="${(f.pts || '').replace(/"/g, '&quot;')}" placeholder="Ej. 1–6 (6 pts)"></td>
      </tr>`).join('');
    specBody.querySelectorAll('[data-sp]').forEach(el => {
      const handler = () => {
        const [idx, k] = el.dataset.sp.split(':');
        spec.filas[Number(idx)][k] = el.value;
        guardarSpec();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });
  }
  if (btnAddRow) {
    btnAddRow.addEventListener('click', () => {
      spec.filas.push({ oa: '', hab: '', ind: '', bloom: 'Aplicar', pts: '' });
      guardarSpec();
      renderSpec();
    });
  }
  renderSpec();
})();
