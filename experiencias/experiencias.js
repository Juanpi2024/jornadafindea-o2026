/* =========================================================================
 * CEIA Parral · Experiencias de Aprendizaje Efectivas en EPJA (17 dic 2026)
 * Presentación 3 Módulos (12 diapositivas) + Exportador PPTX + Exportador PDF
 * + Lectura anotada de 2 Ejemplos Modelo + Plantilla interactiva 90 min
 * ========================================================================= */
(function () {
  'use strict';

  const STORAGE_KEY = 'ceia_2026_experiencia_borrador_v1';

  // =========================================================================
  // 1. Toast helper
  // =========================================================================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  // =========================================================================
  // 2. Slide Deck Navigation (12 slides across 3 Modules)
  // =========================================================================
  const slides = Array.from(document.querySelectorAll('#slideStage .slide'));
  const dotsWrap = document.getElementById('deckDots');
  const modBtns = Array.from(document.querySelectorAll('.mod-switcher .mod-btn'));
  const counterEl = document.getElementById('slideCounter');
  const progFill = document.getElementById('slideProgressFill');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  let current = 0;

  slides.forEach((_, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot-btn' + (idx === 0 ? ' active' : '');
    b.textContent = String(idx + 1);
    b.title = 'Diapositiva ' + (idx + 1);
    b.onclick = () => goToSlide(idx);
    dotsWrap.appendChild(b);
  });
  const dotBtns = Array.from(dotsWrap.querySelectorAll('.dot-btn'));

  function goToSlide(idx) {
    current = Math.max(0, Math.min(slides.length - 1, idx));
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dotBtns.forEach((b, i) => b.classList.toggle('active', i === current));

    const mod = slides[current].dataset.mod;
    modBtns.forEach((b, i) => b.classList.toggle('active', String(i) === String(mod)));

    counterEl.textContent = (current + 1) + ' / ' + slides.length;
    progFill.style.width = (((current + 1) / slides.length) * 100).toFixed(2) + '%';
    btnPrev.disabled = current === 0;
    btnNext.disabled = current === slides.length - 1;
  }

  btnPrev.onclick = () => goToSlide(current - 1);
  btnNext.onclick = () => goToSlide(current + 1);
  modBtns.forEach(b => {
    b.onclick = () => goToSlide(Number(b.dataset.gotoSlide || 0));
  });

  document.addEventListener('keydown', e => {
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') goToSlide(current + 1);
    else if (e.key === 'ArrowLeft') goToSlide(current - 1);
  });

  const btnFs = document.getElementById('btnPantallaCompleta');
  const stage = document.getElementById('slideStage');
  if (btnFs && stage) {
    btnFs.onclick = () => {
      if (!document.fullscreenElement) {
        if (stage.requestFullscreen) stage.requestFullscreen();
      } else if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    };
  }

  // =========================================================================
  // 3. Annotated Full-Text Reader: The 2 Example Models
  // =========================================================================
  const MODELS_HTML = {
    m1: `
      <h4>Contexto de referencia</h4>
      <p><strong>Módulo Técnico-Profesional:</strong> 3° Nivel Medio TP, Electricidad (Decreto 257/2009) · <strong>Ejecución:</strong> Un docente titular en <span class="hl-pie">co-docencia con educadora diferencial PIE</span>.</p>

      <h4>1. Objetivo de Aprendizaje de la Experiencia</h4>
      <p><strong>Elaborar</strong> un diagrama unifilar de alumbrado domiciliario aplicando la normativa eléctrica vigente (RIC N° 02 y simbología SEC), demostrando rigor técnico, <span class="hl-seg">respeto por las normas de seguridad e higiene</span> y colaboración entre pares en el taller.</p>

      <h4>2. Descripción Objetiva de la Experiencia (90 minutos)</h4>
      <p><strong>Inicio (minutos 0 a 15):</strong> Al inicio de la clase, las y los estudiantes ingresan al taller donde el docente titular y la educadora diferencial PIE han <span class="hl-seg">dispuesto previamente en cada estación de trabajo los kits completos</span> con simbología SEC plastificada, <span class="hl-pie">guías impresas en formato estándar y macrotipo codificado por color</span>, y la ruta de aprendizaje visible en la pizarra, segmentada en tres bloques. Cada tríada heterogénea, organizada en estaciones colaborativas, designa de manera rotativa a un/a <span class="hl-gen">Gestor/a de Tiempo y a un/a Inspector/a de Seguridad e Higiene</span>. Durante <span class="hl-seg">tres minutos, completan autónomamente una lista de cotejo preventiva</span>, verificando el despeje de vías de evacuación, el estado de aislación de las herramientas de dibujo y el orden de la estación antes de iniciar. A continuación, el docente proyecta la fotografía de una instalación eléctrica domiciliaria defectuosa de la comuna y formula las preguntas: <em>«¿Qué riesgos eléctricos identifican en esta imagen a partir de sus experiencias cotidianas o laborales y qué ocurriría si no aplicamos la normativa SEC?»</em>. Las y los estudiantes relatan experiencias previas con fallas eléctricas domésticas, mientras el docente y la educadora PIE registran sus aportes en la pizarra y los vinculan con los conceptos de circuito de alumbrado y protección diferencial. Asimismo, el docente presenta el <span class="hl-gen">caso técnico de una maestra instaladora eléctrica autorizada por la SEC</span> y pregunta: <em>«¿Por qué históricamente se ha asociado el rubro eléctrico solo a los hombres y qué competencias técnicas reales determinan un buen desempeño en este oficio?»</em>, promoviendo que el curso cuestione los estereotipos de género asociados a la especialidad.</p>

      <p><strong>Desarrollo (minutos 15 a 75 — dos bloques explícitos de 30 minutos):</strong> Las y los estudiantes analizan en sus tríadas un plano arquitectónico simple de una vivienda básica de dos dormitorios, baño, cocina y estar. En el <strong>primer bloque (30 minutos)</strong>, comparan las características de cada recinto y clasifican los tipos de centros de alumbrado e interruptores requeridos, utilizando la tabla de simbología SEC codificada por color y apoyados por un micro-tutorial visual proyectado. Mientras los equipos trabajan, el docente titular y la educadora diferencial PIE recorren las estaciones monitoreando el avance y retroalimentando las intervenciones: <span class="hl-pie">ante errores en la ubicación de un interruptor de efecto simple o doble, ambos profesionales evitan entregar la respuesta directa y formulan preguntas orientadoras</span> como <em>«Si ingresas por esta puerta en la oscuridad, ¿desde qué punto necesitas accionar la luminaria y qué símbolo corresponde según la tabla?»</em>, logrando que los propios estudiantes analicen y corrijan su trazado. En el <strong>segundo bloque (30 minutos)</strong>, tras la señal del Gestor/a de Tiempo de cada grupo, las y los estudiantes dibujan el diagrama unifilar definitivo en la guía de trabajo, conectando canalizaciones, cajas de derivación y tablero general. Quienes concluyen antes dan vuelta su guía y ejecutan el <span class="hl-tra">Desafío de Transferencia Laboral: redactar una lista de materiales y calcular la cantidad de conductores necesarios para presentar un presupuesto real a un cliente</span>, mientras <span class="hl-pie">la educadora PIE acompaña de manera focalizada a las y los estudiantes con NEE o ingreso tardío</span> para asegurar que completen el diagrama base.</p>

      <p><strong>Cierre metacognitivo blindado (minutos 80 a 90):</strong> Al señalar la <span class="hl-cie">alarma de corte final a los 80 minutos —diez minutos antes del término—</span>, las y los estudiantes detienen el trabajo práctico. Cada estudiante responde individualmente un <span class="hl-cie">Ticket de Salida</span> compuesto por dos tareas: primero, identificar tres errores normativos en un mini-diagrama unifilar impreso; y segundo, responder por escrito a la pregunta metacognitiva <em>«¿Qué estrategia o apoyo visual (código de colores, simbología o trabajo con mi par) te permitió resolver el trazado de hoy y qué paso aún te genera dificultad?»</em>. Finalmente, en plenario breve, dos equipos comparten sus respuestas y los <span class="hl-seg">Inspectores de Seguridad verifican la entrega ordenada del material</span>, consolidando el registro formativo para la sesión siguiente.</p>
    `,
    m2: `
      <h4>Contexto de referencia</h4>
      <p><strong>Asignatura:</strong> Ciencias Naturales · 1° Nivel Medio TP (Decreto 10/2022) · Laboratorio/aula de Ciencias Naturales · Docente titular con <span class="hl-pie">apoyo PIE</span>.</p>

      <h4>1. Objetivo de Aprendizaje</h4>
      <p><strong>Explicar</strong> la función de las principales estructuras de la célula eucarionte mediante la construcción de un modelo tridimensional, <span class="hl-seg">aplicando normas de seguridad en el uso de herramientas</span> y colaborando activamente con sus pares.</p>

      <h4>2. Descripción Objetiva de la Experiencia (Enfoque Docente · 90 minutos)</h4>
      <p><strong>Inicio y Habilitación (minutos 0 a 13):</strong> Las y los estudiantes ingresan al aula organizada en tríadas heterogéneas. En cada estación encuentran los <span class="hl-seg">kits previamente revisados (Pauta Cero)</span>: materiales reciclados, etiquetas, <span class="hl-pie">guías en macrotipo con pictogramas de organelos</span> y la ruta de aprendizaje visible en la pizarra. Cada equipo designa rotativamente un/a <span class="hl-gen">Gestor/a de Tiempo y un/a Inspector/a de Seguridad</span>. Durante <span class="hl-seg">tres minutos, completan una lista de cotejo preventiva</span> para verificar el estado de corta cartones, pistolas de silicona fría/caliente y el despeje de la mesa antes de manipular insumos. Luego, observan imágenes proyectadas de células animales y vegetales y responden: <em>«¿Qué funciones vitales creen que ocurren dentro de una célula para que nuestro cuerpo se mantenga vivo?»</em>. El docente y la educadora PIE anotan las ideas previas en la pizarra y las conectan con el concepto de organelo. Además, proyectan la <span class="hl-gen">biografía breve de la bióloga chilena Adriana Hoffmann</span> y preguntan: <em>«¿Por qué durante décadas se invisibilizó el aporte de las mujeres en las ciencias naturales y qué habilidades científicas demuestran hoy las investigadoras?»</em>.</p>

      <p><strong>Desarrollo — Bloque 1: Análisis y Diseño (minutos 13 a 43):</strong> Durante 30 minutos, los equipos analizan una ficha técnica adaptada (<span class="hl-pie">con código de colores y palabras clave destacadas</span>) sobre núcleo, mitocondria, ribosomas, retículo endoplasmático y membrana plasmática. En sus estaciones, comparan la estructura y función de cada organelo y elaboran un boceto etiquetado de su modelo celular. <span class="hl-pie">El docente y la educadora PIE monitorean puesto a puesto</span>; ante confusiones entre mitocondria y cloroplasto, devuelven preguntas orientadoras como <em>«¿Qué tipo de organismo estamos modelando y cómo obtiene energía esa célula?»</em>, guiando la autocorrección sin dar la respuesta directa.</p>

      <p><strong>Desarrollo — Bloque 2: Construcción y Transferencia (minutos 43 a 78):</strong> Tras la alarma intermedia del Gestor/a de Tiempo, los equipos disponen de 35 minutos para construir su modelo celular tridimensional cumpliendo las medidas de seguridad verificadas al inicio. Los integrantes se distribuyen roles para ensamblar, rotular y explicar cada estructura a sus compañeros de mesa. Quienes finalizan antes voltean su guía y resuelven el <span class="hl-tra">Desafío de Transferencia Laboral: analizar un caso breve sobre intoxicación alimentaria o fatiga muscular en trabajadores agrícolas de Parral e identificar qué organelo celular se ve afectado</span>. Paralelamente, <span class="hl-pie">la educadora PIE brinda andamiaje focalizado a estudiantes con NEE o ingreso tardío</span> para asegurar la culminación de su maqueta base.</p>

      <p><strong>Cierre Blindado (minutos 78 a 90):</strong> <span class="hl-cie">Diez minutos antes del timbre alertan del corte final</span>. Las y los estudiantes <span class="hl-seg">limpian sus estaciones bajo supervisión del Inspector/a de Seguridad</span> y responden individualmente un <span class="hl-cie">Ticket de Salida</span> con dos ítems: relacionar tres organelos con su función vital y contestar por escrito <em>«¿Qué recurso o estrategia de equipo te ayudó más a comprender el funcionamiento celular hoy y qué aspecto aún necesitas reforzar?»</em>. Dos grupos exponen brevemente su conclusión antes de finalizar la sesión.</p>
    `
  };

  const modelContentEl = document.getElementById('modelContent');
  const modelTabs = Array.from(document.querySelectorAll('.model-tab'));
  function setModel(key) {
    modelTabs.forEach(t => t.classList.toggle('active', t.dataset.model === key));
    modelContentEl.innerHTML = MODELS_HTML[key] || MODELS_HTML.m1;
  }
  modelTabs.forEach(t => { t.onclick = () => setModel(t.dataset.model); });
  setModel('m1');

  // =========================================================================
  // 4. Interactive Template Builder + Real-Time Destacado Checklist
  // =========================================================================
  const fields = {
    docente: document.getElementById('pDocente'),
    nivel: document.getElementById('pNivel'),
    asig: document.getElementById('pAsig'),
    oa: document.getElementById('pOA'),
    inicio: document.getElementById('pInicio'),
    bloque1: document.getElementById('pBloque1'),
    bloque2: document.getElementById('pBloque2'),
    cierre: document.getElementById('pCierre')
  };

  const CHECKS = [
    { id: 'oa', label: 'OA completo (Habilidad + Conocimiento + Actitud)', test: d => d.oa.trim().length >= 35 },
    { id: 'seg', label: 'Seguridad / Pauta Cero y check-list preventivo (3 min)', test: d => /(seguridad|epp|cotejo|pauta cero|higiene|preventiv|evacuaci)/i.test(d.inicio + ' ' + d.oa) },
    { id: 'suj', label: 'Redacción objetiva centrada en los y las estudiantes', test: d => /(estudiantes|equipos|tríadas|duplas|integrantes)/i.test(d.inicio + ' ' + d.bloque1 + ' ' + d.bloque2) },
    { id: 'preg', label: 'Preguntas literales de mediación / metacognición («...» o ¿...?)', test: d => /[¿?]/.test(d.inicio + ' ' + d.bloque1 + ' ' + d.cierre) },
    { id: 'gen', label: 'Equidad de género / roles rotativos explícitos', test: d => /(género|estereotipo|rotativ|gestor|inspector|mujer|investigadora|maestra)/i.test(d.inicio + ' ' + d.bloque1 + ' ' + d.bloque2) },
    { id: 'tra', label: 'Desafío de Transferencia Laboral + apoyo PIE / NEE', test: d => /(transferencia|parral|laboral|presupuesto|cliente|pie|nee|macrotipo|andamiaje)/i.test(d.bloque2 + ' ' + d.bloque1 + ' ' + d.inicio) },
    { id: 'cie', label: 'Cierre metacognitivo blindado (alarma 10 min / Ticket)', test: d => /(alarma|ticket|metacognitiv|blindad|10 min|diez min|cierre)/i.test(d.cierre) && d.cierre.trim().length >= 25 }
  ];

  function getDraft() {
    return {
      docente: fields.docente.value,
      nivel: fields.nivel.value,
      asig: fields.asig.value,
      oa: fields.oa.value,
      inicio: fields.inicio.value,
      bloque1: fields.bloque1.value,
      bloque2: fields.bloque2.value,
      cierre: fields.cierre.value
    };
  }

  function updateChecklist() {
    const d = getDraft();
    let passed = 0;
    const html = CHECKS.map(c => {
      const ok = c.test(d);
      if (ok) passed++;
      return `<div class="ck-item ${ok ? 'ok' : ''}">
        <span class="ck-dot">${ok ? '✓' : '·'}</span>
        <span>${c.label}</span>
      </div>`;
    }).join('');
    document.getElementById('ckList').innerHTML = html;
    const scoreEl = document.getElementById('ckScoreText');
    scoreEl.textContent = passed + ' / ' + CHECKS.length;
    scoreEl.style.color = passed === CHECKS.length ? 'var(--verde)' : passed >= 4 ? 'var(--azul)' : 'var(--ambar)';
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  // Restore saved draft
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      Object.keys(fields).forEach(k => { if (saved[k]) fields[k].value = saved[k]; });
    }
  } catch (e) {}

  Object.values(fields).forEach(el => {
    el.addEventListener('input', updateChecklist);
    el.addEventListener('change', updateChecklist);
  });
  updateChecklist();

  document.getElementById('btnCargarEjemplo').onclick = () => {
    fields.docente.value = 'Docente titular + Educadora Diferencial PIE';
    fields.nivel.value = '3° Nivel Medio TP · Electricidad (Decreto 257/2009)';
    fields.asig.value = 'Instalaciones Eléctricas';
    fields.oa.value = 'Elaborar un diagrama unifilar de alumbrado domiciliario aplicando la normativa eléctrica vigente (RIC N° 02 y simbología SEC), demostrando rigor técnico, respeto por las normas de seguridad e higiene y colaboración entre pares en el taller.';
    fields.inicio.value = 'Minutos 0 a 15: En tríadas heterogéneas con kits pre-dispuestos (simbología SEC, macrotipo con código de color y ruta visible), los y las estudiantes designan rotativamente Gestor/a de Tiempo e Inspector/a de Seguridad y completan durante 3 minutos la lista de cotejo preventiva. Observan fotografía de falla domiciliaria y caso de maestra instaladora autorizada SEC, respondiendo: «¿Qué riesgos eléctricos identifican y por qué históricamente se ha asociado este oficio solo a los hombres?»';
    fields.bloque1.value = 'Minutos 15 a 45 (Bloque 1 · 30 min): Las y los estudiantes analizan un plano de vivienda básica y clasifican centros de alumbrado e interruptores con tabla SEC codificada por color. Docente y PIE monitorean formulando preguntas orientadoras: «Si ingresas por esta puerta en la oscuridad, ¿desde qué punto necesitas accionar la luminaria?»';
    fields.bloque2.value = 'Minutos 45 a 75 (Bloque 2 · 30 min): Tras la señal del Gestor/a de Tiempo, trazan el diagrama unifilar definitivo. Quienes terminan antes ejecutan el Desafío de Transferencia Laboral (lista de materiales y presupuesto real para cliente en Parral), mientras la educadora PIE brinda andamiaje focalizado a estudiantes con NEE o ingreso tardío.';
    fields.cierre.value = 'Minutos 80 a 90 (Cierre Blindado): Al sonar la alarma 10 minutos antes del timbre, responden individualmente un Ticket de Salida (detectar 3 errores normativos + pregunta metacognitiva: «¿Qué apoyo visual te ayudó más hoy y qué paso aún te genera dificultad?»). Dos grupos comparten en plenario y los Inspectores verifican entrega ordenada del material.';
    updateChecklist();
    showToast('Ejemplo guía cargado en la plantilla');
  };

  document.getElementById('btnLimpiar').onclick = () => {
    Object.values(fields).forEach(el => { el.value = ''; });
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    updateChecklist();
    showToast('Borrador limpiado');
  };

  document.getElementById('btnCopiar').onclick = async () => {
    const d = getDraft();
    const txt = [
      'MATRIZ DE DISEÑO DE EXPERIENCIA DE APRENDIZAJE (90 MINUTOS) · CEIA PARRAL',
      '========================================================================',
      'Docente / Equipo Co-docencia (PIE): ' + (d.docente || '[Sin completar]'),
      'Nivel y Modalidad: ' + (d.nivel || '[Sin completar]'),
      'Asignatura / Módulo TP: ' + (d.asig || '[Sin completar]'),
      '',
      '1. OBJETIVO DE APRENDIZAJE (Habilidad + Conocimiento + Actitud):',
      d.oa || '[Sin completar]',
      '',
      '2. INICIO Y HABILITACIÓN (0–15 min):',
      d.inicio || '[Sin completar]',
      '',
      '3. DESARROLLO · BLOQUE 1 (15–45 min):',
      d.bloque1 || '[Sin completar]',
      '',
      '4. DESARROLLO · BLOQUE 2 + TRANSFERENCIA LABORAL (45–78/80 min):',
      d.bloque2 || '[Sin completar]',
      '',
      '5. CIERRE METACOGNITIVO BLINDADO (últimos 10–12 min):',
      d.cierre || '[Sin completar]'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      showToast('Experiencia copiada al portapapeles');
    } catch (e) {
      showToast('No se pudo copiar automáticamente; usa Descargar PDF');
    }
  };

  // =========================================================================
  // 5. Real 12-Slide 16:9 PowerPoint (.pptx) Generator (PptxGenJS)
  // =========================================================================
  async function descargarPPTX() {
    if (typeof window.PptxGenJS === 'undefined') {
      showToast('No se cargó la librería PPTX (revisa tu conexión a internet)');
      return;
    }
    showToast('Generando presentación PowerPoint (.pptx)…');

    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
    pptx.author = 'UTP · CEIA Juanita Zúñiga Fuentes (Parral)';
    pptx.subject = 'Diseño de Experiencias de Aprendizaje Efectivas en EPJA · 2026';
    pptx.title = 'Taller EPJA · Diseño de Experiencias de Aprendizaje (3 Módulos)';

    const C = {
      navy: '0B243B',
      azul: '015EA9',
      diag: '1F6B8F',
      amarillo: 'FFF00F',
      oro: 'C79400',
      fondo: 'F4F8FC',
      blanco: 'FFFFFF',
      borde: 'C3D6E8',
      tinta: '0F2C47',
      tinta2: '3B5A76',
      verde: '0F8A5F',
      verdeBg: 'E8F7F1',
      ambar: 'C77A00',
      ambarBg: 'FFF7E6',
      rojo: 'C62828',
      rojoBg: 'FDECEC',
      morado: '5B3FA8',
      moradoBg: 'F2EEFB',
      celesteBg: 'EEF6FB'
    };

    function addChrome(s, num, modLabel, title) {
      s.background = { color: C.fondo };
      s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 8.3, h: 0.12, fill: { color: C.azul }, line: { color: C.azul } });
      s.addShape(pptx.ShapeType.rect, { x: 8.3, y: 0, w: 5.033, h: 0.12, fill: { color: C.amarillo }, line: { color: C.amarillo } });
      s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 0.28, w: 3.1, h: 0.34, fill: { color: C.celesteBg }, line: { color: C.borde, pt: 1 } });
      s.addText(modLabel, { x: 0.65, y: 0.3, w: 2.9, h: 0.3, fontSize: 10.5, bold: true, color: C.diag, fontFace: 'Calibri' });
      s.addText(title, { x: 0.55, y: 0.72, w: 12.2, h: 0.55, fontSize: 22, bold: true, color: C.tinta, fontFace: 'Calibri' });
      s.addText('CEIA Juanita Zúñiga Fuentes · Parral · Taller Experiencias de Aprendizaje EPJA 2026', { x: 0.55, y: 7.08, w: 9.5, h: 0.28, fontSize: 9.5, color: C.tinta2, fontFace: 'Calibri' });
      s.addText(num + ' / 12', { x: 11.4, y: 7.08, w: 1.35, h: 0.28, fontSize: 9.5, bold: true, align: 'right', color: C.azul, fontFace: 'Calibri' });
    }

    function addBox(s, x, y, w, h, title, body, opts) {
      const o = opts || {};
      s.addShape(pptx.ShapeType.roundRect, {
        x, y, w, h,
        fill: { color: o.bg || C.blanco },
        line: { color: o.border || C.borde, pt: 1 }
      });
      if (o.accent) {
        s.addShape(pptx.ShapeType.rect, { x, y: y + 0.08, w: 0.08, h: h - 0.16, fill: { color: o.accent }, line: { color: o.accent } });
      }
      s.addText(title, { x: x + 0.18, y: y + 0.1, w: w - 0.3, h: 0.38, fontSize: o.titleSize || 13, bold: true, color: o.titleColor || C.tinta, fontFace: 'Calibri' });
      s.addText(body, { x: x + 0.18, y: y + 0.48, w: w - 0.3, h: h - 0.58, fontSize: o.fontSize || 11.5, color: C.tinta2, fontFace: 'Calibri', valign: 'top', breakLine: true });
    }

    // SLIDE 1: PORTADA
    let s = pptx.addSlide();
    s.background = { color: C.navy };
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.16, fill: { color: C.amarillo }, line: { color: C.amarillo } });
    s.addText('TALLER ONLINE ASINCRÓNICO · JUEVES 17 DE DICIEMBRE · CEIA JUANITA ZÚÑIGA FUENTES (PARRAL)', { x: 0.7, y: 0.55, w: 11.9, h: 0.35, fontSize: 11.5, bold: true, color: C.amarillo, fontFace: 'Calibri' });
    s.addText('Diseño de Experiencias de Aprendizaje Efectivas en EPJA', { x: 0.7, y: 1.05, w: 11.9, h: 1.1, fontSize: 32, bold: true, color: C.blanco, fontFace: 'Calibri' });
    s.addText('90 minutos de trabajo autónomo en 3 módulos · Producto final: 1 Experiencia de Aprendizaje (90 min) bajo estándares de Nivel Destacado del Portafolio Docente EPJA 2026 e integrando el Ciclo de Acompañamiento en Aula 2026.', { x: 0.7, y: 2.25, w: 11.6, h: 0.9, fontSize: 14.5, color: 'D8E8F5', fontFace: 'Calibri' });

    const mods = [
      ['MÓDULO 1 · ESTACIÓN 1', 'Diagnóstico y Estándares Portafolio 2026', 'Cruce entre los 4 nudos críticos de aula 2026 y las rúbricas de nivel Destacado (Tareas 1.1, 1.2 y Módulo 2).'],
      ['MÓDULO 2 · ESTACIÓN 2 (25 min)', 'Escritura Objetiva · Enfoque Docente', 'Las 5 reglas de oro: sujeto = estudiantes, verbos observables, recursos, segmentación 90 min y preguntas literales.'],
      ['MÓDULO 3 · ESTACIÓN 3 (FINAL)', 'Creación + 2 Ejemplos Modelo', 'Plantilla de entrega asincrónica y 2 modelos completos (TP Electricidad 3° NM y Ciencias Naturales 1° NM TP).']
    ];
    mods.forEach((m, i) => {
      const mx = 0.7 + i * 4.05;
      s.addShape(pptx.ShapeType.roundRect, { x: mx, y: 3.55, w: 3.8, h: 2.75, fill: { color: '153A59' }, line: { color: '3B6D94', pt: 1 } });
      s.addText(m[0], { x: mx + 0.2, y: 3.72, w: 3.4, h: 0.3, fontSize: 10.5, bold: true, color: C.amarillo, fontFace: 'Calibri' });
      s.addText(m[1], { x: mx + 0.2, y: 4.08, w: 3.4, h: 0.65, fontSize: 15, bold: true, color: C.blanco, fontFace: 'Calibri' });
      s.addText(m[2], { x: mx + 0.2, y: 4.82, w: 3.4, h: 1.3, fontSize: 12, color: 'D8E8F5', fontFace: 'Calibri', valign: 'top' });
    });
    s.addText('Unidad Técnico-Pedagógica · SLEP Los Álamos · 1 / 12', { x: 0.7, y: 6.95, w: 11.9, h: 0.3, fontSize: 10, color: '9BC0DB', fontFace: 'Calibri' });

    // SLIDE 2: MÓDULO 1 - DATOS INTERNOS
    s = pptx.addSlide();
    addChrome(s, 2, 'MÓDULO 1 · DIAGNÓSTICO INSTITUCIONAL', '¿Qué nos dicen nuestros datos internos? (Acompañamiento 2026)');
    s.addText('Fortalezas: clima socioafectivo acogedor y co-docencia PIE activa. Cuatro nudos críticos que toda planificación debe resolver de origen:', { x: 0.55, y: 1.3, w: 12.2, h: 0.4, fontSize: 13, color: C.tinta2, fontFace: 'Calibri' });
    addBox(s, 0.55, 1.85, 5.95, 2.1, '1. Ruta invisible y cierres inconclusos (60% de las clases)', 'Bloques planos extensos (46–70 min) donde el timbre sorprende al curso sin alcanzar el cierre metacognitivo (Indicadores Enfoque Docente 1.1.1 y 1.1.3).', { bg: C.ambarBg, accent: C.ambar, border: 'F4D89C' });
    addBox(s, 6.8, 1.85, 5.95, 2.1, '2. Seguridad, higiene y autocuidado (Prom. 2,0 · Más bajo)', 'Omisión de instrucciones preventivas o falta de EPP al inicio de actividades prácticas en talleres y laboratorios (Indicador 1.1.4).', { bg: C.rojoBg, accent: C.rojo, border: 'F5C2C2' });
    addBox(s, 0.55, 4.15, 5.95, 1.95, '3. Previsión logística (Indicador 1.1.2)', 'Pérdida de minutos lectivos por salidas a buscar materiales faltantes o errores de impresión en el aula.', { bg: C.celesteBg, accent: C.diag, border: 'B4D4EB' });
    addBox(s, 6.8, 4.15, 5.95, 1.95, '4. Asincronía de ritmos (Indicador 1.1.3)', 'Estudiantes que terminan 20 min antes (inactividad o uso evasivo del celular) frente a otros con fatiga, ingreso tardío o NEE.', { bg: C.moradoBg, accent: C.morado, border: 'D2C3F0' });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 6.28, w: 12.2, h: 0.62, fill: { color: C.celesteBg }, line: { color: C.diag, pt: 1 } });
    s.addText('Idea fuerza: Planificar con nivel Destacado resuelve desde el diseño la seguridad, logística, tiempos y diversidad de ritmos EPJA.', { x: 0.72, y: 6.38, w: 11.85, h: 0.42, fontSize: 12, bold: true, color: C.tinta, fontFace: 'Calibri' });

    // SLIDE 3: MÓDULO 1 - RÚBRICAS PORTAFOLIO (1/2)
    s = pptx.addSlide();
    addChrome(s, 3, 'MÓDULO 1 · PORTAFOLIO EPJA 2026', 'Estándares Nivel DESTACADO · Tarea 1 (Módulo 1: Planificación)');
    s.addTable([
      [
        { text: 'Indicador Portafolio 2026', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } },
        { text: 'Criterio para Nivel DESTACADO', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } },
        { text: 'Vinculación con Propuestas CEIA', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } }
      ],
      [
        { text: 'Formulación de objetivos de aprendizaje (Tarea 1.1)', options: { bold: true, color: C.tinta } },
        'Plantea objetivos que indican habilidades, conocimientos y actitudes que los estudiantes deben desarrollar (nunca acciones del docente ni meras actividades).',
        'Explicitar habilidad cognitiva/técnica, contenido disciplinar (Decreto 10/2022 o 257/2009) y actitud (autocuidado, rigor, colaboración).'
      ],
      [
        { text: 'Relación entre actividades y objetivos (Tarea 1.1)', options: { bold: true, color: C.tinta } },
        'Todas las actividades abordan los objetivos y viceversa; incluye al menos una actividad contextualizada que transfiere lo aprendido a situaciones reales.',
        'Incorporar un Desafío de Transferencia Laboral o problema real del entorno de Parral / mundo del trabajo.'
      ],
      [
        { text: 'Fundamentación de la planificación (Tarea 1.2)', options: { bold: true, color: C.tinta } },
        'Vincula variadas oportunidades (medios, tiempos, espacios) con al menos dos características de los estudiantes, explica respeto a la diversidad y reflexiona sobre su práctica inclusiva.',
        'Justificar estaciones flexibles, apoyos visuales / macrotipo, co-docencia PIE y respeto a trayectorias educativas interrumpidas.'
      ]
    ], {
      x: 0.55, y: 1.45, w: 12.2, colW: [2.7, 5.1, 4.4],
      fontSize: 11.5, fontFace: 'Calibri', color: C.tinta2,
      border: { pt: 1, color: C.borde }, fill: { color: C.blanco },
      margin: [8, 8, 8, 8], valign: 'middle'
    });

    // SLIDE 4: MÓDULO 1 - RÚBRICAS PORTAFOLIO (2/2)
    s = pptx.addSlide();
    addChrome(s, 4, 'MÓDULO 1 · PORTAFOLIO EPJA 2026', 'Estándares Nivel DESTACADO · Tarea 4 (Módulo 2: Aula y Equidad)');
    s.addTable([
      [
        { text: 'Indicador Portafolio 2026', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } },
        { text: 'Criterio para Nivel DESTACADO', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } },
        { text: 'Vinculación con Propuestas CEIA', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } }
      ],
      [
        { text: 'Contribución de actividades al logro y Ambiente de Aula (Módulo 2)', options: { bold: true, color: C.tinta } },
        'El tiempo es adecuado para todas las actividades (no sobra ni falta tiempo), monitorea objetivos actitudinales/transversales y los estudiantes construyen o descubren los aprendizajes.',
        'Aplicar Co-gobernanza cronométrica (alarma 10 min antes del timbre) y Check-list autónomo de seguridad (3 min previos).'
      ],
      [
        { text: 'Aprendizaje profundo y Equidad de género (Módulo 2)', options: { bold: true, color: C.tinta } },
        'Promueve que los estudiantes evalúen o cuestionen la información, sus ideas o estrategias metacognitivas, y cuestionen sesgos o estereotipos de género en actividades o interacciones.',
        'Asignar roles rotativos (Inspector de Seguridad, Gestor de Tiempo) desnaturalizando estereotipos en especialidades TP (Electricidad / Párvulos) y HC.'
      ]
    ], {
      x: 0.55, y: 1.5, w: 12.2, colW: [2.9, 4.9, 4.4],
      fontSize: 12, fontFace: 'Calibri', color: C.tinta2,
      border: { pt: 1, color: C.borde }, fill: { color: C.blanco },
      margin: [10, 10, 10, 10], valign: 'middle'
    });
    addBox(s, 0.55, 5.25, 12.2, 1.45, 'Articulación directa con el Ciclo de Acompañamiento 2026', 'El Check-list autónomo de seguridad (3 min previos), la Co-gobernanza cronométrica (alarma 10 min antes) y los roles rotativos responden simultáneamente a los 4 nudos críticos internos y a las rúbricas Destacado del Portafolio.', { bg: C.verdeBg, accent: C.verde, border: 'AEE0CD', fontSize: 12 });

    // SLIDE 5: MÓDULO 2 - REGLAS 1 Y 2
    s = pptx.addSlide();
    addChrome(s, 5, 'MÓDULO 2 · ESCRITURA OBJETIVA (25 MIN)', '5 Reglas de Oro de Redacción Objetiva · Reglas 1 y 2');
    addBox(s, 0.55, 1.45, 6.2, 5.25, 'Regla 1 · Sujeto de la oración = Los y las estudiantes',
      'Describe qué hacen, producen, analizan o ejecutan los estudiantes, no solo lo que explica el docente.\n\n' +
      '✗ EVITAR:\n"El profesor explica las normas de seguridad y luego pasa una guía sobre circuitos."\n\n' +
      '✓ APLICAR:\n"Los y las estudiantes, organizados en tríadas heterogéneas, aplican una lista de cotejo durante 3 minutos para verificar el uso de lentes de seguridad y aislación de herramientas antes de energizar el tablero."',
      { bg: C.blanco, accent: C.azul, fontSize: 12 });
    addBox(s, 7.0, 1.45, 5.75, 5.25, 'Regla 2 · Verbos de acción observables y específicos',
      'Sustituye verbos genéricos e imposibles de verificar por conductas concretas:\n\n' +
      '✗ VERBOS GENÉRICOS (EVITAR):\n• comprenden\n• trabajan\n• participan\n• revisan\n\n' +
      '✓ CONDUCTAS VERIFICABLES (APLICAR):\n• clasifican · comparan · infieren\n• ensamblan · rotulan · diseñan\n• argumentan por escrito',
      { bg: C.verdeBg, accent: C.verde, border: 'AEE0CD', fontSize: 12 });

    // SLIDE 6: MÓDULO 2 - REGLAS 3, 4 Y 5
    s = pptx.addSlide();
    addChrome(s, 6, 'MÓDULO 2 · ESCRITURA OBJETIVA (25 MIN)', '5 Reglas de Oro de Redacción Objetiva · Reglas 3, 4 y 5');
    addBox(s, 0.55, 1.45, 3.85, 3.45, 'Regla 3 · Recursos y formato', 'Detalla con qué material interactúa el estudiante y qué producto concreto genera:\n• Matriz comparativa de doble entrada\n• Diagrama unifilar codificado por color\n• Guía en macrotipo con pictogramas', { bg: C.celesteBg, accent: C.diag, fontSize: 11.5 });
    addBox(s, 4.72, 1.45, 3.85, 3.45, 'Regla 4 · Segmentación 90 min', 'Indica la duración exacta de cada momento dentro de los 90 minutos, evidenciando cortes visibles y el blindaje de los últimos 10–12 minutos para el cierre.', { bg: C.ambarBg, accent: C.ambar, fontSize: 11.5 });
    addBox(s, 8.9, 1.45, 3.85, 3.45, 'Regla 5 · Preguntas literales', 'Escribe entre comillas las preguntas exactas que formularás para activar pensamiento profundo (análisis, creatividad, metacognición) o cuestionar sesgos de género.', { bg: C.moradoBg, accent: C.morado, fontSize: 11.5 });

    // Timeline bar in PPTX
    s.addText('ARQUITECTURA DE RUTA DE APRENDIZAJE (90 MINUTOS)', { x: 0.55, y: 5.15, w: 12.2, h: 0.32, fontSize: 11, bold: true, color: C.tinta, fontFace: 'Calibri' });
    const segs = [
      { x: 0.55, w: 2.1, bg: C.navy, t: 'Inicio + Check-list 3\'\n0–15 min' },
      { x: 2.65, w: 4.1, bg: C.azul, t: 'Desarrollo · Bloque 1\n15–45 min (30 min)' },
      { x: 6.75, w: 4.3, bg: C.diag, t: 'Desarrollo · Bloque 2 + Transferencia\n45–78/80 min' },
      { x: 11.05, w: 1.7, bg: C.verde, t: 'Cierre Blindado\nÚlt. 10–12 min' }
    ];
    segs.forEach(sg => {
      s.addShape(pptx.ShapeType.rect, { x: sg.x, y: 5.55, w: sg.w, h: 1.1, fill: { color: sg.bg }, line: { color: C.blanco, pt: 1 } });
      s.addText(sg.t, { x: sg.x + 0.06, y: 5.65, w: sg.w - 0.12, h: 0.9, fontSize: 10.5, bold: true, color: C.blanco, align: 'center', valign: 'middle', fontFace: 'Calibri' });
    });

    // SLIDE 7: MÓDULO 3 - PLANTILLA + PRESENTACIÓN DE LOS 2 MODELOS
    s = pptx.addSlide();
    addChrome(s, 7, 'MÓDULO 3 · CONSTRUCCIÓN DEL PRODUCTO FINAL', 'Plantilla de Entrega Asincrónica + 2 Ejemplos Modelo');
    addBox(s, 0.55, 1.4, 12.2, 2.25, 'Estructura de la Matriz de Diseño de Experiencia de Aprendizaje (90 minutos)',
      '• Docente / Equipo Co-docencia (PIE)  ·  Nivel y Modalidad (Decreto 10/2022 o 257/2009)\n' +
      '• Objetivo de Aprendizaje: [Verbo de habilidad] + [contenido conceptual/procedimental] + [actitud transversal vinculada a seguridad, colaboración o respeto a la diversidad].\n' +
      '• Descripción Objetiva en 90 min dando respuesta explícita a los 4 nudos críticos del CEIA y a los criterios Destacado.',
      { bg: C.celesteBg, accent: C.azul, fontSize: 12 });
    addBox(s, 0.55, 3.95, 5.95, 2.75, 'EJEMPLO MODELO 1 · MÓDULO TP (Slides 8 y 9)',
      'Especialidad: 3° Nivel Medio TP · Electricidad (Decreto 257/2009)\nCo-docencia: Docente titular + Educadora Diferencial PIE.\nTema: Diagrama unifilar de alumbrado domiciliario (RIC N° 02 y simbología SEC).\nTransferencia: Lista de materiales y presupuesto real para cliente.',
      { bg: C.verdeBg, accent: C.verde, border: 'AEE0CD', fontSize: 12 });
    addBox(s, 6.8, 3.95, 5.95, 2.75, 'EJEMPLO MODELO 2 · CIENCIAS NATURALES (Slides 10 y 11)',
      'Nivel: 1° Nivel Medio TP (Decreto 10/2022)\nModalidad: Laboratorio/aula con apoyo PIE.\nTema: Estructura y función de la célula eucarionte en modelo tridimensional.\nTransferencia: Caso agrícola de Parral (intoxicación alimentaria / fatiga muscular).',
      { bg: C.moradoBg, accent: C.morado, border: 'D2C3F0', fontSize: 12 });

    // SLIDE 8: MODELO 1 (A)
    s = pptx.addSlide();
    addChrome(s, 8, 'MÓDULO 3 · MODELO 1 (TP ELECTRICIDAD)', 'Modelo 1: Electricidad 3° NM · OA e Inicio (0–15 min)');
    addBox(s, 0.55, 1.35, 12.2, 1.3, 'Objetivo de Aprendizaje (Decreto 257/2009 · Co-docencia PIE)',
      'Elaborar un diagrama unifilar de alumbrado domiciliario aplicando la normativa eléctrica vigente (RIC N° 02 y simbología SEC), demostrando rigor técnico, respeto por las normas de seguridad e higiene y colaboración entre pares en el taller.',
      { bg: C.celesteBg, accent: C.azul, fontSize: 11.5 });
    addBox(s, 0.55, 2.85, 5.95, 3.95, 'Habilitación, Previsión y Seguridad (0–15 min)',
      '• Kits completos dispuestos previamente: simbología SEC plastificada, guías estándar y macrotipo codificado por color, ruta de 3 bloques visible en pizarra.\n' +
      '• Tríadas heterogéneas designan rotativamente Gestor/a de Tiempo e Inspector/a de Seguridad e Higiene.\n' +
      '• 3 minutos de lista de cotejo preventiva autónoma (vías de evacuación, aislación de herramientas de dibujo, orden de estación).',
      { bg: C.rojoBg, accent: C.rojo, border: 'F5C2C2', fontSize: 11.5 });
    addBox(s, 6.8, 2.85, 5.95, 3.95, 'Activación Contextualizada y Equidad de Género',
      '• Proyección de fotografía de instalación eléctrica defectuosa de la comuna:\n«¿Qué riesgos eléctricos identifican en esta imagen a partir de sus experiencias cotidianas o laborales y qué ocurriría si no aplicamos la normativa SEC?»\n\n' +
      '• Caso de maestra instaladora eléctrica autorizada por la SEC:\n«¿Por qué históricamente se ha asociado el rubro eléctrico solo a los hombres y qué competencias técnicas reales determinan un buen desempeño en este oficio?»',
      { bg: C.moradoBg, accent: C.morado, border: 'D2C3F0', fontSize: 11.2 });

    // SLIDE 9: MODELO 1 (B)
    s = pptx.addSlide();
    addChrome(s, 9, 'MÓDULO 3 · MODELO 1 (TP ELECTRICIDAD)', 'Modelo 1: Electricidad 3° NM · Desarrollo (15–75\') y Cierre (80–90\')');
    addBox(s, 0.55, 1.45, 3.85, 5.3, 'Desarrollo · Bloque 1 (30 min)',
      '• Analizan plano arquitectónico simple (2 dormitorios, baño, cocina, estar) y clasifican centros de alumbrado e interruptores con tabla SEC codificada por color y micro-tutorial.\n\n' +
      '• Mediación docente + PIE sin entregar respuesta directa:\n«Si ingresas por esta puerta en la oscuridad, ¿desde qué punto necesitas accionar la luminaria y qué símbolo corresponde según la tabla?»',
      { bg: C.celesteBg, accent: C.azul, fontSize: 11.3 });
    addBox(s, 4.72, 1.45, 3.85, 5.3, 'Desarrollo · Bloque 2 (30 min)',
      '• Tras señal del Gestor/a de Tiempo, trazan diagrama unifilar definitivo (canalizaciones, cajas de derivación, tablero general).\n\n' +
      '• Desafío de Transferencia Laboral (quienes terminan antes): redactar lista de materiales y calcular conductores para presupuesto real a cliente.\n\n' +
      '• Educadora PIE: acompañamiento focalizado a estudiantes con NEE o ingreso tardío.',
      { bg: C.ambarBg, accent: C.ambar, fontSize: 11.3 });
    addBox(s, 8.9, 1.45, 3.85, 5.3, 'Cierre Blindado (80–90 min)',
      '• Alarma 10 min antes detiene el taller.\n\n' +
      '• Ticket de Salida individual:\n1) Identificar 3 errores normativos en mini-diagrama.\n2) Pregunta metacognitiva:\n«¿Qué estrategia o apoyo visual te permitió resolver el trazado de hoy y qué paso aún te genera dificultad?»\n\n' +
      '• Plenario breve (2 equipos) + Inspectores verifican entrega ordenada.',
      { bg: C.verdeBg, accent: C.verde, border: 'AEE0CD', fontSize: 11.3 });

    // SLIDE 10: MODELO 2 (A)
    s = pptx.addSlide();
    addChrome(s, 10, 'MÓDULO 3 · MODELO 2 (CIENCIAS NATURALES)', 'Modelo 2: Ciencias Naturales 1° NM TP · OA e Inicio (0–13 min)');
    addBox(s, 0.55, 1.35, 12.2, 1.3, 'Objetivo de Aprendizaje (Decreto 10/2022 · Apoyo PIE)',
      'Explicar la función de las principales estructuras de la célula eucarionte mediante la construcción de un modelo tridimensional, aplicando normas de seguridad en el uso de herramientas y colaborando activamente con sus pares.',
      { bg: C.celesteBg, accent: C.azul, fontSize: 11.5 });
    addBox(s, 0.55, 2.85, 5.95, 3.95, 'Inicio y Habilitación · Pauta Cero (0–13 min)',
      '• Tríadas heterogéneas reciben kits pre-revisados (Pauta Cero): materiales reciclados, etiquetas, guías en macrotipo con pictogramas de organelos y ruta visible en pizarra.\n' +
      '• Designación rotativa de Gestor/a de Tiempo e Inspector/a de Seguridad.\n' +
      '• 3 minutos de lista de cotejo preventiva (corta cartones, pistolas de silicona fría/caliente y despeje de la mesa antes de manipular insumos).',
      { bg: C.rojoBg, accent: C.rojo, border: 'F5C2C2', fontSize: 11.5 });
    addBox(s, 6.8, 2.85, 5.95, 3.95, 'Activación y Equidad de Género (Adriana Hoffmann)',
      '• Imágenes de células animales y vegetales:\n«¿Qué funciones vitales creen que ocurren dentro de una célula para que nuestro cuerpo se mantenga vivo?»\n\n' +
      '• Biografía breve de la bióloga chilena Adriana Hoffmann:\n«¿Por qué durante décadas se invisibilizó el aporte de las mujeres en las ciencias naturales y qué habilidades científicas demuestran hoy las investigadoras?»',
      { bg: C.moradoBg, accent: C.morado, border: 'D2C3F0', fontSize: 11.3 });

    // SLIDE 11: MODELO 2 (B)
    s = pptx.addSlide();
    addChrome(s, 11, 'MÓDULO 3 · MODELO 2 (CIENCIAS NATURALES)', 'Modelo 2: Ciencias Naturales 1° NM TP · Desarrollo y Cierre');
    addBox(s, 0.55, 1.45, 3.85, 5.3, 'Bloque 1 · Análisis y Diseño (13–43\')',
      '• Analizan ficha técnica adaptada (código de color y palabras clave) sobre núcleo, mitocondria, ribosomas, retículo endoplasmático y membrana.\n' +
      '• Comparan estructura/función y crean boceto etiquetado.\n\n' +
      '• Mediación docente + PIE:\n«¿Qué tipo de organismo estamos modelando y cómo obtiene energía esa célula?»',
      { bg: C.celesteBg, accent: C.azul, fontSize: 11.3 });
    addBox(s, 4.72, 1.45, 3.85, 5.3, 'Bloque 2 · Construcción (43–78\')',
      '• Tras alarma intermedia del Gestor/a de Tiempo, 35 min para construir, rotular y explicar el modelo 3D.\n\n' +
      '• Desafío de Transferencia Laboral (rápidos): caso sobre intoxicación alimentaria o fatiga muscular en trabajadores agrícolas de Parral.\n\n' +
      '• Educadora PIE: andamiaje focalizado para NEE / ingreso tardío.',
      { bg: C.ambarBg, accent: C.ambar, fontSize: 11.3 });
    addBox(s, 8.9, 1.45, 3.85, 5.3, 'Cierre Blindado (78–90 min)',
      '• Alarma 10 min antes del timbre.\n• Limpieza supervisada por Inspector/a de Seguridad.\n\n' +
      '• Ticket de Salida individual:\n1) Relacionar 3 organelos con su función vital.\n2) Pregunta metacognitiva:\n«¿Qué recurso o estrategia de equipo te ayudó más a comprender el funcionamiento celular hoy y qué aspecto aún necesitas reforzar?»\n• Plenario breve (2 grupos).',
      { bg: C.verdeBg, accent: C.verde, border: 'AEE0CD', fontSize: 11.1 });

    // SLIDE 12: SÍNTESIS COMPARATIVA
    s = pptx.addSlide();
    addChrome(s, 12, 'MÓDULO 3 · SÍNTESIS Y ENTREGA', 'Comparativa de los 2 Modelos y Cierre del Taller');
    s.addTable([
      [
        { text: 'Nudo Crítico / Criterio Destacado', options: { bold: true, color: C.blanco, fill: { color: C.tinta } } },
        { text: 'Modelo 1 · Electricidad (3° NM TP)', options: { bold: true, color: C.blanco, fill: { color: C.azul } } },
        { text: 'Modelo 2 · Ciencias Naturales (1° NM TP)', options: { bold: true, color: C.blanco, fill: { color: C.diag } } }
      ],
      [
        { text: 'Previsión y Seguridad (1.1.2 / 1.1.4)', options: { bold: true, color: C.tinta } },
        'Kits SEC + macrotipo listos; check-list 3\' (evacuación, aislación, orden) + Inspector/a.',
        'Pauta Cero (kits reciclados + pictogramas); check-list 3\' (corta cartón, silicona) + Inspector/a.'
      ],
      [
        { text: 'Equidad de Género (Módulo 2)', options: { bold: true, color: C.tinta } },
        'Roles rotativos + caso maestra instaladora eléctrica autorizada SEC + pregunta literal.',
        'Roles rotativos + biografía bióloga chilena Adriana Hoffmann + pregunta literal.'
      ],
      [
        { text: 'Asincronía de Ritmos (1.1.3)', options: { bold: true, color: C.tinta } },
        'Transferencia: lista de materiales y presupuesto real + apoyo focalizado PIE.',
        'Transferencia: caso agrícola de Parral (fatiga / intoxicación) + andamiaje PIE.'
      ],
      [
        { text: 'Cierre Blindado (1.1.1 / 1.1.3)', options: { bold: true, color: C.tinta } },
        'Alarma a los 80\' + Ticket (3 errores normativos + metacognición) + plenario.',
        'Alarma 10\' antes + limpieza + Ticket (3 organelos + metacognición) + plenario.'
      ]
    ], {
      x: 0.55, y: 1.45, w: 12.2, colW: [3.0, 4.6, 4.6],
      fontSize: 11.2, fontFace: 'Calibri', color: C.tinta2,
      border: { pt: 1, color: C.borde }, fill: { color: C.blanco },
      margin: [8, 8, 8, 8], valign: 'middle'
    });
    s.addShape(pptx.ShapeType.roundRect, { x: 0.55, y: 5.8, w: 12.2, h: 0.92, fill: { color: C.verdeBg }, line: { color: C.verde, pt: 1 } });
    s.addText('Entrega Asincrónica · Jornada 17 de diciembre: Completa tu Matriz de Experiencia de Aprendizaje (90 min) en la plataforma institucional CEIA 2027 verificando los 7 criterios de Nivel Destacado.', { x: 0.75, y: 5.95, w: 11.8, h: 0.62, fontSize: 12.5, bold: true, color: C.tinta, fontFace: 'Calibri' });

    await pptx.writeFile({ fileName: 'Taller_Experiencias_Aprendizaje_EPJA_CEIA_2026.pptx' });
    showToast('Descarga iniciada: Taller_Experiencias_Aprendizaje_EPJA_CEIA_2026.pptx');
  }

  // =========================================================================
  // 6. Real Multi-Page PDF Generators (jsPDF)
  // =========================================================================
  function crearHelperPDF() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('No se cargó la librería PDF (usa Imprimir → Guardar como PDF)');
      return null;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'letter', orientation: 'portrait' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 16;
    const maxW = pageW - margin * 2;
    let y = 18;

    function addHeaderBar() {
      doc.setFillColor(1, 94, 169);
      doc.rect(0, 0, pageW * 0.65, 3, 'F');
      doc.setFillColor(255, 240, 15);
      doc.rect(pageW * 0.65, 0, pageW * 0.35, 3, 'F');
    }

    function ensureSpace(need) {
      if (y + need > pageH - 18) {
        doc.addPage();
        addHeaderBar();
        y = 18;
      }
    }

    function addTitleBanner(kicker, title, sub) {
      doc.setFillColor(11, 36, 59);
      doc.roundedRect(margin, y, maxW, 30, 3, 3, 'F');
      doc.setTextColor(255, 240, 15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text(kicker, margin + 5, y + 7);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      const tLines = doc.splitTextToSize(title, maxW - 10);
      doc.text(tLines, margin + 5, y + 14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(215, 232, 245);
      doc.text(doc.splitTextToSize(sub, maxW - 10), margin + 5, y + 23);
      y += 36;
    }

    function addSection(title) {
      ensureSpace(14);
      doc.setFillColor(238, 246, 251);
      doc.roundedRect(margin, y, maxW, 8.5, 1.5, 1.5, 'F');
      doc.setFillColor(31, 107, 143);
      doc.rect(margin, y, 2.2, 8.5, 'F');
      doc.setTextColor(15, 44, 71);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(title, margin + 5, y + 5.8);
      y += 12;
    }

    function addSub(title) {
      ensureSpace(8);
      doc.setTextColor(1, 74, 134);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(title, margin, y);
      y += 5;
    }

    function addPara(text, opts) {
      const o = opts || {};
      doc.setFont('helvetica', o.bold ? 'bold' : (o.italic ? 'italic' : 'normal'));
      doc.setFontSize(o.size || 9.5);
      doc.setTextColor(o.color ? o.color[0] : 40, o.color ? o.color[1] : 58, o.color ? o.color[2] : 76);
      const lines = doc.splitTextToSize(text, maxW - (o.indent || 0));
      const lineH = (o.size || 9.5) * 0.45;
      lines.forEach(line => {
        ensureSpace(lineH + 2);
        doc.text(line, margin + (o.indent || 0), y);
        y += lineH;
      });
      y += (o.gap !== undefined ? o.gap : 3);
    }

    function addBullet(lead, text) {
      const full = '• ' + (lead ? lead + ': ' : '') + text;
      addPara(full, { indent: 3, gap: 2.2 });
    }

    function finalize(filename) {
      const total = doc.internal.getNumberOfPages();
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text('CEIA Juanita Zúñiga Fuentes · Parral · Jornada 17 de diciembre 2026', margin, pageH - 9);
        doc.text('Página ' + i + ' de ' + total, pageW - margin, pageH - 9, { align: 'right' });
      }
      doc.save(filename);
    }

    addHeaderBar();
    return { addTitleBanner, addSection, addSub, addPara, addBullet, finalize };
  }

  function descargarDocumentoPDF() {
    const h = crearHelperPDF();
    if (!h) return;
    showToast('Generando documento completo en PDF…');

    h.addTitleBanner(
      'TALLER ONLINE ASINCRÓNICO · JUEVES 17 DE DICIEMBRE · CEIA PARRAL',
      'Diseño de Experiencias de Aprendizaje Efectivas en EPJA',
      '3 Módulos (90 min) · Estándar Nivel Destacado Portafolio 2026 + 2 Ejemplos Modelo + Plantilla'
    );

    h.addPara('Modalidad: Online asincrónica (Plataforma institucional) · Duración estimada: 90 minutos de trabajo autónomo distribuido en 3 estaciones. Producto final: Una Experiencia de Aprendizaje (90 min) diseñada bajo estándares de nivel Destacado del Portafolio Docente EPJA 2026 e integrando las estrategias institucionales del Ciclo de Acompañamiento en Aula 2026.');

    h.addSection('Módulo 1 · Estación 1: Diagnóstico Institucional y Estándares Portafolio 2026');
    h.addSub('1. ¿Qué nos dicen nuestros datos internos? (Ciclo de Acompañamiento 2026)');
    h.addPara('Aunque destacamos por un clima socioafectivo acogedor y una co-docencia PIE activa, los registros de aula evidencian cuatro nudos críticos que nuestra planificación debe resolver de origen:');
    h.addBullet('Ruta invisible y cierres inconclusos (60% de las clases)', 'Bloques planos extensos (46–70 min) donde el timbre sorprende al curso sin alcanzar el cierre metacognitivo (Indicadores Enfoque Docente 1.1.1 y 1.1.3).');
    h.addBullet('Seguridad, higiene y autocuidado (Promedio 2,0 - El más bajo)', 'Omisión de instrucciones preventivas o falta de EPP al inicio de actividades prácticas en talleres y laboratorios (Indicador 1.1.4).');
    h.addBullet('Previsión logística (1.1.2)', 'Pérdida de minutos lectivos por salidas a buscar materiales o errores de impresión.');
    h.addBullet('Asincronía de ritmos (1.1.3)', 'Estudiantes que terminan 20 minutos antes (cayendo en inactividad o uso evasivo del celular) frente a otros con fatiga, ingreso tardío o NEE.');

    h.addSub('2. ¿Qué exige el Portafolio EPJA 2026 para alcanzar el nivel DESTACADO?');
    h.addBullet('Formulación de objetivos de aprendizaje (Tarea 1.1)', 'Plantea objetivos con habilidades, conocimientos y actitudes (nunca acciones del docente ni meras actividades). CEIA: explicitar habilidad, contenido (Decreto 10/2022 o 257/2009) y actitud (autocuidado, rigor, colaboración).');
    h.addBullet('Relación entre actividades y objetivos (Tarea 1.1)', 'Todas las actividades abordan los objetivos y viceversa; incluye actividad contextualizada. CEIA: incorporar Desafío de Transferencia Laboral o problema real del entorno de Parral.');
    h.addBullet('Fundamentación de la planificación (Tarea 1.2)', 'Vincula oportunidades (medios, tiempos, espacios) con al menos dos características de los estudiantes, respeto a la diversidad y reflexión inclusiva. CEIA: estaciones flexibles, macrotipo, co-docencia PIE y trayectorias interrumpidas.');
    h.addBullet('Contribución de actividades y Ambiente de Aula (Módulo 2)', 'Tiempo adecuado para todas las actividades, monitoreo actitudinal y construcción activa. CEIA: Co-gobernanza cronométrica (alarma 10 min antes) y Check-list autónomo de seguridad (3 min previos).');
    h.addBullet('Aprendizaje profundo y Equidad de género (Módulo 2)', 'Evalúan/cuestionan ideas o estrategias metacognitivas y sesgos de género. CEIA: roles rotativos (Inspector de Seguridad, Gestor de Tiempo) desnaturalizando estereotipos en TP (Electricidad / Párvulos) y HC.');

    h.addSection('Módulo 2 · Estación 2: Orientaciones de Escritura Objetiva (25 min)');
    h.addBullet('1. Sujeto de la oración = Los y las estudiantes', 'Describe qué hacen, producen o ejecutan los estudiantes. Evitar: "El profesor explica las normas...". Aplicar: "Los y las estudiantes, organizados en tríadas heterogéneas, aplican una lista de cotejo durante 3 minutos..."');
    h.addBullet('2. Verbos de acción observables y específicos', 'Sustituye genéricos (comprenden, trabajan, participan, revisan) por verificables (clasifican, comparan, infieren, ensamblan, argumentan por escrito, diseñan).');
    h.addBullet('3. Explicitación de recursos y formato', 'Detalla material y producto concreto (matriz comparativa de doble entrada, diagrama unifilar codificado por color, guía en macrotipo con pictogramas).');
    h.addBullet('4. Segmentación temporal explícita (90 min)', 'Indica duración exacta de cada momento con cortes visibles y blindaje de los últimos 10–12 minutos para el cierre.');
    h.addBullet('5. Preguntas literales de mediación y metacognición', 'Escribe entre comillas las preguntas exactas para pensamiento profundo o cuestionamiento de sesgos de género.');

    h.addSection('Módulo 3 · Estación 3: 2 Ejemplos Modelo y Plantilla de Entrega');
    h.addSub('Ejemplo Modelo 1: TP Electricidad · 3° Nivel Medio (Decreto 257/2009 · Co-docencia PIE)');
    h.addPara('Objetivo de Aprendizaje: Elaborar un diagrama unifilar de alumbrado domiciliario aplicando la normativa eléctrica vigente (RIC N° 02 y simbología SEC), demostrando rigor técnico, respeto por las normas de seguridad e higiene y colaboración entre pares en el taller.', { bold: true });
    h.addPara('Inicio (0–15 min): Estaciones pre-dispuestas con simbología SEC plastificada, guías estándar y macrotipo codificado por color y ruta visible en 3 bloques. Tríadas heterogéneas designan rotativamente Gestor/a de Tiempo e Inspector/a de Seguridad y completan 3 min de lista de cotejo preventiva (evacuación, aislación de herramientas, orden). Observan fotografía de instalación domiciliaria defectuosa de la comuna y responden: "¿Qué riesgos eléctricos identifican en esta imagen a partir de sus experiencias cotidianas o laborales y qué ocurriría si no aplicamos la normativa SEC?". Presentan caso de maestra instaladora eléctrica autorizada SEC y preguntan: "¿Por qué históricamente se ha asociado el rubro eléctrico solo a los hombres y qué competencias técnicas reales determinan un buen desempeño en este oficio?".');
    h.addPara('Desarrollo (15–75 min, dos bloques de 30 min): Bloque 1: analizan plano de vivienda básica (2 dormitorios, baño, cocina, estar) y clasifican centros de alumbrado e interruptores con tabla SEC por color y micro-tutorial. Docente y PIE retroalimentan con preguntas orientadoras sin dar respuesta directa: "Si ingresas por esta puerta en la oscuridad, ¿desde qué punto necesitas accionar la luminaria y qué símbolo corresponde según la tabla?". Bloque 2: tras señal del Gestor/a de Tiempo, dibujan diagrama unifilar definitivo. Quienes terminan antes ejecutan Desafío de Transferencia Laboral (lista de materiales y cálculo de conductores para presupuesto real a cliente), mientras PIE acompaña focalizadamente a NEE o ingreso tardío.');
    h.addPara('Cierre metacognitivo blindado (80–90 min): Alarma 10 min antes. Ticket de Salida individual: identificar 3 errores normativos en mini-diagrama y responder "¿Qué estrategia o apoyo visual (código de colores, simbología o trabajo con mi par) te permitió resolver el trazado de hoy y qué paso aún te genera dificultad?". Plenario breve (2 equipos) y verificación de entrega ordenada por Inspectores.');

    h.addSub('Ejemplo Modelo 2: Ciencias Naturales · 1° Nivel Medio TP (Decreto 10/2022 · Apoyo PIE)');
    h.addPara('Objetivo de Aprendizaje: Explicar la función de las principales estructuras de la célula eucarionte mediante la construcción de un modelo tridimensional, aplicando normas de seguridad en el uso de herramientas y colaborando activamente con sus pares.', { bold: true });
    h.addPara('Inicio y Habilitación (0–13 min): Tríadas heterogéneas con kits pre-revisados (Pauta Cero): materiales reciclados, etiquetas, guías en macrotipo con pictogramas de organelos y ruta visible. Roles rotativos (Gestor/a de Tiempo e Inspector/a de Seguridad) + 3 min de lista de cotejo preventiva (corta cartones, silicona fría/caliente, despeje de mesa). Observan células animales/vegetales: "¿Qué funciones vitales creen que ocurren dentro de una célula para que nuestro cuerpo se mantenga vivo?". Proyectan biografía breve de la bióloga chilena Adriana Hoffmann y preguntan: "¿Por qué durante décadas se invisibilizó el aporte de las mujeres en las ciencias naturales y qué habilidades científicas demuestran hoy las investigadoras?".');
    h.addPara('Desarrollo Bloque 1 (13–43 min): Analizan ficha adaptada (código de color y palabras clave) sobre núcleo, mitocondria, ribosomas, retículo endoplasmático y membrana; elaboran boceto etiquetado. Docente y PIE devuelven preguntas orientadoras: "¿Qué tipo de organismo estamos modelando y cómo obtiene energía esa célula?".');
    h.addPara('Desarrollo Bloque 2 (43–78 min): Tras alarma intermedia, 35 min para construir, rotular y explicar el modelo 3D. Quienes terminan antes resuelven Desafío de Transferencia Laboral: caso sobre intoxicación alimentaria o fatiga muscular en trabajadores agrícolas de Parral. PIE brinda andamiaje focalizado a NEE / ingreso tardío.');
    h.addPara('Cierre Blindado (78–90 min): Alarma 10 min antes. Limpieza supervisada por Inspector/a de Seguridad + Ticket de Salida: relacionar 3 organelos con su función vital y contestar "¿Qué recurso o estrategia de equipo te ayudó más a comprender el funcionamiento celular hoy y qué aspecto aún necesitas reforzar?". Plenario breve (2 grupos).');

    h.addSection('Plantilla de Entrega Asincrónica (90 minutos)');
    h.addBullet('Docente / Equipo Co-docencia (PIE)', '________________________________________________');
    h.addBullet('Nivel y Modalidad (Decreto 10/2022 o 257/2009)', '_______________________________________');
    h.addBullet('Objetivo de Aprendizaje', '[Verbo habilidad] + [contenido conceptual/procedimental] + [actitud transversal].');
    h.addBullet('Ruta 90 min', 'Inicio y check-list 3\' (0–15\') · Desarrollo Bloque 1 (15–45\') · Bloque 2 + Transferencia + PIE (45–78/80\') · Cierre Blindado + Ticket (últimos 10–12\').');

    h.finalize('Taller_Experiencias_Aprendizaje_EPJA_CEIA_2026.pdf');
    showToast('Descarga iniciada: Taller_Experiencias_Aprendizaje_EPJA_CEIA_2026.pdf');
  }

  function descargarPlantillaPDF() {
    const h = crearHelperPDF();
    if (!h) return;
    const d = getDraft();
    showToast('Generando PDF de tu experiencia de aprendizaje…');

    h.addTitleBanner(
      'PLANTILLA DE ENTREGA ASINCRÓNICA · JORNADA 17 DE DICIEMBRE',
      'Matriz de Diseño de Experiencia de Aprendizaje (90 min)',
      'CEIA Juanita Zúñiga Fuentes · Parral · Estándares Nivel Destacado Portafolio EPJA 2026'
    );

    h.addSection('Identificación de la Experiencia');
    h.addBullet('Docente / Equipo Co-docencia (PIE)', d.docente || '______________________________________________');
    h.addBullet('Nivel y Modalidad', d.nivel || '______________________________________________');
    h.addBullet('Asignatura / Módulo TP', d.asig || '______________________________________________');

    h.addSection('1. Objetivo de Aprendizaje (Habilidad + Conocimiento + Actitud)');
    h.addPara(d.oa || '[Completar: Verbo observable de habilidad + contenido conceptual/procedimental + actitud transversal de seguridad, colaboración o respeto a la diversidad.]');

    h.addSection('2. Inicio y Habilitación (minutos 0 a 15)');
    h.addPara(d.inicio || '[Completar: Pauta Cero / macrotipo, roles rotativos, check-list preventivo de 3 min, activación y preguntas literales entre comillas incluyendo equidad de género.]');

    h.addSection('3. Desarrollo · Bloque 1 (aprox. minutos 15 a 45)');
    h.addPara(d.bloque1 || '[Completar: Actividad centrada en estudiantes, material concreto y pregunta orientadora de mediación docente/PIE sin entregar la respuesta directa.]');

    h.addSection('4. Desarrollo · Bloque 2 + Desafío de Transferencia Laboral (45 a 78/80 min)');
    h.addPara(d.bloque2 || '[Completar: Producto principal, Desafío de Transferencia Laboral contextualizado a Parral / mundo del trabajo y andamiaje focalizado PIE.]');

    h.addSection('5. Cierre Metacognitivo Blindado (últimos 10 a 12 minutos)');
    h.addPara(d.cierre || '[Completar: Alarma 10 min antes del timbre, Ticket de Salida con pregunta metacognitiva literal y verificación de orden por el Inspector/a de Seguridad.]');

    h.addSection('Autoverificación Nivel Destacado');
    CHECKS.forEach(c => {
      const ok = c.test(d);
      h.addPara((ok ? '[✓] ' : '[  ] ') + c.label, { gap: 1.8 });
    });

    h.finalize('Mi_Experiencia_Aprendizaje_CEIA_2026.pdf');
    showToast('Descarga iniciada: Mi_Experiencia_Aprendizaje_CEIA_2026.pdf');
  }

  // Bind export & print buttons
  ['btnDescargarPptx', 'btnDescargarPptx2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.onclick = descargarPPTX;
  });
  ['btnDescargarPdf', 'btnDescargarPdf2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.onclick = descargarDocumentoPDF;
  });
  const btnPlantPdf = document.getElementById('btnDescargarPlantillaPdf');
  if (btnPlantPdf) btnPlantPdf.onclick = descargarPlantillaPDF;
  const btnImp = document.getElementById('btnImprimir');
  if (btnImp) btnImp.onclick = () => window.print();

  goToSlide(0);

  // Support direct download links from #dia-experiencia-dia-1 (?descargar=pdf|pptx|plantilla-pdf)
  try {
    const dl = new URLSearchParams(location.search).get('descargar');
    if (dl === 'pdf') setTimeout(descargarDocumentoPDF, 400);
    else if (dl === 'pptx') setTimeout(descargarPPTX, 400);
    else if (dl === 'plantilla-pdf') setTimeout(descargarPlantillaPDF, 400);
  } catch (e) {}
})();
