/* =====================================================================
   APP CEIA 2027 · "Jornadas fin de año"
   Calendario → nómina del día → dosier con las matrices.
   Todo pasa por una sola función en Supabase: esta página no tiene
   llaves y no toca la base de datos directamente.
   ===================================================================== */

const API = 'https://igmmdzrumksuuueqtnex.supabase.co/functions/v1/talleres';
// La casilla de sugerencias vive en su propia función: si falla, la jornada sigue.
const API_SUG = 'https://igmmdzrumksuuueqtnex.supabase.co/functions/v1/sugerencias';
const MAX_PALABRAS = 2000;
const VIDEO_PEI = 'LKYhcTNcrFo';   // resumen del PEI en video

const VIDEO_SAAT = 'RDNitR5rfTo';  // video resumen del SAAT

/* Videos de apoyo que viven en el propio sitio. Verticales, cortos: se ven
   bien en el teléfono, que es donde muchos van a entrar. */
const APOYO = [
  {archivo:'ensenar-jovenes-adultos', titulo:'Cómo enseñar a jóvenes y adultos',
   bajada:'Qué cambia cuando quien aprende ya es adulto y llega después de trabajar.', dur:'1:09'},
  {archivo:'escuela-futuros-rotos', titulo:'La escuela que reescribe futuros rotos',
   bajada:'Para qué existe un CEIA y qué significa para quien vuelve a estudiar.', dur:'0:57'}
];
const LS_YO = 'jfa_yo_v1';
const LS_PEND = 'jfa_pendientes_v1';
const LS_BORR = 'jfa_borrador_';

const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS = ['Lu','Ma','Mi','Ju','Vi','Sá','Do'];

const app = {
  yo: null,          // {nombre, codigo}
  cfg: null,         // respuesta de "config": jornadas y fecha del servidor
  nomina: [],        // nómina pública: nombres, función y avance
  datos: null,       // respuesta de "agenda"
  jornada: null,     // jornada abierta
  chat: {},          // historial del tutor por jornada
  conectado: null
};

/* ---------------------------------------------------------- utilidades */
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const palabras = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const fdate = (iso) => { const [a,m,d] = iso.split('-').map(Number); return `${d} de ${MESES[m-1]}`; };
const fdateLarga = (iso) => {
  const f = new Date(iso + 'T12:00:00');
  return f.toLocaleDateString('es-CL', {weekday:'long', day:'numeric', month:'long'});
};
const ls = {
  get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
  del: (k) => { try { localStorage.removeItem(k); } catch(e){} }
};

function toast(msg, ms) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), ms || 4200);
}

async function api(payload) {
  const r = await fetch(API, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload)
  });
  const d = await r.json().catch(() => ({error: 'El servidor respondió algo ilegible.'}));
  if (d.error) throw new Error(d.error);
  return d;
}
async function apiSug(payload) {
  const r = await fetch(API_SUG, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload)
  });
  const d = await r.json().catch(() => ({error: 'El servidor respondió algo ilegible.'}));
  if (d.error) throw new Error(d.error);
  return d;
}

const esRed = (m) => /Failed to fetch|NetworkError|ilegible|Load failed/i.test(m);
const yoApi = () => ({nombre: app.yo.nombre, codigo: app.yo.codigo || ''});

/* ---------------------------------------------------------- arranque */
document.addEventListener('DOMContentLoaded', () => {
  app.yo = ls.get(LS_YO, null);
  $('#formCodigo').addEventListener('submit', confirmarCodigo);
  $('#formPanel').addEventListener('submit', abrirPanel);
  $('#btnSalir').addEventListener('click', salir);
  $('#codVolver').addEventListener('click', volverNomina);
  $('#nomina').addEventListener('click', (e) => {
    const f = e.target.closest('[data-nombre]');
    if (f) elegir(f.dataset.nombre);
  });
  $('#buscaNomina').addEventListener('input', (e) => pintarNomina(app.jornada, e.target.value));
  $('#tutorBtn').addEventListener('click', () => abrirTutor());
  $('#tutorGlobo').addEventListener('click', () => abrirTutor($('#tutorGlobo').dataset.p || ''));
  $('#tutorCerrar').addEventListener('click', cerrarTutor);
  activarVideos('#tutorialApp');
  $('#formBuzon').addEventListener('submit', enviarSugerencia);
  window.addEventListener('hashchange', ruta);
  window.addEventListener('online', reintentar);
  arrancar();
});

const VISTAS = ['vCodigo','vCalendario','vDia','vJornada','vPanel'];
function vista(id) {
  VISTAS.forEach(v => { const n = $('#'+v); if (n) n.hidden = (v !== id); });
  $('#barraUsuario').hidden = !app.yo;
  const enDosier = (id === 'vJornada');
  $('#tutorFlota').hidden = !enDosier;
  if (!enDosier) { $('#tutorPanel').hidden = true; esconderGlobo(); }
}

/** Arranque público: el calendario y la nómina se ven sin pedir nada.
 *  Si este equipo ya recuerda a alguien, además carga su dosier. */
async function arrancar() {
  try {
    const [cfg, nom] = await Promise.all([api({action:'config'}), api({action:'nomina'})]);
    app.cfg = cfg;
    app.nomina = nom.nomina || [];
    app.conectado = true;
  } catch (ex) {
    app.conectado = false;
    vista('vCalendario');
    $('#calendario').innerHTML = `<p class="err">${esRed(ex.message)
      ? 'No hay conexión con el servidor. Revisa tu internet y vuelve a abrir la página.'
      : esc(ex.message)}</p>`;
    return;
  }
  if (app.yo) await cargar(true); else ruta();
}

/* La jornada completa (con preguntas) vive en "agenda"; la del calendario
   solo trae la cabecera. Cuando hay dosier cargado, ese manda. */
const jornadaPorId = (id) =>
  ((app.datos && app.datos.jornadas) || []).find(x => x.id === id) ||
  ((app.cfg && app.cfg.jornadas) || []).find(x => x.id === id);

function ruta() {
  const h = location.hash.replace('#','');
  if (h === 'panel') { vista('vPanel'); return; }
  if (!app.cfg) { vista('vCalendario'); return; }
  if (h.startsWith('dia-')) { const j = jornadaPorId(h.slice(4)); if (j) return verDia(j); }
  if (h.startsWith('resp-')) {
    const j = jornadaPorId(h.slice(5));
    if (j) {
      if (app.yo && app.datos && puedeEntrar(j)) return verJornada(j);
      return verDia(j);     // cerrada, o todavía sin identificarse
    }
  }
  verCalendario();
}

/* ---------------------------------------------------------- identidad */
let elegido = null;

function elegir(nombre) {
  if (app.yo && app.yo.nombre === nombre && app.datos && app.jornada) {
    location.hash = '#resp-' + app.jornada.id; ruta(); return;
  }
  elegido = nombre;
  $('#codNombre').textContent = nombre;
  $('#inCodigo').value = '';
  $('#errCodigo').hidden = true;
  vista('vCodigo');
  setTimeout(() => { try { $('#inCodigo').focus(); } catch(e){} }, 50);
}

function volverNomina() {
  if (app.jornada) { location.hash = '#dia-' + app.jornada.id; ruta(); }
  else { location.hash = ''; ruta(); }
}

async function confirmarCodigo(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  const err = $('#errCodigo');
  err.hidden = true;
  const codigo = $('#inCodigo').value.trim();
  btn.disabled = true; btn.textContent = 'Comprobando…';
  try {
    const r = await api({action:'entrar', nombre: elegido, codigo});
    app.yo = {nombre: r.nombre, codigo};
    ls.set(LS_YO, app.yo);
    await cargar(false);
    if (app.jornada) location.hash = '#resp-' + app.jornada.id;
    ruta();
  } catch (ex) {
    err.textContent = esRed(ex.message)
      ? 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentar.'
      : /c[oó]digo personal no coincide/i.test(ex.message)
        ? 'Esos dígitos no calzan con tu RUT. Son los 4 de antes del guion.'
        : ex.message;
    err.hidden = false;
  }
  btn.disabled = false; btn.textContent = 'Entrar';
}

function salir() {
  const b = $('#btnSalir');
  if (b.dataset.c !== '1') {
    b.dataset.c = '1'; b.textContent = 'Toca otra vez para salir';
    setTimeout(() => { b.dataset.c=''; b.textContent='No soy yo'; }, 4000);
    return;
  }
  app.yo = null; app.datos = null; ls.del(LS_YO);
  location.hash = ''; ruta();
}

/** Trae el dosier de quien ya se identificó. En modo silencioso (al abrir la
 *  página) un fallo no bloquea nada: se olvida la identidad y sigue el calendario. */
async function cargar(silencioso) {
  try {
    app.datos = await api({action:'agenda', ...yoApi()});
    app.conectado = true;
    if (app.datos.nomina && app.datos.nomina.length) app.nomina = app.datos.nomina;
    $('#quienSoy').innerHTML = `<b>${esc(app.datos.nombre)}</b><small>${esc(app.datos.situacion || 'Funcionario del CEIA')}</small>`;
    ruta();
    reintentar();
    return true;
  } catch (ex) {
    app.conectado = false;
    if (!silencioso) throw ex;
    app.yo = null; app.datos = null; ls.del(LS_YO);
    toast(esRed(ex.message) ? 'Sin conexión con el servidor.' : ex.message);
    ruta();
    return false;
  }
}

/* Presentación de un bloque, cuando necesita decir de dónde viene y para qué.
   Se muestra bajo el título de la parte, antes de la primera pregunta. */
const NOTA_PARTE = {
  '3 · Los cinco elementos': `<div class="solicita">
    <p class="sqk">Los cinco elementos de la cultura educativa</p>
    <p>Son los cinco elementos que define el Mineduc para mirar la cultura de un establecimiento.
      La pregunta no es si tú lo haces bien: es <b>qué tan cerca está lo que el PEI declara de lo
      que vivimos todos los días</b>. Responde por el CEIA completo, desde donde tú lo ves.</p>
    <p class="sqf">Es anónimo: del panel solo sale cuántas personas marcaron cada opción, nunca quién.</p>
  </div>`,
  '4 · Ticket de salida': `<div class="solicita">
    <p class="sqk">La última, y la que más pesa</p>
    <p>De los cinco elementos, cuál está <b>más lejos</b> de lo que declaramos. Los tickets de los 35
      orientan la decisión; el foco 2027 lo define el equipo directivo con todo lo demás a la vista.</p>
  </div>`,
  '2 · Condiciones de seguridad': `<div class="solicita">
    <p class="sqk">Solicitud del Comité Paritario de Higiene y Seguridad</p>
    <p>Aprovechamos esta jornada para pedirte algo del comité: que mires tu propio puesto de trabajo.
      <b>No es una inspección ni una evaluación de tu desempeño</b> — nadie va a ser observado.
      Lo que nos sirve es lo que tú ves todos los días y nosotros no.</p>
    <p class="sqf">Con lo que respondan los 35 armamos la matriz de riesgos y el plan del próximo año.</p>
  </div>`,
  '3 · Mi función en el PEI': `<div class="solicita">
    <p class="sqk">Las mismas preguntas para los seis perfiles</p>
    <p>Este bloque no evalúa a nadie ni revisa si cumpliste tus funciones. Busca <b>dibujar el mapa</b>:
      qué te toca a ti, qué le pasas a otro y dónde ese camino no está claro.
      Lo responden las seis funciones del establecimiento, dirección incluida.</p>
    </div>`,
  '1 · Uso real y utilidad de SAAT': `<div class="solicita">
    <p class="sqk">Diagnóstico honesto de uso</p>
    <p>El <b>Sistema de Alerta y Acompañamiento Temprano (SAAT)</b> es una plataforma propia del CEIA
      desarrollada por el ingeniero informático <b>Daniel Scarlazzetta</b>. Aquí no se evalúa cuánto sabes usarla:
      necesitamos tu experiencia real —aunque la hayas abierto poco o nunca— para mejorarla en 2027.</p>
  </div>`,
  '2 · Qué le falta y tu contribución para 2027': `<div class="solicita">
    <p class="sqk">Co-diseño de SAAT 2027</p>
    <p>Al ser un sistema desarrollado en nuestro propio establecimiento, <b>podemos mejorarlo a la medida del CEIA</b>.
      Cuéntanos qué dato, alerta o flujo te faltó este año y qué contribución concreta propones para la versión 2027.</p>
  </div>`,
  '3 · Del caso a la alerta temprana': `<div class="solicita">
    <p class="sqk">De los datos al acompañamiento</p>
    <p>Conecta el caso que acabas de recorrer con un acuerdo simple y viable desde marzo 2027:
      qué señal miramos en SAAT, cada cuánto tiempo y cómo activamos el apoyo.</p>
  </div>`,
  '1 · Propuesta 2027 para Auxiliares de Servicio': `<div class="solicita">
    <p class="sqk">Módulo en co-diseño para 2027</p>
    <p>Queremos escuchar tu opinión sobre crear en SAAT una <b>Bitácora Visual de Espacios y Resguardo</b>
      (subir fotos con fecha y hora de cómo encuentras o entregas baños, salas, comedor o talleres) para
      <b>blindar tu trabajo</b> y respaldar avisos de mantención.</p>
        </div>`,

  '1 · Apropiación de criterios UTP': `<div class="solicita">
    <p class="sqk">Orientaciones técnicas UTP · Evaluación Diagnóstica EPJA</p>
    <p>Revisa primero las <b>9 láminas técnicas</b> sobre evaluación diagnóstica en Formación General (HC) y
      Formación Diferenciada TP (Atención de Párvulos y Electricidad) antes de responder.</p>
  </div>`,
  '2 · Diseño de tu instrumento diagnóstico (HC / TP)': `<div class="solicita">
    <p class="sqk">Producto esperado de la jornada</p>
    <p>Cada docente diseña su instrumento diagnóstico junto con la <b>Tabla de Especificaciones Diagnóstica</b>
      (con las habilidades priorizadas que quedarán registradas en el Libro de Clases) para entregar a UTP.</p>
  </div>`,
  'Taller · Tres preguntas para acordar': `<div class="solicita">
    <p class="sqk">Construcción colectiva · sin respuestas predefinidas</p>
    <p>Cada pregunta nace de un nudo crítico observado en el ciclo 2026. <b>No hay soluciones prearmadas ni respuestas impuestas</b>: el objetivo es que cada equipo proponga acuerdos reales, contextualizados a sus cursos y jornadas, para instalar en 2027.</p>
  </div>`,
  'Reflexión final · Preguntas abiertas del año': `<div class="solicita">
    <p class="sqk">Cierre de año · mirada personal desde el aula</p>
    <p>Responde brevemente desde tu experiencia real durante 2026. Estos aportes orientan la planificación y los apoyos del próximo año.</p>
  </div>`
};

/* Jornadas que se hacen en el establecimiento, no aquí. Aparecen en el
   calendario para que el mes se vea completo, pero no piden respuestas. */
const PRESENCIALES = new Set(['slep-dia-1', 'slep-dia-2',
  'licenciatura-dia-1', 'licenciatura-dia-2']);
const esPresencial = (j) => PRESENCIALES.has((j || {}).id);

/* ---------------------------------------------------------- mini curso
   Las tres piezas que convierten cada jornada en un mini curso, y que son
   iguales en las once: qué vas a poder hacer al terminar (objetivo), qué se
   espera de una respuesta escrita (criterio) y qué te llevas (cierre).
   Al cargar una jornada nueva basta agregar su entrada aquí. */
const CURSO = {
  'pei-dia-1': {
    objetivo: 'Vas a poder decir con tus palabras qué promete el PEI del CEIA, y en qué se nota —o no se nota— ese sello en tu puesto de trabajo.',
    criterio: 'Una buena respuesta es concreta: en vez de "falta compromiso", describe una situación que viste este año. No se evalúa tu opinión, se necesita tu dato.',
    lleva: ['Los sellos y la visión del PEI, y dónde están escritos',
            'Qué condiciones de tu puesto de trabajo hay que levantar',
            'Los cinco elementos de la cultura educativa'],
    releer: 'La presentación del PEI: las láminas de sellos, visión y perfil de egreso.'
  },
  'pei-dia-2': {
    objetivo: 'Vas a poder ubicar el caso que te tocó dentro del perfil de egreso del CEIA, y dejar escrito un compromiso tuyo para 2027.',
    criterio: 'Una buena respuesta nombra el sello o el rasgo del perfil de egreso al que apunta, y propone algo que dependa de ti, no del resto del equipo.',
    lleva: ['Qué cambiarías del PEI y por qué',
            'Cómo se lee un caso desde el perfil de egreso',
            'Tu compromiso escrito para 2027'],
    releer: 'El perfil de egreso, en la presentación del PEI.'
  },
  'saat-dia-1': {
    objetivo: 'Vas a conocer qué ofrece hoy el Sistema de Alerta y Acompañamiento Temprano (SAAT), evaluar qué tanto te sirve en tu trabajo real y proponer mejoras concretas para su versión 2027.',
    criterio: 'Una buena respuesta parte de tu uso real —aunque hoy lo uses poco o nada— y propone una mejora concreta (qué dato, alerta o flujo faltaría) en vez de un "mejorar la plataforma" genérico.',
    lleva: ['Qué módulos y reportes de SAAT puedes consultar desde tu perfil hoy',
            'En qué momento las señales de SAAT permiten actuar antes de la deserción o repitencia',
            'Qué le falta a SAAT y qué contribución concreta propones para 2027'],
    releer: 'La guía visual docente de SAAT (acceso local, reportes, proyección de asistencia al 80 % y perfil académico).'
  },
  'diagnostico-dia-1': {
    objetivo: 'Vas a aplicar los criterios técnicos y normativos de la Evaluación Diagnóstica en EPJA (HC y TP) para definir habilidades observables y entregar a UTP tu instrumento con Tabla de Especificaciones.',
    criterio: 'Revisa las 9 láminas, responde el quiz de verdadero o falso y los 3 casos de habilidad observable (se corrigen al marcar), y luego diseña tu instrumento. Una buena respuesta formula habilidades observables (verbo Bloom + objeto + contexto) centradas en prerrequisitos o 4 Pilares TP, sin contenidos nuevos ni materiales infantilizados.',
    lleva: ['Estructura 70–80 % nucleares (HC) y Los 4 Pilares TP (Párvulos y Electricidad)',
            'Cómo redactar habilidades trazables para el Libro de Clases y DUA/NEE',
            'Tabla de Especificaciones Diagnóstica y plan de nivelación (< 60 % Unidad Cero)'],
    releer: 'Las 9 láminas técnicas UTP de Evaluación Diagnóstica y la Ruta en 4 Pasos.'
  },
  'evaluacion-dia-1': {
    objetivo: 'Vas a poder decir qué manda el Reglamento de Evaluación en las situaciones más frecuentes —inasistencia justificada, curso con muchos insuficientes, evaluación diferenciada— y en qué artículo está escrito.',
    criterio: 'Una buena respuesta nombra el artículo o el plazo, no solo la idea. "Hay que avisar a UTP" queda a medias; "se informa a UTP antes del registro, Art. 6.14" está completa.',
    lleva: ['Qué hacer cuando la mitad del curso reprueba, y en qué orden',
            'Los plazos: diez días hábiles para registrar, tres para visar el instrumento',
            'Que la evaluación diferenciada no tiene techo de nota'],
    releer: 'Reglamento de Evaluación, artículos 6.4 a 6.18.'
  },
  'rice-dia-1': {
    objetivo: 'Vas a saber cómo el RICE clasifica las faltas, qué medida corresponde a cada grado, y dónde está escrito.',
    criterio: 'Una buena respuesta distingue lo que dice el documento de lo que pasa en la práctica. Las dos cosas sirven: déjalas por separado.',
    lleva: ['La gradación de faltas: leve, grave, gravísima',
            'Qué medida corresponde a cada grado',
            'Dónde el documento está claro y dónde deja dudas'],
    releer: 'RICE, Capítulo 8 y los anexos de procedimiento.'
  },
  'rice-dia-2': {
    objetivo: 'Vas a poder resolver un conflicto de convivencia siguiendo el procedimiento completo —de la primera falta leve a la condicionalidad— sabiendo quién actúa, en qué plazo y con qué registro.',
    criterio: 'Una buena respuesta nombra el anexo y el plazo. Si dice "se notifica al apoderado" sin decir cómo ni cuándo, falta la mitad.',
    lleva: ['Quién cita en la segunda falta y quién en la tercera',
            'Que todo lo de Aula Segura es el Anexo 16.2, con sus propios plazos',
            'Cómo se notifica cuando el estudiante es adulto'],
    releer: 'RICE, Anexos 16.1 y 16.2.'
  },
  'aula-dia-1': {
    objetivo: 'Vas a proponer cómo dosificar el bloque de 90 minutos (dos horas pedagógicas de 45 min) para asegurar al menos 10 minutos de cierre antes del timbre, y qué condiciones e interrupciones hay que controlar para proteger ese tiempo.',
    criterio: 'Una buena respuesta propone algo que se pueda instalar en marzo: quién lo hace, cuándo y con qué. No se evalúa a ningún colega; se diseña la clase y sus condiciones.',
    lleva: ['Cómo planificar el desarrollo en ~80 minutos para blindar 10 minutos de cierre',
            'Una práctica de dosificación y cierre que el CEIA podría adoptar',
            'Qué condiciones de sala y control de interrupciones (disciplinarias y externas) hay que asegurar'],
    releer: 'El consolidado del acompañamiento 2026, dimensión Gestión del Tiempo.'
  },
  'licenciatura-dia-1': {
    objetivo: 'Preparación de la ceremonia de licenciatura, en el establecimiento.',
    lleva: [], releer: ''
  },
  'licenciatura-dia-2': {
    objetivo: 'Preparación de la ceremonia de licenciatura, en el establecimiento.',
    lleva: [], releer: ''
  },
  'horaria-dia-1': {
    objetivo: 'Vas a conocer cómo se distribuye la jornada docente (horas de aula, recreos y tiempo no lectivo) y vas a poder buscar en las tablas qué corresponde a tu jornada contractual.',
    criterio: 'Primero revisa la presentación (14 láminas). Luego responde el quiz de verdadero o falso (se corrige al marcar y no se puede cambiar), las 4 preguntas de desarrollo con lo que dice la presentación, y revisa tu carga horaria 2027.',
    lleva: ['La regla 65/35 y los 4 minutos de recreo por hora de aula',
            'Que al menos el 50% del tiempo no lectivo es para preparar clases y evaluar',
            'Qué actividades reconoce el reglamento como no lectivas'],
    releer: 'Las tablas de distribución de tu jornada, en la presentación del día.'
  },
  'experiencia-dia-1': {
    objetivo: 'Vas a elaborar una experiencia de aprendizaje apoyada en el MBE y en lo que mostraron los resultados del acompañamiento.',
    criterio: 'Una buena respuesta conecta la experiencia con un estándar del MBE y con algo concreto del acompañamiento, no con una idea general.',
    lleva: ['Una experiencia de aprendizaje escrita y lista para marzo',
            'A qué estándar del MBE responde',
            'Qué del acompañamiento 2026 la motivó'],
    releer: 'El MBE 2021 y los resultados del acompañamiento del 16.'
  },
  'slep-dia-1': {
    objetivo: 'Jornada presencial: evaluación en la mañana y SLEP en la tarde, en el establecimiento.',
    lleva: [], releer: ''
  },
  'slep-dia-2': {
    objetivo: 'Jornada presencial: evaluación en la mañana y SLEP en la tarde, en el establecimiento.',
    lleva: [], releer: ''
  },
  'autocuidado-dia-1': {
    objetivo: 'Jornada de autocuidado del equipo. Está por confirmar.',
    criterio: 'Aquí no se evalúa nada: lo que escribas es para el equipo, no para el informe.',
    lleva: ['Cómo llegaste al cierre del año',
            'Qué del trabajo de este año conviene cuidar',
            'Qué necesitas del equipo para 2027'],
    releer: ''
  },
  'planificacion-dia-1': {
    objetivo: 'Vas a dejar escrito lo que tu función necesita tener listo antes de marzo de 2027.',
    criterio: 'Una buena respuesta dice qué, quién y cuándo. Una tarea sin fecha no se puede planificar.',
    lleva: ['Qué queda cerrado este año y qué pasa a marzo',
            'Los plazos del inicio de 2027',
            'Lo que depende de ti y lo que hay que pedir'],
    releer: 'El calendario escolar 2027.'
  },
};

/** Tarjeta compacta de la estadística 2026, para el dosier de cada jornada. */
function tarjetaEstadistica() {
  return `<a class="estad mini" href="estadistica/index.html" target="_blank" rel="noopener">
    <span class="estadIco" aria-hidden="true">\u{1F4CA}</span>
    <span class="estadTx">
      <b>Estadística 2026 CEIA <span class="estadBadge">NUEVO</span></b>
      <span class="estadKpis"><b>137</b> matriculados \u00B7 <b>63,5%</b> promoci\u00F3n (85% sin desertores) \u00B7 <b>52</b> prematr\u00EDcula 2027 \u00B7 <b>61,5%</b> asistencia</span>
    </span>
    <span class="estadGo" aria-hidden="true">Ver \u2192</span>
  </a>`;
}

const CURSO_EVAL_PISTA = {
  soporte: {
    objetivo: 'Vas a proponer acuerdos concretos de logística para días de evaluación —fotocopias con anticipación, estado de salas y talleres, equipos y resguardo— para terminar con los pedidos de último minuto.',
    criterio: 'No necesitas citar artículos de calificaciones. Una buena respuesta señala un canal único de solicitud, cuánta anticipación mínima se requiere y quién coordina en cada turno (mañana, tarde y vespertina).',
    lleva: ['Qué condiciones materiales o de turno suelen fallar en días de prueba',
            'Un canal formal y un plazo mínimo de anticipación para pedidos',
            'Qué acuerdo concreto depende de tu función para 2027'],
    releer: ''
  },
  convivencia: {
    objetivo: 'Vas a dejar clara la ruta de actuación de Convivencia y Dupla en los tres puntos clave del Reglamento de Evaluación: desregulación (Art. 6.5), evaluación especial o cierre anticipado (Art. 4.5 y Anexo 1) e informe por asistencia menor al 80 % (Art. 7).',
    criterio: 'Una buena respuesta precisa el artículo aplicable, qué datos mínimos debe entregar quien deriva, en qué plazo se responde y cómo se devuelve el seguimiento a UTP y Dirección.',
    lleva: ['Cómo activar contención y nueva fecha ante rechazo a evaluarse (Art. 6.5)',
            'Qué informe aporta el equipo en cierre anticipado y asistencia < 80 % (Anexo 1 y Art. 7)',
            'Una ficha o ruta única de derivación con docentes y UTP para 2027'],
    releer: 'Reglamento de Evaluación: Art. 4.5, Art. 6.5, Art. 7 y Anexo 1 (láminas 4, 8 y 12).'
  },
  linea: {
    objetivo: 'Vas a ordenar el flujo real de justificaciones médicas o laborales (Arts. 6.4 y 6.6), avisos rápidos ante desregulación en pruebas (Art. 6.5) y traspaso de asistencia entre mañana, tarde y vespertina.',
    criterio: 'No se pide evaluar teoría pedagógica. Una buena respuesta precisa dónde se registra el respaldo, a quién se avisa en cada turno y dentro de qué plazo.',
    lleva: ['Plazo de 5 días hábiles para respaldos de inasistencia justificada (Arts. 6.4 y 6.6)',
            'A quién avisar de inmediato si un estudiante abandona una prueba frustrado (Art. 6.5)',
            'Cómo asegurar que justificaciones y datos de asistencia no se pierdan entre turnos'],
    releer: 'Reglamento de Evaluación: Arts. 6.4, 6.5, 6.6 y Anexo 1 (láminas 3, 4, 8 y 12).'
  }
};

function cursoDe(j) {
  if (!j) return null;
  if (j.id === 'evaluacion-dia-1' && app.datos) {
    const pista = pistaEvaluacion(app.datos.nombre, app.datos.perfil && app.datos.perfil.id);
    if (CURSO_EVAL_PISTA[pista]) return CURSO_EVAL_PISTA[pista];
  }
  return CURSO[j.id] || null;
}

/** El objetivo, arriba del todo: un mini curso parte diciendo a qué se va. */
function bloqueObjetivo(j) {
  const c = cursoDe(j);
  if (!c || !c.objetivo) return '';
  return `<div class="mcObj">
    <p class="eyebrow">Al terminar este día</p>
    <p>${esc(c.objetivo)}</p></div>`;
}

/** El criterio, encima de las preguntas: qué se espera de lo que escribas. */
function bloqueCriterio(j) {
  const c = cursoDe(j);
  if (!c || !c.criterio) return '';
  if (!(j.preguntas || []).some(p => p.tipo === 'texto')) return '';
  return `<div class="mcCrit">
    <p class="eyebrow">Qué se espera de tus respuestas escritas</p>
    <p>${esc(c.criterio)}</p></div>`;
}

/** El cierre, antes de enviar: qué te llevas y qué conviene releer. */
function bloqueCierre(j) {
  const c = cursoDe(j);
  if (!c || !(c.lleva || []).length) return '';
  return `<div class="mcFin">
    <p class="eyebrow">Antes de enviar · qué te llevas de hoy</p>
    <ul>${c.lleva.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    ${c.releer ? `<p class="mcRel"><b>Si quieres repasar:</b> ${esc(c.releer)}</p>` : ''}</div>`;
}

/** Cómo anduvieron en conocimientos: aciertos del quiz por jornada y las
 *  preguntas que más se fallaron. Se corrige aquí con lo que ya viaja en
 *  "preguntas", sin guardar nada nuevo. */
