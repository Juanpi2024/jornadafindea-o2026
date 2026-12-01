/* Interactividad de la Guía Visual Docente · Sistema SAAT (100 % datos ficticios) */
(function () {
  'use strict';

  /* 1. Simulador de acceso y recuperación de contraseña */
  const LOGIN_VIEWS = {
    login: `
      <div class="login-grid">
        <div class="login-brand">
          <p class="saat-logo-txt">(S<span>AA</span>T)</p>
          <strong style="font-size:18px;display:block">Sistema SAAT</strong>
          <span class="ceia-badge-naranja">CEIA JUANITA ZÚÑIGA · PARRAL</span>
        </div>
        <div class="login-form">
          <div>
            <div class="saat-lbl"><span>Usuario o email</span></div>
            <div class="saat-inp">funcionario.ejemplo@ceia.cl</div>
          </div>
          <div>
            <div class="saat-lbl">
              <span>Contraseña</span>
              <span class="link-am">¿Olvidó su contraseña?</span>
            </div>
            <div class="saat-inp">••••••••</div>
          </div>
          <div class="saat-btn-pri">Ingresar al Sistema</div>
          <div class="saat-meta">© 2026 CEIA Juanita Zúñiga · SAAT v1.0 · Desarrollado por <strong>Daniel Scarlazzetta</strong></div>
        </div>
      </div>`,
    rec1: `
      <div class="login-grid">
        <div class="login-brand">
          <p class="saat-logo-txt">(S<span>AA</span>T)</p>
          <strong style="font-size:18px;display:block">Recuperar acceso</strong>
          <span class="ceia-badge-naranja">PASO 1 DE 2</span>
        </div>
        <div class="login-form">
          <p style="margin:0;font-size:13px;color:#C7DCFA">Ingresa tu usuario SAAT o correo institucional y tu <strong>RUN</strong> para verificar tu identidad.</p>
          <div>
            <div class="saat-lbl"><span>Usuario o email</span></div>
            <div class="saat-inp">correo@ceia.cl</div>
          </div>
          <div>
            <div class="saat-lbl"><span>RUN</span></div>
            <div class="saat-inp">12.345.678-9</div>
          </div>
          <div class="saat-btn-pri">Continuar →</div>
        </div>
      </div>`,
    rec2: `
      <div class="login-grid">
        <div class="login-brand">
          <p class="saat-logo-txt">(S<span>AA</span>T)</p>
          <strong style="font-size:18px;display:block">Nueva contraseña</strong>
          <span class="ceia-badge-naranja">PASO 2 DE 2</span>
        </div>
        <div class="login-form">
          <p style="margin:0;font-size:13px;color:#C7DCFA">Crea una nueva contraseña de <strong>al menos 6 caracteres</strong> y confírmala; ambas deben coincidir.</p>
          <div>
            <div class="saat-lbl"><span>Nueva contraseña</span></div>
            <div class="saat-inp">••••••••</div>
          </div>
          <div>
            <div class="saat-lbl"><span>Repetir contraseña</span></div>
            <div class="saat-inp">••••••••</div>
          </div>
          <div class="saat-btn-pri">Guardar contraseña</div>
        </div>
      </div>`
  };

  const loginSim = document.getElementById('loginSim');
  function renderLogin(step) {
    if (loginSim) loginSim.innerHTML = LOGIN_VIEWS[step] || LOGIN_VIEWS.login;
    document.querySelectorAll('[data-login-step]').forEach(b => {
      b.classList.toggle('activo', b.dataset.loginStep === step);
    });
  }
  document.querySelectorAll('[data-login-step]').forEach(b => {
    b.addEventListener('click', () => renderLogin(b.dataset.loginStep));
  });
  renderLogin('login');

  /* 1B. Selector de funciones en el CEIA + Prototipo Auxiliares 2027 */
  const ROL_VIEWS = {
    todos: `
      <div class="rol-box">
        <h3>Docentes, PIE y Equipo Multidisciplinario · Acceso integral</h3>
        <p class="muted" style="margin:0">Cuentan con visibilidad completa de los módulos de consulta y reportes de SAAT para detectar señales tempranas y preparar entrevistas o consejos:</p>
        <ul class="rol-list">
          <li><strong>Centro de Reportes (8 reportes):</strong> Asistencia, Notas, Matrículas, Etnia, Alumnos PIE, Alumno Regular, Retirados y Procedencia.</li>
          <li><strong>Control de Asistencia:</strong> Proyección al 80 % (<em>Ver Resumen</em>) y asistencia diaria (<em>Libro de Clases</em>).</li>
          <li><strong>Perfil Académico 360°:</strong> Notas, calendario verde/rojo, anotaciones y atrasos en un PDF personalizable por secciones.</li>
        </ul>
      </div>`,
    matricula: `
      <div class="rol-box">
        <h3>Asistentes · Administración de Matrícula y Asistencias Diarias</h3>
        <p class="muted" style="margin:0">Sostienen la base de datos diaria sobre la que operan todas las alertas tempranas de SAAT:</p>
        <ul class="rol-list">
          <li><strong>Mantenedor de Matrículas:</strong> Ingreso de nuevas matrículas con <strong>fecha real de inicio</strong> (define el total de clases del estudiante en la proyección), edición, retiros oportunos y reintegros.</li>
          <li><strong>Toma de Asistencia Diaria:</strong> Registro diario por curso en <em>Control de Asistencia → Tomar Asistencia</em>, reflejado en tiempo real en el <em>Libro de Clases</em> (con trazabilidad <em>Quién registró</em>) y en el <em>Reporte de Asistencia</em>.</li>
          <li><strong>En tu taller hoy:</strong> Cuéntanos qué trabas ralentizan la matrícula o la toma diaria y qué mejora técnica ahorraría más tiempo en 2027.</li>
        </ul>
      </div>`,
    anotaciones: `
      <div class="rol-box">
        <h3>Gestión de Anotaciones, Asistencias y Atrasos</h3>
        <p class="muted" style="margin:0">Conecta el seguimiento disciplinario y convivencial con la asistencia diaria y la puntualidad:</p>
        <ul class="rol-list">
          <li><strong>Módulo de Anotaciones:</strong> Registro y consulta por curso/semestre (<em>Positivas, Leves, Graves, Gravísimas y Registros</em>), control de notificación al apoderado y exportación PDF sin errores de transcripción.</li>
          <li><strong>Asistencias y Atrasos:</strong> Cruce de patrones de inasistencia en calendario y atrasos reiterados para activar derivaciones o entrevistas a tiempo.</li>
          <li><strong>En tu taller hoy:</strong> Propón cómo mejorar el registro de anotaciones y qué alertas automáticas te ayudarían en 2027.</li>
        </ul>
      </div>`,
    notas: `
      <div class="rol-box">
        <h3>Módulo de Notas · Carga, verificación y reportes oficiales</h3>
        <p class="muted" style="margin:0">Asegura que las calificaciones informadas desde docentes/UTP estén completas y listas para emisión oficial:</p>
        <ul class="rol-list">
          <li><strong>Carga y verificación:</strong> Ingreso de evaluaciones por asignatura y semestre, detectando oportunamente etiquetas de <em>"Faltan alumnos con nota"</em> en el Ranking.</li>
          <li><strong>Informes inmediatos:</strong> Emisión de <em>Informe Individual</em> (con casilla <strong>Calcular promedios finales</strong> cuando el alumno lo requiere antes del cierre), <em>Notas por Asignatura</em>, <em>Consolidado</em> y <em>Cursos por Promedio</em>.</li>
          <li><strong>En tu taller hoy:</strong> Señala los cuellos de botella del flujo de notas y qué automatizaciones o limpieza de catálogo priorizarías en 2027.</li>
        </ul>
      </div>`,
    atrasos: `
      <div class="rol-box">
        <h3>Módulo de Atrasos · Control de entrada y seguimiento semanal</h3>
        <p class="muted" style="margin:0">Captura la primera señal temprana de riesgo de inasistencia o deserción:</p>
        <ul class="rol-list">
          <li><strong>Registro diario de atrasos:</strong> Hora exacta de llegada, clasificación <em>Justificado / Injustificado</em> y observación (ej. locomoción, viaja del campo, autorizado).</li>
          <li><strong>Reporte de Atrasos por Curso:</strong> Filtros por año, curso, fechas, semestre o <strong>semana específica</strong>, ranking de estudiantes reiterados y exportación PDF.</li>
          <li><strong>En tu taller hoy:</strong> Evalúa la rapidez del registro en hora punta y qué alerta automática debería avisar al 3° o 5° atraso en 2027.</li>
        </ul>
      </div>`,
    auxiliares: `
      <div class="saat-frame">
        <div class="saat-bar">
          <span class="saat-dots"><i></i><i></i><i></i></span>
          <span class="saat-url">PROPUESTA EN DEMO · Bitácora Visual de Espacios y Resguardo</span>
          <span class="saat-tag-demo">DEMO · EN EVALUACIÓN</span>
        </div>
        <div class="saat-body">
                  <div class="aux-demo-banner">
                    <strong>⚠️ Apéndice en evaluación (aún no existe en SAAT):</strong> Al igual que el SAAT ha ido incorporando módulos administrativos, reglamentos y planificadores, esta es una propuesta en demo para que el <strong>equipo de auxiliares (y dirección) la evalúe, valide y opine</strong> si resulta útil para respaldar su trabajo diario. No sube ni guarda fotografías reales.
        </div>
<p style="margin:0 0 12px;font-size:13.5px;color:#DCE9F8">
            <strong style="color:#FDE047">¿Cómo funcionaría esta propuesta?</strong> Permitiría a los
            <strong>Auxiliares de Servicio</strong> subir una foto rápida (con fecha, hora y turno automáticos)
            de cómo encuentran o entregan <strong>baños, salas, comedor o talleres</strong> — para <strong>respaldar y blindar su trabajo</strong> y reportar daños o fallas con evidencia objetiva.
          </p>
          <div class="demo-controls">
            <div class="demo-field">
              <label for="auxSector">Dependencia / Espacio</label>
              <select id="auxSector">
                <option value="banos">🚽 Baños</option>
                <option value="salas">🏫 Salas de clases</option>
                <option value="comedor">🍽️ Comedor</option>
                <option value="talleres">🛠️ Talleres / Patios</option>
              </select>
            </div>
            <div class="demo-field">
              <label for="auxEstado">Tipo de registro</label>
              <select id="auxEstado">
                <option value="hallazgo">⚠️ Hallazgo / Desorden o daño encontrado</option>
                <option value="limpio">✅ Entregado limpio (respaldo de cierre)</option>
                <option value="falla">🔧 Falla de mantención (agua, luz, chapa)</option>
              </select>
            </div>
            <div class="demo-field">
              <label for="auxTurno">Turno</label>
              <select id="auxTurno">
                <option value="Mañana (08:00–13:30)">Mañana</option>
                <option value="Tarde (14:00–18:30)">Tarde</option>
                <option value="Noche (18:45–22:15)">Noche</option>
              </select>
            </div>
          </div>
          <div id="auxPreview"></div>
        </div>
      </div>`
  };

  const rolDetalle = document.getElementById('rolDetalle');
  function renderAuxPreview() {
    const prev = document.getElementById('auxPreview');
    if (!prev) return;
    const sec = document.getElementById('auxSector').value;
    const est = document.getElementById('auxEstado').value;
    const tur = document.getElementById('auxTurno').value;
    const metaSec = {
      banos: { ico: '🚽', nom: 'Baños estudiantes (Sector 1)' },
      salas: { ico: '🏫', nom: 'Sala de clases 3° Medio' },
      comedor: { ico: '🍽️', nom: 'Comedor principal CEIA' },
      talleres: { ico: '🛠️', nom: 'Taller especialidad / Patio' }
    }[sec];
    const metaEst = {
      limpio: { cls: '', badge: 'RESPALDO DE ENTREGA LIMPIA', desc: 'Espacio sanitizado, ordenado y sin novedades al cierre de turno. Respaldo visual archivado.' },
      hallazgo: { cls: 'alerta', badge: 'HALLAZGO REGISTRADO · CON EVIDENCIA', desc: 'Se registra estado en que se encontró el espacio al cambio de turno o tras recreo para resguardo e informe a inspectoría.' },
      falla: { cls: 'falla', badge: 'AVISO DE MANTENCIÓN GENERADO', desc: 'Se reporta desperfecto físico (llave/luz/chapa/mobiliario) con foto, fecha y hora exacta del primer aviso.' }
    }[est];
    prev.innerHTML = `
      <div class="aux-evidencia">
        <div class="aux-foto-sim">
          <span class="aux-foto-ico">${metaSec.ico}</span>
          <strong style="display:block;font-size:13.5px;color:#fff">📷 Foto adjunta de respaldo</strong>
          <small style="color:#9BB2D6;display:block;margin-top:3px">Sello automático: 02/12/2026 · 14:35 hrs</small>
          <span class="aux-sello ${metaEst.cls}">${metaEst.badge}</span>
        </div>
        <div>
          <strong style="color:#FDE047;display:block;font-size:14.5px;margin-bottom:4px">${metaSec.nom}</strong>
          <p style="margin:0 0 8px;font-size:13px;color:#DCE9F8">${metaEst.desc}</p>
          <div style="font-size:12px;color:#9BB2D6;margin-bottom:10px">
            <strong>Turno:</strong> ${tur} · <strong>Registrado por:</strong> Auxiliar de turno (ejemplo ficticio)
          </div>
          <div class="demo-btns" style="margin:0">
            <span class="s-btn verde" style="cursor:default">📷 Subir foto (Wi-Fi CEIA)</span>
            <span class="s-btn osc" style="cursor:default">📄 Exportar respaldo PDF</span>
          </div>
        </div>
      </div>`;
  }

    function esModoApendiceAux() {
    try {
      const sp = new URLSearchParams(location.search);
      return sp.get('apendice') === 'auxiliares' || location.hash === '#apendice-auxiliares';
    } catch (e) {
      return location.hash === '#apendice-auxiliares';
    }
  }

  function renderRol(rol) {
    if (!rolDetalle) return;
    if (rol === 'auxiliares' && !esModoApendiceAux()) rol = 'todos';
    rolDetalle.innerHTML = ROL_VIEWS[rol] || ROL_VIEWS.todos;
    document.querySelectorAll('[data-rol]').forEach(b => b.classList.toggle('activo', b.dataset.rol === rol));
    if (rol === 'auxiliares') {
      ['auxSector', 'auxEstado', 'auxTurno'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', renderAuxPreview);
      });
      renderAuxPreview();
    }
  }
  document.querySelectorAll('[data-rol]').forEach(b => {
    b.addEventListener('click', () => renderRol(b.dataset.rol));
  });
  function sincronizarModoApendice() {
    const modoAux = esModoApendiceAux();
    if (modoAux) {
      document.documentElement.setAttribute('data-modo', 'apendice-aux');
      document.body.classList.add('modo-apendice-aux');
      renderRol('auxiliares');
    } else {
      document.documentElement.removeAttribute('data-modo');
      document.body.classList.remove('modo-apendice-aux');
      renderRol('todos');
    }
  }
  window.addEventListener('hashchange', sincronizarModoApendice);
  sincronizarModoApendice();

  /* 2. Tabs de módulos + saltos desde el panel de inicio */
  function abrirModulo(id, scroll) {
    document.querySelectorAll('[data-mod]').forEach(b => b.classList.toggle('activo', b.dataset.mod === id));
    document.querySelectorAll('.mod-panel').forEach(p => p.classList.toggle('activo', p.id === 'mod-' + id));
    if (scroll) {
      const sec = document.getElementById('modulos');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  document.querySelectorAll('[data-mod]').forEach(b => {
    b.addEventListener('click', () => abrirModulo(b.dataset.mod, false));
  });
  document.querySelectorAll('[data-jump-mod]').forEach(b => {
    b.addEventListener('click', () => abrirModulo(b.dataset.jumpMod, true));
  });

  /* 3. Simulador Reporte de Asistencia */
  const ASIS_CURSOS = [
    { id: 'hc12', nombre: '1° y 2° HC', alumnos: 28, clases: 2800, pres: 1512, pct: 54.0 },
    { id: 'bas78', nombre: '7° y 8° Básico con oficio', alumnos: 16, clases: 1920, pres: 1114, pct: 58.0 },
    { id: 'tp3p', nombre: '3° Medio TP Párvulo', alumnos: 22, clases: 2640, pres: 1901, pct: 72.0 },
    { id: 'tp4e', nombre: '4° Medio TP Eléctrico', alumnos: 12, clases: 1440, pres: 1195, pct: 83.0 }
  ];
  const simAnio = document.getElementById('simAnio');
  const simCurso = document.getElementById('simCurso');
  const simMes = document.getElementById('simMes');
  const asisBotones = document.getElementById('asisBotones');
  const asisTabla = document.getElementById('asisTabla');

  function renderAsis() {
    if (!asisBotones || !asisTabla) return;
    const curso = simCurso.value;
    const mes = simMes.value;
    const anio = simAnio.value;
    const factor = mes === 'anual' ? 1 : (mes === 'marzo' ? 0.14 : mes === 'mayo' ? 0.13 : 0.12);

    const botonesCurso = curso !== 'todos'
      ? `<span class="s-btn verde">⬇ Descargar CSV (este curso)</span>
         <span class="s-btn osc">👁 Ver PDF (este curso)</span>`
      : '';
    asisBotones.innerHTML = botonesCurso +
      `<span class="s-btn verde">⬇ Descargar CSV (todos los cursos)</span>
       <span class="s-btn osc">👁 Ver PDF (todos los cursos)</span>`;

    const filas = (curso === 'todos' ? ASIS_CURSOS : ASIS_CURSOS.filter(c => c.id === curso)).map(c => {
      const cl = Math.round(c.clases * factor);
      const pr = Math.round(c.pres * factor);
      const cls = c.pct >= 80 ? 'pct-ok' : c.pct >= 65 ? 'pct-warn' : 'pct-bad';
      return `<tr>
        <td><strong>${c.nombre}</strong> <small style="color:#9BB2D6">(${anio})</small></td>
        <td>${c.alumnos}</td>
        <td>${cl}</td>
        <td class="pct-ok">${pr}</td>
        <td class="${cls}">${c.pct.toFixed(1)}%</td>
      </tr>`;
    }).join('');

    asisTabla.innerHTML = `
      <thead><tr><th>Curso (ejemplo ficticio)</th><th>Alumnos</th><th>Clases</th><th>Presentes</th><th>% Asistencia</th></tr></thead>
      <tbody>${filas}</tbody>`;
  }
  [simAnio, simCurso, simMes].forEach(el => el && el.addEventListener('change', renderAsis));
  renderAsis();

  /* 4. Simulador Checkbox "Calcular promedios finales" (Reporte de Notas) */
  const chkCalcProm = document.getElementById('chkCalcProm');
  const notaPreview = document.getElementById('notaPreview');
  function renderNotaPreview() {
    if (!notaPreview) return;
    const calc = chkCalcProm && chkCalcProm.checked;
    notaPreview.innerHTML = calc
      ? `<strong style="color:#34D399">Con "Calcular promedios finales" activado:</strong><br>
         Artes Visuales (1 nota registrada: 5.5) → Promedio Final: <strong class="pct-ok">5.5</strong><br>
         <small style="color:#9BB2D6">Calcula usando solo las notas registradas hasta hoy para emitir el PDF de inmediato.</small>`
      : `<strong style="color:#FBBF24">Sin activar la casilla (modo normal a mitad de semestre):</strong><br>
         Artes Visuales (faltan evaluaciones) → Promedio Final: <strong class="pct-warn">Pend.</strong><br>
         <small style="color:#9BB2D6">El informe indica "Falta una o más notas — no se puede calcular promedio final".</small>`;
  }
  if (chkCalcProm) chkCalcProm.addEventListener('change', renderNotaPreview);
  renderNotaPreview();

  /* 5. Simulador Control de Asistencia (Ver Resumen + ordenamientos) */
  const ALUMNOS_RESUMEN = [
    { n: 1, nombre: 'Estudiante Ejemplo 1', clases: 120, pres: 108, rest: 30, ret: false },
    { n: 2, nombre: 'Estudiante Ejemplo 2', clases: 120, pres: 86, rest: 30, ret: false },
    { n: 3, nombre: 'Estudiante Ejemplo 3 (Retirado)', clases: 40, pres: 15, rest: 0, ret: true },
    { n: 4, nombre: 'Estudiante Ejemplo 4 (Matrícula julio)', clases: 65, pres: 55, rest: 30, ret: false },
    { n: 5, nombre: 'Estudiante Ejemplo 5', clases: 120, pres: 64, rest: 30, ret: false }
  ];
  const resumenTabla = document.getElementById('resumenTabla');

  function renderResumen(criterio) {
    if (!resumenTabla) return;
    const copia = ALUMNOS_RESUMEN.map(a => {
      const pct = Math.round((a.pres / a.clases) * 100);
      const totAnio = a.clases + a.rest;
      const minP = Math.round((a.pres / totAnio) * 100);
      const maxP = Math.round(((a.pres + a.rest) / totAnio) * 100);
      const estado = maxP < 80 ? { t: 'Repite', cl: 'bad' }
        : minP >= 80 ? { t: 'Aprobado', cl: 'ok' }
        : { t: 'En riesgo', cl: 'warn' };
      return { ...a, pct, minP, maxP, estado };
    });

    if (criterio === 'retirados') copia.sort((a, b) => Number(b.ret) - Number(a.ret));
    else if (criterio === 'pct') copia.sort((a, b) => a.pct - b.pct);
    else if (criterio === 'restantes') copia.sort((a, b) => a.rest - b.rest);
    else copia.sort((a, b) => a.n - b.n);

    resumenTabla.innerHTML = `
      <thead>
        <tr><th>#</th><th>Estudiante (ficticio)</th><th>Clases</th><th>Presentes</th><th>% Actual</th><th>Días rest.</th><th>Proyección (mín–máx)</th><th>Estado</th></tr>
      </thead>
      <tbody>
        ${copia.map(a => `
          <tr class="${a.ret ? 'retirado' : ''}">
            <td>${a.n}</td>
            <td><strong>${a.nombre}</strong></td>
            <td>${a.clases}</td>
            <td>${a.pres}</td>
            <td class="${a.pct >= 80 ? 'pct-ok' : a.pct >= 65 ? 'pct-warn' : 'pct-bad'}">${a.pct}%</td>
            <td>${a.rest}</td>
            <td>${a.minP}% – ${a.maxP}%</td>
            <td><span class="estado-pill ${a.estado.cl}">${a.estado.t}</span></td>
          </tr>`).join('')}
      </tbody>`;
  }
  document.querySelectorAll('#sortBtns [data-sort]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#sortBtns [data-sort]').forEach(x => x.classList.remove('activo'));
      b.classList.add('activo');
      renderResumen(b.dataset.sort);
    });
  });
  renderResumen('lista');

  /* Popover Libro de Clases */
  const libroPopover = document.getElementById('libroPopover');
  const btnQuien = document.getElementById('btnQuien');
  const btnLibroPdf = document.getElementById('btnLibroPdf');
  if (btnQuien && libroPopover) {
    btnQuien.addEventListener('click', () => {
      libroPopover.innerHTML = `
        <strong style="color:#60A5FA">Registro de quién pasó asistencia:</strong><br>
        • 15 Sep · 08:44 · <em>Inspector/a de turno</em><br>
        • 14 Sep · 19:15 · <em>Encargado/a jornada vespertina</em><br>
        <small style="color:#9BB2D6">Muestra quién registró la asistencia por última vez en cada día.</small>`;
    });
  }
  if (btnLibroPdf && libroPopover) {
    btnLibroPdf.addEventListener('click', () => {
      libroPopover.innerHTML = `
        <strong style="color:#FDE047">Exportar PDF mensual del Libro de Clases:</strong><br>
        Despliega únicamente los meses que ya tienen asistencia registrada y genera la sábana oficial del mes (con totales P, A, Días y %).`;
    });
  }

  /* 6. Selector PDF interactivo en Perfil Académico 360° */
  const pdfChecks = document.getElementById('pdfChecks');
  const pdfMsg = document.getElementById('pdfMsg');
  function renderPdfMsg() {
    if (!pdfChecks || !pdfMsg) return;
    const sel = Array.from(pdfChecks.querySelectorAll('input:checked')).map(i => i.value);
    pdfMsg.innerHTML = sel.length
      ? `📄 Tu PDF personalizado incluirá: <strong>${sel.join(' + ')}</strong>.`
      : `⚠️ Selecciona al menos una sección para generar el Perfil Académico en PDF.`;
  }
  if (pdfChecks) {
    pdfChecks.addEventListener('change', renderPdfMsg);
    renderPdfMsg();
  }

  /* 7. Simulador Reporte de Atrasos por período */
  const ATRASO_DATA = {
    anual: {
      badge: 'Vista acumulada del año (ejemplo ilustrativo)',
      kpis: [['640', 'Total atrasos'], ['592', 'Injustificados'], ['48', 'Justificados'], ['94', 'Alumnos afectados']],
      cursos: [['3° y 4° HC', 162, 100], ['1° y 2° TP Eléctrico', 138, 85], ['3° TP Párvulo', 94, 58], ['4° TP Párvulo', 28, 18]]
    },
    sem38: {
      badge: 'Filtro activo: Semana 38 (14/09 – 18/09)',
      kpis: [['4', 'Total atrasos'], ['3', 'Injustificados'], ['1', 'Justificados'], ['4', 'Alumnos afectados']],
      cursos: [['1° y 2° TP Eléctrico', 1, 100], ['3° TP Eléctrico', 1, 100], ['4° TP Párvulo', 1, 100], ['1° y 2° HC', 1, 100]]
    }
  };
  const atrasoSim = document.getElementById('atrasoSim');
  function renderAtrasos(per) {
    if (!atrasoSim) return;
    const d = ATRASO_DATA[per] || ATRASO_DATA.anual;
    atrasoSim.innerHTML = `
      <div style="border:1px solid #FACC15;background:rgba(250,204,21,0.1);padding:7px 11px;border-radius:8px;font-size:12.5px;color:#FDE047;margin-bottom:12px">
        📅 ${d.badge}
      </div>
      <div class="stat-row" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">
        ${d.kpis.map(([v, k]) => `<div class="stat-box"><b>${v}</b><small>${k}</small></div>`).join('')}
      </div>
      <div class="perfil-box">
        <h4>Atrasos por curso</h4>
        ${d.cursos.map(([n, cnt, w]) => `
          <div class="bar-item">
            <div class="bar-head"><span>${n}</span><strong>${cnt}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${w}%"></div></div>
          </div>`).join('')}
      </div>`;
  }
  document.querySelectorAll('#atrasoPeriodo [data-per]').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#atrasoPeriodo [data-per]').forEach(x => x.classList.remove('activo'));
      b.classList.add('activo');
      renderAtrasos(b.dataset.per);
    });
  });
  renderAtrasos('anual');

  /* 8. Mini práctica interactiva V/F (#practica) */
  const PRACTICA = [
    {
      e: 'El Sistema SAAT puede abrirse desde mi casa o teléfono móvil usando datos de internet normales.',
      ok: false,
      r: 'Falso. SAAT es una plataforma web local (http://192.168.100.3:8080/) y solo funciona dentro de las dependencias del CEIA.'
    },
    {
      e: 'Si olvido mi contraseña de SAAT, puedo recuperarla desde el enlace amarillo usando mi usuario/correo y mi RUN.',
      ok: true,
      r: 'Verdadero. La recuperación tiene 2 pasos: validar usuario/correo + RUN y definir una nueva clave de mínimo 6 caracteres.'
    },
    {
      e: 'Para que las calificaciones aparezcan en Reporte de Notas de SAAT, primero debo informarlas a coordinación de UTP.',
      ok: true,
      r: 'Verdadero. Según el manual docente, la carga de notas al sistema la realizan otros funcionarios una vez informadas a UTP.'
    },
    {
      e: 'En Control de Asistencia → Ver Resumen, todos los alumnos del curso tienen siempre exactamente la misma cantidad de días de clase.',
      ok: false,
      r: 'Falso. La columna de clases varía entre estudiantes porque depende de la fecha en que comenzó a regir su matrícula.'
    },
    {
      e: 'En el Perfil Académico de un estudiante puedo elegir qué secciones incluir en el PDF (por ejemplo, solo Asistencia y Atrasos).',
      ok: true,
      r: 'Verdadero. Al presionar Descargar PDF se despliega un selector para marcar todas las secciones o combinar solo las pertinentes.'
    },
    {
      e: 'En el Reporte de Atrasos por Curso es posible filtrar por una semana específica del calendario y exportar el resultado en PDF.',
      ok: true,
      r: 'Verdadero. Incluye filtros por año, curso, rango de fechas, semestre y selector de semana específica, más el botón Exportar Reporte.'
    }
  ];

  const vfCont = document.getElementById('vfPractica');
  const vfResumen = document.getElementById('vfResumen');
  const vfReset = document.getElementById('vfReset');
  let respuestas = {};

  function renderPractica() {
    if (!vfCont) return;
    vfCont.innerHTML = PRACTICA.map((p, i) => {
      const r = respuestas[i];
      const contestada = r !== undefined;
      const bien = contestada && r === p.ok;
      return `
        <article class="vf-item ${contestada ? (bien ? 'bien' : 'mal') : ''}">
          <p class="vf-enun"><span class="vf-num">${i + 1}</span>${p.e}</p>
          <div class="vf-botones">
            <button type="button" class="vf-btn ${contestada && r === true ? (bien ? 'elegida-ok' : 'elegida-mal') : ''}" data-vf="${i}:1">Verdadero</button>
            <button type="button" class="vf-btn ${contestada && r === false ? (bien ? 'elegida-ok' : 'elegida-mal') : ''}" data-vf="${i}:0">Falso</button>
          </div>
          ${contestada ? `<p class="vf-retro"><strong>${bien ? '¡Correcto!' : 'Ojo con este detalle:'}</strong> ${p.r}</p>` : ''}
        </article>`;
    }).join('');

    vfCont.querySelectorAll('[data-vf]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [idx, val] = btn.dataset.vf.split(':');
        respuestas[Number(idx)] = val === '1';
        renderPractica();
      });
    });

    const totalResp = Object.keys(respuestas).length;
    const aciertos = Object.entries(respuestas).filter(([i, v]) => PRACTICA[Number(i)].ok === v).length;
    if (vfResumen) {
      const span = vfResumen.querySelector('span');
      if (span) {
        span.innerHTML = totalResp === 0
          ? 'Responde las 6 afirmaciones para verificar lo esencial del manual.'
          : totalResp < PRACTICA.length
            ? `Llevas <strong>${totalResp} de ${PRACTICA.length}</strong> respondidas (${aciertos} correctas).`
            : `Completado: <strong>${aciertos} de ${PRACTICA.length}</strong> correctas. ¡Ya estás listo/a para el taller!`;
      }
    }
  }
  if (vfReset) {
    vfReset.addEventListener('click', () => {
      respuestas = {};
      renderPractica();
    });
  }
  renderPractica();
})();