function pintarConocimiento(d) {
  const viejo = document.getElementById('panelCon'); if (viejo) viejo.remove();
  const rs = (d.respuestas || []).filter(r => r.jornadaId && (!panelFiltro || r.jornadaId === panelFiltro));
  const ps = (d.preguntas || []).filter(p => p.tipo === 'vf');
  if (!ps.length || !rs.length) return;

  const correcta = (p) => ((p.opciones || [])[0] === 'V' ? 'Verdadero' : 'Falso');
  const porJ = {}, porP = {};
  rs.forEach(r => {
    (r.items || []).forEach(it => {
      const p = ps.find(x => x.codigo === it.id && x.jornada_id === r.jornadaId);
      if (!p || !it.respuesta) return;
      const bien = it.respuesta === correcta(p);
      const j = porJ[r.jornadaId] = porJ[r.jornadaId] || {ok:0, n:0};
      j.n++; if (bien) j.ok++;
      const k = r.jornadaId + '|' + p.codigo;
      const q = porP[k] = porP[k] || {enunciado:p.enunciado, ok:0, n:0};
      q.n++; if (bien) q.ok++;
    });
  });
  const jor = Object.entries(porJ);
  if (!jor.length) return;
  const titJ = (id) => ((d.jornadas || []).find(x => x.id === id) || {}).titulo || id;
  const flojas = Object.values(porP).filter(q => q.n >= 3)
    .sort((a, b) => (a.ok / a.n) - (b.ok / b.n)).slice(0, 6);
  const tono = (pc) => pc >= 80 ? 'var(--verde)' : pc >= 60 ? 'var(--ambar)' : 'var(--rojo)';

  const caja = document.createElement('section');
  caja.id = 'panelCon'; caja.className = 'card'; caja.style.marginTop = '18px';
  caja.innerHTML = '<h2 style="margin:0 0 4px">Conocimiento · aciertos del quiz</h2>'
    + '<p class="muted" style="margin:0 0 12px">Corregido contra la respuesta que trae cada pregunta.</p>'
    + '<div class="conLista">' + jor.map(([id, v]) => {
        const pc = Math.round(v.ok / v.n * 100);
        return '<div class="conFila"><span>' + esc(titJ(id)) + '</span>'
          + '<b style="color:' + tono(pc) + '">' + pc + '%</b>'
          + '<span class="muted">' + v.ok + ' de ' + v.n + ' respuestas</span></div>';
      }).join('') + '</div>'
    + (flojas.length
        ? '<h3 style="margin:18px 0 6px;font-size:15px">Lo que más se falló</h3><div class="conLista">'
          + flojas.map(q => {
              const pc = Math.round(q.ok / q.n * 100);
              return '<div class="conFila"><span>' + esc(q.enunciado.slice(0, 96))
                + (q.enunciado.length > 96 ? '…' : '') + '</span>'
                + '<b style="color:' + tono(pc) + '">' + pc + '%</b></div>';
            }).join('') + '</div>'
        : '');
  $('#panelBody').insertAdjacentElement('afterend', caja);
}

/** Las sugerencias recibidas, al pie del panel. Se piden aparte para que un
 *  fallo de la casilla no deje al equipo directivo sin su avance. */
async function cargarSugerencias() {
  const cont = document.getElementById('panelSug');
  if (cont) cont.remove();
  const caja = document.createElement('section');
  caja.id = 'panelSug';
  caja.className = 'card';
  caja.style.marginTop = '18px';
  caja.innerHTML = '<h2 style="margin:0 0 4px">Sugerencias sobre la aplicación</h2>' +
                   '<p class="muted" style="margin:0">Cargando…</p>';
  $('#panelBody').insertAdjacentElement('afterend', caja);
  try {
    const d = await apiSug({action:'listar', clave: panelDatos.clave});
    const ss = d.sugerencias || [];
    const nuevas = ss.filter(x => !x.leida).length;
    caja.innerHTML = `<h2 style="margin:0 0 4px">Sugerencias sobre la aplicación</h2>
      <p class="muted" style="margin:0 0 10px">${ss.length} en total${nuevas ? ` · <b>${nuevas} sin leer</b>` : ''}</p>` +
      (ss.length ? ss.map(x => `<article class="sug${x.leida ? ' leida' : ''}" data-id="${esc(x.id)}">
          <p>${esc(x.texto)}</p>
          <div class="meta">
            <span>${x.nombre ? '<b>' + esc(x.nombre) + '</b>' : 'Anónima'}</span>
            <span>${esc(fdateLarga(String(x.creado_en).slice(0,10)))}</span>
            ${x.jornada_id ? `<span>desde ${esc(x.jornada_id)}</span>` : ''}
            <button type="button" class="btn marcarSug" data-id="${esc(x.id)}"
              data-leida="${x.leida ? '1' : '0'}" style="padding:4px 10px;font-size:12.5px">
              ${x.leida ? 'Marcar sin leer' : 'Marcar leída'}</button>
          </div>
        </article>`).join('')
        : '<p class="muted">Todavía no llega ninguna.</p>');
    caja.querySelectorAll('.marcarSug').forEach(b => b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await apiSug({action:'marcar', clave: panelDatos.clave, id: b.dataset.id,
                      leida: b.dataset.leida !== '1'});
        cargarSugerencias();
      } catch (ex) { toast(ex.message); b.disabled = false; }
    }));
  } catch (ex) {
    caja.innerHTML = '<h2 style="margin:0 0 4px">Sugerencias sobre la aplicación</h2>' +
      '<p class="err">No se pudieron cargar: ' + esc(ex.message) + '</p>';
  }
}

/** La casilla de sugerencias: anónima, con nombre opcional. */
async function enviarSugerencia(e) {
  e.preventDefault();
  const texto = $('#sugTexto').value.trim();
  const err = $('#errBuzon'); err.hidden = true;
  if (texto.length < 3) {
    err.textContent = 'Escribe tu sugerencia antes de enviarla.'; err.hidden = false; return;
  }
  const btn = e.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    await apiSug({action:'enviar', texto, nombre: $('#sugNombre').value.trim(),
                  jornadaId: (app.jornada || {}).id || null});
    $('#formBuzon').innerHTML =
      '<p class="gracias"><span aria-hidden="true">\u2713</span> Gracias. Tu sugerencia quedó registrada.</p>';
  } catch (ex) {
    err.textContent = esRed(ex.message)
      ? 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.' : ex.message;
    err.hidden = false;
    btn.disabled = false; btn.textContent = 'Enviar sugerencia';
  }
}

/* ---------------------------------------------------------- calendario */

/* Feriados y media jornada. Van aquí y no en la base porque son pocos, fijos
   y conviene verlos de un vistazo al revisar el calendario. */
/* Jornadas restringidas: qué perfiles responden y qué dice su casilla.
   Diagnóstico incluye a PIE y Dirección/UTP porque acompañan y supervisan el aula. */
const SOLO_PERFILES = {
  'horaria-dia-1':     {perfiles: ['aula'], etiqueta: 'Solo docentes'},
  'aula-dia-1':        {perfiles: ['aula'], etiqueta: 'Solo docentes de aula'},
  'diagnostico-dia-1': {perfiles: ['aula', 'pie', 'direccion'], etiqueta: 'Docentes, PIE y Dirección'},
};
const SOLO_DOCENTES = new Set(Object.keys(SOLO_PERFILES));
const FERIADOS = {
  '2026-12-08': 'Inmaculada Concepción',
  '2026-12-25': 'Navidad'
};
const MEDIA_JORNADA = {
  '2026-12-24': 'Solo jornada de mañana',
  '2026-12-31': 'Solo jornada de mañana'
};
/** Corta sin partir una palabra por la mitad. */
function recorta(t, max) {
  t = String(t || '').trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max + 1).lastIndexOf(' ');
  return (corte > max * 0.5 ? t.slice(0, corte) : t.slice(0, max)).replace(/[ ,.·-]+$/, '') + '…';
}

const esViernes = (f) => new Date(f + 'T12:00:00').getDay() === 5;
const esFinDeSemana = (f) => [0,6].includes(new Date(f + 'T12:00:00').getDay());

/* Mientras esto esté en true los candados se ven, pero no trancan nada: el
   equipo directivo puede revisar las dos jornadas completas antes del lunes.
   Se cambia a false cuando Juan Pablo diga que ya revisaron. */
const MODO_REVISION = false;

/* Acceso permanente al material de su área, cualquier día.
   No es un permiso de seguridad: el servidor sigue aceptando respuestas desde
   la fecha de apertura de cada jornada. Es para poder revisar y responder sin
   bloqueo de cierre.
   - Dirección, Jefe de UTP y quien administra: todo.
   - Encargada de convivencia: el reglamento interno, para proponer cambios. */
const CURRICULAR = ['evaluacion-dia-1', 'aula-dia-1', 'diagnostico-dia-1',
                    'horaria-dia-1', 'experiencia-dia-1', 'planificacion-dia-1'];
const ACCESO = [
  {nombre: 'Araya Chandía Juan José',             jornadas: '*'},
  {nombre: 'Ramírez Yáñez Juan Pablo',            jornadas: '*'},
  {nombre: 'Palma Contreras Pablo Rodrigo',       jornadas: '*'},
  {nombre: 'Sepúlveda Fuentes Ingrid Johanna',    jornadas: ['rice-dia-1', 'rice-dia-2']},
  {nombre: 'Canales Amigo María de los Ángeles',  jornadas: ['rice-dia-2', 'horaria-dia-1', 'aula-dia-1', 'experiencia-dia-1']}
];

/* Acceso semanal: funcionarios que no trabajan todos los días o cumplen turnos
   especiales en el CEIA pueden entrar y responder cualquier jornada ya abierta
   de la semana en curso (lunes a domingo) mientras dure esa semana. */
const ACCESO_SEMANAL = [
  'Sepúlveda Maureira Guillermo Agustín',
  'Poblete Órdenes Yessica Beatriz',
  'Saavedra Bascuñán Verónica Cecilia',
  'López Arancibia Claudia Andrea',
  'Monjes Agurto Elizabeth Andrea',
  'Contreras Flores Samuel'
];

function lunesDeSemana(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function accesoSemanal(j) {
  const yo = nrm(app.yo && app.yo.nombre);
  if (!yo || !j || !app.cfg || !app.cfg.hoy) return false;
  if (!ACCESO_SEMANAL.some(nombre => nrm(nombre) === yo)) return false;
  return lunesDeSemana(j.fecha) === lunesDeSemana(app.cfg.hoy) && j.fecha <= app.cfg.hoy;
}

/** ¿Esta persona tiene habilitada explícitamente esta jornada puntual en ACCESO? */
function accesoExplicito(jid) {
  const yo = nrm(app.yo && app.yo.nombre);
  if (!yo || !jid) return false;
  const e = ACCESO.find(x => nrm(x.nombre) === yo);
  return !!(e && Array.isArray(e.jornadas) && e.jornadas.includes(jid));
}

/** ¿Esta persona tiene abierta esta jornada aunque no sea su día? */
function accesoLibre(j) {
  if (accesoSemanal(j)) return true;
  const yo = nrm(app.yo && app.yo.nombre);
  if (!yo || !j) return false;
  const e = ACCESO.find(x => nrm(x.nombre) === yo);
  if (!e) return false;
  return e.jornadas === '*' || e.jornadas.includes(j.id);
}

/* Hasta dónde llega el calendario de trabajo. Los días hábiles de este tramo
   que todavía no tienen actividad igual muestran su candado, para que se vea
   la forma completa del plan. */
const ULTIMO_DIA = '2026-12-31';

function hechas(jornadaId) {
  if (!app.datos) return null;
  return (app.datos.respondidas || []).find(r => r.jornadaId === jornadaId) || null;
}

/* Prórrogas acordadas por Dirección: la jornada sigue abierta para todos
   hasta esa fecha inclusive. Las dos del RICE quedaron abiertas hasta el
   viernes 11 de diciembre. Para quitar una prórroga, borra su línea. */
const PRORROGA = {
  'rice-dia-1': '2026-12-11',
  'rice-dia-2': '2026-12-11'
};

/** ¿Esta jornada está dentro de su prórroga? */
const enProrroga = (j) => !!app.cfg && !!PRORROGA[j.id]
  && app.cfg.hoy > j.fecha && app.cfg.hoy <= PRORROGA[j.id];

/** La actividad se abre SOLO el día que corresponde, salvo prórroga. Antes
 *  está cerrada porque todavía no toca; después, porque ya pasó. */
const abiertaHoy = (j) => !!app.cfg && (app.cfg.hoy === j.fecha || enProrroga(j));

/** El estado que se DIBUJA en el calendario: el candado como va a quedar. */
function estadoJornada(j) {
  if (hechas(j.id)) return 'lista';
  if (abiertaHoy(j)) return 'abierta';
  return app.cfg.hoy < j.fecha ? 'porvenir' : 'cerrada';
}

/** Si de verdad se puede entrar. En modo revisión, siempre. */
function puedeEntrar(j) {
  if (MODO_REVISION) return true;
  if (accesoLibre(j)) return true;
  const st = estadoJornada(j);
  return st === 'abierta' || st === 'lista';
}
const ETIQ = {
  lista:    {t:'✓ Respondida',       c:'lista'},
  abierta:  {t:'🔓 Abierta hoy',     c:'abierta'},
  porvenir: {t:'🔒 Se abre el día',  c:''},
  cerrada:  {t:'🔒 Cerrada',         c:''}
};

function verCalendario() {
  app.jornada = null;
  vista('vCalendario');
  const js = app.cfg.jornadas || [];
  const hoy = app.cfg.hoy;
  if (!js.length) { $('#calendario').innerHTML = '<p class="muted">Todavía no hay jornadas cargadas.</p>'; return; }
  const porFecha = {};
  js.forEach(j => porFecha[j.fecha] = j);

  // Solo diciembre. El lunes 30 de noviembre cae justo en la casilla que
  // diciembre deja vacía al partir en martes, así que se dibuja ahí en vez
  // de arrastrar un mes entero de días sin nada.
  const ult = new Date(js[js.length-1].fecha + 'T12:00:00');
  const anio = ult.getFullYear();
  const mes = 11;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;

  const celda = (fecha, numero, deOtroMes) => {
    const k = iso(fecha);
    const j = porFecha[k];
    const hoyCl = k === hoy ? ' hoy' : '';
    const sufijo = deOtroMes ? ` <small class="mesAnt">${MESES[fecha.getMonth()].slice(0,3)}</small>` : '';
    const num = `<span class="num">${numero}${sufijo}</span>`;

    // El feriado manda sobre todo lo demás, incluso si cae viernes.
    if (FERIADOS[k]) {
      return `<span class="dia feriado${hoyCl}" title="Feriado · ${esc(FERIADOS[k])}">
        ${num}<span class="eti">${esc(FERIADOS[k])}</span></span>`;
    }
    const med = MEDIA_JORNADA[k];
    // Los viernes se trabaja, pero no llevan actividad ni candado. Si aun así
    // hay una jornada cargada en viernes, se dibuja igual: antes desaparecía
    // en silencio y una fecha mal puesta no se notaba.
    if (esViernes(k) && !j) {
      return `<span class="dia${med?' media':''}${hoyCl}" title="Viernes · día de trabajo, sin actividad">
        ${num}${med?'<span class="eti">½ mañana</span>':''}</span>`;
    }
    if (!j) {
      // Día hábil dentro del tramo: candado de marcador, la actividad va después.
      const enTramo = !esFinDeSemana(k) && k >= js[0].fecha && k <= ULTIMO_DIA;
      if (!enTramo) {
        return `<span class="dia${med?' media':''}${hoyCl}" ${med?`title="${esc(med)}"`:''}>
          ${num}${med?'<span class="eti">½ mañana</span>':''}</span>`;
      }
      return `<span class="dia porprogramar${med?' media':''}${hoyCl}" title="Actividad por definir">
        <span class="cand" aria-hidden="true">🔒</span>
        ${num}<span class="eti">${med ? '½ mañana' : 'por programar'}</span></span>`;
    }

    const st = estadoJornada(j);
    const fase = j.fecha < hoy ? 'ejecutada' : j.fecha === hoy ? 'hoy' : 'proxima';
    // Quien tiene acceso permanente ve la llave, no el candado: si no, la
    // casilla le diría "cerrada" sobre algo que sí puede abrir.
    const sem = accesoSemanal(j) && st !== 'abierta' && st !== 'lista';
    const libre = accesoLibre(j) && st !== 'abierta' && st !== 'lista';
    const tono = st === 'lista' ? 'lista' : st === 'abierta' ? 'abierta'
               : libre ? 'abierta' : 'trancada';
    const candado = st === 'lista' ? '✓' : st === 'abierta' ? '🔓' : libre ? '🔑' : '🔒';
    const tit = st === 'abierta' ? 'Abierta hoy' : st === 'lista' ? 'Ya respondida'
              : sem ? 'Abierta esta semana para ti · actividad del ' + fdateLarga(j.fecha)
              : libre ? 'Abierta para ti · la actividad es el ' + fdateLarga(j.fecha)
              : st === 'porvenir' ? 'Se abre el ' + fdateLarga(j.fecha) : 'Cerrada: la actividad era el ' + fdateLarga(j.fecha);
    // La sigla identifica el tema de la jornada en la casilla: PEI, RICE…
    const sigla = j.sigla || j.titulo.split(' ')[0];
    let resto = j.titulo.replace(sigla, '').split('·')[0].trim();
    if (!resto || resto.toLowerCase().startsWith(sigla.toLowerCase().slice(0, 4)))
      resto = j.titulo.split('·').slice(1).join('·').trim() || j.subtitulo || '';
    const tema = sigla.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
     if (j.id === 'saat-dia-1') resto = '';
    if (SOLO_PERFILES[j.id]) resto = SOLO_PERFILES[j.id].etiqueta;
   return `<a class="dia jor tema-${esc(tema)}${(sigla.length>6||j.id==='horaria-dia-1')?' siglaLarga':''}${esPresencial(j)?' presen':''} fase-${fase} ${tono}${hoyCl}" href="#dia-${esc(j.id)}"
      title="${esc(j.titulo)} · ${esc(tit)}">
      <span class="cand" aria-hidden="true">${candado}</span>
      ${num}<span class="sigla">${esc(j.id === 'horaria-dia-1' ? 'CARGA HORARIA' : sigla)}</span>${resto ? `<span class="eti">${esc(recorta(resto, 18))}</span>` : ''}</a>`;
  };

  /* Los sábados y domingos no se usan nunca, así que no se dibujan: la grilla
     va de lunes a viernes y deja de verse medio vacía. Si alguna vez una
     jornada cae en fin de semana, vuelve a siete columnas para no esconderla. */
  const finde = js.some(j => esFinDeSemana(j.fecha));
  const cols = finde ? 7 : 5;
  const saltar = (d) => !finde && [0, 6].includes(d.getDay());
  const col = (d) => (d.getDay() + 6) % 7;

  const total = new Date(anio, mes+1, 0).getDate();
  const dentro = [];
  for (let dd = 1; dd <= total; dd++) {
    const d = new Date(anio, mes, dd);
    if (!saltar(d)) dentro.push({d, num: dd, fuera: false});
  }
  // Relleno al inicio con los días del mes anterior, para que el primero
  // del mes caiga en la columna que le toca.
  const antes = [];
  if (dentro.length) {
    const cur = new Date(dentro[0].d);
    while (antes.length < col(dentro[0].d)) {
      cur.setDate(cur.getDate() - 1);
      if (!saltar(cur)) antes.unshift({d: new Date(cur), num: cur.getDate(), fuera: true});
    }
  }
  const celdas = antes.concat(dentro).map(x => celda(x.d, x.num, x.fuera)).join('');

  $('#calendario').innerHTML = `<div class="mes" style="--cols:${cols}"><h3>${MESES[mes]} ${anio}</h3>
    <div class="sem">${DIAS.slice(0, cols).map(x=>`<span>${x}</span>`).join('')}</div>
    <div class="dias">${celdas}</div></div>
    <div class="claves">
      <span><i class="mt abierta"></i>🔓 abierta ese día</span>
      <span><i class="mt trancada"></i>🔒 cerrada</span>
      <span><i class="mt abierta"></i>🔑 abierta para ti</span>
      <span><i class="mt porprog"></i>🔒 por programar</span>
      <span><i class="mt lista"></i>✓ respondida</span>
      <span><i class="mt feriado"></i>feriado</span>
      <span><i class="mt media"></i>½ solo mañana</span>
      <span><i class="mt"></i>día de trabajo sin actividad</span>
    </div>
    ${MODO_REVISION ? `<div class="aviso" style="margin-top:14px">
      <b>Modo revisión.</b> Los candados muestran cómo va a quedar, pero por ahora
      <b>no trancan nada</b>: las dos jornadas se pueden abrir y recorrer completas.
      Se activan cuando el equipo directivo dé el visto bueno.</div>` : ''}`;

  if (app.yo && app.datos) {
    const conMat = js.filter(hayMaterial);
    const listas = conMat.filter(j => hechas(j.id)).length;
    const faltan = js.length - conMat.length;
    $('#miAvance').innerHTML = `<div class="barra"><i style="width:${conMat.length?Math.round(listas/conMat.length*100):0}%"></i></div>
      <p class="muted" style="margin:0">Llevas ${listas} de ${conMat.length} jornadas respondidas.${
        faltan ? ` Otras ${faltan} están en preparación.` : ''}</p>`;
  } else {
    $('#miAvance').innerHTML = `<p class="muted" style="margin:0">El material de cada día está disponible
      desde ya, aunque la actividad todavía no abra.</p>`;
  }

  const leyendaLista = `<div class="jorLeyenda" aria-label="Estados de las jornadas">
    <span><i class="dot ejecutada"></i>Ejecutadas</span>
    <span><i class="dot hoy"></i>Día en curso</span>
    <span><i class="dot proxima"></i>Próximas</span>
  </div>`;

  $('#listaJornadas').innerHTML = leyendaLista + js.map(j => {
    const st = estadoJornada(j); const e = ETIQ[st];
    const sem = accesoSemanal(j) && st !== 'abierta' && st !== 'lista';
    const libre = accesoLibre(j) && st !== 'abierta' && st !== 'lista';
    const fase = j.fecha < hoy ? 'ejecutada' : j.fecha === hoy ? 'hoy' : 'proxima';
    const badge = fase === 'hoy' ? 'En curso · Hoy'
                : sem ? 'Abierta esta semana'
                : fase === 'ejecutada' ? 'Ejecutada'
                : 'Próxima';
    const estTxt = sem ? '🔑 Abierta esta semana' : libre ? '🔑 Abierta para ti' : e.t;
    return `<a class="jorItem jor-${fase}${st==='lista'?' jor-respondida':''}" href="#dia-${esc(j.id)}">
      <span class="jorBody">
        <span class="jorTop"><b>${esc(j.titulo)}</b><span class="jorBadge">${badge}</span></span>
        <small class="jorMeta">${fdateLarga(j.fecha)} · ${j.minutos} min · ${estTxt}</small>
      </span>
      <span class="jorArr" aria-hidden="true">→</span></a>`;
  }).join('');
}

/* ---------------------------------------------------------- día: nómina */
const nrm = (s) => String(s ?? '').toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

/** ¿Esta jornada ya tiene material cargado? El servidor lo dice; si no
 *  contestó todavía, se asume que sí para no esconder nada por error. */
function hayMaterial(j) { return j.conMaterial !== false; }

function verDia(j) {
  app.jornada = j;
  vista('vDia');
  const nom = app.nomina || [];
  const list = nom.filter(f => f.hechas.includes(j.id)).length;

  $('#diaCab').innerHTML = `
    <button class="linkbtn" onclick="location.hash=''">← Volver al calendario</button>
    <p class="eyebrow">${esc(fdateLarga(j.fecha))}</p>
    <h1>${esc(j.titulo)}</h1>
    <p class="lead">${esc(j.subtitulo || '')} · ${j.minutos} minutos aprox.</p>
    <div class="info"><b>Cada uno responde en su horario.</b> No hay hora fija: la actividad queda abierta
      para mañana, tarde y noche, y cada funcionario la llena cuando su jornada se lo permita.</div>`;

  $('#diaAvance').innerHTML = `<div class="kpis">
      <div><b>${list}</b><span class="muted">de ${nom.length} ya respondieron</span></div>
      <div><b>${nom.length - list}</b><span class="muted">pendientes</span></div>
    </div><div class="barra"><i style="width:${nom.length?Math.round(list/nom.length*100):0}%"></i></div>`;

  // El material de estudio es público: se ve y se escucha sin identificarse.
  // Cada sigla trae el suyo; antes el del PEI era el que salía por omisión y
  // aparecía en jornadas que no tienen nada que ver con el Proyecto Educativo.
  $('#diaMaterial').innerHTML = `
    <h2>Material de la jornada</h2>
    <p class="muted">Puedes verlo y escucharlo ahora mismo, sin identificarte.
      Es el documento sobre el que vas a trabajar.</p>
    <div class="materiales destacada">
      <a class="mini" href="pei/index.html" target="_blank" rel="noopener">
        <span class="lienzo">
          <span class="lam">
            <span class="lamTag">CEIA Juanita Zúñiga Fuentes · Parral</span>
            <span class="lamTit">Proyecto Educativo Institucional<br>2027–2030</span>
            <span class="lamSub">Principales novedades · Jornada de apropiación</span>
          </span>
          <span class="play" aria-hidden="true">▶</span>
          <span class="dur">15:50</span>
        </span>
        <span class="miniPie">
          <b>Presentación del PEI, narrada</b>
          <small>44 láminas con audio · avanza a tu ritmo, puedes pausar y volver atrás</small>
        </span>
      </a>
      <a class="mini" href="proyecto/index.html" target="_blank" rel="noopener">
        <span class="lienzo">
          <span class="lam">
            <span class="lamTag">Documento oficial · 92 páginas</span>
            <span class="lamTit">El PEI completo,<br>navegable</span>
            <span class="lamSub">Búscalo por palabra o ábrelo en PDF</span>
          </span>
          <span class="play" aria-hidden="true">\u2315</span>
        </span>
        <span class="miniPie">
          <b>Proyecto Educativo Institucional 2027\u20132030</b>
          <small>El texto completo, con buscador, \u00edndice y descarga en PDF</small>
        </span>
      </a>
      <div class="mini">
        <button class="lienzo tapa" type="button" data-yt="${VIDEO_PEI}"
                aria-label="Reproducir el resumen en video del PEI">
          <img src="https://i.ytimg.com/vi/${VIDEO_PEI}/maxresdefault.jpg" alt="" loading="lazy">
          <span class="play" aria-hidden="true">\u25b6</span><span class="dur">YouTube</span>
        </button>
        <span class="miniPie">
          <b>Resumen del PEI en video</b>
          <small>Si prefieres escuchar antes de leer</small>
        </span>
      </div>
    </div>

    ${j.descripcion ? `<div class="info" style="margin-top:12px">${esc(j.descripcion)}</div>` : ''}
    <div class="aviso" style="margin-top:12px">
      <b>Horario de esta jornada:</b> abre a las 08:00 y cierra a la medianoche del
      ${esc(fdateLarga(j.fecha))}. Respóndela dentro de tu turno de trabajo.
    </div>`;

  if (!hayMaterial(j)) {
    $('#diaMaterial').innerHTML = `<h2>Material de la jornada${j.sigla ? ' · ' + esc(j.sigla) : ''}</h2>
      <div class="aviso"><b>En preparación.</b> La presentación, los videos y las preguntas de esta
        jornada se publican aquí antes del ${esc(fdateLarga(j.fecha))}. El día ya está reservado en el
        calendario para que se vea el plan completo.</div>`;
    $('#diaAvance').innerHTML = '';
  }

  if (hayMaterial(j) && (j.sigla || 'PEI') === 'RICE') {
    $('#diaMaterial').innerHTML = `<h2>Material de la jornada · RICE</h2>
      <p class="muted">Recorre la presentación general antes de responder. Las tres partes incluyen 50 láminas con narración de Silvana.</p>
      ${vistaPreviaRice(j.id)}
      <p>Parte A: Comunidad y funcionamiento · Parte B: Seguridad y convivencia · Parte C: Protocolos y anexos.</p>
      <p class="muted">Duración de las locuciones: 22 minutos. Puedes pausar, avanzar y volver a cualquier lámina.</p>`;
  }

  if (j.sigla === 'PEI') {
    $('#diaMaterial').insertAdjacentHTML('beforeend', videosPei());
  }

  if (hayMaterial(j) && j.sigla === 'AULA') {
    $('#diaMaterial').innerHTML = `<h2>Material de la jornada · Acompañamiento al aula</h2>
      <p class="muted">Los dos documentos del ciclo 2026, tal como se presentaron al consejo.
        Van sin el panorama individual por docente: ese cuadro queda en el documento interno del
        equipo directivo.</p>
      <div class="materiales destacada">
        <a class="mini" href="aula/consolidado/Consolidado_Aula_2026_presentacion.pdf" target="_blank" rel="noopener">
          <span class="lienzo"><span class="lam">
            <span class="lamTag">Presentación · 16 láminas</span>
            <span class="lamTit">Consolidado técnico<br>pedagógico 2026</span>
            <span class="lamSub">Dimensión 1 · Gestión del Tiempo</span>
          </span><span class="play" aria-hidden="true">\u2315</span></span>
          <span class="miniPie"><b>La presentación del consejo</b>
            <small>Resultados, análisis y tres estrategias (el taller y la reflexión están en tu dosier)</small></span>
        </a>
        <a class="mini" href="aula/consolidado/Consolidado_Aula_2026_informe.pdf" target="_blank" rel="noopener">
          <span class="lienzo"><span class="lam">
            <span class="lamTag">Informe · 6 páginas</span>
            <span class="lamTit">El consolidado<br>técnico</span>
            <span class="lamSub">Análisis escrito y ejemplos de aula</span>
          </span><span class="play" aria-hidden="true">\u2315</span></span>
          <span class="miniPie"><b>El informe escrito</b>
            <small>Fortalezas, nudos críticos y las tres preguntas con ejemplos</small></span>
        </a>
      </div>
      <div class="info"><b>De qué se trata.</b> Dimensión 1: Gestión del Tiempo (bloques de 90 minutos · dos horas pedagógicas de 45 min). Aula, PIE,
        convivencia y dirección diseñan la dosificación de la clase para asegurar al menos 10 minutos de cierre antes del timbre; primera línea y soporte
        levantan en terreno las condiciones de sala y las interrupciones (disciplinarias y externas) que afectan ese tiempo.</div>
      <div class="materiales compacta" style="margin-top:14px">
        <a class="mini" href="aula/ronda.html" target="_blank" rel="noopener">
          <span class="lienzo"><span class="lam">
            <span class="lamTag">Para imprimir</span>
            <span class="lamTit">Ronda de condiciones</span>
          </span></span>
          <span class="miniPie"><b>Pauta de la ronda en terreno</b></span>
        </a>
      </div>`;
  }

  if (j.id === 'evaluacion-dia-1') {
    $('#diaMaterial').innerHTML = '<h2>Material de la jornada · Evaluación</h2>' + vistaPreviaEvaluacion();
  }


  if (j.id === 'saat-dia-1' || j.sigla === 'SAAT') {
         $('#diaMaterial').innerHTML = '<h2>Material de la jornada · SAAT</h2>' + vistaPreviaSaat();

  }


     
  if (j.id === 'aula-dia-1') {
    $('#diaMaterial').insertAdjacentHTML('afterbegin', '<div class="aviso" style="margin:0 0 12px;font-size:17px"><b>📌 Solo docentes de aula.</b> Los demás funcionarios no tienen que responderla.</div>');
  }

  if (j.id === 'diagnostico-dia-1' || j.sigla === 'DIAGNÓSTICO') {
    $('#diaMaterial').innerHTML = '<h2>Material de la jornada · Evaluación Diagnóstica EPJA</h2>'
      + '<div class="aviso" style="margin:0 0 12px;font-size:17px"><b>📌 Jornada para docentes, PIE y Dirección/UTP.</b> Asistentes de la educación y demás funcionarios no necesitan responderla.</div>'
      + vistaPreviaDiagnostico();
     
  }

     
if (j.id === 'horaria-dia-1' || j.sigla === 'HORARIA') {
    $('#diaMaterial').innerHTML = `<h2>Material de la jornada · Distribución horaria</h2>
      <div class="aviso" style="margin:0 0 12px;font-size:17px"><b>📌 Material solo para docentes.</b>
        Asistentes de la educación y demás funcionarios no necesitan revisarlo.</div>
      <p class="muted">Material informativo de la UATP del SLEP Los Álamos. Puedes verlo ahora mismo, sin identificarte.</p>
      <div class="materiales destacada">
        <a class="mini" href="horaria/index.html" target="_blank" rel="noopener">
          <span class="lienzo"><span class="lam" style="background:linear-gradient(135deg,#014A86 0%,#015EA9 100%);color:#FFF">
            <span class="lamTag">Solo docentes · UATP · 14 láminas</span>
            <span class="lamTit">Distribución de la<br>jornada docente</span>
            <span class="lamSub">Horas lectivas y no lectivas, recreos y colación</span>
          </span><span class="play" aria-hidden="true">↗</span><span class="dur">Consulta</span></span>
          <span class="miniPie"><b>Presentación de consulta para docentes</b>
            <small>Regla 65/35, tabla por jornada contractual, uso del tiempo no lectivo y marco legal · descargable en PDF</small></span>
        </a>
      </div>
      <div class="aviso" style="margin-top:12px">
        <b>Horario de esta jornada:</b> abre a las 08:00 y cierra a la medianoche del
        ${esc(fdateLarga(j.fecha))}. Respóndela dentro de tu turno de trabajo.
      </div>`;
  }

if (j.id === 'experiencia-dia-1' || j.sigla === 'EXPERIENCIA') {
    $('#diaMaterial').innerHTML = '<h2>Material de la jornada · Experiencias de Aprendizaje EPJA</h2>' + vistaPreviaExperiencia();
  }

  activarVideos('#diaMaterial');

  $('#buscaNomina').value = '';
  pintarNomina(j, '');

  const reg = hechas(j.id);
  const st = estadoJornada(j);
  const puede = puedeEntrar(j);

  const muestra = MODO_REVISION && st !== 'abierta' && st !== 'lista'
    ? `<div class="aviso" style="margin-bottom:12px"><b>Modo revisión.</b> El ${esc(fdateLarga(j.fecha))}
        esta jornada estará ${st === 'porvenir' ? 'todavía cerrada' : 'ya cerrada'} con candado.
        Ahora la puedes abrir igual para revisarla.</div>`
    : (accesoSemanal(j) && st === 'cerrada'
        ? `<div class="info" style="margin-bottom:12px"><b>Acceso semanal habilitado.</b> Puedes abrir y responder las jornadas de esta semana en los días y horarios en que trabajas en el CEIA.</div>`
        : '');

  $('#diaBoton').innerHTML = muestra + (puede
    ? ((app.yo && app.datos)
        ? `<a class="btn pri" style="width:100%" href="#resp-${esc(j.id)}">
             ${reg ? 'Ver o corregir mis respuestas' : 'Abrir mi dosier y responder'}</a>`
        : '')
    : `<div class="trancado">
         <span class="tcIco" aria-hidden="true">🔒</span>
         <span><b>${st === 'porvenir' ? 'Esta jornada todavía no abre' : 'Esta jornada ya cerró'}</b>
           ${st === 'porvenir'
             ? `Se habilita el <b>${esc(fdateLarga(j.fecha))}</b> a las 08:00 y se cierra a medianoche.`
             : `Se respondía el <b>${esc(fdateLarga(j.fecha))}</b>. Si no alcanzaste, habla con el equipo directivo.`}
           <small>El material de arriba lo puedes ver cuando quieras.</small></span>
       </div>`);
}

/** Pinta la nómina filtrada. Cada palabra que escribes busca por el comienzo
 *  de cualquier parte del nombre, sin importar tildes ni el orden. */
function pintarNomina(j, consulta) {
  if (!j) return;
  const nom = app.nomina || [];
  const trozos = nrm(consulta).split(' ').filter(Boolean);
  const vis = nom.filter(f => {
    if (!trozos.length) return true;
    const partes = nrm(f.nombre).split(' ');
    return trozos.every(t => partes.some(p => p.startsWith(t)));
  });

  const yoNombre = app.datos ? app.datos.nombre : (app.yo ? app.yo.nombre : null);
  $('#nomina').innerHTML = vis.map(f => {
    const ok = f.hechas.includes(j.id);
    const yo = f.nombre === yoNombre;
    return `<button type="button" class="fn ${ok?'ok':''} ${yo?'yo':''}" data-nombre="${esc(f.nombre)}">
      <span class="ini">${esc(f.nombre.slice(0,2).toUpperCase())}</span>
      <span class="n"><b>${esc(f.nombre)}${yo?' (tú)':''}</b><small>${esc(f.funcion || f.situacion || '')}${f.licencia?' · licencia':''}</small></span>
      <span class="mk">${ok?'✓':'›'}</span></button>`;
  }).join('');

  $('#nominaVacia').hidden = vis.length > 0;
  $('#nominaCuenta').textContent = trozos.length
    ? `${vis.length} de ${nom.length} nombres`
    : `${nom.length} funcionarios`;
}

/* ---------------------------------------------------------- jornada: dosier */
let abrioDosier = 0;

function verJornada(j) {
  if (!hayMaterial(j) || !(j.preguntas || []).length) {
    app.jornada = j; vista('vJornada');
    $('#jCab').innerHTML = `<button class="linkbtn" onclick="location.hash='#dia-${esc(j.id)}'">← Volver al día</button>
      <p class="eyebrow">${esc(fdateLarga(j.fecha))}</p><h1>${esc(j.titulo)}</h1>
      ${bloqueObjetivo(j)}`;
    // Aunque el material no esté, el objetivo y el cierre ya se ven: la
    // jornada tiene la misma forma que las demás desde el primer día.
    $('#jDosier').innerHTML = (esPresencial(j)
      ? `<div class="presenAviso">
          <p class="eyebrow">Jornada presencial</p>
          <p>Esta jornada se hace en el establecimiento, no en la aplicación.
          Aparece en el calendario para que el mes se vea completo, pero acá no
          hay nada que responder: tu participación se registra allá.</p></div>`
      : `<div class="aviso"><b>Todavía no hay nada que responder.</b>
          Las preguntas de esta jornada se publican antes del día.</div>`)
      + bloqueCierre(j);
    ['#jCaso','#jMatrices'].forEach(sel => { const e = $(sel); if (e) e.hidden = true; });
    return;
  }
  abrioDosier = Date.now();
  const completa = ((app.datos && app.datos.jornadas) || []).find(x => x.id === j.id);
  if (!completa || !completa.preguntas) { volverNomina(); return; }
  j = SOLO_DOCENTES.has(completa.id) && !puedeResponder(completa.id)
    ? Object.assign({}, completa, { preguntas: [] })
    : completa.id === 'saat-dia-1'
    ? Object.assign({}, completa, { preguntas: filtrarPreguntasSaat(completa.preguntas) })
    : completa.id === 'evaluacion-dia-1'
      ? Object.assign({}, completa, { preguntas: adaptarPreguntasEvaluacion(completa.preguntas) })
      : completa.id === 'aula-dia-1'
        ? Object.assign({}, completa, { preguntas: adaptarPreguntasAula(completa.preguntas) })
        : SOLO_DOCENTES.has(completa.id) && !puedeResponder(completa.id)
          ? Object.assign({}, completa, { preguntas: [] })
          : completa;
  app.jornada = j;
  vista('vJornada');
  const reg = hechas(j.id);
  const prev = (reg && itemsAObjeto(reg.items)) || ls.get(LS_BORR + j.id, {});
  const cajaMatrices = $('#jMatrices'); if (cajaMatrices) cajaMatrices.hidden = false;
  const pistaEval = j.id === 'evaluacion-dia-1'
    ? pistaEvaluacion(app.datos && app.datos.nombre, app.datos && app.datos.perfil && app.datos.perfil.id)
    : 'estandar';
  const caso = (j.id === 'saat-dia-1' ? casoSaatDe(app.datos && app.datos.nombre) : null)
    || (j.id === 'evaluacion-dia-1' && pistaEval === 'soporte' ? CASO_EVAL_SOPORTE : null)
    || casoDe(j.id);
  const usaCaso = !!caso;   // el caso se muestra si la persona lo tiene asignado, no por las preguntas de opinión
  // El simulador se reinicia en cada jornada: si quedaba el de la jornada
  // anterior, casoDeLaJornada guardaba el caso equivocado al enviar.
  sim = null;

  $('#jCab').innerHTML = `
    <button class="linkbtn" onclick="location.hash='#dia-${esc(j.id)}'">← Volver a la nómina del día</button>
    <p class="eyebrow">${esc(fdateLarga(j.fecha))} · ${j.minutos} min</p>
    <h1>${esc(j.titulo)}</h1>
    <p class="lead">${esc(j.descripcion || '')}</p>
    ${bloqueObjetivo(j)}
    ${reg ? `<div class="info">Ya respondiste esta jornada${reg.fecha?' el '+new Date(reg.fecha).toLocaleString('es-CL'):''}.
      Puedes corregir y volver a enviar.${reg.fueraDePlazo?' Quedó registrada fuera de plazo.':''}</div>` : ''}
    ${!reg && app.datos.hoy > j.fecha ? `<div class="aviso">El plazo venció, pero puedes responder igual:
      quedará marcada como fuera de plazo y tu participación cuenta.</div>` : ''}`;

  // Su perfil: con quiénes contrasta y por qué le tocó ese caso.
  const pf = app.datos.perfil;
  const banda = pf ? `
    <div class="perfil">
      <span class="pfIco" aria-hidden="true">${{aula:'✎',linea:'◉',pie:'◈',convivencia:'♦',soporte:'⚙',direccion:'▲'}[pf.id] || '●'}</span>
      <span class="pfTx">
        <small>Tu perfil en esta jornada</small>
        <b>${esc(pf.nombre)}</b>
        <span>${esc(pf.descripcion || '')}</span>
      </span>
      <span class="pfN">${pf.personas}<i>personas</i></span>
    </div>
    <p class="muted" style="margin:10px 0 0">Además del trabajo común, tienes preguntas propias de tu función
      y el caso donde esa función era clave. Nadie compara perfiles entre sí.</p>` : '';

  // Presentación y documentos: cada tema trae el suyo.
  const mat = MATERIAL[j.sigla || 'PEI'] || null;
  $('#jDosier').innerHTML = `
    ${banda}
    <h2${pf?' style="margin-top:18px"':''}>Dosier del día</h2>
    ${mat ? ((j.sigla || 'PEI') === 'RICE' ? vistaPreviaRice(j.id) : `<a class="btn" style="width:100%;margin-bottom:8px" href="${esc(mat.url)}" target="_blank" rel="noopener">
      ▶ ${esc(mat.titulo)}</a>
    <p class="muted" style="margin:0">${esc(mat.nota)}</p>`)
    : `<div class="aviso" style="margin:0">La presentación y los videos de esta jornada se publican aquí
      antes del día. Puedes responder igual: las preguntas no dependen de ese material.</div>`}`;

  if (j.sigla === 'PEI') {
    $('#jDosier').insertAdjacentHTML('beforeend', videosPei());
    activarVideos('#jDosier');
  }

  // La ronda es trabajo en terreno: solo la ven quienes la hacen.
  if (j.id === 'aula-dia-1' && pf && (pf.id === 'linea' || pf.id === 'soporte')) {
    $('#jDosier').insertAdjacentHTML('beforeend', bloqueRonda());
  }

  if (j.id === 'evaluacion-dia-1') {
    $('#jDosier').innerHTML = banda + `<h2${pf?' style="margin-top:18px"':''}>Dosier del día</h2>` + vistaPreviaEvaluacion(pistaEval);
  }

    if (j.id === 'saat-dia-1' || j.sigla === 'SAAT') {
    const rolSaat = saatSubRol(app.datos && app.datos.nombre, pf && pf.id);
    $('#jDosier').innerHTML = banda + `<h2${pf?' style="margin-top:18px"':''}>Dosier del día</h2>` + vistaPreviaSaat({ rolSaat, perfilId: pf && pf.id });
    activarVideos('#jDosier');

  }

     
  if (j.id === 'diagnostico-dia-1' || j.sigla === 'DIAGNÓSTICO') {
    $('#jDosier').innerHTML = banda + `<h2${pf?' style="margin-top:18px"':''}>Dosier del día</h2>` + vistaPreviaDiagnostico();
     
  }if (j.id === 'experiencia-dia-1' || j.sigla === 'EXPERIENCIA') {
    $('#jDosier').innerHTML = banda + `<h2${pf?' style="margin-top:18px"':''}>Dosier del día</h2>` + vistaPreviaExperiencia();
  }

  

  // Carga horaria 2027: cada docente ve y descarga SOLO la suya. El PDF lo
  // entrega el servidor después de validar nombre y RUT; no está en el sitio.
  if (j.id === 'horaria-dia-1') {
    const esDocente = puedeResponder('horaria-dia-1');
    $('#jDosier').insertAdjacentHTML('beforeend', `
      <div class="info" id="miCarga" style="margin-top:14px">
        <b>📁 Tu carga horaria 2027</b>
        <p class="muted" style="margin:6px 0 0">Buscando tu documento…</p>
      </div>`);
    api({action:'carga', ...yoApi()}).then(r => {
      const caja = $('#miCarga'); if (!caja) return;
      if (!r.archivo) {
        caja.innerHTML = esDocente
          ? `<b>📁 Tu carga horaria 2027</b><p class="muted" style="margin:6px 0 0">Todavía no está cargada. Se publica aquí antes del lunes 14; si no aparece, avisa a UTP.</p>`
          : `<b>Esta jornada es solo para docentes.</b><p class="muted" style="margin:6px 0 0">No tienes que responder nada este día.</p>`;
        return;
      }
      const bin = atob(r.pdf), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u8], {type: 'application/pdf'}));
      caja.innerHTML = `<b>📁 Tu carga horaria 2027</b>
        <p class="muted" style="margin:6px 0 10px">Documento personal: solo lo ves tú. Revísalo y, si hay algo que no calza, escríbelo en la pregunta del día.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <a class="btn" href="${url}" target="_blank" rel="noopener">👁 Ver en línea</a>
          <a class="btn" href="${url}" download="${esc(r.archivo)}">⬇ Descargar PDF</a>
        </div>
        <iframe src="${url}" title="Carga horaria 2027" style="width:100%;height:560px;border:1px solid var(--borde);border-radius:10px;background:#fff"></iframe>`;
    }).catch(e => { const c = $('#miCarga'); if (c) c.innerHTML = `<b>📁 Tu carga horaria 2027</b><p class="muted" style="margin:6px 0 0">No se pudo abrir: ${esc(e.message)}</p>`; });
  }

  $('#jDosier').insertAdjacentHTML('afterbegin', tarjetaEstadistica());

  // El caso, mes a mes
  $('#jCaso').hidden = !usaCaso;
  if (usaCaso) {
    if (!caso) {
      $('#jCaso').innerHTML = `<div class="aviso">Todavía no tienes un caso asignado. Avisa al equipo directivo.</div>`;
    } else {
      sim = {caso, jornadaId: j.id, paso: -1, decidido: [], abierto: false};
      pintarCaso();
    }
  }


  // Preguntas, agrupadas por parte
  const partes = [];
  j.preguntas.forEach(p => {
    const nom = p.parte || 'Preguntas';
    let g = partes.find(x => x.nombre === nom);
    if (!g) partes.push(g = {nombre: nom, ps: []});
    g.ps.push(p);
  });
  let n = 0;
  $('#formJ').innerHTML = bloqueCriterio(j) + partes.map(g => `
    <fieldset class="q"><legend>${esc(g.nombre)}</legend>
    ${NOTA_PARTE[g.nombre] || ''}
    ${g.ps.map(p => campo(p, ++n, prev[p.id])).join('')}</fieldset>`).join('')
    + bloqueCierre(j)
    + `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:4px">
        <button class="btn pri" type="submit">${reg ? 'Actualizar mis respuestas' : 'Enviar mis respuestas'}</button>
        <span class="muted">Se guarda en este equipo mientras escribes.</span></div>
       <div class="aviso" style="margin-top:12px">Recuerda: esto se completa <b>dentro de tu jornada
       de trabajo</b>, entre las 08:00 y la medianoche del día de la actividad. Queda como evidencia
       de tu participación, así que no corresponde llevárselo para la casa.</div>`;

  $('#formJ').oninput = () => ls.set(LS_BORR + j.id, leerForm(j));
  $('#formJ').onsubmit = (e) => { e.preventDefault(); enviar(j); };
  document.querySelectorAll('#formJ textarea[data-c]').forEach(t => {
    const p = () => contador(t); t.addEventListener('input', p); p();
  });
  // Al pararse en una pregunta, el tutor asoma un globo. No consulta nada:
  // es solo una invitación. El gasto ocurre si la persona decide tocarlo.
  document.querySelectorAll('#formJ [name]').forEach(c =>
    c.addEventListener('focus', () => asomar(c.getAttribute('name'))));

  // El quiz se corrige en el momento y la respuesta QUEDA FIJA: no se puede
  // rectificar, para que el resultado refleje lo que de verdad sabían.
  document.querySelectorAll('#formJ .vf input[type=radio]').forEach(r =>
    r.addEventListener('change', () => {
      const caja = r.closest('.vf');
      if (caja.classList.contains('bloq')) return;
      const bien = r.value === caja.dataset.ok;
      caja.classList.add('bloq');
      caja.classList.toggle('bien', bien);
      caja.classList.toggle('mal', !bien);
      caja.querySelectorAll('input[type=radio]').forEach(i => { i.disabled = true; });
      const p = caja.querySelector('.vfr');
      p.hidden = false;
      p.querySelector('b').textContent = bien ? 'Correcto.' : 'No era esa.';
      // Dejar la respuesta en el borrador aunque los campos queden deshabilitados.
      ls.set(LS_BORR + (app.jornada ? app.jornada.id : ''), leerForm(app.jornada));
    }));

  prepararTutor(j);
  window.scrollTo(0,0);
}

function itemsAObjeto(items) {
  const o = {};
  (items || []).forEach(i => o[i.id] = i.respuesta);
  return o;
}

function campo(p, n, val) {
  const req = p.opcional ? '' : 'required';
  const secc = p.informe ? `<span class="secc">${esc({fortalezas:'Fortalezas',areasMejora:'Mejoras',acciones:'Acciones',impacto:'Impacto'}[p.informe]||p.informe)}</span>` : '';
  const cab = `<p class="enun"><span class="qn">${n}</span><span style="flex:1">${esc(p.enunciado)}</span>${secc}</p>`;

  if (p.tipo === 'escala') {
    const o = [1,2,3,4,5].map(v =>
      `<label><input type="radio" name="${esc(p.id)}" value="${v}" ${String(val)===String(v)?'checked':''} ${req}><span>${v}</span></label>`).join('');
    return `<div style="margin-bottom:16px">${cab}<div class="escala"><small>${esc(p.min||'')}</small>${o}<small style="text-align:right">${esc(p.max||'')}</small></div></div>`;
  }
  if (p.tipo === 'opcion') {
    const o = (p.opciones||[]).map(x =>
      `<label><input type="radio" name="${esc(p.id)}" value="${esc(x)}" ${val===x?'checked':''} ${req}><span>${esc(x)}</span></label>`).join('');
    return `<div style="margin-bottom:16px">${cab}<div class="ops">${o}</div></div>`;
  }
  if (p.tipo === 'multiple') {
    const ya = String(val || '').split(' | ').filter(Boolean);
    const o = (p.opciones||[]).map((x,i) =>
      `<label class="mx"><input type="checkbox" name="${esc(p.id)}" value="${esc(x)}"
        ${ya.includes(x)?'checked':''}><span>${esc(x)}</span></label>`).join('');
    return `<div style="margin-bottom:16px">${cab}
      <p class="muted" style="margin:-2px 0 8px">Marca todas las que correspondan${p.opcional?', o ninguna':''}.</p>
      <div class="ops multi">${o}</div></div>`;
  }
  // Verdadero o falso: se corrige al tiro y la respuesta queda FIJA. Una vez
  // marcada no se puede cambiar (ni al recargar), para que mida lo que sabían.
  // La respuesta correcta viaja en opciones[0] y la explicación en opciones[1].
  if (p.tipo === 'vf') {
    const ok = (p.opciones || [])[0] === 'V' ? 'Verdadero' : 'Falso';
    const retro = (p.opciones || [])[1] || '';
    const fija = !!val;   // si ya hay respuesta guardada, nace bloqueada
    const o = ['Verdadero','Falso'].map(x =>
      `<label><input type="radio" name="${esc(p.id)}" value="${x}" ${val===x?'checked':''} ${fija?'disabled':''} ${req}><span>${x}</span></label>`).join('');
    const estado = val ? (val === ok ? 'bien' : 'mal') : '';
    return `<div class="vf ${estado}${fija?' bloq':''}" data-ok="${esc(ok)}" style="margin-bottom:16px">${cab}
      <div class="ops vfops">${o}</div>
      <p class="vfr" ${val ? '' : 'hidden'}><b>${val === ok ? 'Correcto.' : 'No era esa.'}</b> ${esc(retro)}</p>
    </div>`;
  }
  if (p.tipo === 'confirmacion') {
    return `<div style="margin-bottom:16px"><label class="chk">
      <input type="checkbox" name="${esc(p.id)}" value="si" ${val==='si'?'checked':''} ${req}>
      <span>${esc(p.enunciado)}</span></label></div>`;
  }
  return `<div style="margin-bottom:16px">${cab}
    <textarea class="in" name="${esc(p.id)}" data-c="1" rows="4" ${req}
      placeholder="Escribe tu respuesta…">${esc(val||'')}</textarea><span class="cuenta"></span></div>`;
}

function contador(t) {
  const n = palabras(t.value);
  const c = t.parentElement.querySelector('.cuenta');
  if (!c) return;
  c.textContent = `${n} de ${MAX_PALABRAS} palabras`;
  c.className = 'cuenta' + (n > MAX_PALABRAS ? ' pasado' : n > MAX_PALABRAS*0.9 ? ' cerca' : '');
}

function leerForm(j) {
  const f = $('#formJ'); const r = {};
  j.preguntas.forEach(p => {
    const uno = f.querySelector(`[name="${p.id}"]`);
    if (!uno) { r[p.id] = ''; return; }
    if (p.tipo === 'escala' || p.tipo === 'opcion' || p.tipo === 'vf') {
      const c = f.querySelector(`input[name="${p.id}"]:checked`); r[p.id] = c ? c.value : '';
    } else if (p.tipo === 'multiple') {
      r[p.id] = [...f.querySelectorAll(`input[name="${p.id}"]:checked`)].map(c => c.value).join(' | ');
    } else if (p.tipo === 'confirmacion') { r[p.id] = uno.checked ? 'si' : ''; }
    else { r[p.id] = uno.value.trim(); }
  });
  return r;
}

async function enviar(j) {
  const btn = $('#formJ').querySelector('button[type=submit]');
  const yaRespondio = !!hechas(j.id);
  const txtBtn = yaRespondio ? 'Actualizar mis respuestas' : 'Enviar mis respuestas';
  let items = [];
  try {
    const resp = leerForm(j);
    const larga = j.preguntas.find(p => p.tipo === 'texto' && palabras(resp[p.id]) > MAX_PALABRAS);
    if (larga) {
      toast(`La pregunta "${larga.enunciado.slice(0,40)}…" pasa las ${MAX_PALABRAS} palabras. Acórtala antes de enviar.`, 6000);
      const t = $('#formJ').querySelector(`[name="${larga.id}"]`);
      if (t) { t.focus(); t.scrollIntoView({behavior:'smooth', block:'center'}); }
      return;
    }
    items = j.preguntas.map(p => ({id:p.id, enunciado:p.enunciado, informe:p.informe||'', respuesta:resp[p.id]||''}));
    // Datos del panel. Cada cálculo va protegido: si uno falla con un dato raro,
    // NO debe impedir que se guarden las respuestas de la persona.
    let rec = null; try { rec = resumenSim(); } catch (_) {}
    if (rec) items.push({id:'sim', enunciado:'Recorrido del caso: en qué punto habría actuado', informe:'', respuesta:rec});
    if (abrioDosier) items.push({id:'_tiempo', enunciado:'Segundos en la plataforma', informe:'',
      respuesta: String(Math.max(1, Math.round((Date.now() - abrioDosier)/1000)))});
    let mesSim = null; try { mesSim = mesEnQueActuaria(); } catch (_) {}
    if (mesSim !== null) items.push({id:'_mes', enunciado:'Mes en que habría actuado', informe:'', respuesta: mesSim});
    let pq = null; try { pq = puntajeQuiz(j, resp); } catch (_) {}
    if (pq) items.push({id:'_quiz', enunciado:'Aciertos del quiz', informe:'', respuesta: `${pq.ok} de ${pq.de}`});
    let pc = null; try { pc = (sim && sim.caso) ? puntaje(sim.caso, sim.decidido) : null; } catch (_) {}
    if (pc) items.push({id:'_caso', enunciado:'Aciertos del caso según el documento', informe:'', respuesta: `${pc.ok} de ${pc.de}`});

    btn.disabled = true; btn.textContent = 'Enviando…';
    const r = await api({action:'guardar', jornadaId:j.id, casoId:casoDeLaJornada(j.id), items, ...yoApi()});
    ls.del(LS_BORR + j.id);
    (app.datos.respondidas = app.datos.respondidas.filter(x => x.jornadaId !== j.id)).push({
      jornadaId:j.id, items, fueraDePlazo:r.fueraDePlazo, fecha:new Date().toISOString()
    });
    const yo = (app.datos.nomina||[]).find(f => f.nombre === app.datos.nombre);
    if (yo && !yo.hechas.includes(j.id)) yo.hechas.push(j.id);
    toast(r.fueraDePlazo
      ? (accesoSemanal(j)
          ? '✓ Enviado. Registrado dentro de tu jornada semanal habilitada.'
          : '✓ Enviado. Quedó marcado fuera de plazo, pero tu participación cuenta.')
                         : '✓ Enviado. ¡Gracias!');
    location.hash = '';
  } catch (ex) {
    const msg = (ex && ex.message) ? ex.message : String(ex);
    if (esRed(msg)) {
      const p = ls.get(LS_PEND, []);
      p.push({jornadaId:j.id, casoId:casoDeLaJornada(j.id), items, nombre:app.yo.nombre, codigo:app.yo.codigo});
      ls.set(LS_PEND, p);
      toast('Sin conexión: tus respuestas quedaron guardadas aquí y se enviarán solas cuando vuelva el internet.', 6000);
      location.hash = '';
    } else {
      toast('No se pudo enviar: ' + msg + '. Intenta de nuevo; si sigue, recarga con Ctrl+F5.', 7000);
    }
  } finally {
    btn.disabled = false;
    btn.textContent = txtBtn;
  }
}

async function reintentar() {
  const p = ls.get(LS_PEND, []);
  if (!p.length || !app.yo) return;
  const quedan = [];
  for (const x of p) {
    try { await api({action:'guardar', ...x}); } catch (e) { quedan.push(x); }
  }
  ls.set(LS_PEND, quedan);
  if (quedan.length < p.length) { toast('✓ Se enviaron las respuestas que estaban pendientes.'); cargar(); }
}

/* ---------------------------------------------------- asistente flotante */
/* El globo es gratis: sale de la app, nunca del servidor. Solo invita.
   La consulta de verdad se paga cuando la persona abre el tutor y pregunta. */
let globoTimer = null;
let globoVisto = {};

const INVITA = [
  'Si tienes dudas con esta, pregúntame.',
  '¿Te trabaste? Puedo darte una pista.',
  '¿No se entiende la pregunta? Te la explico.',
  'Cuando tengas un borrador, te lo reviso.',
  '¿Quieres saber qué dice el PEI de esto?'
];

function esconderGlobo() {
  if (globoTimer) { clearTimeout(globoTimer); globoTimer = null; }
  const g = $('#tutorGlobo');
  if (g) g.hidden = true;
}

/** Asoma el globo junto a una pregunta. Una vez por pregunta, para no cansar. */
function asomar(pid) {
  if (!pid || globoVisto[pid]) return;
  if (!$('#tutorPanel').hidden) return;        // ya está conversando
  globoVisto[pid] = true;
  const g = $('#tutorGlobo');
  const i = Object.keys(globoVisto).length - 1;
  g.dataset.p = pid;
  g.innerHTML = `<b>Tutor</b>${esc(INVITA[i % INVITA.length])}`;
  g.hidden = false;
  $('#tutorBtn').classList.add('late');
  if (globoTimer) clearTimeout(globoTimer);
  globoTimer = setTimeout(() => {
    g.hidden = true;
    $('#tutorBtn').classList.remove('late');
  }, 9000);
}

function abrirTutor(pid) {
  esconderGlobo();
  $('#tutorBtn').classList.remove('late');
  if (pid) { const sel = $('#tutorPregunta'); if ([...sel.options].some(o => o.value === pid)) sel.value = pid; }
  $('#tutorPanel').hidden = false;
  const c = $('#tutorMsgs'); if (c) c.scrollTop = c.scrollHeight;
  setTimeout(() => { try { $('#tutorTexto').focus(); } catch(e){} }, 60);
}

function cerrarTutor() { $('#tutorPanel').hidden = true; }

/* ---------------------------------------------------------- tutor */
/* Tres de los cuatro botones responden al tiro, con material ya escrito y
   guardado: no pasan por el modelo y no cuestan nada. Solo "revisa mi
   borrador" y las preguntas escritas a mano consultan de verdad, porque
   ahí el texto es distinto cada vez y no se puede tener preparado. */
const MODOS = {
  pista:    {chip:'💡 Dame una pista',     guardado:true,  msg:'Dame una pista para esta pregunta.'},
  explicar: {chip:'❓ No entiendo',         guardado:true,  msg:'No entiendo bien lo que pide esta pregunta. ¿Me la explicas con otras palabras?'},
  fuente:   {chip:'📄 ¿Qué dice el PEI?',  guardado:'cita', msg:'¿Qué dicen la presentación y los documentos del PEI sobre esta pregunta?'},
  revisar:  {chip:'✍️ Revisa mi borrador', guardado:false, msg:'Revisa mi borrador y dime qué puedo mejorar, sin escribirlo por mí.'}
};

/* Respuestas ya escritas, que viven en la base junto a cada pregunta. */
let vueltaPista = {};
function respuestaGuardada(modo, p) {
  if (modo === 'explicar') {
    return p.ayuda || `Léela así: "${p.enunciado}". No hay respuesta correcta: importa tu mirada, desde tu función y tu horario, y si puedes, con un ejemplo real.`;
  }
  const ps = p.pistas || [];
  if (ps.length) {                       // van rotando, no siempre la misma
    const i = (vueltaPista[p.id] || 0) % ps.length;
    vueltaPista[p.id] = i + 1;
    return ps[i] + (ps.length > 1 && i + 1 < ps.length ? '\n\n¿Quieres otra pista? Toca el botón de nuevo.' : '');
  }
  return p.tipo === 'escala'
    ? 'Piensa en lo que ves día a día, no en lo ideal. Si dudas entre dos números, pregúntate qué tendría que pasar para subir un punto.'
    : p.tipo === 'opcion'
    ? 'Elige donde un cambio pequeño tendría el mayor efecto en los estudiantes.'
    : 'Prueba así:\n- Una idea principal en una frase.\n- Un ejemplo real de tu jornada.\n- Qué significa eso para el PEI.';
}

function prepararTutor(j) {
  if (j.id === 'evaluacion-dia-1') return prepararAyudaEvaluacion(j);
  globoVisto = {};
  vueltaPista = {};
  $('#tutorPanel').hidden = true;
  esconderGlobo();
  const ps = j.preguntas.filter(p => p.tipo !== 'confirmacion');
  $('#tutorPregunta').innerHTML = ps.map((p,i) =>
    `<option value="${esc(p.id)}">${i+1}. ${esc(p.enunciado.slice(0,62))}${p.enunciado.length>62?'…':''}</option>`).join('');
  $('#tutorChips').innerHTML = Object.entries(MODOS).map(([k,v]) =>
    `<button type="button" class="chip${v.guardado ? ' ya' : ''}" data-m="${k}"
      title="${v.guardado ? 'Respuesta inmediata, ya preparada' : 'Consulta al tutor'}">${v.chip}</button>`).join('')
    + '<span class="chipNota">Los de borde verde responden al tiro.</span>';
  document.querySelectorAll('#tutorChips [data-m]').forEach(b =>
    b.addEventListener('click', () => pedirTutor(b.dataset.m)));
  $('#tutorForm').onsubmit = (e) => {
    e.preventDefault();
    const t = $('#tutorTexto').value.trim();
    if (!t) return;
    $('#tutorTexto').value = '';
    pedirTutor('libre', t);
  };
  const h = app.chat[j.id] = app.chat[j.id] || [];
  if (!h.length) h.push({rol:'tutor', texto:
    `Hola, ${String(app.datos.nombre).split(' ').slice(-2).join(' ')}. Soy el tutor de la jornada. No respondo por ti, pero te ayudo a pensar.

Los tres primeros botones de abajo te contestan al tiro: la pista y la explicación ya están escritas para cada pregunta, y las láminas del PEI te las muestro tal cual. Guarda las consultas escritas para lo que de verdad necesites conversar.`});
  pintarChat(j);
}

function pintarChat(j) {
  const h = app.chat[j.id] || [];
  $('#tutorMsgs').innerHTML = h.map(m => `<div class="msg ${m.rol==='yo'?'yo':'tutor'}${m.pensando?' pensando':''}${m.guardado?' guardado':''}">${
    formato(m.texto)}${m.fuentes&&m.fuentes.length?`<span class="fu">Fuentes: ${m.fuentes.map(esc).join(' · ')}</span>`:''}</div>`).join('');
  const c = $('#tutorMsgs'); c.scrollTop = c.scrollHeight;
}

function formato(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
    .replace(/^\s*[-•]\s+(.+)$/gm,'<span class="li">• $1</span>')
    .replace(/\n/g,'<br>');
}

async function pedirTutor(modo, libre) {
  const j = app.jornada;
  const h = app.chat[j.id];
  const pid = $('#tutorPregunta').value;
  const p = j.preguntas.find(x => x.id === pid) || j.preguntas[0];
  const borrador = leerForm(j)[p.id] || '';
  const msg = libre || MODOS[modo].msg;
  const cfgModo = MODOS[modo] || {};
  // En Evaluación los botones devuelven la ayuda ya escrita, que es gratis y
  // fiel al articulado. Pero una pregunta escrita a mano sí va al tutor: para
  // eso el Reglamento de Evaluación está cargado en la base de conocimiento.
  if (j.id === 'evaluacion-dia-1' && !libre) {
    h.push({rol:'yo',texto:msg});
    h.push({rol:'tutor',texto:ayudaEvaluacion(modo,p,borrador,leerForm(j)),guardado:true});
    return pintarChat(j);
  }

  // Lo que ya está escrito se entrega al tiro, sin pasar por el modelo.
  if (!libre && cfgModo.guardado === true) {
    h.push({rol:'yo', texto:msg});
    h.push({rol:'tutor', texto: respuestaGuardada(modo, p), guardado:true});
    return pintarChat(j);
  }

  // Las láminas del PEI se buscan en la base y se muestran tal cual.
  // Es más barato y más fiel: nadie puede inventar un número de lámina.
  if (!libre && cfgModo.guardado === 'cita') {
    h.push({rol:'yo', texto:msg});
    const buscando = {rol:'tutor', texto:'Buscando en el PEI…', pensando:true};
    h.push(buscando); pintarChat(j);
    try {
      const r = await api({action:'extractos', consulta: p.enunciado, ...yoApi()});
      const fs = r.extractos || [];
      h.splice(h.indexOf(buscando), 1, fs.length
        ? {rol:'tutor', guardado:true,
           texto:'Esto dice el PEI sobre este punto. Es el texto tal cual, sin interpretarlo:\n\n'
             + fs.map(f => `- ${f.titulo}: ${String(f.contenido).replace(/\s+/g,' ').trim().slice(0,320)}…`).join('\n\n'),
           fuentes: fs.map(f => f.titulo)}
        : {rol:'tutor', guardado:true,
           texto:'No encontré una lámina que hable directamente de esto. Puedes abrir la presentación completa desde el día de la jornada, o escribirme tu duda aquí abajo.'});
    } catch (ex) {
      h.splice(h.indexOf(buscando), 1, {rol:'tutor', texto: esRed(ex.message)
        ? 'Sin conexión para buscar en el PEI. Intenta de nuevo en un momento.' : ex.message});
    }
    return pintarChat(j);
  }

  if (modo === 'revisar' && !borrador) {
    h.push({rol:'yo', texto:msg});
    h.push({rol:'tutor', texto:'Primero escribe un borrador en esa pregunta, aunque sea corto. Después vuelve a pedirme que lo revise.'});
    return pintarChat(j);
  }
  h.push({rol:'yo', texto:msg});
  const pensando = {rol:'tutor', texto:'Pensando…', pensando:true};
  h.push(pensando); pintarChat(j);

  try {
    const r = await api({action:'tutor', modo, mensaje:msg, jornadaTitulo:j.titulo,
      instrucciones:instruccionesTutor(j), pregunta:p.enunciado, tipoPregunta:p.tipo, borrador,
      historial:h.filter(m=>!m.pensando).slice(-8,-1).map(m=>({rol:m.rol==='yo'?'docente':'tutor', texto:String(m.texto).slice(0,1200)})),
      ...yoApi()});
    h.splice(h.indexOf(pensando), 1, {rol:'tutor', texto:r.respuesta, fuentes:r.fuentes});
  } catch (ex) {
    h.splice(h.indexOf(pensando), 1, {rol:'tutor', texto: pistaLocal(modo, p, borrador, ex.message)});
  }
  pintarChat(j);
}

/* El tutor recibe, además de la descripción de la jornada, una ficha del
   documento que la gobierna. Sin esto respondía en general sobre educación;
   con esto sabe qué puede afirmar, con qué nombre citarlo y qué no inventar. */
const DOC_JORNADA = {
  PEI: `DOCUMENTO QUE GOBIERNA ESTA JORNADA: el Proyecto Educativo Institucional (PEI) 2027–2030 del CEIA.
Es un proyecto, NO un reglamento: declara identidad, sellos, principios, perfiles y compromisos, y no fija
procedimientos ni plazos. Si te preguntan "qué hay que hacer" en un caso concreto, aclara que eso lo fija el
RICE o el Reglamento de Evaluación, no el PEI.
Puntos firmes que sí puedes afirmar: los dos sellos son "Formación para la vida" y "Formación para el trabajo";
el sostenedor es el SLEP Los Álamos (antes era la Municipalidad de Parral) y el PEI se articula con los seis
objetivos del Plan Estratégico Local; el perfil del estudiante declara seis características (comprometido,
responsable, respetuoso e inclusivo, autónomo, colaborativo, y con competencias para la vida y el trabajo);
los enfoques son tres (inclusivo, formativo y pedagógico); el principio 1 del ideario es el derecho a la
educación entendido como acceso, permanencia y continuidad de las trayectorias; el horizonte pasó de
2022–2027 a 2027–2030. Cualquier otro dato del PEI, cítalo solo si aparece en los extractos.`,

  RICE: `DOCUMENTO QUE GOBIERNA ESTA JORNADA: el Reglamento Interno y de Convivencia Escolar (RICE) del CEIA,
con sus 10 capítulos y sus 23 anexos de protocolos.
Esta jornada se evalúa por si la persona LEYÓ EL DOCUMENTO, así que cuando una respuesta esté en el texto,
dila con su ubicación (capítulo o anexo) en vez de razonarla. Nunca inventes un plazo, un responsable ni un
número de anexo: si no está en los extractos, dilo y remite al documento.
Puntos firmes: tres faltas leves constituyen una grave y dos graves una gravísima, pero la reiteración no es
sanción automática y hay que ponderar los antecedentes; la falta grave son 3 días hábiles de suspensión y la
gravísima 5; la gradación y los días de suspensión están en el Capítulo 8, igual que la escalera de
quién actúa en cada falta; el Anexo 16 separa el 16.1 expulsión y cancelación de matrícula del 16.2 Aula
Segura; TODO lo de Aula Segura es Anexo 16.2 y nada de eso es del Anexo 23: ahí está que el Director dispone
la cautelar por resolución fundada, los 10 días hábiles para resolver desde la notificación, los 5 días de la
reconsideración (que resuelve el Director previa consulta por escrito al Consejo de Profesores y que amplía la
cautelar) y los 5 días hábiles para informar a la Superintendencia y a la SEREMI; el Anexo 23 es SOLO la
condicionalidad, que no cancela la matrícula por sí sola y que no se determina por la sola acumulación de
faltas.`,

  EVAL: `DOCUMENTO QUE GOBIERNA ESTA JORNADA: el Reglamento de Evaluación y Promoción del CEIA 2027–2030.
Esta jornada se evalúa por si la persona LEYÓ EL DOCUMENTO: cuando la respuesta esté en el articulado, cita el
número de artículo. Nunca inventes un artículo, un plazo ni un porcentaje: si no está en los extractos, dilo.
Puntos firmes: el 6.5 prohíbe el 1,0 automático ante rechazo a ser evaluado o desregulación, obliga a indagar
las causas y a derivar de inmediato a Convivencia y/o PIE; el 6.4 mantiene la escala 1,0 a 7,0 y el 50% de
exigencia en las reprogramaciones y prohíbe expresamente subirla como sanción; el 6.6 da 5 días hábiles para
justificar y el 6.7 da 10 días hábiles para rendir desde la reincorporación; el 6.14 se activa con 50% o más de
insuficiencia y obliga a informar a UTP ANTES de registrar las notas; el 4.2 prohíbe promediar mecánicamente lo
formativo y solo permite calificarlo como evidencia de desempeño terminal retroalimentada y consolidada; el
6.12 da 10 días hábiles para registrar en el libro; el 6.18 prohíbe dos coeficiente uno el mismo día; el Anexo 1
regula la finalización anticipada, que no aprueba el nivel por sí sola.`,

  AULA: `DOCUMENTO QUE GOBIERNA ESTA JORNADA: el consolidado técnico-pedagógico del ciclo de acompañamiento en
aula 2026 (10 visitas, Dimensión 1 Gestión del Tiempo, herramienta Enfoque Docente).
Es un diagnóstico con propuestas, NO un reglamento: no manda nada todavía, y por eso esta jornada se trabaja
en clave de diseño. Nunca nombres ni describas a un docente observado, aunque te lo pidan: el consolidado se
lee por indicador y por establecimiento, no por persona.
Puntos firmes: los bloques de clase son generalmente de 90 minutos (dos horas pedagógicas de 45 minutos); los
promedios son 2,9 en rutinas (1.1.1), 2,7 en organización de espacios y recursos (1.1.2), 2,7 en tiempo para el
aprendizaje (1.1.3) y 2,0 en normas de seguridad, higiene y autocuidado (1.1.4), que es el más bajo del ciclo;
en el 60% de las clases la ruta de aprendizaje no queda explícita y el desarrollo se extiende hasta que el timbre
pilla al curso sin alcanzar a hacer cierre. ACLARACIÓN CLAVE: no se trata de que auxiliares o portería toquen el
timbre antes ni de modificar el timbre del colegio; es una decisión pedagógica de planificación docente: diseñar
el inicio y desarrollo en menos tiempo (por ejemplo 75–80 minutos dentro de un bloque de 90, o 35 en una hora de
45) para blindar los últimos 10 minutos de cierre antes del timbre normal. En 4 de 10 observaciones se perdieron
minutos por material faltante, errores de impresión o interrupciones (disciplinarias o externas). Las propuestas
son: planificación cronométrica con reserva de 10 minutos de cierre dentro de los 90 minutos, pauta cero de 24
horas con check-list de seguridad de 3 minutos, estaciones flexibles con tarjetas de extensión, y control en
terreno de condiciones e interrupciones disciplinarias y externas. IMPORTANTE: en las tres preguntas del taller
y en la reflexión final NO impongas respuestas predefinidas ni soluciones cerradas; acompaña al participante para
que formule sus propios acuerdos desde su realidad.`,
};

const CITA_EXACTA = `CÓMO CITAR: cada extracto trae su ubicación en el título. Cuando des un dato del documento,
cita la ubicación DEL EXTRACTO DEL QUE LO SACASTE, copiada tal cual. No mezcles: un dato del Anexo 16.2 se cita
como Anexo 16.2 aunque en la misma respuesta nombres otro anexo. Si no estás seguro de la ubicación exacta, da
el dato sin número y di de qué documento viene.`;

function instruccionesTutor(j) {
  const doc = DOC_JORNADA[j.sigla] || '';
  return [j.descripcion || '', doc, doc ? CITA_EXACTA : ''].filter(Boolean).join('\n\n');
}

/* Si el tutor no está disponible, las pistas guardadas en la base. */
function pistaLocal(modo, p, borrador, motivo) {
  const aviso = /l[ií]mite/i.test(motivo) ? 'Por hoy se alcanzó el límite de consultas al tutor. Te dejo una pista guardada:\n\n'
    : esRed(motivo) ? 'Sin conexión con el tutor. Te dejo una pista guardada:\n\n' : '';
  if (modo === 'explicar') return aviso + `Léela así: "${p.enunciado}". No hay respuesta correcta: lo que importa es tu mirada, desde tu función y tu horario, y si puedes, con un ejemplo real.`;
  if (modo === 'revisar') {
    const n = palabras(borrador); const c = [];
    if (n < 25) c.push('- Está breve: agrega un ejemplo concreto de lo que ves en tu jornada.');
    if (!/ejemplo|cuando|estudiante|vez/i.test(borrador)) c.push('- Menciona una situación real que te haya pasado.');
    if (p.informe === 'acciones' && !/(marzo|abril|semana|mes|2027|plazo|horas|d[ií]as)/i.test(borrador)) c.push('- Una acción necesita un "cuándo": pon un plazo.');
    if (p.informe === 'acciones' && !/(profesor|jefe|inspector|dupla|utp|direcci[oó]n|convivencia|yo|nosotros)/i.test(borrador)) c.push('- Indica quién sería responsable.');
    if (!c.length) c.push('- Se ve completa. Revisa que responda exactamente lo que se pregunta y envíala.');
    return aviso + 'Ideas para mejorar tu borrador:\n' + c.join('\n');
  }
  const ps = p.pistas || [];
  if (ps.length) return aviso + ps[Math.floor(Math.random()*ps.length)];
  return aviso + (p.tipo === 'escala'
    ? 'Piensa en lo que ves día a día, no en lo ideal. Si dudas entre dos números, pregúntate qué tendría que pasar para subir un punto.'
    : p.tipo === 'opcion'
    ? 'Elige donde un cambio pequeño tendría el mayor efecto en los estudiantes.'
    : 'Prueba así:\n- Una idea principal en una frase.\n- Un ejemplo real de tu jornada.\n- Qué significa eso para el PEI.');
}

/* ---------------------------------------------------------- panel director */
let panelDatos = null;
// Día que mira el panel. Vacío = todas las jornadas juntas, como antes.
let panelFiltro = '';

async function abrirPanel(e) {
  e.preventDefault();
  const clave = $('#inClave').value;
  const err = $('#errPanel'); err.hidden = true;
  const btn = e.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Cargando…';
  try {
    panelDatos = await api({action:'panel', clave});
    panelDatos.clave = clave;
    pintarPanel();
  } catch (ex) { err.textContent = ex.message; err.hidden = false; }
  btn.disabled = false; btn.textContent = 'Ver avance';
}

/* ====================================================================
   Tablero del equipo directivo
   Gráficos dibujados a mano en SVG: sin librerías, sin pedir nada afuera,
   y se imprimen bien.
   ==================================================================== */

// El dosier de cada tema. El de RICE se agrega cuando llegue el material.
const MATERIAL = {
  EVAL: {url:'evaluacion/index.html', titulo:'Reglamento de Evaluación con audio · 13 láminas',
        nota:'Revísala antes de desarrollar la matriz. Puedes pausarla y volver a cualquier lámina.'},
  RICE: {url:'rice/index.html', titulo:'Presentación general del RICE con audio · 50 láminas',
        nota:'Tres partes con locución de Silvana. Puedes pausar y volver a cualquier lámina.'},
  PEI: {url:'pei/index.html', titulo:'Presentación del PEI con audio · 44 láminas, 15:50',
        nota:'Escúchala antes de responder. Puedes pausarla y seguir donde quedaste.'},
  SAAT: {url:'saat/index.html', titulo:'Guía visual docente de SAAT · 8 módulos interactivos',
        nota:'Recorre la guía visual antes de responder el taller. Incluye simulaciones y una práctica rápida.'},
  HORARIA: {url:'horaria/index.html', titulo:'Solo docentes · Distribución de la jornada docente · 14 láminas',
        nota:'Material solo para docentes. Informativo de la UATP. Revísalo con calma y busca tu jornada contractual en las tablas; puedes volver a él cuando armes tu horario.'},
     'DIAGNÓSTICO': {url:'diagnostico/index.html', titulo:'Evaluación Diagnóstica en EPJA · 9 láminas UTP + constructor',
        nota:'Revisa las 9 láminas técnicas, el quiz de apropiación y el constructor de Tabla de Especificaciones.'},

};

const PAL = ['#6E8BFF','#4FD1C5','#F6AD55','#A78BFA','#F56C6C','#63B3ED'];
const mediana = (a) => { if (!a.length) return 0; const b=[...a].sort((x,y)=>x-y); const m=b.length>>1;
  return b.length%2 ? b[m] : Math.round((b[m-1]+b[m])/2); };
const reloj = (seg) => seg >= 3600 ? `${Math.floor(seg/3600)} h ${Math.round(seg%3600/60)} min`
  : seg >= 60 ? `${Math.round(seg/60)} min` : `${seg} s`;

/** Barras horizontales con su etiqueta y su valor. */
function barrasH(datos, {max, sufijo = '', alto = 30} = {}) {
  if (!datos.length) return '<p class="muted"><em>Todavía no hay datos.</em></p>';
  const tope = max ?? Math.max(1, ...datos.map(d => d.v));
  return `<div class="bh">${datos.map((d, i) => `
    <div class="bhf">
      <span class="bhe" title="${esc(d.k)}">${esc(d.k)}</span>
      <span class="bhb"><i style="width:${Math.max(1, d.v / tope * 100)}%;background:${d.c || PAL[i % PAL.length]}"></i></span>
      <span class="bhv">${esc(String(d.etq ?? (d.v + sufijo)))}</span>
    </div>`).join('')}</div>`;
}

/** Anillo de porcentaje. */
function anillo(pct, etiqueta, color = 'var(--azul)') {
  const r = 52, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  return `<svg class="anillo" viewBox="0 0 130 130" role="img" aria-label="${esc(etiqueta)}: ${p}%">
    <circle cx="65" cy="65" r="${r}" fill="none" stroke="#DCE7F2" stroke-width="13"/>
    <circle cx="65" cy="65" r="${r}" fill="none" stroke="${color}" stroke-width="13" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p / 100)}" transform="rotate(-90 65 65)"/>
    <text x="65" y="60" text-anchor="middle" class="anN">${p}%</text>
    <text x="65" y="80" text-anchor="middle" class="anE">${esc(etiqueta)}</text>
  </svg>`;
}

/** Columnas, para repartos ordenados en el tiempo. */
function columnas(datos, {alto = 150} = {}) {
  if (!datos.length) return '<p class="muted"><em>Todavía no hay datos.</em></p>';
  const tope = Math.max(1, ...datos.map(d => d.v));
  const an = 100 / datos.length;
  return `<div class="col" style="height:${alto}px">${datos.map((d, i) => `
    <div class="colb" style="width:${an}%" title="${esc(d.k)}: ${d.v}">
      <span class="colv">${d.v || ''}</span>
      <i style="height:${d.v / tope * 100}%;background:${d.c || PAL[i % PAL.length]}"></i>
      <span class="colk">${esc(d.k)}</span>
    </div>`).join('')}</div>`;
}

/** Los cinco elementos de la cultura educativa y el ticket de salida.
 *  Es la evidencia que pide la guía de cierre del Mineduc: un pictograma por
 *  elemento y el conteo de dónde está la brecha más grande. */
const ELEMENTOS = [
  {cod:'e1', nom:'Creencias'},
  {cod:'e2', nom:'Lenguaje'},
  {cod:'e3', nom:'Organización del ambiente'},
  {cod:'e4', nom:'Gestión de aula'},
  {cod:'e5', nom:'Liderazgo y desarrollo profesional'},
];
const NIVEL_COLOR = {'Casi siempre':'#0F8A5F', 'A veces':'#C77A00', 'Casi nunca':'#C62828'};

function culturaBloque(rs) {
  const de = (cod) => {
    const m = {};
    rs.filter(r => r.jornadaId === 'pei-dia-1').forEach(r =>
      (r.items||[]).forEach(it => { if (it.id === cod && it.respuesta) m[it.respuesta] = (m[it.respuesta]||0)+1; }));
    return m;
  };
  const filas = ELEMENTOS.map(e => ({...e, m: de(e.cod), n: Object.values(de(e.cod)).reduce((a,c)=>a+c,0)}));
  const total = filas.reduce((a,f) => a + f.n, 0);
  if (!total) return `<div class="card"><h2>Los cinco elementos de la cultura educativa</h2>
    <p class="muted"><em>Aparece cuando respondan el día 1.</em></p></div>`;

  // El pictograma: un cuadrito por persona, del color de lo que marcó.
  const pict = filas.map(f => {
    const puntos = ['Casi siempre','A veces','Casi nunca'].flatMap(k =>
      Array.from({length: f.m[k]||0}, () => `<i style="background:${NIVEL_COLOR[k]}" title="${esc(k)}"></i>`)).join('');
    const nunca = (f.m['Casi nunca']||0) + (f.m['A veces']||0);
    return `<div class="elem">
      <div class="elemCab"><b>${esc(f.nom)}</b>
        <span class="muted">${f.n ? Math.round(nunca / f.n * 100) + '% lejos de lo declarado' : '—'}</span></div>
      <div class="pict">${puntos || '<span class="muted">sin respuestas</span>'}</div>
    </div>`;
  }).join('');

  // El ticket: dónde ve la comunidad la brecha más grande.
  const tick = {};
  rs.filter(r => r.jornadaId === 'pei-dia-1').forEach(r =>
    (r.items||[]).forEach(it => { if (it.id === 't1' && it.respuesta) tick[it.respuesta] = (tick[it.respuesta]||0)+1; }));
  const votos = ELEMENTOS.map(e => ({k: e.nom, v: tick[e.nom] || 0})).sort((a,b) => b.v - a.v);
  const ganador = votos[0] && votos[0].v ? votos[0] : null;
  const porques = [];
  rs.filter(r => r.jornadaId === 'pei-dia-1').forEach(r =>
    (r.items||[]).forEach(it => { if (it.id === 't2' && it.respuesta) porques.push(it.respuesta); }));

  return `<div class="card">
      <h2>Los cinco elementos de la cultura educativa</h2>
      <p class="muted">Un cuadrito por persona.
        <span class="pin" style="background:#0F8A5F"></span> casi siempre ·
        <span class="pin" style="background:#C77A00"></span> a veces ·
        <span class="pin" style="background:#C62828"></span> casi nunca.
        El porcentaje es cuánta gente no marcó “casi siempre”.</p>
      ${pict}
    </div>
    <div class="rejilla">
      <div class="card"><h2>Ticket de salida · dónde está la brecha</h2>
        ${barrasH(votos, {max: Math.max(1, ...votos.map(v => v.v))})}
        ${ganador ? `<p class="aviso" style="margin:12px 0 0"><b>${esc(ganador.k)}</b> concentra
          ${ganador.v} de ${votos.reduce((a,v)=>a+v.v,0)} tickets. Orienta el foco 2027;
          la decisión es del equipo directivo.</p>` : ''}
      </div>
      <div class="card"><h2>Por qué ese elemento</h2>
        ${porques.length ? `<ul>${porques.slice(0,40).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`
                         : '<p class="muted"><em>Sin respuestas todavía.</em></p>'}
      </div>
    </div>`;
}

function pintarPanel() {
  const d = panelDatos;
  const js = d.jornadas;
  const fs = d.funcionarios;
  // Se ignoran filas sueltas sin jornada: no son respuestas de nadie.
  const rsTodas = (d.respuestas || []).filter(r => r.jornadaId);
  // Solo tienen chip los días que ya tienen alguna respuesta.
  const jsConR = js.filter(j => rsTodas.some(r => r.jornadaId === j.id));
  if (panelFiltro && !jsConR.some(j => j.id === panelFiltro)) panelFiltro = '';
  // Todo el panel mira el día elegido; sin filtro, mira el consolidado.
  const rs = panelFiltro ? rsTodas.filter(r => r.jornadaId === panelFiltro) : rsTodas;
  const jsAct = panelFiltro ? js.filter(j => j.id === panelFiltro) : js;
  const jSel = panelFiltro ? js.find(j => j.id === panelFiltro) : null;
  const perfiles = d.perfiles || [];
  const key = (n) => String(n).toLowerCase();

  const hecho = {};
  rs.forEach(r => { (hecho[key(r.nombre)] = hecho[key(r.nombre)] || {})[r.jornadaId] = r; });
  const dato = (r, id) => { const it = (r.items||[]).find(x => x.id === id); return it ? it.respuesta : null; };
  const segs = rs.map(r => Number(dato(r, '_tiempo'))).filter(n => n > 0);

  const total = fs.length * jsAct.length;
  const pct = total ? Math.round(rs.length / total * 100) : 0;
  const tarde = rs.filter(r => r.fueraDePlazo).length;
  const nomP = (id) => (perfiles.find(p => p.id === id) || {}).nombre || 'Sin perfil';

  // ---- avance por jornada y por perfil ----
  // Este cuadro es el mapa general: siempre muestra todos los días, haya filtro o no.
  const porJornada = js.map(j => {
    const n = rsTodas.filter(r => r.jornadaId === j.id).length;
    const sel = j.id === panelFiltro;
    return {k: (sel ? '▸ ' : '') + j.titulo.replace(/^PEI /,''), v: n,
            etq: `${n} de ${fs.length}`, c: sel ? 'var(--azul)' : undefined};
  });
  const porPerfil = perfiles.map((p, i) => {
    const gente = fs.filter(f => f.perfil === p.id);
    const n = gente.filter(f => Object.keys(hecho[key(f.nombre)] || {}).length).length;
    return {k: p.nombre, v: gente.length ? Math.round(n / gente.length * 100) : 0,
            etq: `${n}/${gente.length}`, c: PAL[i % PAL.length]};
  });

  // ---- en qué mes habría actuado cada perfil ----
  const mesPorPerfil = {};
  rs.forEach(r => {
    const m = dato(r, '_mes'); if (!m) return;
    const f = fs.find(x => key(x.nombre) === key(r.nombre));
    const p = f ? nomP(f.perfil) : 'Sin perfil';
    ((mesPorPerfil[m] = mesPorPerfil[m] || {})[p] = (mesPorPerfil[m][p] || 0) + 1);
  });
  const meses = Object.entries(mesPorPerfil)
    .map(([k, v]) => ({k, v: Object.values(v).reduce((a, c) => a + c, 0), det: v}));

  // ---- lo más marcado en los riesgos del comité ----
  const riesgos = {};
  rs.forEach(r => {
    const v = dato(r, 's2'); if (!v) return;
    v.split(' | ').filter(Boolean).forEach(x => riesgos[x] = (riesgos[x] || 0) + 1);
  });
  const topRiesgos = Object.entries(riesgos).sort((a, b) => b[1] - a[1])
    .map(([k, v]) => ({k, v, c: k.startsWith('No he visto') ? 'var(--verde)' : 'var(--ambar)'}));

  // ---- banco de acciones para el PME ----
  const acciones = [];
  rs.forEach(r => {
    const f = fs.find(x => key(x.nombre) === key(r.nombre));
    (r.items||[]).forEach(it => {
      if (String(it.id||'').startsWith('_') || !it.respuesta) return;
      const p = d.preguntas.find(x => x.codigo === it.id && x.jornada_id === r.jornadaId);
      if (p && p.informe === 'acciones') acciones.push({perfil: f ? nomP(f.perfil) : '—', txt: it.respuesta});
    });
  });

  const sinResponder = fs.filter(f => !Object.keys(hecho[key(f.nombre)] || {}).length);

  pintarConocimiento(d);
  cargarSugerencias();
  $('#panelBody').innerHTML = `
    <div class="card">
      <h2 style="margin:0 0 4px">Qué día estás mirando</h2>
      <p class="muted" style="margin:0 0 10px">Todo el panel de abajo cambia con lo que elijas aquí.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm ${panelFiltro ? '' : 'pri'}" data-dia="">Todas las jornadas</button>
        ${jsConR.map(j => `<button class="btn sm ${panelFiltro === j.id ? 'pri' : ''}" data-dia="${esc(j.id)}"
            title="${esc(j.titulo)}">${esc(fdate(j.fecha))} · ${esc(j.sigla || j.titulo.split(' ')[0])}</button>`).join('')}
      </div>
    </div>

    <div class="card">
      <div class="tabCab">
        ${anillo(pct, 'avance', pct >= 80 ? 'var(--verde)' : pct >= 40 ? 'var(--azul)' : 'var(--ambar)')}
        <div class="kpis" style="flex:1">
          <div><b>${rs.length}</b><span class="muted">respuestas de ${total} posibles${jSel ? ' · ' + esc(fdate(jSel.fecha)) : ''}</span></div>
          <div><b>${fs.length - sinResponder.length}</b><span class="muted">de ${fs.length} ya participaron</span></div>
          <div><b${tarde?' style="color:var(--ambar)"':''}>${tarde}</b><span class="muted">fuera de plazo</span></div>
          <div><b>${segs.length ? reloj(mediana(segs)) : '—'}</b><span class="muted">tiempo típico por jornada</span></div>
        </div>
      </div>
    </div>

    <div class="rejilla">
      <div class="card"><h2>Avance por jornada</h2>
        ${barrasH(porJornada, {max: fs.length})}</div>
      <div class="card"><h2>Avance por perfil</h2>
        ${barrasH(porPerfil, {max: 100, sufijo: '%'})}
        <p class="muted" style="margin:10px 0 0">El número es cuántos de ese perfil ya participaron.</p></div>
    </div>

    ${culturaBloque(rs)}

    <div class="card"><h2>En qué punto habría actuado cada uno</h2>
      <p class="muted">Del recorrido del caso. Es el dato que no existía antes:
        muestra cuánto antes se habría movido la ficha si cada función hubiera tenido cómo.</p>
      ${columnas(meses)}
      ${meses.length ? `<div class="leyenda">${meses.map(m => `<span><b>${esc(m.k)}</b>: ${
        Object.entries(m.det).map(([p, n]) => `${esc(p)} ${n}`).join(' · ')}</span>`).join('')}</div>` : ''}
    </div>

    <div class="rejilla">
      <div class="card"><h2>Tiempo en la plataforma</h2>
        ${segs.length ? `
          <div class="kpis"><div><b>${reloj(mediana(segs))}</b><span class="muted">mediana</span></div>
            <div><b>${reloj(Math.min(...segs))}</b><span class="muted">el más rápido</span></div>
            <div><b>${reloj(Math.max(...segs))}</b><span class="muted">el más largo</span></div></div>
          ${columnas([
            {k:'menos de 10', v: segs.filter(x=>x<600).length},
            {k:'10 a 20',     v: segs.filter(x=>x>=600&&x<1200).length},
            {k:'20 a 40',     v: segs.filter(x=>x>=1200&&x<2400).length},
            {k:'40 a 60',     v: segs.filter(x=>x>=2400&&x<3600).length},
            {k:'más de 60',   v: segs.filter(x=>x>=3600).length}], {alto:120})}
          <p class="muted" style="margin:8px 0 0">Minutos entre abrir el dosier y enviar.</p>`
        : '<p class="muted"><em>Se empieza a medir con la primera respuesta enviada.</em></p>'}
      </div>
      <div class="card"><h2>Riesgos marcados por el comité</h2>
        ${barrasH(topRiesgos.slice(0, 8))}
        ${topRiesgos.length ? '<p class="muted" style="margin:10px 0 0">Cuántas personas marcaron cada condición en su puesto.</p>'
                            : '<p class="muted"><em>Aparece cuando respondan el día 1.</em></p>'}
      </div>
    </div>

    ${sinResponder.length ? `<div class="card"><h2>Quiénes faltan · ${sinResponder.length}</h2>
      <div class="faltan">${sinResponder.map(f =>
        `<span class="ft">${esc(f.nombre)}<small>${esc(nomP(f.perfil))}</small></span>`).join('')}</div></div>` : ''}

    <div class="card">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px">
        <h2 style="margin:0;flex:1">Quién contestó y cuándo</h2>
        <button class="btn sm" id="bCsv">Descargar CSV</button>
        ${jsAct.map(j=>`<button class="btn sm pri" data-ficha="${esc(j.id)}">Ficha ADP · ${esc(j.titulo.replace(/^PEI /,''))}</button>`).join('')}
      </div>
      <div class="tw"><table><thead><tr><th>Funcionario</th><th>Perfil</th>
        ${jsAct.map(j=>`<th title="${esc(j.titulo)}">${esc(fdate(j.fecha))}</th>`).join('')}<th>Tiempo</th></tr></thead>
        <tbody>${perfiles.flatMap(p => {
          const gente = fs.filter(f => f.perfil === p.id);
          if (!gente.length) return [];
          return [`<tr class="grp"><td colspan="${jsAct.length+3}">${esc(p.nombre)} · ${gente.length}</td></tr>`]
            .concat(gente.map(f => {
              const h = hecho[key(f.nombre)] || {};
              const mis = Object.values(h).map(r => Number(dato(r, '_tiempo'))).filter(n => n > 0);
              return `<tr><td>${esc(f.nombre)}${f.licencia?' <small class="muted">(licencia)</small>':''}</td>
                <td class="muted">${esc(f.situacion||'')}</td>
                ${jsAct.map(j=>{const r=h[j.id];
                  return r ? `<td class="c ${r.fueraDePlazo?'tarde':'si'}" title="${esc(new Date(r.fecha).toLocaleString('es-CL'))}${r.fueraDePlazo?' · fuera de plazo':''}">✓${r.reenvios?`<small> ${r.reenvios}×</small>`:''}</td>`
                            : `<td class="c no">–</td>`;}).join('')}
                <td class="c muted">${mis.length ? reloj(mis.reduce((a,b)=>a+b,0)) : '–'}</td></tr>`;
            }));
        }).join('')}</tbody></table></div>
      <p class="muted">✓ verde a tiempo · ✓ naranjo fuera de plazo (lo marca el servidor con su reloj) · – sin responder</p>
    </div>

    <div class="card"><h2>Banco de acciones para el PME · ${acciones.length}</h2>
      <p class="muted">Todo lo que los 35 propusieron como acción concreta, agrupado por perfil.
        Es el insumo directo para formular el plan.</p>
      ${acciones.length ? `<div class="tw"><table><thead><tr><th>Perfil</th><th>Acción propuesta</th></tr></thead>
        <tbody>${acciones.map(a=>`<tr><td class="muted">${esc(a.perfil)}</td><td>${esc(a.txt)}</td></tr>`).join('')}
        </tbody></table></div>
        <button class="btn sm" id="bAcc" style="margin-top:10px">Descargar el banco en CSV</button>`
      : '<p class="muted"><em>Se va llenando a medida que respondan.</em></p>'}
    </div>

    <div id="ficha"></div>`;

  document.querySelectorAll('[data-dia]').forEach(b => b.onclick = () => {
    panelFiltro = b.dataset.dia;
    pintarPanel();
    $('#panelBody').scrollIntoView({block: 'start', behavior: 'smooth'});
  });
  $('#bCsv').onclick = csv;
  const ba = $('#bAcc'); if (ba) ba.onclick = () => bajar('banco-acciones-pme.csv',
    [['Perfil','Acción propuesta'], ...acciones.map(a => [a.perfil, a.txt])]);
  document.querySelectorAll('[data-ficha]').forEach(b => b.onclick = () => ficha(b.dataset.ficha));
}

function ficha(jornadaId) {
  const d = panelDatos;
  const j = d.jornadas.find(x => x.id === jornadaId);
  const rs = d.respuestas.filter(r => r.jornadaId === jornadaId);
  const ps = d.preguntas.filter(p => p.jornada_id === jornadaId);
  const secc = {fortalezas:[], areasMejora:[], acciones:[], impacto:[]};
  const escalas = {}, cerradas = {};
  rs.forEach(r => (r.items||[]).forEach(it => {
    if (String(it.id||'').startsWith('_')) return;      // datos internos del panel
    const p = ps.find(x => x.codigo === it.id);
    if (!p || !it.respuesta) return;
    if (p.informe && secc[p.informe]) secc[p.informe].push(it.respuesta);
    if (p.tipo === 'escala') (escalas[p.enunciado] = escalas[p.enunciado]||[]).push(Number(it.respuesta));
    if (p.tipo === 'opcion') { const m = cerradas[p.enunciado] = cerradas[p.enunciado]||{}; m[it.respuesta] = (m[it.respuesta]||0)+1; }
  }));
  const META = {'1':'Acompañamiento al Aula','2':'Talleres de Desarrollo Profesional','3':'Reflexiones Pedagógicas',
    '4':'Plan de Capacitaciones','5':'Capacitaciones en Convivencia','6':'Reuniones con Organizaciones',
    '7':'Planificación Directiva','8':'Talleres de Altas Expectativas','9':'Revisión del PEI',
    '10':'Talleres de Convivencia','11':'Indicadores de Desarrollo Personal','12':'Talleres de Temas de Convivencia',
    '13':'Matrícula y Asistencia','14':'Promoción y Repitencia','15':'Aprobación Lenguaje','16':'Aprobación Matemática'};
  const POND = {'1':'8%','2':'6%','3':'6%','4':'4,5%','5':'6%','6':'4,5%','7':'10%','8':'6%','9':'4%','10':'8%',
    '11':'6%','12':'6%','13':'6,2%','14':'6,2%','15':'5%','16':'7,5%'};
  const li = (a) => a.length ? `<ul>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted"><em>Sin respuestas.</em></p>';

  const disp = Object.entries(cerradas).map(([e,m]) => {
    const tot = Object.values(m).reduce((a,c)=>a+c,0);
    const filas = Object.entries(m).sort((a,b)=>b[1]-a[1])
      .map(([k,n])=>`<tr><td>${esc(k)}</td><td class="c">${n}</td><td class="c">${Math.round(n/tot*100)}%</td></tr>`).join('');
    const nd = Object.keys(m).length;
    return `<h3>${esc(e)}</h3><div class="tw"><table>${filas}</table></div>
      ${nd>=4?`<p class="aviso">Las respuestas se reparten en ${nd} alternativas: no hay lectura compartida sobre este punto.</p>`:''}`;
  }).join('');

  $('#ficha').innerHTML = `<div class="card">
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <h2 style="flex:1;margin:0">Ficha de Registro de Evidencia ADP</h2>
      <button class="btn sm" onclick="window.print()">Imprimir / PDF</button>
      <button class="btn sm pri" id="bSint">✨ Redactar síntesis con IA</button>
    </div>
    <div class="tw"><table>
      <tr><th>Fecha de ejecución</th><td>${esc(fdateLarga(j.fecha))} de ${j.fecha.slice(0,4)}</td></tr>
      <tr><th>Actividad / tema</th><td>${esc(j.titulo)}. ${esc(j.subtitulo||'')}</td></tr>
      <tr><th>Modalidad</th><td>Remota y asincrónica. Participan las tres jornadas; cada funcionario responde en su horario.</td></tr>
      <tr><th>Objetivo general</th><td>${esc(j.descripcion||'')}</td></tr>
      <tr><th>Participantes</th><td>${rs.length} de ${d.funcionarios.length} funcionarios</td></tr>
    </table></div>
    <h3>Relación con el Convenio de Desempeño ADP</h3>
    <div class="tw"><table><tr><th>Meta</th><th>Nombre</th><th>Ponderación</th></tr>
      ${(j.metas_adp||[]).map(m=>`<tr><td>Meta ${esc(m)}</td><td>${esc(META[m]||'')}</td><td>${esc(POND[m]||'')}</td></tr>`).join('')}
    </table></div>
    ${Object.keys(escalas).length?`<h3>Valoración (promedio de 1 a 5)</h3><div class="tw"><table>
      ${Object.entries(escalas).map(([e,v])=>`<tr><td>${esc(e)}</td><td class="c">${(v.reduce((a,c)=>a+c,0)/v.length).toFixed(1)}</td><td class="c">${v.length} resp.</td></tr>`).join('')}
    </table></div>`:''}
    ${disp?`<h3 style="margin-top:18px">Lectura del caso: en qué coincide y en qué no el equipo</h3>${disp}`:''}
    <div id="sintesis"></div>
    <h3>Fortalezas identificadas</h3>${li(secc.fortalezas)}
    <h3>Áreas de mejora</h3>${li(secc.areasMejora)}
    <h3>Acciones correctivas propuestas</h3>${li(secc.acciones)}
    <h3>Impacto esperado en la gestión</h3>${li(secc.impacto)}
    <h3>Medios de verificación</h3>
    <ol><li>Esta ficha, generada desde la plataforma con las respuestas registradas.</li>
      <li>Nómina de participación con fecha y hora de cada respuesta.</li>
      <li>Declaración de participación firmada en línea por cada funcionario.</li></ol>
    <p class="muted">Revisa y edita esta ficha antes de firmarla.</p>
  </div>`;

  $('#bSint').onclick = async () => {
    const b = $('#bSint'); b.disabled = true; b.textContent = 'Redactando…';
    try {
      const r = await api({action:'sintesis', clave:d.clave, jornadaTitulo:j.titulo,
        participantes:`${rs.length} de ${d.funcionarios.length}`,
        escalas:Object.entries(escalas).map(([e,v])=>({enunciado:e, prom:(v.reduce((a,c)=>a+c,0)/v.length).toFixed(1)})),
        secciones:secc});
      $('#sintesis').innerHTML = `<h3>Síntesis de la jornada</h3><div class="info">${formato(r.sintesis)}</div>`;
    } catch (ex) { $('#sintesis').innerHTML = `<p class="err">${esc(ex.message)}</p>`; }
    b.disabled = false; b.textContent = '✨ Redactar síntesis con IA';
  };
  $('#ficha').scrollIntoView({behavior:'smooth'});
}

function celda(v) {
  let s = String(v ?? '');
  if (/^[=+\-@]/.test(s)) s = "'" + s;   // si no, Excel lo toma como fórmula
  return `"${s.replace(/"/g,'""')}"`;
}

/** Baja una tabla como CSV, con BOM para que Excel lea bien las tildes. */
function bajar(nombre, filas) {
  const txt = filas.map(f => f.map(celda).join(';')).join('\r\n');
  const b = new Blob(['\ufeff' + txt], {type:'text/csv;charset=utf-8'});
  const u = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = u; a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}

function csv() {
  const d = panelDatos;
  const perfil = (n) => {
    const f = d.funcionarios.find(x => x.nombre === n) || {};
    return ((d.perfiles||[]).find(p => p.id === f.perfil) || {}).nombre || '';
  };
  const filas = [['fecha','funcionario','funcion','perfil','jornada','pregunta','respuesta',
                  'palabras','fuera de plazo','reenvios']];
  (d.respuestas||[]).filter(r => r.jornadaId && (!panelFiltro || r.jornadaId === panelFiltro)).forEach(r => {
    const f = d.funcionarios.find(x => x.nombre === r.nombre) || {};
    const j = d.jornadas.find(x => x.id === r.jornadaId) || {};
    (r.items||[]).forEach(it => {
      if (String(it.id||'').startsWith('_')) return;    // datos internos del panel
      filas.push([r.fecha, r.nombre, f.situacion||'', perfil(r.nombre), j.titulo||r.jornadaId,
        it.enunciado, it.respuesta, palabras(it.respuesta), r.fueraDePlazo?'sí':'no', r.reenvios||0]);
    });
  });
  bajar(panelFiltro ? `respuestas_${panelFiltro}.csv` : 'jornadas_respuestas.csv', filas);
}


/* ====================================================================
   El caso, mes a mes
   La ficha completa regala el final: con el desenlace a la vista
   cualquiera dice "había que actuar antes". Aquí el mes se vive con la
   información que existía ESE mes, se decide, y recién entonces se ve
   qué pasó. Al final cada uno se compara consigo mismo, no con un colega.
   ==================================================================== */

let sim = null;

const OPCIONES = [
  {id:'nada',     txt:'Todavía nada',            sub:'Puede ser algo puntual. Espero a ver cómo sigue.'},
  {id:'registro', txt:'Lo registro y lo informo', sub:'Lo dejo por escrito y se lo paso a quien corresponda.'},
  {id:'contacto', txt:'Lo abordo yo',             sub:'Desde mi función, hablo o me acerco directamente.'},
  {id:'otro',     txt:'No me corresponde a mí',   sub:'En mi puesto no tengo cómo intervenir en esto.'}
];

/* En las jornadas de diseño no se pregunta qué habrías hecho frente a un hecho:
   se pregunta qué hacemos con la propuesta de ese minuto. Mismas piezas,
   otra conversación. */
const OPCIONES_DISENO = [
  {id:'adoptar',  txt:'Lo adoptamos tal cual',     sub:'Es una regla que podemos instalar en marzo, sin más.'},
  {id:'ajustar',  txt:'Lo adoptamos con ajustes',  sub:'La idea sirve, pero hay que adaptarla a cómo funciona el CEIA.'},
  {id:'recursos', txt:'Necesita recursos o tiempo', sub:'De acuerdo, pero no depende solo de nosotros.'},
  {id:'otro',     txt:'Aquí no es el punto',       sub:'Este minuto no es donde conviene intervenir.'}
];
const esDiseno = (caso) => (caso || {}).tema === 'aula';
const opcionesDe = (caso) => esDiseno(caso) ? OPCIONES_DISENO : OPCIONES;
const MUEVE = {registro:1, contacto:1, adoptar:1, ajustar:1};

const COLOR = {critico:'#A31515', grave:'var(--rojo)', alerta:'var(--ambar)',
               bien:'var(--verde)', neutro:'var(--azul)',
               decidir:'var(--azul)', acordar:'var(--ambar)', listo:'var(--verde)'};
const NIVEL = {critico:'Crítico', grave:'Grave', alerta:'Señal', bien:'Sin novedad',
               decidir:'Por decidir', acordar:'Por acordar', listo:'Ya lo hacemos'};

/* El guion del simulador cambia según para qué se usa el caso. */
const GUION = {
  _: {
    eyebrow: (eje) => `análisis ${eje}`,
    apertura: (eje) => `<b>Vas a recorrer el caso ${eje}.</b>
      En cada paso ves solo lo que se sabía en ese momento y decides qué harías tú, desde tu
      función. Esto no es para buscar culpables: es para encontrar qué nos habría ayudado.`,
    irBtn: 'Empezar por el primer paso →',
    aviso: `<b>Caso real, anonimizado.</b> No aparece ningún nombre y no
      debes escribir ninguno. Analizamos el procedimiento del establecimiento, nunca a un colega ni a un estudiante.`,
    pq: 'Con lo que sabes hasta <b>aquí</b>, y desde tu función: ¿qué haces?',
    pqn: `No hay respuesta correcta. Lo que interesa es en qué punto <b>tú</b> sentiste
      que había suficiente para moverte, porque ese punto es distinto en cada función.`,
    verBtn: 'Ver qué pasó',
    revelaK: 'Qué se sabía en ese momento',
    revelaVacio: 'No quedó registro de este punto.',
    oportK: 'Aquí hay algo que se puede construir',
    oportN: 'Guárdate la idea: al final te la vamos a pedir por escrito.',
    sigBtn: (eje) => eje === 'mes a mes' ? 'Avanzar al mes siguiente →' : 'Avanzar al paso siguiente →',
    finBtn: 'Ver cómo me fue →',
    cierreEyebrow: 'tu recorrido',
    sinMover: `<p class="vt">Recorriste el año sin intervenir en ningún mes.</p>
       <p class="vs">Si desde tu puesto efectivamente no había por dónde, eso no es un descuido:
       es un vacío del procedimiento, y es justo lo que necesitamos que quede escrito.</p>`,
    conMover: (n) => `<p class="vt">Desde tu función, el punto en que habrías actuado fue <b>${n}</b>.</p>
       <p class="vs">No hay un mes correcto. Cada función ve la señal en un momento distinto, y la
       gracia de hacer esto entre los seis perfiles es justamente ver esa diferencia.</p>`,
    resultadoK: 'Cómo siguió:',
    cierreK: 'Lo que sigue',
    cierreTx: `<p>Este caso no se revisó para ver qué se hizo mal: se revisó para encontrar
        <b>dónde una regla simple habría cambiado el curso</b>. Tú acabas de recorrer seis momentos
        donde cabía una.</p>`,
    pie: `Tu recorrido se guarda junto con tus respuestas. Al equipo directivo
      no le sirve para ver quién acertó, sino para saber con cuánta anticipación ve la señal cada función.`
  },
  aula: {
    eyebrow: (eje) => `diseño ${eje}`,
    apertura: (eje) => `<b>Vamos a diseñar esta clase ${eje}.</b>
      En cada punto verás el dato agregado del ciclo 2026 y una propuesta concreta, y dirás qué
      hacemos con ella. No se evalúa a nadie: se arma la rutina que queremos para 2027.`,
    irBtn: 'Empezar por el primer punto →',
    aviso: `<b>Esta clase no es la de nadie: es la nuestra.</b> No hay docente, curso ni especialidad
      detrás. Los datos son agregados de las 10 visitas del ciclo y no identifican a ninguna persona.`,
    pq: 'Desde tu función: ¿qué hacemos con la propuesta de este punto?',
    pqn: `No hay respuesta correcta. Interesa dónde el equipo está dispuesto a comprometerse y dónde
      hace falta algo más, porque eso es lo que después se puede acordar de verdad.`,
    verBtn: 'Ver qué dice el ciclo',
    revelaK: 'Por qué este punto importa',
    revelaVacio: 'Sin antecedentes para este punto.',
    oportK: 'La propuesta sobre la mesa',
    oportN: 'Guárdate la idea: al final te la vamos a pedir por escrito.',
    sigBtn: () => 'Avanzar al punto siguiente →',
    finBtn: 'Ver el diseño completo →',
    cierreEyebrow: 'tu diseño',
    sinMover: `<p class="vt">Recorriste la clase sin comprometerte con ninguna propuesta.</p>
       <p class="vs">Si ninguna te calza desde tu puesto, eso también es un dato: significa que las
       propuestas están pensadas para otra función y que falta la que te toca a ti. Escríbela abajo.</p>`,
    conMover: (n) => `<p class="vt">El primer punto donde te comprometerías es <b>${n}</b>.</p>
       <p class="vs">No hay un punto correcto. Cada función entra en un momento distinto de la clase, y
       justamente por eso conviene ver dónde se junta el compromiso de los seis perfiles.</p>`,
    resultadoK: 'Si lo acordamos:',
    cierreK: 'Lo que sigue',
    cierreTx: `<p>Esta clase no se diseñó para corregir a nadie: se diseñó para encontrar
        <b>dónde una regla simple nos ahorra el problema entero</b>. Acabas de recorrer cinco puntos
        donde cabe una.</p>`,
    pie: `Tu diseño se guarda junto con tus respuestas. Al equipo directivo le sirve para ver en qué
      punto se junta el compromiso de las distintas funciones, no para comparar personas.`
  },
  saat: {
    eyebrow: (eje) => `alerta temprana · ${eje}`,
    apertura: (eje) => `<b>Vas a recorrer este caso ${eje} mirando las señales de SAAT.</b>
      En cada momento verás qué mostraba la plataforma y decidirás cuándo y cómo actuarías desde tu función.
      No se busca culpables: buscamos detectar qué alerta o mejora en SAAT nos habría ayudado a llegar antes.`,
    irBtn: 'Empezar a revisar las señales →',
    aviso: `<b>Caso ficticio e ilustrativo de SAAT.</b> No identifica a ningún estudiante ni funcionario real.
      Analizamos cómo la información de SAAT puede transformar datos en acompañamiento temprano.`,
    pq: 'Con lo que muestra SAAT hasta <b>aquí</b>, y desde tu función: ¿qué haces?',
    pqn: `No hay una única respuesta correcta. Importa ver en qué punto cada perfil nota la alerta y
      qué le falta hoy a SAAT para avisarnos más temprano.`,
    verBtn: 'Ver qué mostraba SAAT',
    revelaK: 'Qué mostraba SAAT en este punto',
    revelaVacio: 'Sin registro adicional en este punto.',
    oportK: 'Oportunidad de mejora para SAAT 2027',
    oportN: 'Guárdate esta idea para tus propuestas del taller de abajo.',
    sigBtn: () => 'Avanzar al siguiente hito →',
    finBtn: 'Ver el recorrido completo →',
    cierreEyebrow: 'tu lectura de alertas',
    sinMover: `<p class="vt">Recorriste el caso sin intervenir desde tu función.</p>
       <p class="vs">Si desde tu puesto no te llegaba ninguna alerta ni había un canal claro en SAAT,
       ese vacío es exactamente el hallazgo que necesitamos documentar para 2027.</p>`,
    conMover: (n) => `<p class="vt">Desde tu función, la señal te llevó a actuar en <b>${n}</b>.</p>
       <p class="vs">Comparar en qué mes ve la alerta cada uno de los seis perfiles ayuda a diseñar
       avisos automáticos y flujos más útiles en SAAT 2027.</p>`,
    resultadoK: 'Aprendizaje para SAAT 2027:',
    cierreK: 'Lo que sigue',
    cierreTx: `<p>Este caso no evalúa personas: muestra <b>dónde una alerta o rutina simple en SAAT
        habría cambiado la trayectoria del estudiante</b>.</p>`,
    pie: `Tu recorrido se guarda junto con tus respuestas y sirve para priorizar las mejoras de SAAT 2027
      junto al equipo desarrollador y la dirección.`,
  diagnostico: {
    eyebrow: (eje) => `diagnóstico EPJA · ${eje}`,
    apertura: (eje) => `<b>Vas a recorrer este análisis ${eje} según las orientaciones técnicas de UTP.</b>
      En cada paso pondrás a prueba cómo identificar habilidades observables o asegurar condiciones para una evaluación diagnóstica formativa y accesible.`,
    irBtn: 'Comenzar el recorrido →',
    aviso: `<b>Orientaciones técnicas UTP · EPJA.</b> Basado en el Decreto Exento 2169/2007, DS 10/2022, Decreto 136, Cartilla N° 1 MINEDUC y principios DUA.`,
    pq: 'Desde tu función en el CEIA, ¿qué corresponde hacer en este punto?',
    pqn: `Analiza cómo transformar el diagnóstico inicial en evidencia útil para ajustar la enseñanza y acompañar trayectorias.`,
    verBtn: 'Ver orientación UTP',
    revelaK: 'Orientación técnico-pedagógica UTP',
    revelaVacio: 'Sin registro adicional.',
    oportK: 'Del dato a la acción',
    oportN: 'Lleva esta idea a tu respuesta del dosier de abajo.',
    sigBtn: () => 'Avanzar al siguiente paso →',
    finBtn: 'Ver resumen del recorrido →',
    cierreEyebrow: 'tu análisis diagnóstico',
    sinMover: `<p class="vt">Completaste la revisión de los momentos clave.</p><p class="vs">Deja escrita abajo tu propuesta concreta desde tu función.</p>`,
    conMover: (n) => `<p class="vt">El primer punto donde activarías apoyo fue <b>${n}</b>.</p><p class="vs">Anota abajo cómo coordinamos esa acción desde marzo 2027.</p>`,
    resultadoK: 'Idea clave UTP:',
    cierreK: 'Producto de la jornada',
    cierreTx: `<p>El diagnóstico solo cobra sentido cuando orienta la <b>toma de decisiones en aula</b> (Unidad Cero si el logro es &lt; 60 %) y en la <b>gestión institucional</b> (Planes de Acompañamiento y PME).</p>`,
    pie: `Tu recorrido se guarda junto con tus respuestas como respaldo del trabajo técnico de la jornada.`
  }
  },
  evalSoporte: {
    eyebrow: (eje) => `soporte logístico · ${eje}`,
    apertura: (eje) => `<b>Vas a recorrer un día de evaluaciones ${eje} desde auxiliares y soporte.</b>
      En cada momento verás una dificultad logística habitual entre turnos y decidirás qué harías desde tu puesto.
      No hay respuestas correctas ni artículos de notas: buscamos ordenar el canal de pedidos y la anticipación para 2027.`,
    irBtn: 'Empezar por el primer momento →',
    aviso: `<b>Caso ficticio de logística en días de prueba.</b> No evalúa el trabajo de nadie: busca detectar
      dónde un canal único y mayor anticipación evitan carreras de último minuto entre mañana, tarde y vespertina.`,
    pq: 'Con lo que ocurre hasta <b>aquí</b>, y desde tu función: ¿qué haces?',
    pqn: `No hay una respuesta única. Interesa visibilizar dónde hoy falta aviso previo, un canal formal o coordinación entre turnos.`,
    verBtn: 'Ver qué faltó en este punto',
    revelaK: 'Por qué este punto afecta la evaluación',
    revelaVacio: 'Sin registro adicional en este punto.',
    oportK: 'Acuerdo posible para marzo 2027',
    oportN: 'Guárdate la idea: te la pediremos en la matriz de abajo.',
    sigBtn: () => 'Avanzar al siguiente momento →',
    finBtn: 'Ver el resumen completo →',
    cierreEyebrow: 'tu recorrido logístico',
    sinMover: `<p class="vt">Recorriste el día de pruebas sin margen para intervenir desde tu puesto.</p>
       <p class="vs">Cuando no llega un aviso previo ni existe un canal formal, es normal no poder adelantarse. Déjalo escrito abajo para acordar la solución.</p>`,
    conMover: (n) => `<p class="vt">El primer momento en que intervendrías desde tu función fue <b>${n}</b>.</p>
       <p class="vs">Anota abajo qué canal, plazo de anticipación o coordinación entre turnos haría mucho más fluido tu trabajo.</p>`,
    resultadoK: 'Clave para 2027:',
    cierreK: 'Lo que sigue',
    cierreTx: `<p>Acabas de recorrer <b>4 momentos críticos</b> donde un canal formal único y la anticipación ahorran urgencias y retrasos en las tres jornadas.</p>`,
    pie: `Tu recorrido se guarda junto con tus respuestas y sirve para ordenar los protocolos de apoyo logístico del CEIA para 2027.`
  }
};
const g = (caso, k) => (GUION[(caso||{}).tema] || {})[k] ?? GUION._[k];

/* Un hito con alternativas propias (h.alts) no pregunta qué haría la persona:
   pregunta qué manda el documento. Una sola es la correcta y la respuesta se
   justifica con el anexo o el artículo, nunca con una interpretación. */
const esNorma = (h) => Array.isArray(h && h.alts) && h.alts.length > 0;
const alternativas = (h) => h.alts.map((t, i) => ({id: 'a' + i, txt: t, sub: ''}));
const correcta = (h) => (h.alts || [])[h.ok];
/** Cuántas acertó, de las que tienen respuesta correcta. */
function puntaje(caso, decidido) {
  const hs = (caso.hitos || []).filter(esNorma);
  if (!hs.length) return null;
  let ok = 0;
  (caso.hitos || []).forEach((h, i) => { if (esNorma(h) && decidido[i] === correcta(h)) ok++; });
  return {ok, de: hs.length};
}

function pintarCaso() {
  const {caso, paso, decidido, abierto} = sim;
  const hitos = caso.hitos || [];
  const total = hitos.length;

  if (paso < 0) return pintarApertura();
  if (paso >= total) return pintarCierre();

  const h = hitos[paso];
  const col = COLOR[h.nivel] || 'var(--azul)';
  const yaDecidio = decidido[paso] != null;

  const puntos = hitos.map((x, i) => {
    const cl = i < paso ? 'ok' : i === paso ? 'hoy' : '';
    return `<span class="pt ${cl}" style="${i < paso ? 'background:'+(COLOR[x.nivel]||'var(--azul)') : ''}"></span>`;
  }).join('');

  const datos = (h.datos || []).map(d => `
    <div class="dato">
      <span class="dk">${esc(d.k)}</span>
      <span class="dv">${esc(d.v)}</span>
      ${d.pct != null ? `<span class="dbar"><i style="width:${Math.max(3,Math.min(100,d.pct))}%;background:${col}"></i></span>` : ''}
    </div>`).join('');

  const norma = esNorma(h);
  const lista = norma ? alternativas(h) : opcionesDe(caso);
  // En los casos de reglamento se guarda el texto de la alternativa, no su id:
  // así la respuesta queda legible en el informe sin tener que descifrar nada.
  const marca = (o) => norma ? o.txt : o.id;
  const opciones = lista.map(o => {
    const elegida = decidido[paso] === marca(o);
    const buena = norma && o.txt === correcta(h);
    const cl = ['opc', elegida ? 'sel' : '',
                abierto && norma && buena ? 'esOk' : '',
                abierto && norma && elegida && !buena ? 'esNo' : ''].filter(Boolean).join(' ');
    return `<button type="button" class="${cl}" data-o="${esc(marca(o))}" ${abierto?'disabled':''}>
      <span class="mk"></span>
      <span><b>${esc(o.txt)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span>
    </button>`;
  }).join('');

  $('#jCaso').innerHTML = `
    <div class="simCab">
      <div>
        <p class="eyebrow">Caso ${caso.numero} de ${totalCasos(caso)} · ${esc(g(caso,'eyebrow')(caso.eje || "mes a mes"))}</p>
        <h2 style="margin:2px 0 0">${esc(caso.titulo)}</h2>
      </div>
      <span class="simPaso">${paso+1} <i>/ ${total}</i></span>
    </div>

    <div class="aviso" style="margin:12px 0 16px">${g(caso,'aviso')}</div>

    <div class="simPuntos">${puntos}</div>

    <article class="tarjeta" style="--acento:${col}">
      <header>
        <span class="mes">${esc(h.cuando)}</span>
        <span class="nivel" style="background:${norma ? 'var(--azul-osc)' : col}">${norma ? 'Según el documento' : (NIVEL[h.nivel] || 'Decisión')}</span>
      </header>
      <p class="rel">${esc(h.que)}</p>
      ${datos ? `<div class="datos">${datos}</div>` : ''}

      <div class="pregunta">
        <p class="pq">${norma ? esc(h.pregunta || 'Según el documento, ¿qué corresponde aquí?') : g(caso,'pq')}</p>
        <p class="pqn">${norma
          ? 'Hay una sola respuesta correcta y está escrita en el documento. No se pregunta qué harías, sino qué dice el documento.'
          : g(caso,'pqn')}</p>
        <div class="opciones">${opciones}</div>
      </div>

      ${abierto ? `
        <div class="revela">
          <p class="rk">${norma
            ? (decidido[paso] === correcta(h) ? 'Correcto · lo que dice el documento' : 'No era esa · lo que dice el documento')
            : esc(g(caso,'revelaK'))}</p>
          <p class="rt">${esc(h.quien || g(caso,'revelaVacio'))}</p>
          ${norma && h.fuente ? `<p class="fuenteN">${esc(h.fuente)}</p>` : ''}
        </div>
        ${h.oportunidad ? `<div class="oport">
          <p class="ok">${esc(g(caso,'oportK'))}</p>
          <p class="ot">${esc(h.oportunidad)}</p>
          <p class="on">${esc(g(caso,'oportN'))}</p>
        </div>` : ''}` : ''}

      <footer>
        ${abierto
          ? `<button type="button" class="btn pri" id="simSig">${paso+1 < total ? g(caso,'sigBtn')(caso.eje || 'mes a mes') : g(caso,'finBtn')}</button>`
          : `<button type="button" class="btn pri" id="simVer" ${yaDecidio?'':'disabled'}>
               ${yaDecidio ? (norma ? 'Ver qué dice el documento' : g(caso,'verBtn')) : 'Elige una opción para continuar'}</button>`}
      </footer>
    </article>`;

  document.querySelectorAll('#jCaso .opc').forEach(b =>
    b.addEventListener('click', () => { sim.decidido[sim.paso] = b.dataset.o; pintarCaso(); }));
  const ver = $('#simVer');
  if (ver) ver.addEventListener('click', () => { sim.abierto = true; pintarCaso(); });
  const sig = $('#simSig');
  if (sig) sig.addEventListener('click', () => { sim.paso++; sim.abierto = false; pintarCaso(); });
}

/** Apertura: el lugar donde el estudiante ya no está. Seis segundos, sin
 *  explicar nada. El clip no se carga hasta que se toca. */
/** El caso que le toca a esta persona en esa jornada. */
function casoDe(jornadaId) {
  if (SOLO_DOCENTES.has(jornadaId) && !puedeResponder(jornadaId)) return null;
  const porJornada = app.datos.casos || {};
  if (porJornada[jornadaId]) return porJornada[jornadaId];
  // Sin caso asignado a esta jornada no se muestra ninguno. Antes caía a
  // app.datos.caso, el caso del PEI, y el 9 de diciembre la jornada del
  // reglamento terminó mostrando un caso que ya habían trabajado.
  // app.datos.caso solo vale para el PEI, que es de donde viene.
  return jornadaId === 'pei-dia-2' ? (app.datos.caso || null) : null;
}
const casoDeLaJornada = (jornadaId) => (sim && sim.jornadaId === jornadaId && sim.caso && sim.caso.id) || (casoDe(jornadaId) || {}).id || '';

/** Cuántos casos tiene el juego al que pertenece este: el PEI y el RICE
 *  tienen tres; Evaluación cuatro, y AULA cuatro porque la primera línea y
 *  soporte tienen el suyo, el de la cadena que sostiene la clase. */
const CUANTOS_CASOS = {evaluacion: 4, evalSoporte: 1, aula: 4, saat: 5, diagnostico: 2};
function totalCasos(caso) { return CUANTOS_CASOS[caso.tema] || 3; }

function pintarApertura() {
  const {caso} = sim;
  const n = caso.video || ('caso-' + caso.numero);
  const eje = caso.eje || 'mes a mes';
  $('#jCaso').innerHTML = `
    <div class="simCab">
      <div>
        <p class="eyebrow">Caso ${caso.numero} de ${totalCasos(caso)} · análisis ${esc(eje)}</p>
        <h2 style="margin:2px 0 0">${esc(caso.titulo)}</h2>
      </div>
    </div>

    <article class="tarjeta apertura">
      ${caso.imagen
        ? `<img class="apImg" src="${esc(caso.imagen)}" alt="${esc(caso.imagenAlt || '')}" loading="lazy">`
        : `<button class="lienzo tapa" type="button" id="simClip" data-n="${n}"
              aria-label="Reproducir la apertura del caso">
        <img src="video/${n}.jpg" alt="" loading="lazy"
             onerror="this.closest('.tapa').remove()">
        <span class="play" aria-hidden="true">▶</span>
        <span class="dur">0:06</span>
      </button>`}
      <div class="apTx">
        <p class="lead" style="margin:0">${esc(caso.ficha)}</p>
        <div class="aviso" style="margin:14px 0 0">${g(caso,'apertura')(esc(eje))}</div>
        ${caso.fuenteUrl ? `<p class="fcPie" style="margin:12px 0 0"><a href="${esc(caso.fuenteUrl)}"
          target="_blank" rel="noopener">${esc(caso.fuenteTxt || 'Ver el artículo')}</a></p>` : ''}
      </div>
      <footer><button type="button" class="btn pri" id="simIr">${esc(g(caso,'irBtn'))}</button></footer>
    </article>`;

  const clip = $('#simClip');
  if (clip) clip.addEventListener('click', (e) => {
    const b = e.currentTarget;
    const d = document.createElement('div');
    d.className = 'lienzo';
    d.innerHTML = `<video src="video/${b.dataset.n}.mp4" poster="video/${b.dataset.n}.jpg"
      controls autoplay playsinline></video>`;
    b.replaceWith(d);
  }, {once:true});
  $('#simIr').addEventListener('click', () => { sim.paso = 0; pintarCaso(); });
}

function pintarCierre() {
  const {caso, decidido} = sim;
  const hitos = caso.hitos || [];
  const miMes = decidido.findIndex(d => MUEVE[d]);
  const nombre = (hitos[miMes] || {}).cuando;

  const pts = puntaje(caso, decidido);
  // Un caso puede ser todo normativo (RICE, Evaluación) o mixto: una trayectoria
  // de criterio que cierra con una pregunta sobre el documento (PEI).
  const todoNorma = pts && pts.de === hitos.length;
  const marcador = pts
    ? `<p class="vt">Acertaste <b>${pts.ok} de ${pts.de}</b> según el documento.</p>
       <p class="vs">${pts.ok === pts.de
         ? 'Las respuestas calzan con lo que dice el documento. Esto no era de criterio: era de haberlo leído.'
         : 'Abajo está cada punto con lo que elegiste y lo que manda el documento. Lo que no calzó indica qué conviene releer antes de marzo.'}</p>`
    : '';
  const lectura = todoNorma ? marcador
    : (miMes < 0 ? g(caso,'sinMover') : g(caso,'conMover')(esc(nombre))) + marcador;

  const linea = hitos.map((h, i) => {
    const d = decidido[i];
    if (esNorma(h)) {
      const bien = d === correcta(h);
      return `<div class="fila norma ${d ? (bien?'ok':'no') : ''}">
        <span class="fm">${esc(h.cuando)}</span>
        <span class="fb" style="background:${bien ? 'var(--verde)' : d ? 'var(--ambar)' : 'var(--borde)'}"></span>
        <span class="fd">${d ? esc(d) : '—'}${d && !bien ? `<i>Correcta: ${esc(correcta(h))}</i>` : ''}
          ${h.fuente ? `<em>${esc(h.fuente)}</em>` : ''}</span>
      </div>`;
    }
    const col = COLOR[h.nivel] || 'var(--azul)';
    const act = !!MUEVE[d];
    return `<div class="fila">
      <span class="fm">${esc(h.cuando)}</span>
      <span class="fb" style="background:${col}"></span>
      <span class="fd ${act?'act':''}">${d ? esc((opcionesDe(caso).find(o=>o.id===d)||{}).txt) : '—'}</span>
    </div>`;
  }).join('');

  $('#jCaso').innerHTML = `
    <div class="simCab">
      <div>
        <p class="eyebrow">Caso ${caso.numero} de ${totalCasos(caso)} · ${esc(g(caso,'cierreEyebrow'))}</p>
        <h2 style="margin:2px 0 0">${esc(caso.titulo)}</h2>
      </div>
      <button type="button" class="linkbtn" id="simOtra">Volver a empezar</button>
    </div>

    <article class="tarjeta cierre">
      ${lectura}
      <div class="linea">${linea}</div>
      ${caso.resultado ? `<div class="info" style="margin-top:14px"><b>${esc(todoNorma ? 'En resumen:' : g(caso,'resultadoK'))}</b> ${esc(caso.resultado)}</div>` : ''}

      <div class="cierrePreg">
        <p class="cpk">${esc(g(caso,'cierreK'))}</p>
        ${todoNorma ? `<p>Esto no medía criterio: medía si el documento está leído. Cada punto de arriba trae el
          anexo donde está escrito, así que lo que no calzó ya tiene dónde ir a verificarlo.</p>`
              : g(caso,'cierreTx')}
        <p style="margin-top:9px"><b>Elige uno solo y escríbelo abajo.</b> El que te parezca más fácil
          de cumplir desde marzo, no el más ambicioso. De ahí salen los acuerdos del año.</p>
      </div>
    </article>

    <p class="muted" style="margin:14px 0 0">${esc(g(caso,'pie'))}</p>`;

  $('#simOtra').addEventListener('click', () => { sim.paso = -1; sim.abierto = false; sim.decidido = []; pintarCaso(); });
}

/** La ronda de condiciones: lo que primera línea y soporte levantan en terreno
 *  el mismo día. Es la mitad del consolidado que no se midió, porque pasa
 *  fuera de la sala. */
function bloqueRonda() {
  return `<section class="ronda" aria-label="Ronda de condiciones">
    <h3>Tu trabajo en terreno · la ronda de condiciones</h3>
    <p>El consolidado midió lo que pasa dentro de la sala. Lo que pasa fuera no lo midió nadie, y de ahí
      salieron <b>4 de cada 10 pérdidas de tiempo de clase</b>. Antes de responder, recorran salas, talleres,
      bodega y fotocopiadora con la pauta, y vuelvan con los números.</p>
    <ul>
      <li>Cuántas salas tienen proyector que sirva un lunes a primera hora.</li>
      <li>Cuántas admiten la disposición en U con el mobiliario que hay.</li>
      <li>Dónde está hoy la protección: en bodega o en la sala donde se usa.</li>
      <li>Cuánto demora de verdad una fotocopia pedida hoy.</li>
      <li>Qué interrupciones —de índole disciplinaria o externa (recados, retiros, pasillos)— cortan el bloque de 90 minutos y cómo reducirlas.</li>
    </ul>
    <a class="btn" href="aula/ronda.html" target="_blank" rel="noopener">▶ Abrir la pauta para imprimir</a>
    <p class="rpie">Sin estos números las tres propuestas de la jornada no se pueden aprobar ni descartar:
      quedan en intención. Es el único dato que nadie más del colegio puede levantar.</p>
  </section>`;
}

/** El mes en que habría movido la ficha, suelto, para poder graficarlo. */
/* Material de consulta del PEI. Va igual en los dos días: lo del día 1 y lo
   del día 2 sirven para ambos. No son los protagonistas de la jornada, así que
   van en viñetas chicas; para sumar material basta agregarlo a esta lista. */
const MATERIAL_PEI = [
  {tipo:'prop', id:'ensenar-jovenes-adultos',  titulo:'Cómo enseñar a jóvenes y adultos',     etq:'1:09'},
  {tipo:'prop', id:'escuela-futuros-rotos',    titulo:'La escuela que reescribe futuros rotos', etq:'0:57'},
  {tipo:'short',id:'k1ILVDKI8Vo',   titulo:'El engranaje oculto de un colegio',            etq:'Short'},
  {tipo:'short',id:'v2qqLMlZXgI',   titulo:'Paradocentes y auxiliares',                    etq:'Short'}
];

/* Las vi\u00f1etas de video no cargan nada hasta que alguien las toca: la p\u00e1gina
   abre liviana aunque la lista de material siga creciendo. */
function activarVideos(raiz) {
  const cont = document.querySelector(raiz);
  if (!cont) return;
  cont.querySelectorAll('.corto .tapa').forEach(b =>
    b.addEventListener('click', () => {
      const id = b.closest('.corto').dataset.vid;
      const d = document.createElement('div');
      d.className = 'lienzo';
      d.innerHTML = `<video src="video/${id}.mp4" poster="video/${id}.jpg" controls autoplay playsinline></video>`;
      b.replaceWith(d);
    }, {once:true}));
  cont.querySelectorAll('.tapa[data-yt]').forEach(b =>
    b.addEventListener('click', () => {
      const d = document.createElement('div');
      d.className = 'lienzo';
      d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0"
        title="${esc(b.getAttribute('aria-label') || 'Video de apoyo')}" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      b.replaceWith(d);
    }, {once:true}));
}

function videosPei() {
  if (!MATERIAL_PEI.length) return '';
  const vineta = (v) => {
    const pie = `<span class="miniPie"><b>${esc(v.titulo)}</b></span>`;
    const tapa = (img, extra = '') => `<span class="lienzo">
        <img src="${img}" alt="" loading="lazy">
        <span class="play" aria-hidden="true">\u25b6</span><span class="dur">${esc(v.etq)}</span>
      </span>`;
    if (v.tipo === 'prop') {
      // Video propio: se reproduce aqu\u00ed mismo, sin salir de la p\u00e1gina.
      return `<div class="mini corto" data-vid="${esc(v.id)}">
        <button class="lienzo tapa" type="button" aria-label="Reproducir ${esc(v.titulo)}">
          <img src="video/${esc(v.id)}.jpg" alt="" loading="lazy">
          <span class="play" aria-hidden="true">\u25b6</span><span class="dur">${esc(v.etq)}</span>
        </button>${pie}</div>`;
    }
    if (v.tipo === 'yt') {
      return `<div class="mini">
        <button class="lienzo tapa" type="button" data-yt="${esc(v.id)}" aria-label="Reproducir ${esc(v.titulo)}">
          <img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy">
          <span class="play" aria-hidden="true">\u25b6</span><span class="dur">${esc(v.etq)}</span>
        </button>${pie}</div>`;
    }
    return `<a class="mini" href="https://www.youtube.com/shorts/${esc(v.id)}" target="_blank" rel="noopener" aria-label="Ver ${esc(v.titulo)} en YouTube">
      ${tapa(`https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg`)}${pie}</a>`;
  };
  return `<section aria-label="Material de consulta del PEI" style="margin-top:18px">
    <h3 class="hCons">Para consultar</h3>
    <p class="muted" style="margin:0 0 10px">Acompa\u00f1an la presentaci\u00f3n y est\u00e1n los dos d\u00edas.
      No hace falta verlos para responder.</p>
    <div class="materiales compacta">${MATERIAL_PEI.map(vineta).join('')}</div>
  </section>`;
}

function vistaPreviaRice(jornadaId = 'rice-dia-1') {
  // Los títulos salen de la portada de cada video, no del nombre del archivo.
  // La serie va numerada: el 2 y el 4 reconocen la convivencia, el 3 y el 5
  // actúan sobre un hecho. Por eso el día 1 lleva los primeros y el día 2 los
  // otros. Falta el número 1 de la serie.
  const dia2 = jornadaId === 'rice-dia-2';
  const videos = dia2 ? [
    {id:'RxGSzvIO8is', titulo:'Derecho a descargos', duracion:'6:46',
     porque:'Garantizar que la persona pueda defenderse. Es el eje del caso del hecho grave.'},
    {id:'CUPt6-kLHII', titulo:'Emergencias y registros', duracion:'6:38',
     porque:'Qué se hace y qué queda escrito cuando pasa algo que nadie esperaba.'},
    {id:'Hvdi_kfsu2k', titulo:'¿Qué sucede tras controlar la crisis?', duracion:'8:15',
     porque:'Lo que viene después: informes, procedimiento y los documentos que respaldan la actuación.'}
  ] : [
    {id:'tT7Q1yMFqcU', titulo:'Admisión y matrícula', duracion:'5:30',
     porque:'Cómo se entra al CEIA, incluidos los ingresos excepcionales.'},
    {id:'IYW3k7bgCLo', titulo:'Diálogo en conjunto', duracion:'5:54',
     porque:'Límites y participación: cómo se sostiene la convivencia antes de que haya que aplicar nada.'},
    {id:'03rXRMsbI4E', titulo:'Padres y apoderados', duracion:'6:00',
     porque:'Estándares de la comunidad y quién es el adulto responsable. Ojo con nuestros estudiantes adultos.'},
    {id:'ZpR4jasVdQs', titulo:'Asistencia y promoción', duracion:'4:45',
     porque:'Ingreso, atrasos e inasistencias, y el 80% mínimo para ser promovido.'}
  ];
  // El video destacado solo va en el día 2: es lo que ocurre después del hecho.
  const extracto = dia2 ? `<section aria-label="Video principal del día" style="margin-bottom:24px">
    <h3>Comienza aquí · ¿Qué sucede tras controlar la crisis?</h3>
    <a class="mini" style="display:block;width:100%;max-width:none;border:2px solid var(--verde)" href="https://www.youtube.com/watch?v=Hvdi_kfsu2k" target="_blank" rel="noopener" aria-label="Ver ¿Qué sucede tras controlar la crisis? en YouTube">
      <span class="lienzo"><img style="display:block;width:100%;height:100%;object-fit:contain" src="https://i.ytimg.com/vi/Hvdi_kfsu2k/maxresdefault.jpg" alt="¿Qué sucede tras controlar la crisis?" loading="eager"></span>
      <span class="miniPie"><b>¿Qué sucede tras controlar la crisis?</b><small>Contener es el primer paso; el procedimiento y el registro vienen después.</small></span>
    </a>
  </section>` : '';
  return extracto + vistaPreviaRiceBase() + `<section aria-label="Videos complementarios del RICE" style="margin-top:20px">
    <h3>Videos de este día · ${dia2 ? 'actuar y dejar respaldo' : 'reconocer y prevenir'}</h3>
    <p class="muted" style="margin:-4px 0 12px">${dia2
      ? 'Todos apuntan al procedimiento: qué medida corresponde, qué pasos tiene y qué queda por escrito.'
      : 'Todos apuntan a reconocer: cómo se entra, cómo convivimos, quiénes somos la comunidad y qué se exige para avanzar.'}</p>
    <div class="materiales">${videos.map(v => `
      <a class="mini" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" aria-label="Ver ${esc(v.titulo)} en YouTube">
        <span class="lienzo">
          <img style="display:block;width:100%;height:100%;object-fit:contain" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="Miniatura del video: ${esc(v.titulo)}" loading="lazy">
          <span class="play" aria-hidden="true">▶</span>
          <span class="dur">${v.duracion}</span>
        </span>
        <span class="miniPie"><b>${esc(v.titulo)}</b><small>${esc(v.porque)}</small></span>
      </a>`).join('')}</div>
  </section>`;
}

function mesEnQueActuaria() {
  if (!sim || !sim.caso) return null;
  const hitos = sim.caso.hitos || [];
  if (!sim.decidido.filter(Boolean).length) return null;
  // Solo los casos mes a mes tienen un "mes en que habría actuado". En los de
  // reglamento y en los de diseño la pregunta no existe.
  if (esDiseno(sim.caso) || hitos.some(esNorma)) return null;
  const i = sim.decidido.findIndex(d => d === 'registro' || d === 'contacto');
  return i >= 0 ? (hitos[i] || {}).cuando || '' : 'No habría intervenido';
}

/** Aciertos del quiz verdadero/falso. La respuesta correcta viaja en
 *  opciones[0] ('V' o 'F'), así que se puede corregir sin consultar nada. */
function puntajeQuiz(j, resp) {
  const vf = (j.preguntas || []).filter(p => p.tipo === 'vf');
  if (!vf.length) return null;
  let ok = 0, contestadas = 0;
  vf.forEach(p => {
    const correcta = (p.opciones || [])[0] === 'V' ? 'Verdadero' : 'Falso';
    if (resp[p.id]) { contestadas++; if (resp[p.id] === correcta) ok++; }
  });
  return {ok, de: vf.length, contestadas};
}

/** Resumen de lo decidido, para que viaje junto a las respuestas. */
function resumenSim() {
  if (!sim || !sim.caso) return null;
  const hitos = sim.caso.hitos || [];
  if (!sim.decidido.filter(Boolean).length) return null;
  // Los hitos anclados al reglamento guardan el TEXTO de la alternativa, no un
  // id: antes esto devolvía "undefined" en cada paso y la evidencia que le
  // llegaba al equipo directivo quedaba inservible.
  const etiqueta = (h, d) => {
    if (!d) return 'sin responder';
    if (esNorma(h)) return d;
    return (opcionesDe(sim.caso).find(o => o.id === d) || {txt: d}).txt;
  };
  const partes = hitos.map((h, i) => `${h.cuando}: ${etiqueta(h, sim.decidido[i])}`);
  const pts = puntaje(sim.caso, sim.decidido);
  if (pts) return `Respondió ${pts.ok} de ${pts.de} según el documento. ` + partes.join(' | ');
  const mi = sim.decidido.findIndex(d => d === 'registro' || d === 'contacto');
  return (mi >= 0 ? `Su punto de acción fue ${hitos[mi].cuando}. ` : 'No habría intervenido en ningún mes. ')
    + partes.join(' | ');
}

function vistaPreviaRiceBase(){return `<div class="rice-material"><a class="mini rice-preview" href="rice/index.html?parte=A" target="_blank" rel="noopener" aria-label="Abrir presentación del RICE con audio"><span class="lienzo"><span class="rice-cover"><span class="rice-cover-tag">CEIA Juanita Zúñiga Fuentes · Parral</span><span class="rice-cover-title">Reglamento Interno y de Convivencia Escolar</span><span class="rice-cover-sub">A · Comunidad y funcionamiento<br>B · Seguridad y convivencia<br>C · Protocolos y anexos</span></span><span class="rice-cover-play" aria-hidden="true">▶</span><span class="dur">22:11</span></span><span class="miniPie"><b>Presentación general del RICE con audio</b><small>50 láminas · Voz de Silvana · Toca la miniatura para abrir</small></span></a><nav class="rice-part-links" aria-label="Comenzar la presentación del RICE por una parte"><a href="rice/index.html?parte=A" target="_blank" rel="noopener">Comenzar parte A</a><a href="rice/index.html?parte=B" target="_blank" rel="noopener">Comenzar parte B</a><a href="rice/index.html?parte=C" target="_blank" rel="noopener">Comenzar parte C</a></nav><div class="rice-part-links" aria-label="Consultar el reglamento"><a href="reglamento/index.html" target="_blank" rel="noopener">Consultar reglamento navegable</a><a href="reglamento/Reglamento_CEIA_2026-2027.pdf" target="_blank" rel="noopener">Ver PDF original</a><a href="reglamento/Reglamento_CEIA_2026-2027.pdf" download>Descargar PDF</a></div></div>`;}


const ACTIVIDADES_EVALUACION = {"vf": [{"id": "ev1", "statement": "Si un estudiante se frustra y entrega la prueba en blanco o sale de la sala, corresponde ponerle un 1,0 inmediato.", "page": 14, "article": "Art. 6.5", "feedback": "Falso. El docente registra formativamente en el leccionario, indaga las causas y remite de inmediato a Convivencia Educativa y/o PIE. Superada la dificultad, ofrece una nueva oportunidad con compromiso firmado, fecha y hora. El artículo contempla la posibilidad de nota mínima ante el incumplimiento de ese compromiso. No autoriza el 1,0 automático al ocurrir la desregulación.", "answer": false, "area": "En el aula"}, {"id": "ev2", "statement": "Las actividades formativas de proceso se promedian al final de la unidad para sacar una nota coeficiente 1.", "page": 11, "article": "Art. 4.2", "feedback": "Falso. La evaluación formativa monitorea y retroalimenta descriptivamente. La información de autoevaluación y coevaluación no se promedia mecánicamente como nota sumativa. Solo puede traducirse en calificación si constituye evidencia de desempeño terminal debidamente retroalimentada y consolidada.", "answer": false, "area": "En el aula"}, {"id": "ev5", "area": "En el aula", "answer": true, "statement": "Un estudiante con evaluación diferenciada puede obtener un 7,0.", "page": 14, "article": "Art. 5.2", "feedback": "Verdadero. A quien se evalúa en forma diferenciada no le está impedida la nota máxima. El reglamento recuerda que la calificación es una medida relativa: dice relación solo con los objetivos medidos en ese momento, no con el techo que puede alcanzar la persona."}, {"id": "ev6", "area": "En el aula", "answer": false, "statement": "Si sorprendo a alguien usando el celular en una prueba, basta con retirarle la prueba y dejarlo ahí.", "page": 15, "article": "Art. 6.8", "feedback": "Falso. Faltan dos pasos que el reglamento sí exige: dejar registro de la situación en la hoja de vida y dejar constancia del hecho en el libro de clases. Recién entonces corresponde la calificación mínima. Sin esos registros, la medida no se puede sostener después."}, {"id": "ev7", "area": "Registro y plazos", "answer": true, "statement": "Para corregir una nota ya registrada en el libro hay que pedir autorización a UTP o a Dirección.", "page": 15, "article": "Art. 6.12", "feedback": "Verdadero. Cualquier error, modificación o corrección en los registros de calificaciones se hace previa supervisión y autorización de UTP y/o Dirección, según corresponda. El mismo artículo fija el plazo para registrar: 10 días hábiles después de aplicada la evaluación."}, {"id": "ev8", "area": "Registro y plazos", "answer": false, "statement": "Se pueden tomar dos evaluaciones coeficiente uno el mismo día si el curso está de acuerdo.", "page": 16, "article": "Art. 6.18", "feedback": "Falso. No pueden efectuarse dos evaluaciones individuales coeficiente uno durante el mismo día, y el acuerdo del curso no cambia eso. Quedan excluidas de la regla las diagnósticas, las formativas, las guías y los trabajos grupales. El calendario de evaluaciones de UTP existe justamente para que esto no ocurra."}, {"id": "ev9", "area": "Registro y plazos", "answer": false, "statement": "El instrumento de evaluación se le puede entregar a UTP el mismo día en que se aplica.", "page": 15, "article": "Art. 6.9", "feedback": "Falso. Todo diseño de experiencia evaluativa e instrumento se analiza técnicamente con al menos 3 días hábiles de anticipación. En esa revisión se verifica la pertinencia curricular, la diversificación del instrumento y la adecuación para estudiantes con necesidades educativas especiales."}, {"id": "ev10", "area": "Cuando falta alguien", "answer": true, "statement": "Si el profesor falta el día fijado para una prueba, la puede aplicar el docente reemplazante o la educadora diferencial del PIE.", "page": 16, "article": "Art. 6.17", "feedback": "Verdadero, con una condición: el instrumento tiene que estar previamente elaborado, visado por UTP y disponible para su aplicación. Si no se cumple, la evaluación se reprograma en el calendario."}, {"id": "ev3", "statement": "Si más de la mitad del curso se saca rojo en una prueba, debo subir las notas al libro y luego avisar a UTP.", "page": 16, "article": "Art. 6.14", "feedback": "Falso. Con 50% o más de insuficientes entre quienes rindieron la sumativa, se informa a UTP ANTES del registro. UTP, docente y PIE cuando corresponda analizan el instrumento, las estrategias de enseñanza y las necesidades del curso. Definen remediales y dejan acuerdos escritos. El umbral incluye exactamente 50%.", "answer": false, "area": "Cuando el curso se cae"}, {"id": "ev4", "statement": "Un estudiante que falta a una prueba por turno laboral puede rendirla después, pero con un 60% o 70% de exigencia.", "page": 14, "article": "Arts. 6.4, 6.6 y 6.7", "feedback": "Falso. Ante una inasistencia justificada se mantiene escala 1,0–7,0 y exigencia institucional de 50%. El respaldo se presenta en hasta 5 días hábiles desde el primer día de inasistencia. La evaluación pendiente se rinde dentro de 10 días hábiles desde la reincorporación. La reiteración sin justificación exige derivación y gestiones documentadas con Convivencia y SAAT antes de cerrar con nota mínima.", "answer": false, "area": "Inasistencias y plazos"}, {"id": "ev14", "area": "Evaluación diferenciada", "answer": false, "statement": "La evaluación diferenciada se aplica en un horario distinto al del resto del curso.", "page": 11, "article": "Art. 4.4", "feedback": "Falso. Entre las formas de evaluación diferenciada que describe el reglamento, la última dice expresamente que se aplica en el mismo momento que al resto del curso. Lo que cambia es el instrumento o la forma de responder, no el horario ni el lugar."}, {"id": "ev11", "area": "Derechos del estudiante", "answer": false, "statement": "El estudiante puede pedir revisar su prueba corregida en cualquier momento del semestre.", "page": 16, "article": "Art. 6.16", "feedback": "Falso. El derecho a revisar la evaluación y hacer los alcances que estime necesarios se ejerce el día en que se entregan los resultados, antes de que la nota quede registrada en el leccionario. Por eso importa entregar y revisar en la misma clase."}, {"id": "ev12", "area": "Derechos del estudiante", "answer": true, "statement": "Un reclamo por una nota se presenta primero al profesor de la asignatura.", "page": 15, "article": "Art. 6.10", "feedback": "Verdadero. El primer paso es el profesor de la asignatura. Si no hay solución, queda un registro en UTP, que resuelve la situación junto con la Dirección y las partes. Saltarse el primer paso deja el reclamo sin la conversación que suele resolverlo."}, {"id": "ev13", "area": "Fin de año", "answer": true, "statement": "Un estudiante con menos del 80% de asistencia puede ser promovido igual.", "page": 16, "article": "Art. 7", "feedback": "Verdadero, pero no de forma automática: lo autoriza el Director o Directora cuando se acreditan razones de salud u otras circunstancias justificadas. El respaldo lo reúne y presenta el equipo psicosocial, en un informe formal a Dirección, con al menos dos días hábiles de anticipación al término del período escolar."}], "cases": [{"id": "1", "title": "Desregulación y contención", "article": "Art. 6.5", "page": 14, "text": "En 1° Nivel Medio HC de Parral, un estudiante joven con historial de frustración escolar recibe una prueba escrita de Matemática, la arruga y abandona la sala diciendo que no sirve para esto.", "challenge": "Definir el paso a paso, el registro en leccionario, la derivación a Convivencia/PIE y el compromiso de nueva fecha.", "guide": "Registrar el hecho formativamente e indagar causas pedagógicas o socioemocionales. Remitir de inmediato a Convivencia Educativa y/o PIE para contención y acompañamiento. Superada la dificultad, recoger evidencia en una nueva oportunidad con compromiso firmado, fecha y hora. Distinguir esta respuesta del 1,0 automático. Revisar también el alcance del inciso c ante incumplimiento del compromiso.", "image": "img/caso-1.svg", "alt": "Una prueba arrugada sobre el pupitre y la puerta de la sala abierta."}, {"id": "2", "title": "58% de reprobación en una sumativa", "article": "Art. 6.14", "page": 16, "text": "En un módulo de 3° Medio Electricidad del CEIA, el 58% de quienes rindieron una evaluación sumativa obtiene nota inferior a 4,0. La misma situación puede analizarse en un módulo de Atención de Párvulos.", "challenge": "Diseñar la ruta antes de registrar notas, las evidencias para UTP y PIE y las medidas remediales.", "guide": "Informar a UTP antes del registro. Llevar instrumento, pauta o rúbrica, objetivos trabajados y resultados por objetivo, junto con antecedentes de enseñanza y apoyos. Analizar pertinencia y claridad del instrumento y necesidades del curso con UTP y PIE cuando corresponda. Definir retroalimentación, reforzamiento, ajustes didácticos o una nueva oportunidad evaluativa. Registrar por escrito los acuerdos. El 58% supera el umbral de 50% del artículo.", "image": "img/caso-2.svg", "alt": "Gráfico de barras: más de la mitad del curso queda bajo la línea del 4,0."}, {"id": "3", "title": "Guías de proceso y autoevaluación", "article": "Art. 4.2", "page": 11, "text": "Un docente realiza tres guías de proceso y una autoevaluación durante el mes. Quiere promediarlas directamente como nota final de unidad.", "challenge": "Reformular la práctica para conservar la función descriptiva de la evaluación formativa e identificar la condición para calificar.", "guide": "Usar las guías y la autoevaluación para identificar avances, retroalimentar y ajustar la enseñanza. Evitar el promedio mecánico. Si la información va a traducirse en calificación, debe constituir evidencia de desempeño terminal debidamente retroalimentada y consolidada. Explicar qué producto o desempeño final permitirá demostrar los aprendizajes y con qué criterios se valorará.", "image": "img/caso-3.svg", "alt": "Tres guías de proceso con visto bueno y una flecha hacia una nota con signo de pregunta."}, {"id": "4", "title": "Trabajo de temporada y solicitud de cierre", "article": "Art. 4.5 y Anexo 1", "page": 28, "text": "Una estudiante de 2° Nivel Medio trabaja en temporada agrícola en los alrededores de Parral. Deja de asistir en octubre y solicita finalizar anticipadamente el año. Como variante, analizar una licencia médica prolongada.", "challenge": "Distinguir la evaluación especial con apoyo pedagógico de la finalización anticipada del año, y ordenar el camino: quién recibe la solicitud por escrito, quién la analiza técnicamente, quién resuelve y cómo se le comunica a la estudiante.", "guide": "Primero reunir antecedentes y precisar si la estudiante puede continuar con un plan de apoyo. Art. 4.5: Dupla y/o profesor jefe reciben solicitud escrita y firmada, remiten por correo a UTP, esta analiza y Dirección autoriza condiciones, plazos y evaluaciones. Si solicita cierre anticipado, aplicar Anexo 1: solicitud escrita a Dirección, revisión por UTP, informe integrado con asistencia de Inspectoría, antecedentes de Dupla y PIE si corresponde, resolución fundada y comunicación formal. El cierre no promueve automáticamente. No confundir estos procedimientos con la evaluación de fin de año del Art. 10. En TP u Oficio, los módulos requieren análisis particular de competencias y seguridad.", "image": "img/caso-4.svg", "alt": "Calendario de octubre con un día marcado, junto a un campo de temporada."}]};

function saatSubRol(nombre, perfilId) {
  const n = String(nombre || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (n.includes('vallejos') || n.includes('monjes') || n.includes('contreras') || n.includes('hernandez guerrero')) return 'aux';
  if (n.includes('retamal') || n.includes('parada')) return 'mat';
  if (n.includes('canales')) return 'ano';
  if (n.includes('ramirez')) return 'not';
  if (n.includes('alegria') || n.includes('ponce')) return 'atr';
  if (perfilId === 'linea') return 'atr';
  return 'std';
}

function filtrarPreguntasSaat(ps) {
  const rol = saatSubRol(app.datos && app.datos.nombre, app.datos && app.datos.perfil && app.datos.perfil.id);
  return (ps || []).filter(p => {
    const id = String(p.id || '');
    if (id.startsWith('saat_vf_') && rol === 'aux') return false;
    if (id.startsWith('saat_sub_')) return id.startsWith('saat_sub_' + rol + '_');
    return true;
  });
}

const CASOS_SAAT_EXTRA = {
  aux: {
    id: 'saat-c4', numero: 4, eje: 'turno a turno', tema: 'saat',
    titulo: 'Bitácora visual de resguardo: baños, salas y comedor entre turnos',
    ficha: 'Caso ficticio pensado para auxiliares de servicio. Recorre un día normal entre jornada mañana, tarde y noche para evaluar si un módulo de fotos con fecha y hora en SAAT serviría para blindar tu trabajo y agilizar mantención.',
    imagen: 'saat/caso-banner.svg', imagenAlt: 'Sistema SAAT — Propuesta Bitácora Visual Auxiliares',
        fuenteTxt: 'Abrir Apéndice en evaluación (Auxiliares) ↗', fuenteUrl: 'saat/index.html?apendice=auxiliares',
    resultado: 'Este caso busca co-diseñar con los auxiliares un posible módulo SAAT 2027 de Bitácora Visual de Espacios y Resguardo: simple, rápido y útil para respaldar su trabajo diario y canalizar mantención.',
    hitos: [
      { cuando: '07:45 · Entrega inicial', nivel: 'bien', que: 'Al comenzar la jornada, dejas los baños y el comedor impecables antes del ingreso de estudiantes. Hoy ese trabajo no deja ningún registro visual: solo se nota cuando algo falla.', datos: [{ k: 'Dependencias listas', v: 'Baños, salas y comedor', pct: 100 }, { k: 'Respaldo actual', v: 'Ninguno (solo palabra)', pct: 10 }], quien: 'Con un módulo de Bitácora Visual en SAAT bastaría 1 foto rápida con fecha y hora automática para dejar constancia de cómo se entregó el espacio.', oportunidad: '¿Te daría tranquilidad poder dejar una foto de respaldo al entregar o cerrar tu turno?' },
      { cuando: '11:15 · Hallazgo tras recreo', nivel: 'alerta', que: 'Al revisar el baño después del recreo encuentras un dispensador roto, papeles mojados en el suelo y una llave goteando. Tienes que limpiar de nuevo, pero nadie vio cómo estaba antes de que tú entraras.', datos: [{ k: 'Sector afectado', v: 'Baños (daño + desorden)', pct: 70 }, { k: 'Tiempo de reporte', v: 'Aviso verbal / WhatsApp suelto', pct: 35 }], quien: 'Hoy el aviso suele quedar en comentarios verbales o mensajes sueltos que se pierden. En SAAT quedaría la foto con hora exacta, sector y categoría (daño / mantención).', oportunidad: 'Un registro con foto en 2 clics serviría a la vez para pedir mantención y mostrar a convivencia/inspectoría qué ocurrió tras ese recreo.' },
      { cuando: '18:30 · Cambio de turno', nivel: 'grave', que: 'Entre la salida de la tarde y el inicio de la noche, dos salas quedan con mesas rayadas, restos de comida y sillas desordenadas. Al otro día llega un reclamo general sobre el estado de las salas.', datos: [{ k: 'Salas con hallazgos', v: '2 salas entre turnos', pct: 80 }, { k: 'Evidencia disponible', v: 'Sin foto ni hora oficial', pct: 15 }], quien: 'Sin evidencia objetiva de cómo se encontró la sala al cambiar de turno, el reclamo suele recaer injustamente en el equipo auxiliar.', oportunidad: 'Dejar foto de cómo recibes la sala o el comedor blinda tu labor y ayuda a conversar con los cursos con hechos objetivos.' },
      { cuando: '22:00 · Cierre de jornada', nivel: 'alerta', que: 'Detectas una fuga de agua leve en el comedor y una chapa suelta en un taller. Si lo anotas solo en papel puede pasar días sin repararse o sin saber desde cuándo se avisó.', datos: [{ k: 'Fallas detectadas', v: 'Agua comedor + chapa taller', pct: 75 }, { k: 'Seguimiento', v: 'Sin historial centralizado', pct: 20 }], quien: 'En un módulo SAAT de Espacios y Resguardo quedaría registrada la fecha del primer aviso, la foto del desperfecto y cuándo fue resuelto.', oportunidad: 'Cuéntanos abajo si este módulo te serviría de verdad, qué debería incluir y qué lo haría fácil de usar desde tu celular en el colegio.' }
    ]
  },
  mat: {
    id: 'saat-c5', numero: 5, eje: 'hito a hito', tema: 'saat',
    titulo: 'Matrícula y asistencia diaria: la base de todas las alertas de SAAT',
    ficha: 'Caso ficticio enfocado en la administración de matrículas y la toma diaria de asistencia. Recorre 4 momentos clave donde la fecha de matrícula, el retiro oportuno y el registro diario definen la confiabilidad de todo SAAT.',
    imagen: 'saat/caso-banner.svg', imagenAlt: 'Sistema SAAT — Matrícula y Asistencia diaria',
    fuenteTxt: 'Ver guía por perfil en SAAT', fuenteUrl: 'saat/index.html#perfiles',
    resultado: 'La administración de matrícula y la asistencia diaria son el corazón de SAAT: mejorar su rapidez, incorporar licencias médicas y evitar doble trabajo multiplica el valor de toda la plataforma.',
    hitos: [
      { cuando: 'Marzo · Ingresos tardíos', nivel: 'alerta', que: 'Tres estudiantes se matriculan a fines de marzo. Si su fecha de ingreso queda cargada como 1 de marzo por defecto, SAAT les contabiliza 3 semanas de inasistencias que no existieron y distorsiona su porcentaje real.', datos: [{ k: 'Efecto en días de clase', v: 'Depende de fecha matrícula', pct: 75 }, { k: 'Riesgo de dato erróneo', v: 'Proyección 80 % alterada', pct: 80 }], quien: 'En Control de Asistencia → Ver Resumen, el total de clases por alumno se calcula desde su fecha real de matrícula. Ese dato nace directamente en el Mantenedor de Matrículas.', oportunidad: 'Asegurar validaciones simples al ingresar una matrícula (fecha real de inicio y curso exacto) evita falsas alertas durante todo el año.' },
      { cuando: 'Mayo · Días sin digitalizar', nivel: 'alerta', que: 'Por alta carga operativa en portería/inspectoría, un curso queda 4 días sin pasar asistencia en SAAT. Un profesor jefe entra a revisar el Reporte de Asistencia y ve datos incompletos; al abrir Quién registró confirma el desfase.', datos: [{ k: 'Desfase de carga', v: '4 días hábiles pendientes', pct: 65 }, { k: 'Trazabilidad', v: 'Visible en Quién registró', pct: 90 }], quien: 'El manual señala que la asistencia está en tiempo real solo cuando los encargados logran mantenerla al día. Si el formulario es lento o duplica el libro físico, el atraso es inevitable.', oportunidad: 'Identificar qué trabas ralentizan la toma diaria de asistencia en SAAT para simplificar la pantalla en 2027.' },
      { cuando: 'Julio · Retiros y reintegros', nivel: 'grave', que: 'Un estudiante avisa que deja de asistir en junio, pero su retiro se registra recién en agosto. Mientras tanto sigue bajando el porcentaje general del curso y figurando como activo en las listas diarias.', datos: [{ k: 'Impacto en curso', v: 'Baja % general del curso', pct: 70 }, { k: 'Estado en Mantenedor', v: 'Retirar / Reintegrar', pct: 50 }], quien: 'Registrar el retiro (o un eventual reintegro) en la fecha correcta mantiene limpias las nóminas de Tomar Asistencia, Libro de Clases y Reporte de Alumnos Retirados.', oportunidad: 'Definir un flujo claro entre convivencia, dirección y administración de matrícula para actualizar retiros y reintegros a tiempo.' },
      { cuando: 'Octubre · Licencias y cierres', nivel: 'grave', que: 'Al revisar la proyección al 80 %, varios alumnos con licencias médicas entregadas en inspectoría siguen marcados como Repite porque SAAT aún no descuenta días justificados por licencia médica.', datos: [{ k: 'Proyección SAAT 2026', v: 'No incluye licencias aún', pct: 40 }, { k: 'Consultas repetidas', v: 'Docentes piden revisión manual', pct: 85 }], quien: 'Permitir registrar licencias médicas justificadas directamente junto a la asistencia diaria ahorraría decenas de revisiones manuales a fin de año.', oportunidad: 'Priorizar en SAAT 2027 el registro rápido de licencias médicas y avisos automáticos por ausencias consecutivas.' }
    ]
  },
  not: {
    id: 'saat-c1', numero: 1, eje: 'mes a mes', tema: 'saat',
    titulo: 'Asistencia bajo el 80 % y notas sin reflejar a tiempo',
    ficha: 'Estudiante ficticio de 1° y 2° Medio que parte el año asistiendo con regularidad, pero desde abril acumula inasistencias y evaluaciones pendientes. Recorre el caso enfocándote en el flujo de carga de notas y reportes oficiales.',
    imagen: 'saat/caso-banner.svg', imagenAlt: 'Sistema SAAT — Módulo de Notas y Alerta Temprana',
    fuenteTxt: 'Ver guía por perfil en SAAT', fuenteUrl: 'saat/index.html#perfiles',
    resultado: 'El caso muestra que la carga oportuna de notas y la depuración de asignaturas son determinantes para que el Perfil 360° y el Ranking sirvan como alerta temprana real.',
    hitos: [
      { cuando: 'Mayo · Notas pendientes', nivel: 'alerta', que: 'El estudiante tiene 3 notas rojas en el libro físico, pero en Reporte de Notas de SAAT todavía aparece Sin Notas porque aún no se han informado a UTP para subirlas.', datos: [{ k: 'Notas visibles en SAAT', v: 'Sin cargar (pendiente UTP)', pct: 15 }, { k: 'Asistencia acumulada', v: '76 % (en riesgo)', pct: 76 }], quien: 'Sin las calificaciones cargadas oportunamente, el Perfil Académico se ve incompleto cuando un docente o apoderado consulta en mayo.', oportunidad: 'Simplificar el flujo de recepción/carga de notas (o carga directa docente) acortaría semanas el desfase.' },
      { cuando: 'Julio · Ranking crítico', nivel: 'grave', que: 'Al subir las notas del primer semestre, el Ranking de Notas (de menor a mayor) lo ubica con promedio 3,4 y marca varias asignaturas con la alerta \"Faltan alumnos con nota\".', datos: [{ k: 'Promedio 1° Semestre', v: '3,4 (Ranking crítico)', pct: 48 }, { k: 'Ramos con pendientes', v: 'Alerta de notas faltantes', pct: 40 }], quien: 'La alerta \"Faltan alumnos con nota\" ayuda a detectar rápido qué cursos tienen evaluaciones sin registrar antes de emitir consolidados.', oportunidad: 'Incorporar filtros rápidos de notas faltantes por docente y limpiar asignaturas no lectivas en 2027.' },
      { cuando: 'Noviembre · Cierre inmediato', nivel: 'alerta', que: 'El estudiante solicita su Informe Individual antes del cierre oficial. Activar \"Calcular promedios finales\" permite entregar el PDF usando solo las notas registradas.', datos: [{ k: 'Emisión PDF oficial', v: 'Inmediata con cálculo parcial', pct: 95 }, { k: 'Consolidado anual', v: '1°S, 2°S y Final', pct: 90 }], quien: 'Esta función resuelve urgencias reales del establecimiento sin esperar el cierre manual de todo el curso.', oportunidad: 'Anotar en tu taller qué otro reporte o automatización de notas te ahorraría más tiempo en 2027.' }
    ]
  }
};

function casoSaatDe(nombre) {
  const rol = saatSubRol(nombre, app.datos && app.datos.perfil && app.datos.perfil.id);
  return CASOS_SAAT_EXTRA[rol] || null;
}

function vistaPreviaSaat(opc) {
  const rolSaat = opc && opc.rolSaat;
  const perfilId = opc && opc.perfilId;
  const esAux = rolSaat === 'aux';
  const esDir = !esAux && perfilId === 'direccion';
  const urlGuia = esAux ? 'saat/index.html?apendice=auxiliares' : 'saat/index.html';
  const avisoAux = esAux
    ? `<div class="info" style="margin:0 0 12px;border-color:#F59E0B;background:#FFFBEB">
        <b>Apéndice al SAAT en evaluación (Auxiliares de Servicio):</b> Al igual que el SAAT ha ido incorporando módulos administrativos, reglamentos y planificadores, preparamos una propuesta en demo para que tu equipo la evalúe, valide y opine si resulta útil para respaldar su trabajo diario.<br>
        <a class="btn" style="margin-top:8px;display:inline-flex" href="saat/index.html?apendice=auxiliares" target="_blank" rel="noopener">Abrir Guía SAAT + Apéndice en evaluación (Auxiliares) ↗</a>
      </div>`
    : '';
  const linkDir = esDir
    ? `\n      <a href="saat/index.html?apendice=auxiliares" target="_blank" rel="noopener">Revisar apéndice en evaluación: Propuesta Auxiliares ↗</a>`
    : '';
  return `<p class="muted">Conoce el <b>Sistema de Alerta y Acompañamiento Temprano (SAAT)</b>, desarrollado por el
      CEIA a través del ingeniero informático <b>Daniel Scarlazzetta</b>. Recorre la guía visual interactiva con
      ejemplos ficticios antes de responder el taller y el caso.</p>
        ${avisoAux}
    <div class="materiales destacada" style="margin-bottom:14px">
      <a class="mini" href="${urlGuia}" target="_blank" rel="noopener" aria-label="Abrir guía visual interactiva de SAAT">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#071936 0%,#0C2D57 52%,#0E6E75 100%)">
            <span class="lamTag">Sistema SAAT v1.0 · Manual docente visual</span>
            <span class="lamTit">Sistema de Alerta y<br>Acompañamiento Temprano</span>
            <span class="lamSub">Acceso local · 8 reportes · Proyección 80 % · Perfil 360°</span>
          </span>
          <span class="play" aria-hidden="true">▶</span>
          <span class="dur">Guía visual</span>
        </span>
        <span class="miniPie">
          <b>Guía visual docente de SAAT (interactiva)</b>
          <small>Simulaciones con datos ficticios, atajos rápidos y pasos del manual · imprimible</small>
        </span>
      </a>
      <a class="mini" href="saat/index.html#practica" target="_blank" rel="noopener" aria-label="Abrir práctica rápida de 6 claves sobre SAAT">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#0E6E75 0%,#015EA9 100%)">
            <span class="lamTag">Verificación rápida · Sin nota</span>
            <span class="lamTit">Práctica rápida:<br>6 claves de SAAT</span>
            <span class="lamSub">Verdadero o falso con retroalimentación al instante</span>
          </span>
          <span class="play" aria-hidden="true">✓</span>
          <span class="dur">2 min</span>
        </span>
        <span class="miniPie">
          <b>Comprueba lo esencial antes del taller</b>
          <small>Red local, flujo UTP, proyección de asistencia, Perfil 360° y atrasos</small>
        </span>
      </a>
    </div>
    
      <section aria-label="Material de apoyo del SAAT" style="margin:0 0 14px">
      <h3 class="hCons">Material de apoyo</h3>
      <p class="muted" style="margin:0 0 10px">Video introductorio para recorrer el sistema SAAT antes o durante la jornada del miércoles 2 de diciembre.</p>
      <div class="materiales" style="grid-template-columns:minmax(260px,380px)">
        <div class="mini">
          <button class="lienzo tapa" type="button" data-yt="${VIDEO_SAAT}"
                  aria-label="Reproducir Video resumen del SAAT">
            <img src="https://i.ytimg.com/vi/${VIDEO_SAAT}/hqdefault.jpg" alt="" loading="lazy">
            <span class="play" aria-hidden="true">\u25b6</span><span class="dur">YouTube</span>
          </button>
          <span class="miniPie">
            <b>Video resumen del SAAT</b>
            <small>Recorrido en video por el sistema SAAT como apoyo para los talleres del miércoles 2 de diciembre · <a href="https://youtu.be/${VIDEO_SAAT}" target="_blank" rel="noopener">Abrir en YouTube ↗</a></small>
          </span>
        </div>
      </div>
    </section>

    <div class="info" style="margin:0 0 10px">
<b>Recuerda:</b> SAAT funciona únicamente dentro de la red interna del establecimiento
      (<code>http://192.168.100.3:8080/</code>). En este taller buscamos recoger tu experiencia real:
      <b>¿lo usas?, ¿te sirve?, ¿qué le falta? y ¿qué contribución le harías para 2027?</b>
    </div>
    <div class="rice-part-links">
            <a href="${esAux ? 'saat/index.html?apendice=auxiliares' : 'saat/index.html#perfiles'}" target="_blank" rel="noopener">Guía por función</a>${linkDir}
      <a href="saat/index.html#acceso" target="_blank" rel="noopener">Acceso y clave</a>
      <a href="saat/index.html#modulos" target="_blank" rel="noopener">Explorar los 6 módulos</a>
      
      <a href="saat/index.html#practica" target="_blank" rel="noopener">Práctica V/F</a>
    </div>`;
}

function vistaPreviaDiagnostico() {
  return `<p class="muted">Revisa la presentación técnica de <b>UTP</b> sobre <b>Evaluación Diagnóstica en EPJA</b>
      (Formación General HC y Especialidades TP: Atención de Párvulos y Electricidad), practica con los 4 casos
      de apropiación y arma tu <b>Tabla de Especificaciones Diagnóstica</b> imprimible.</p>
    <div class="materiales destacada" style="margin-bottom:14px">
      <a class="mini" href="diagnostico/index.html" target="_blank" rel="noopener" aria-label="Abrir presentación interactiva de Evaluación Diagnóstica EPJA">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#0B243B 0%,#14496A 55%,#1F6B8F 100%)">
            <span class="lamTag">UTP · 9 láminas técnicas EPJA</span>
            <span class="lamTit">Evaluación Diagnóstica:<br>Criterios y Diseño</span>
            <span class="lamSub">Formación General (70–80 %) · 4 Pilares TP · DUA · Unidad Cero</span>
          </span>
          <span class="play" aria-hidden="true">▶</span>
          <span class="dur">9 láminas</span>
        </span>
        <span class="miniPie">
          <b>Presentación interactiva UTP (HC y TP)</b>
          <small>Normativa 2169/2007, DS 10/2022, 4 Pilares Párvulos/Electricidad y Ruta en 4 pasos</small>
        </span>
      </a>
      <a class="mini" href="diagnostico/index.html#tabla-spec" target="_blank" rel="noopener" aria-label="Abrir constructor de Tabla de Especificaciones Diagnóstica">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#1F6B8F 0%,#015EA9 100%)">
            <span class="lamTag">Producto esperado para UTP</span>
            <span class="lamTit">Tabla de Especificaciones<br>y Quiz de Apropiación</span>
            <span class="lamSub">4 casos con pauta UTP + borrador imprimible para Libro de Clases</span>
          </span>
          <span class="play" aria-hidden="true">✎</span>
          <span class="dur">Imprimible</span>
        </span>
        <span class="miniPie">
          <b>Quiz docente + Constructor de Tabla</b>
          <small>Formula tus habilidades (Bloom) e imprime o guarda en PDF para entregar a UTP</small>
        </span>
      </a>
    </div>
    <div class="rice-part-links">
      <a href="diagnostico/index.html#presentacion" target="_blank" rel="noopener">Ver 9 láminas</a>
      <a href="diagnostico/index.html#practica" target="_blank" rel="noopener">Quiz 4 casos UTP</a>
      <a href="diagnostico/index.html#ruta" target="_blank" rel="noopener">Ruta en 4 pasos</a>
      <a href="diagnostico/index.html#tabla-spec" target="_blank" rel="noopener">Tabla de Especificaciones</a>
    </div>`;
}


/** Vista previa del material de Jueves 17 · Experiencias de Aprendizaje Efectivas en EPJA. */
function vistaPreviaExperiencia() {
  return `
    <div class="info" style="margin:0 0 12px">
      <b>Taller Online Asincrónico (90 min) · Estándar Nivel Destacado (Portafolio EPJA 2026):</b> recorre la presentación en 3 módulos, revisa los 2 ejemplos modelo (TP Electricidad y Ciencias Naturales), elabora tu experiencia en la plantilla de 90 minutos y descarga el material en <b>.pptx</b> o <b>PDF</b>.
    </div>
    <div class="materiales destacada" style="margin-bottom:14px">
      <a class="mini" href="experiencias/index.html#presentacion" target="_blank" rel="noopener">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#0C1A33 0%,#12284B 55%,#1E3A5F 100%);color:#FFF">
            <span class="lamTag">3 Módulos · 12 Diapositivas</span>
            <span class="lamTit">Experiencias de Aprendizaje<br>Efectivas en EPJA</span>
            <span class="lamSub">Portafolio 2026 (Nivel Destacado) + Acompañamiento en Aula</span>
          </span>
          <span class="play" aria-hidden="true">↗</span>
          <span class="dur">90 min</span>
        </span>
        <span class="miniPie">
          <b>Presentación Interactiva + 2 Modelos</b>
          <small>Módulos 1, 2 y 3 (TP Electricidad y Ciencias Naturales) con descarga en .pptx y PDF</small>
        </span>
      </a>
      <a class="mini" href="experiencias/index.html#plantilla" target="_blank" rel="noopener">
        <span class="lienzo">
          <span class="lam" style="background:linear-gradient(135deg,#12284B 0%,#1D4ED8 60%,#0284C7 100%);color:#FFF">
            <span class="lamTag">Producto de la jornada</span>
            <span class="lamTit">Plantilla 90 min<br>y Descargas (.pptx / .pdf)</span>
            <span class="lamSub">Autoverificación nivel Destacado + exportación directa a PDF</span>
          </span>
          <span class="play" aria-hidden="true">✎</span>
          <span class="dur">Descargable</span>
        </span>
        <span class="miniPie">
          <b>Constructor de Experiencia + Descargas</b>
          <small>Completa tu matriz de 90 min o descarga directo la presentación (.pptx) y el documento PDF</small>
        </span>
      </a>
    </div>
    <div class="rice-part-links">
      <a href="experiencias/index.html#presentacion" target="_blank" rel="noopener">Ver 3 Módulos (12 láminas)</a>
      <a href="experiencias/index.html#modelos" target="_blank" rel="noopener">2 Ejemplos Modelo (TP + HC)</a>
      <a href="experiencias/index.html#plantilla" target="_blank" rel="noopener">Plantilla 90 min</a>
      <a href="experiencias/index.html?descargar=pptx" target="_blank" rel="noopener">⬇ Descargar PPT (.pptx)</a>
      <a href="experiencias/index.html?descargar=pdf" target="_blank" rel="noopener">⬇ Descargar Documento PDF</a>
    </div>`;
}   
/* Quienes hacen clases aunque su perfil sea otro (doble función). */
const DOCENTES_DOBLE_FUNCION = ['González Bustos Betsabé Macarena'];
/* Perfil Aula pero sin horas de aula en 2027: el día 14 no le corresponde. */
const SIN_CARGA_AULA = ['Moya Arroyo María Angélica'];
function puedeResponder(jid) {
  const regla = SOLO_PERFILES[jid];
  if (!regla) return true;
  if (accesoExplicito(jid)) return true;
  if (jid === 'horaria-dia-1') return esDocenteDeAula();
  if (jid === 'aula-dia-1') {
    // Acompañamiento 2026: responde quien hizo clases este año, tenga o no horas en 2027.
    const pfa = app.datos && app.datos.perfil;
    const yoa = nrm(app.yo && app.yo.nombre);
    return !!(pfa && pfa.id === 'aula') || DOCENTES_DOBLE_FUNCION.some(n => nrm(n) === yoa);
  }
  const yo = nrm(app.yo && app.yo.nombre);
  if (SIN_CARGA_AULA.some(n => nrm(n) === yo)) return false;
  const pf = app.datos && app.datos.perfil;
  return !!(pf && regla.perfiles.includes(pf.id)) || esDocenteDeAula();
}
function esDocenteDeAula() {
  const pf = app.datos && app.datos.perfil;
  const yo = nrm(app.yo && app.yo.nombre);
  if (SIN_CARGA_AULA.some(n => nrm(n) === yo)) return false;
  if (pf && pf.id === 'aula') return true;
  return DOCENTES_DOBLE_FUNCION.some(n => nrm(n) === yo);
}
function adaptarPreguntasAula(ps) {
  const pfId = (app.datos && app.datos.perfil && app.datos.perfil.id) || '';
  // Primera línea y soporte mantienen su ronda de condiciones e interrupciones en terreno.
  if (pfId === 'linea' || pfId === 'soporte') return ps || [];

  const tallerYReflexion = [
    {
      id: 'aula_t1', tipo: 'texto', parte: 'Taller · Tres preguntas para acordar', informe: 'acciones', opcional: false,
      enunciado: 'Pregunta 1 · Del reloj del docente al cierre metacognitivo (MBE 8 y 9 · 1.1.3 y 3.3.3): En más de la mitad de las clases no se alcanza a terminar la actividad o la revisión individual antes del cierre al concluir los 90 minutos. ¿Qué ajustes concretos en nuestra estructura de 90 minutos podemos acordar como comunidad para blindar los últimos 10 minutos de cada sesión y garantizar un cierre metacognitivo efectivo?',
      ayuda: 'No hay una respuesta predefinida. Propón ajustes concretos que se puedan instalar en marzo (cómo dosificar el desarrollo dentro de los 90 min, qué actividad de cierre usar y desde cuándo).',
      pistas: ['Piensa en cómo distribuir tus 90 minutos (2 × 45 min) para que el cierre no dependa del tiempo que sobre.', 'Señala un acuerdo realista que funcione en tu asignatura o especialidad.']
    },
    {
      id: 'aula_t2', tipo: 'texto', parte: 'Taller · Tres preguntas para acordar', informe: 'acciones', opcional: false,
      enunciado: 'Pregunta 2 · La seguridad como competencia de empleabilidad (MBE 10 · 1.1.4): El indicador 1.1.4 obtuvo el promedio más bajo del ciclo (2,0) por omisión de instrucciones preventivas o falta de uso de elementos de protección personal en talleres y laboratorios. ¿Cómo podemos transformar las normas de seguridad e higiene para que dejen de ser una advertencia aislada del docente y se conviertan en una rutina autónoma fiscalizada por los propios estudiantes?',
      ayuda: 'Propón una rutina concreta y sostenible en talleres, laboratorios o salas prácticas (Electricidad, Atención de Párvulos, Ciencias y Formación General).',
      pistas: ['Piensa en qué acción breve podrían verificar los propios estudiantes antes de iniciar el trabajo práctico.', 'Indica quién apoyaría su implementación y qué se necesita tener en la sala.']
    },
    {
      id: 'aula_t3', tipo: 'texto', parte: 'Taller · Tres preguntas para acordar', informe: 'acciones', opcional: false,
      enunciado: 'Pregunta 3 · Inclusión efectiva y heterogeneidad de ritmos (MBE 1 y 7 · Decreto 83): La asincronía de ritmos —estudiantes que terminan 20 minutos antes frente a otros con fatiga, desgano, ingreso tardío o NEE— genera tiempos muertos, ansiedad o aislamiento. ¿Qué estrategias de diversificación de recursos y roles colaborativos podemos institucionalizar entre docentes titulares y especialistas PIE para que el 100% del curso participe con altas expectativas sin bajar el rigor curricular?',
      ayuda: 'Propón acuerdos concretos sobre recursos diversificados, tareas para quienes terminan antes y coordinación con PIE.',
      pistas: ['Piensa en qué recurso o tarea adicional evita tiempos muertos sin sobrecargar al docente.', 'Describe cómo articular el rol del docente titular y la especialista PIE dentro de la sala.']
    },
    {
      id: 'aula_r1', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: 'fortalezas', opcional: false,
      enunciado: '¿Qué estrategias tuvieron mayor impacto este año?',
      ayuda: 'Nombra una o más estrategias que realmente funcionaron con tus cursos.'
    },
    {
      id: 'aula_r2', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: 'areasMejora', opcional: false,
      enunciado: '¿Cuáles fueron menos efectivas?',
      ayuda: 'Señala qué práctica o actividad no dio el resultado esperado y por qué.'
    },
    {
      id: 'aula_r3', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: 'acciones', opcional: false,
      enunciado: '¿Cuál se debe mantener para 2027?',
      ayuda: 'Indica qué estrategia o rutina vale la pena sostener o consolidar el próximo año.'
    },
    {
      id: 'aula_r4', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: 'areasMejora', opcional: false,
      enunciado: '¿Qué desafío observaste durante el año (convivencia, asistencia, evaluación, participación, etc.)?',
      ayuda: 'Describe el desafío más visible en tus cursos o jornadas durante 2026.'
    },
    {
      id: 'aula_r5', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: null, opcional: false,
      enunciado: '¿Cómo manejaste el aula en alguna situación conflictiva?',
      ayuda: 'Comparte brevemente una estrategia o criterio que usaste, sin identificar estudiantes.'
    },
    {
      id: 'aula_r6', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: 'fortalezas', opcional: false,
      enunciado: '¿Qué tipo de evaluación formativa utilizaste?',
      ayuda: 'Ej.: preguntas de cierre, retroalimentación en el puesto, guías comentadas, rúbricas, listas de cotejo.'
    },
    {
      id: 'aula_r7', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: null, opcional: false,
      enunciado: '¿Cómo organizaste y priorizaste tus clases?',
      ayuda: 'Explica qué criterio usaste para priorizar objetivos y distribuir tus bloques.'
    },
    {
      id: 'aula_r8', tipo: 'texto', parte: 'Reflexión final · Preguntas abiertas del año', informe: null, opcional: true,
      enunciado: '¿Tuviste que interactuar con apoderados? ¿En qué caso?',
      ayuda: 'Opcional: puedes dejarla en blanco si solo trabajaste con estudiantes mayores de edad y no correspondió.'
    }
  ];

  const base = (ps || []).filter(p => !String(p.id || '').startsWith('aula_t') && !String(p.id || '').startsWith('aula_r'));
  const idxConf = base.findIndex(p => p.tipo === 'confirmacion');
  if (idxConf >= 0) {
    return base.slice(0, idxConf).concat(tallerYReflexion, base.slice(idxConf));
  }
  return base.concat(tallerYReflexion);
}

function pistaEvaluacion(nombre, perfilId) {
  const n = nrm(nombre);
  const esAuxOSop = n.includes('vallejos') || n.includes('monjes')
    || (n.includes('contreras') && n.includes('samuel'))
    || n.includes('hernandez guerrero')
    || n.includes('urrutia') || n.includes('scarlazzetta');
  if (perfilId === 'soporte' || esAuxOSop) return 'soporte';
  if (perfilId === 'convivencia') return 'convivencia';
  if (perfilId === 'linea') return 'linea';
  return 'estandar';
}

const CASO_EVAL_SOPORTE = {
  id: 'eval-soporte-logistica', numero: 1, eje: 'momento a momento', tema: 'evalSoporte',
  imagen: 'aula/img/caso-4.svg', imagenAlt: 'Condiciones logísticas que protegen el bloque de evaluaciones',
  titulo: 'Día de pruebas y taller: fotocopias de último minuto, salas y recursos',
  ficha: 'Caso ficticio pensado para auxiliares de servicio y soporte técnico/administrativo. Recorre un día normal de evaluaciones en las tres jornadas del CEIA para ordenar el apoyo logístico sin depender de avisos de pasillo.',
  resultado: 'Un buen día de evaluación no depende solo de la prueba: necesita fotocopias a tiempo, salas e iluminación listas entre turnos, talleres habilitados y un canal formal único para pedir apoyo con anticipación.',
  hitos: [
    { cuando: '08:15 · Fotocopias de último minuto', nivel: 'grave',
      que: 'Quince minutos antes del inicio de clases llegan dos pedidos urgentes de 35 pruebas cada uno para imprimir y corchetear. La máquina se atasca o falta tóner y el curso entra tarde a la evaluación.',
      datos: [{ k: 'Anticipación real', v: '15 min (sin aviso previo)', pct: 15 }, { k: 'Impacto en el bloque', v: 'Retraso al inicio de prueba', pct: 80 }],
      quien: 'Cuando no hay un plazo mínimo de entrega ni un canal formal de solicitud, la urgencia recae en quien atiende la máquina o el soporte y siempre falta tiempo.',
      oportunidad: 'Definir un plazo claro de anticipación (ej. 24 a 48 horas) y un canal único permite revisar papel, tóner e impresiones sin carreras de último minuto.' },
    { cuando: '14:00 · Cambio de turno y estado de la sala', nivel: 'alerta',
      que: 'Al iniciar la jornada de la tarde, una sala donde se aplicará evaluación tiene mesas desordenadas, un tubo de luz parpadeando y el cable del proyector faltante. Nadie avisó al cierre de la mañana.',
      datos: [{ k: 'Condición de sala', v: 'Mobiliario + proyector pendientes', pct: 45 }, { k: 'Traspaso de turno', v: 'Sin reporte escrito', pct: 20 }],
      quien: 'Sin un aviso simple al cierre de cada jornada, las fallas se descubren recién cuando el curso ya está sentado esperando la prueba.',
      oportunidad: 'Acordar una revisión breve o aviso directo de fallas entre turnos evita interrumpir evaluaciones y protege el trabajo de auxiliares y soporte.' },
    { cuando: '19:15 · Evaluación práctica en taller o laboratorio', nivel: 'alerta',
      que: 'En jornada vespertina se aplica una evaluación práctica que requiere llave de bodega, alargadores o equipos encendidos. El pedido se hizo de palabra en el pasillo el día anterior y el turno de noche no recibió el recado.',
      datos: [{ k: 'Canal utilizado', v: 'De palabra en el pasillo', pct: 20 }, { k: 'Coordinación entre turnos', v: 'Sin respaldo escrito', pct: 25 }],
      quien: 'En un CEIA con tres jornadas, lo que se pide de palabra se pierde al cambiar el turno. Un registro simple visible para todos evita malentendidos.',
      oportunidad: 'Establecer una forma única de pedir espacios, llaves o apoyo técnico deja claro quién prepara qué y para qué horario.' },
    { cuando: '22:30 · Resguardo de materiales y cierre', nivel: 'bien',
      que: 'Terminada la jornada, quedan guías impresas, pruebas sobrantes y equipos de apoyo en distintas salas sin un punto fijo de resguardo ni claridad sobre quién los retira a la mañana siguiente.',
      datos: [{ k: 'Resguardo de material', v: 'Sin punto fijo acordado', pct: 35 }, { k: 'Orden para el día siguiente', v: 'Mejorable con rutina simple', pct: 85 }],
      quien: 'Definir un lugar seguro y un protocolo claro de entrega/retiro protege tanto el material evaluativo como la responsabilidad de auxiliares y soporte.',
      oportunidad: 'Usa la matriz de abajo para proponer las reglas concretas que harían mucho más ordenado tu trabajo en días de evaluación desde marzo.' }
  ]
};

function adaptarPreguntasEvaluacion(ps) {
  const pista = pistaEvaluacion(app.datos && app.datos.nombre, app.datos && app.datos.perfil && app.datos.perfil.id);
  if (pista === 'estandar') return ps || [];

  const clon = (p, cambios) => Object.assign({}, p, cambios);

  if (pista === 'soporte') {
    const mapa = {
      p1: {
        parte: '1 · Condiciones y logística de evaluaciones',
        enunciado: 'Pensando en los días de pruebas o evaluaciones prácticas en el CEIA, ¿qué condición material o logística falla con más frecuencia y complica tu trabajo?',
        ayuda: 'No se te piden artículos de calificaciones. Piensa en fotocopias/impresión, estado de salas, mesas, iluminación, proyectores, llaves, talleres o pedidos de última hora.',
        pistas: ['Menciona una situación real que se repita en tu jornada.', 'Puede ser sobre fotocopias, salas, equipos, talleres o cambios de turno.']
      },
      c1: {
        parte: '2 · Análisis del caso logístico',
        enunciado: 'En el caso que revisaste, ¿cuál es el primer punto que debemos ordenar para que los días de evaluación funcionen bien?',
        ayuda: 'Elige el cuello de botella principal desde tu experiencia en auxiliares, informática o soporte.',
        opciones: [
          'El plazo y canal para pedir fotocopias e impresiones',
          'La preparación y entrega de salas entre jornadas',
          'La revisión previa de proyectores, iluminación y equipos',
          'El resguardo y acceso a llaves, bodega y materiales de taller',
          'Definir a quién avisar si falla algo durante una evaluación'
        ]
      },
      c2: {
        parte: '2 · Análisis del caso logístico',
        enunciado: '¿Qué condición concreta hace más diferencia para que ese punto funcione sin contratiempos?',
        ayuda: 'Elige la condición operativa que más ayudaría a evitar urgencias de último minuto.',
        opciones: [
          'Un plazo mínimo de anticipación respetado por todos',
          'Un canal único de solicitud (sin pedidos de pasillo)',
          'Un responsable claro en cada jornada (mañana, tarde y vespertina)',
          'Stock y revisión previa de papel, tóner, llaves y equipos',
          'Un registro breve de fallas y entregas entre turnos'
        ]
      },
      c3: {
        parte: '2 · Análisis del caso logístico',
        enunciado: 'Hoy, cuando llega una solicitud urgente para una evaluación, está claro qué me toca hacer y a quién recurrir.',
        ayuda: 'Valora desde tu función diaria si el conducto actual está claro o depende de improvisar.'
      },
      c4: {
        parte: '2 · Análisis del caso logístico',
        enunciado: 'Hoy contamos con un canal o registro formal que respalde los pedidos de apoyo y las fallas detectadas en días de prueba.',
        ayuda: 'Piensa si queda constancia escrita entre turnos o si todo depende de avisos verbales.'
      },
      c5: {
        parte: '2 · Análisis del caso logístico',
        enunciado: 'De estas mejoras prácticas, ¿cuál tendría mayor efecto positivo en tu trabajo desde marzo?',
        ayuda: 'Elige la medida más realizable y útil para el CEIA.',
        opciones: [
          'Fijar anticipación mínima para fotocopias y preparación de salas',
          'Crear un canal único de solicitudes visible entre los tres turnos',
          'Hacer un check-list rápido de salas, proyectores e insumos antes de evaluaciones',
          'Definir un punto fijo de resguardo y entrega de materiales y llaves',
          'Establecer un contacto rápido por jornada para resolver fallas en el momento'
        ]
      },
      c6: {
        parte: '2 · Análisis del caso logístico',
        enunciado: 'Propón una regla concreta de coordinación para días de evaluación que el CEIA debería cumplir desde marzo.',
        ayuda: 'Indica cómo se pide el apoyo (canal), con cuánta anticipación, quién lo recibe en cada jornada y cómo se confirma que quedó listo.',
        pistas: ['Ej.: toda solicitud de copias o sala se pide por un solo canal con X horas de anticipación.', 'Precisa qué ocurre en los cambios de turno mañana/tarde/noche.']
      },
      p7: {
        enunciado: 'Si la regla de coordinación que propusiste se cumpliera, ¿qué cambiaría para los estudiantes y para tu trabajo diario?',
        ayuda: 'Describe un beneficio concreto para los cursos (menos retrasos/interrupciones) y otro para tu jornada.'
      },
      p8: {
        enunciado: 'Mi compromiso personal para apoyar la logística de las evaluaciones el próximo año es…',
        ayuda: 'Nombra una acción concreta que dependa de ti y puedas sostener en tu turno.'
      },
      p9: {
        enunciado: 'Declaro que participé en esta jornada de coordinación y soporte logístico para las evaluaciones 2027 y que estas son mis respuestas.'
      }
    };
    return (ps || []).map(p => mapa[p.id] ? clon(p, mapa[p.id]) : p);
  }

  if (pista === 'convivencia') {
    const mapa = {
      p1: {
        enunciado: 'Desde Convivencia y Dupla Psicosocial, ¿qué procedimiento de derivación o acompañamiento del Reglamento de Evaluación (Arts. 6.5, 4.5, 7 o Anexo 1) necesita quedar más claro?',
        ayuda: 'Enfócate en los artículos donde tu equipo interviene: desregulación/rechazo a evaluarse (Art. 6.5), evaluación especial (Art. 4.5), cierre anticipado (Anexo 1) o informe de asistencia <80% (Art. 7).'
      },
      c6: {
        enunciado: 'Propón la ruta o ficha única de derivación por riesgo evaluativo / cierre anticipado que el CEIA debería aplicar desde marzo.',
        ayuda: 'Indica qué datos mínimos debe entregar el docente al derivar (Art. 6.5, 4.5 o Anexo 1), a quién llega en cada jornada, en qué plazo se responde y cómo se devuelve el seguimiento a UTP y Dirección.'
      },
      p8: {
        enunciado: 'Mi compromiso personal desde Convivencia/Dupla para acompañar las situaciones de evaluación el próximo año es…'
      }
    };
    return (ps || []).map(p => mapa[p.id] ? clon(p, mapa[p.id]) : p);
  }

  if (pista === 'linea') {
    const mapa = {
      p1: {
        enunciado: 'Desde Primera Línea (Inspectoría, Paradocentes, Portería), ¿qué regla sobre justificaciones, asistencia o avisos en días de evaluación (Arts. 6.4, 6.5, 6.6 y Anexo 1) necesita quedar más clara entre turnos?',
        ayuda: 'No se pide evaluar teoría pedagógica. Piensa en licencias/justificaciones (plazo de 5 días hábiles), salidas de sala por frustración y traspaso entre mañana, tarde y vespertina.'
      },
      c6: {
        enunciado: 'Propón el flujo concreto de justificaciones, licencias y avisos entre las tres jornadas que el CEIA debería cumplir desde marzo.',
        ayuda: 'Precisa dónde se recibe el respaldo (Art. 6.4/6.6), cómo queda registrado para no perderse en el cambio de turno, a quién se avisa (profesor jefe / UTP / Convivencia) y en qué plazo.'
      },
      p8: {
        enunciado: 'Mi compromiso personal desde Primera Línea para apoyar los registros y avisos de evaluación el próximo año es…'
      }
    };
    return (ps || []).map(p => mapa[p.id] ? clon(p, mapa[p.id]) : p);
  }

  return ps || [];
}

function vistaPreviaEvaluacion(pista) {
  const notaPista = pista === 'soporte'
    ? `<div class="info" style="margin:0 0 14px">
        <b>Tu pista de hoy · Soporte logístico para evaluaciones 2027.</b>
        No necesitas estudiar ni redactar artículos sobre calificaciones o escalas de notas. Tu trabajo hoy es revisar el <b>caso logístico de abajo</b> (fotocopias, preparación de salas/talleres, equipos y resguardo) y proponer acuerdos concretos para terminar con los pedidos de último minuto. La presentación del reglamento queda solo como consulta opcional.
      </div>`
    : pista === 'convivencia'
      ? `<div class="info" style="margin:0 0 14px">
          <b>Tu foco de hoy · 3 artículos donde Convivencia y Dupla son clave.</b>
          Enfócate especialmente en las <b>láminas 4, 8 y 12</b> y en estos artículos: <b>Art. 6.5</b> (desregulación y rechazo a evaluarse), <b>Art. 4.5 y Anexo 1</b> (evaluación especial y cierre anticipado) y <b>Art. 7</b> (informe psicosocial por asistencia menor al 80%). La meta es acordar una ruta clara de derivación y seguimiento con UTP y docentes.
        </div>`
      : pista === 'linea'
        ? `<div class="info" style="margin:0 0 14px">
            <b>Tu foco de hoy · Justificaciones, turnos y avisos oportunos.</b>
            No corresponde evaluar ni calificar; tu rol es clave en las <b>láminas 3, 4, 8 y 12</b>: recepción de justificaciones médicas/laborales en plazo de 5 días hábiles (<b>Arts. 6.4 y 6.6</b>), aviso inmediato si un estudiante abandona una prueba desregulado (<b>Art. 6.5</b>) y entrega oportuna de asistencia para cierres anticipados (<b>Anexo 1</b>).
          </div>`
        : '';

  // Igual que en el PEI y el RICE: el dosier entrega el material y el caso
  // que le toca a esa función. Los otros casos no se ofrecen para mirar.
  return `${notaPista}<p class="muted">${pista === 'soporte'
    ? 'Material general del reglamento (consulta opcional si deseas conocer el contexto de la jornada):'
    : 'Revisa la presentación y desarrolla la matriz de tu dosier. Las afirmaciones de verdadero o falso quedan como práctica: no se califican ni se envían.'}</p>
    <a class="mini" style="display:block;max-width:720px;margin-bottom:14px" href="evaluacion/index.html" target="_blank" rel="noopener" aria-label="Abrir presentación narrada del Reglamento de Evaluación">
      <span class="lienzo"><img style="display:block;width:100%;height:100%;object-fit:contain" src="evaluacion/slide-01.webp" alt="Reglamento de Evaluación y Promoción 2027–2030" loading="lazy"><span class="play" aria-hidden="true">▶</span><span class="dur">8:27</span></span>
      <span class="miniPie"><b>Reglamento de Evaluación y Promoción</b><small>13 láminas con audio en español · MiniMax</small></span>
    </a>
    <div class="rice-part-links"><a href="evaluacion/index.html#practica" target="_blank" rel="noopener">Practicar verdadero o falso</a><a href="evaluacion/Reglamento_Evaluacion_CEIA_2027-2030.pdf" target="_blank" rel="noopener">Ver reglamento PDF</a><a href="evaluacion/Reglamento_Evaluacion_CEIA_2027-2030.pdf" download>Descargar PDF</a></div>`;
}

function prepararAyudaEvaluacion(j) {
  globoVisto={};vueltaPista={};esconderGlobo();$('#tutorPanel').hidden=true;
  $('#tutorPregunta').innerHTML=j.preguntas.map((p,i)=>`<option value="${esc(p.id)}">${i+1}. ${esc(p.enunciado.slice(0,62))}</option>`).join('');
  $('#tutorChips').innerHTML='<button type="button" class="chip ya" data-m="explicar">Explicar la pregunta</button><button type="button" class="chip ya" data-m="fuente">Consultar el reglamento</button><button type="button" class="chip ya" data-m="revisar">Pauta para revisar mi borrador</button>';
  document.querySelectorAll('#tutorChips [data-m]').forEach(b=>b.onclick=()=>pedirTutor(b.dataset.m));
  $('#tutorForm').onsubmit=e=>{e.preventDefault();const t=$('#tutorTexto').value.trim();if(t){$('#tutorTexto').value='';pedirTutor('libre',t);}};
  app.chat[j.id]=app.chat[j.id]||[{rol:'tutor',texto:'Ayuda de consulta del Reglamento de Evaluación. Selecciona una pregunta para ver su explicación, el artículo de referencia o una pauta para revisar tu propuesta. También puedes escribirme una duda aquí abajo y te la respondo con el articulado del reglamento. Lo que requiera una interpretación institucional se consulta a UTP o Dirección.',guardado:true}];pintarChat(j);
}

/** Los datos de apoyo del caso de Evaluación (artículo, página y las
 *  orientaciones) viven en evaluacion/contenido.json, no en la base.
 *  El caso que le toca lo decide el reparto por perfil, igual que en las
 *  otras jornadas; aquí solo se buscan sus textos de apoyo. */
function apoyoCasoEvaluacion() {
  const asignado = casoDe('evaluacion-dia-1');
  const id = (asignado?.id || '').replace(/^eval-/, '');
  return ACTIVIDADES_EVALUACION.cases.find(c => c.id === id) || null;
}


function ayudaEvaluacion(modo,p,borrador,respuestas) {
  if(modo==='explicar')return p.ayuda||p.enunciado;
  const pista=pistaEvaluacion(app.datos&&app.datos.nombre,app.datos&&app.datos.perfil&&app.datos.perfil.id);
  if(pista==='soporte'){
    if(modo==='revisar')return (borrador?'Pauta para revisar tu borrador:\n':'Escribe primero una propuesta y luego contrástala con esta pauta:\n')+'- Precisa el canal único de pedido (sin pasillo).\n- Indica cuánta anticipación mínima se necesita para fotocopias, salas o equipos.\n- Señala cómo se traspasa el aviso entre mañana, tarde y vespertina.';
    if(p.tipo==='confirmacion')return 'Marca la declaración cuando hayas revisado y completado tus respuestas.';
    if(modo==='pista')return (p.pistas||[])[0]||p.ayuda||'Responde desde tu experiencia diaria en auxiliares, informática o soporte.';
    return 'Tu pista está centrada en condiciones materiales y logística para días de evaluación: fotocopias con anticipación, estado de salas/proyectores entre turnos, acceso a talleres y resguardo de materiales. No necesitas citar artículos de calificaciones.';
  }
  const caso=apoyoCasoEvaluacion();
  if(!caso)return p.ayuda||p.enunciado;
  if(modo==='revisar')return (borrador?'Pauta para contrastar tu borrador:\n':'Escribe primero una propuesta. Después contrástala con esta pauta:\n')+'- Relaciona tu respuesta con el caso y tu función.\n- En la regla propuesta, identifica el artículo, los pasos, los actores y los registros.\n- En el compromiso, distingue lo que depende de ti y el efecto esperado.\n\n'+caso.article+' · página '+caso.page;
  if(p.tipo==='confirmacion')return 'Marca la declaración cuando hayas revisado y completado tus respuestas.';
  if(modo==='pista')return (p.pistas||[])[0]||p.ayuda||'Responde desde tu función y la situación del caso.';
  return caso.guide+'\n\n'+caso.article+' · página '+caso.page+' del PDF. Las dudas de aplicación institucional se comunican a UTP o Dirección.';
}
