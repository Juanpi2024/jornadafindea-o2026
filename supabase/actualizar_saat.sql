-- =============================================================================
-- ACTUALIZACIÓN JORNADA MIÉRCOLES 2 · SAAT (Sistema de Alerta y Acompañamiento Temprano)
-- CEIA Juanita Zúñiga Fuentes · Parral · APP CEIA 2027
-- =============================================================================

BEGIN;

UPDATE jornadas
SET
  titulo      = 'SAAT',
  subtitulo   = 'Sistema de Alerta y Acompañamiento Temprano',
  descripcion = 'Revisa la guía visual del Sistema de Alerta y Acompañamiento Temprano (SAAT), evalúa su uso actual, recorre un caso anonimizado y propón mejoras concretas para 2027.',
  sigla       = 'SAAT',
  minutos     = 40,
  activa      = true
WHERE id = 'saat-dia-1';

INSERT INTO casos (id, numero, titulo, ficha, hitos, resultado, eje, tema, imagen, imagen_alt, fuente_txt, fuente_url)
VALUES
(
  'saat-c1',
  1,
  'Asistencia bajo el 80 % y notas sin reflejar a tiempo',
  'Estudiante ficticio de 1° y 2° Medio que parte el año asistiendo con regularidad, pero desde abril comienza a faltar y acumular evaluaciones pendientes. Recorre el año viendo solo lo que mostraba SAAT en cada momento.',
  '[
    {
      "cuando": "Marzo",
      "nivel": "bien",
      "que": "El estudiante asiste casi todos los días. En Control de Asistencia → Ver Resumen marca 90 % de asistencia y proyección segura. Aún no hay notas cargadas en SAAT.",
      "datos": [
        {"k": "Asistencia acumulada", "v": "90 % (18/20 días)", "pct": 90},
        {"k": "Proyección anual", "v": "Aprobado (≥ 80 %)", "pct": 90},
        {"k": "Anotaciones / Atrasos", "v": "0 anotaciones · 1 atraso", "pct": 10}
      ],
      "quien": "En marzo SAAT no muestra riesgo, pero ya es el momento clave para verificar que los docentes tengan su clave activa en la red local del CEIA.",
      "oportunidad": "Una inducción práctica en marzo asegura que el profesor jefe y el equipo PIE sepan revisar el Perfil Académico desde el primer mes."
    },
    {
      "cuando": "Mayo",
      "nivel": "alerta",
      "que": "En Control de Asistencia → Ver Resumen su asistencia baja a 76 %. La proyección marca zona de riesgo si sigue faltando. Tiene 3 notas rojas en el libro físico, pero en Reporte de Notas de SAAT todavía aparece Sin Notas porque no se han informado a UTP.",
      "datos": [
        {"k": "Asistencia acumulada", "v": "76 % (en riesgo)", "pct": 76},
        {"k": "Notas visibles en SAAT", "v": "Sin cargar (pendiente UTP)", "pct": 15},
        {"k": "Anotaciones registradas", "v": "3 leves (uso de celular)", "pct": 45}
      ],
      "quien": "El Control de Asistencia ya mostraba la caída bajo el 80 %, pero el Perfil Académico se veía incompleto porque las calificaciones aún no llegaban a UTP.",
      "oportunidad": "Un aviso automático al bajar del 80 % y un flujo más ágil de entrega/carga de notas a UTP permitirían cruzar asistencia y rendimiento en mayo."
    },
    {
      "cuando": "Julio (Cierre 1° Semestre)",
      "nivel": "grave",
      "que": "Al subir las notas del primer semestre, el Ranking de Notas (ordenado de menor a mayor) lo ubica entre los 5 promedios más bajos del curso (3,4). En Asistencia por Calendario se ven semanas completas en rojo y su proyección cae a 71 %.",
      "datos": [
        {"k": "Promedio 1° Semestre", "v": "3,4 (Ranking crítico)", "pct": 48},
        {"k": "Asistencia acumulada", "v": "71 % (bajo mínimo 80 %)", "pct": 71},
        {"k": "Apoderado notificado", "v": "No registrado en SAAT", "pct": 20}
      ],
      "quien": "En julio SAAT ya permite descargar el Perfil Académico 360° en PDF eligiendo Notas + Asistencia + Anotaciones para citar a entrevista, pero nadie recibió una alerta automática.",
      "oportunidad": "Integrar un semáforo de alerta temprana en el inicio de SAAT (asistencia < 80 % + promedio < 4,0) y registrar si hubo entrevista o derivación PIE."
    },
    {
      "cuando": "Septiembre",
      "nivel": "grave",
      "que": "El estudiante presenta una licencia médica de 12 días, pero la proyección de SAAT todavía no descuenta días justificados por licencia médica, por lo que sigue figurando en rojo como Repite. En aula vuelve desmotivado.",
      "datos": [
        {"k": "Asistencia visible SAAT", "v": "64 % (sin licencias)", "pct": 64},
        {"k": "Estado proyección", "v": "Repite (sin ajuste médico)", "pct": 30},
        {"k": "Notas 2° Semestre", "v": "Pendientes en 4 ramos", "pct": 25}
      ],
      "quien": "El manual docente advierte que la incorporación de días justificados por licencias médicas en la proyección es una mejora pendiente para futuras versiones.",
      "oportunidad": "Incorporar licencias médicas y compromisos de acompañamiento directamente en la ficha SAAT evitaría diagnósticos erróneos de repitencia."
    },
    {
      "cuando": "Noviembre (Cierre anual)",
      "nivel": "critico",
      "que": "Al cerrar el año, el estudiante termina con 61 % de asistencia y 3 asignaturas insuficientes. Al revisar el Consolidado de Notas y el Libro de Clases se confirma que las señales estuvieron visibles desde mayo.",
      "datos": [
        {"k": "Asistencia final", "v": "61 % (mínimo 80 %)", "pct": 61},
        {"k": "Asignaturas insuficientes", "v": "3 ramos bajo 4,0", "pct": 40}
      ],
      "quien": "El sistema tenía los datos de asistencia y luego las notas, pero faltó un protocolo compartido de revisión mensual y alertas automáticas.",
      "oportunidad": "Definir una rutina breve (ej. revisar Ver Resumen y Ranking una vez al mes) más las mejoras técnicas prioritarias para SAAT 2027."
    }
  ]'::jsonb,
  'El caso muestra que SAAT ya concentra señales valiosas (proyección 80 %, ranking de menor a mayor y Perfil 360°), pero para funcionar como alerta temprana real necesita carga oportuna de datos, alertas automáticas y registro de acciones de apoyo.',
  'mes a mes',
  'saat',
  'saat/caso-banner.svg',
  'Sistema SAAT — Caso de alerta temprana',
  'Abrir guía visual de SAAT',
  'saat/index.html'
),
(
  'saat-c2',
  2,
  'Atrasos reiterados y señal silenciosa de abandono',
  'Estudiante ficticio de 3° Medio TP que viaja desde sector rural. Durante el primer semestre acumula atrasos casi todas las semanas y luego comienza a ausentarse lunes y viernes. Recorre el caso desde los datos que ofrece SAAT.',
  '[
    {
      "cuando": "Marzo",
      "nivel": "neutro",
      "que": "En Reporte de Atrasos por Curso aparecen 3 llegadas tarde en la segunda quincena (08:55 a 09:20) marcadas como Injustificadas, con observación \"locomoción\". La asistencia mensual sigue en 85 %.",
      "datos": [
        {"k": "Atrasos marzo", "v": "3 injustificados (locomoción)", "pct": 30},
        {"k": "Asistencia mensual", "v": "85 %", "pct": 85}
      ],
      "quien": "Portería / primera línea registró fielmente la hora y la observación \"locomoción\", pero ese dato quedó solo en el módulo de atrasos sin alertar a convivencia ni a profesor jefe.",
      "oportunidad": "Un umbral automático en SAAT (por ejemplo, al acumular 3 o 5 atrasos en un mes) podría avisar a tiempo antes de que se transforme en inasistencia."
    },
    {
      "cuando": "Abril",
      "nivel": "alerta",
      "que": "Al filtrar por semana en Reporte de Atrasos por Curso, el estudiante entra al Top de alumnos con más atrasos (9 injustificados). Además, registra 4 anotaciones leves por no trabajar en clase y quedarse dormido.",
      "datos": [
        {"k": "Atrasos acumulados", "v": "9 injustificados (Top curso)", "pct": 65},
        {"k": "Anotaciones leves", "v": "4 (sin apoderado notificado)", "pct": 50}
      ],
      "quien": "Los atrasos ya eran visibles en el ranking de atrasos y las anotaciones aparecían en Gestión de Anotaciones, pero al ser módulos separados nadie cruzó ambos avisos.",
      "oportunidad": "Cruzar atrasos reiterados + anotaciones repetidas en una sola alerta visible para Convivencia, Primera línea y Profesor Jefe."
    },
    {
      "cuando": "Junio",
      "nivel": "grave",
      "que": "En Historial Académico → Perfil Académico, la Asistencia por Calendario muestra un patrón claro: falta casi todos los lunes y viernes (casillas en rojo). Su asistencia cae a 68 % y acumula 15 atrasos.",
      "datos": [
        {"k": "Atrasos 1° Semestre", "v": "15 injustificados", "pct": 85},
        {"k": "Asistencia acumulada", "v": "68 % (patrón lunes/viernes)", "pct": 68}
      ],
      "quien": "El calendario visual verde/rojo del Perfil Académico hacía evidente el patrón de ausencias de inicio y fin de semana, y permitía exportar un PDF solo con Asistencia y Atrasos para la entrevista.",
      "oportunidad": "Usar el PDF selectivo del Perfil Académico como insumo estándar para entrevistas y derivaciones psicosociales, y agregar registro de seguimiento dentro de SAAT."
    },
    {
      "cuando": "Agosto",
      "nivel": "grave",
      "que": "Tras las vacaciones de invierno deja de venir dos semanas seguidas. En Libro de Clases se ven 10 cruces rojas consecutivas, pero recién al cierre de mes alguien consulta el Reporte de Asistencia del curso.",
      "datos": [
        {"k": "Inasistencias seguidas", "v": "10 días hábiles sin aviso", "pct": 90},
        {"k": "Proyección anual", "v": "59 % (No alcanza mínimo)", "pct": 59}
      ],
      "quien": "SAAT registraba cada día la ausencia en el Libro de Clases (con trazabilidad de Quién registró), pero no emite una alerta automática por 3 o 5 días consecutivos de ausencia.",
      "oportunidad": "Una alerta automática por días consecutivos ausente (ej. 3 días seguidos) permitiría activar un llamado telefónico inmediato esa misma semana."
    },
    {
      "cuando": "Octubre",
      "nivel": "critico",
      "que": "El estudiante formaliza retiro por dificultad laboral y de traslado. Pasa al reporte de Alumnos Retirados en el Centro de Reportes.",
      "datos": [
        {"k": "Estado matrícula", "v": "Retirado en octubre", "pct": 100},
        {"k": "Señales previas en SAAT", "v": "Desde marzo (atrasos)", "pct": 95}
      ],
      "quien": "La causa de fondo (traslado y trabajo) había aparecido escrita en marzo como \"locomoción\" en el registro de atrasos.",
      "oportunidad": "Conectar el registro de primera línea con alertas tempranas para convivencia y jefatura transforma datos administrativos en retención escolar."
    }
  ]'::jsonb,
  'El caso demuestra cómo los atrasos y patrones del calendario son la primera señal de deserción en educación de adultos: automatizar alertas de atrasos y ausencias consecutivas en SAAT puede evitar retiros evitables.',
  'mes a mes',
  'saat',
  'saat/caso-banner.svg',
  'Sistema SAAT — Caso de atrasos y retención',
  'Abrir guía visual de SAAT',
  'saat/index.html'
),
(
  'saat-c3',
  3,
  'Curso en zona crítica: datos fragmentados entre libro, UTP y SAAT',
  'Panorama agregado de un curso ficticio de enseñanza media durante el año. Recorre los hitos de gestión y soporte técnico observando qué permite ver SAAT hoy y qué cuellos de botella impiden aprovecharlo al 100 %.',
  '[
    {
      "cuando": "Abril",
      "nivel": "alerta",
      "que": "En Reporte de Asistencia el curso marca 58 % acumulado. Sin embargo, al abrir Libro de Clases → Quién registró, se detecta que hubo una semana sin digitalizar y varios docentes aún no tienen su clave de acceso o intentaron entrar desde casa.",
      "datos": [
        {"k": "Asistencia visible curso", "v": "58 % (con días sin cargar)", "pct": 58},
        {"k": "Docentes con acceso activo", "v": "Parcial (dudas por red local)", "pct": 45}
      ],
      "quien": "SAAT muestra asistencia en tiempo real solo si los encargados la actualizan diariamente, y el acceso funciona únicamente dentro de la red local del CEIA (http://192.168.100.3:8080/).",
      "oportunidad": "Asegurar la carga diaria con responsables claros, inducción breve de acceso/recuperación con RUN y evaluar alternativas seguras de consulta para 2027."
    },
    {
      "cuando": "Junio",
      "nivel": "alerta",
      "que": "Al revisar Ranking de Notas → Por Asignatura antes del consejo de profesores, tres asignaturas muestran la etiqueta \"Faltan alumnos con nota\" y en Notas por Asignatura siguen apareciendo \"Convivencia Escolar\" e \"Inspectoría\" mezcladas por la base de datos.",
      "datos": [
        {"k": "Ramos con notas completas", "v": "5 de 8 asignaturas", "pct": 62},
        {"k": "Inconsistencia catálogo", "v": "2 áreas no lectivas en ramos", "pct": 40}
      ],
      "quien": "Las notas dependen de que cada docente las informe a UTP para ser subidas; además, la depuración de asignaturas en BD quedó planificada para la versión 2027.",
      "oportunidad": "Definir fechas de corte de entrega a UTP (o carga directa docente con respaldo) y limpiar el catálogo de asignaturas para 2027."
    },
    {
      "cuando": "Agosto",
      "nivel": "grave",
      "que": "El reporte Cursos por Promedio posiciona al curso en el primer lugar (menor promedio general: 3,8 y 48 % de aprobación). Para preparar el consejo, los docentes necesitan cruzar notas, PIE y asistencia en una sola vista.",
      "datos": [
        {"k": "Promedio general curso", "v": "3,8 (rojo < 4,0)", "pct": 54},
        {"k": "Aprobación curso", "v": "48 %", "pct": 48}
      ],
      "quien": "El Centro de Reportes entrega informes separados muy claros (Asistencia, Notas, Alumnos PIE, Retirados, Procedencia), pero obliga a descargar varios PDF distintos para cruzar variables.",
      "oportunidad": "Un tablero resumen por curso en SAAT (que cruce asistencia, promedio, atrasos y PIE en una sola pantalla) ahorraría horas en consejos técnicos."
    },
    {
      "cuando": "Octubre",
      "nivel": "grave",
      "que": "En Control de Asistencia → Ver Resumen, varios estudiantes figuran en estado Repite, pero algunos tienen licencias médicas entregadas en inspectoría que aún no se descuentan de la proyección mínima.",
      "datos": [
        {"k": "Estudiantes bajo 80 %", "v": "11 de 26 (3 con licencia)", "pct": 42},
        {"k": "Cálculo proyección", "v": "Sin licencias médicas aún", "pct": 30}
      ],
      "quien": "El cálculo de proyección en SAAT 2026 solo considera días matriculados y asistidos; los días justificados por licencia médica quedaron como requerimiento futuro.",
      "oportunidad": "Priorizar el módulo de licencias médicas justificadas en la hoja de ruta SAAT 2027 para que la proyección refleje la situación reglamentaria real."
    },
    {
      "cuando": "Noviembre",
      "nivel": "critico",
      "que": "Varios estudiantes solicitan su Informe Individual de Notas antes de la fecha de cierre oficial. Gracias a la casilla \"Calcular promedios finales\" se logra emitir el PDF al instante, demostrando el valor de contar con desarrollo propio dentro del CEIA.",
      "datos": [
        {"k": "Emisión de informes", "v": "Inmediata con PDF oficial", "pct": 95},
        {"k": "Valor del desarrollo propio", "v": "Adaptable al CEIA", "pct": 95}
      ],
      "quien": "Contar con SAAT desarrollado internamente por el Ing. Daniel Scarlazzetta permite resolver necesidades reales del establecimiento rápido, siempre que las mejoras se prioricen con evidencia del equipo.",
      "oportunidad": "Consolidar las respuestas de este taller en una hoja de ruta priorizada SAAT 2027 (soporte, UTP, dirección y docentes)."
    }
  ]'::jsonb,
  'El caso muestra el enorme potencial de tener una plataforma propia (SAAT) y deja en evidencia qué prioridades técnicas y de proceso (flujo de notas, licencias médicas, alertas y limpieza de catálogo) darán el mayor salto en 2027.',
  'mes a mes',
  'saat',
  'saat/caso-banner.svg',
  'Sistema SAAT — Gestión y hoja de ruta 2027',
  'Abrir guía visual de SAAT',
  'saat/index.html'
)
ON CONFLICT (id) DO UPDATE SET
  numero     = EXCLUDED.numero,
  titulo     = EXCLUDED.titulo,
  ficha      = EXCLUDED.ficha,
  hitos      = EXCLUDED.hitos,
  resultado  = EXCLUDED.resultado,
  eje        = EXCLUDED.eje,
  tema       = EXCLUDED.tema,
  imagen     = EXCLUDED.imagen,
  imagen_alt = EXCLUDED.imagen_alt,
  fuente_txt = EXCLUDED.fuente_txt,
  fuente_url = EXCLUDED.fuente_url;

DELETE FROM perfil_caso WHERE jornada_id = 'saat-dia-1';

INSERT INTO perfil_caso (perfil_id, jornada_id, caso_id) VALUES
  ('aula',        'saat-dia-1', 'saat-c1'),
  ('pie',         'saat-dia-1', 'saat-c1'),
  ('linea',       'saat-dia-1', 'saat-c2'),
  ('convivencia', 'saat-dia-1', 'saat-c2'),
  ('soporte',     'saat-dia-1', 'saat-c3'),
  ('direccion',   'saat-dia-1', 'saat-c3');

DELETE FROM preguntas WHERE jornada_id = 'saat-dia-1';

DO $$
DECLARE
  t_opciones text;
  t_pistas   text;
  t_vf_ok    text;
  rec        record;
  v_op_sql   text;
  v_pi_sql   text;
  v_vf_sql   text;
  preguntas_json jsonb := '[
    {
      "codigo": "saat_01", "orden": 10,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "opcion",
      "enunciado": "¿Con qué frecuencia has usado el Sistema SAAT durante este año?",
      "ayuda": "Responde con total sinceridad: saber si hoy se usa poco o mucho es el primer dato para mejorarlo.",
      "opciones": [
        "Nunca he ingresado",
        "Ingresé 1 o 2 veces para conocerlo",
        "Lo consulto ocasionalmente (una vez al mes o menos)",
        "Lo uso de forma habitual (semanal o quincenal)",
        "Lo uso casi todos los días"
      ],
      "informe": "fortalezas", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_02", "orden": 20,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "multiple",
      "enunciado": "¿Qué módulos o reportes de SAAT conocías o has utilizado hasta ahora?",
      "ayuda": "Marca todos los módulos en los que ya hayas entrado o descargado información.",
      "opciones": [
        "Centro de Reportes (Asistencia, Notas, PIE, Etnia, Retirados, Procedencia)",
        "Control de Asistencia (Ver Resumen y Proyección al 80 %)",
        "Libro de Clases digital (asistencia diaria y Quién registró)",
        "Reporte de Notas (Individual, por Asignatura, Consolidado, Ranking)",
        "Gestión de Anotaciones",
        "Historial Académico (Perfil Académico 360° y PDF selectivo)",
        "Reporte de Atrasos por Curso",
        "Reglamentos C.E.I.A. / Planificaciones",
        "Ninguno todavía"
      ],
      "informe": "fortalezas", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_03", "orden": 30,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "escala",
      "enunciado": "¿Sientes que SAAT te sirve hoy para tu trabajo diario y para detectar a tiempo estudiantes que necesitan acompañamiento?",
      "ayuda": "Evalúa la utilidad práctica que tiene hoy SAAT desde tu función.",
      "min_etiqueta": "Hoy no me sirve", "max_etiqueta": "Me sirve muchísimo",
      "informe": "impacto", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_04", "orden": 40,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "texto",
      "enunciado": "¿Por qué le pusiste esa nota? Cuenta brevemente qué sí te ha servido de SAAT o qué te ha frenado para usarlo.",
      "ayuda": "Nombra hechos concretos: qué reporte te ahorró tiempo, o qué barrera encontraste (clave, red local, datos sin cargar, desconocimiento de un módulo).",
      "pistas": [
        "Si lo usas: menciona el módulo o PDF que más te ha servido.",
        "Si no lo usas: explica cuál fue la principal traba (acceso, tiempo, falta de inducción o datos desactualizados)."
      ],
      "informe": "fortalezas", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_05", "orden": 50,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "vf",
      "enunciado": "El Sistema SAAT se puede abrir desde la casa o desde el celular con datos móviles para revisar reportes.",
      "ayuda": "Revisa el apartado de Inicio de sesión en la guía visual de SAAT.",
      "opciones": [
        "F",
        "SAAT es una plataforma web local (http://192.168.100.3:8080/) y solo funciona dentro de las dependencias del establecimiento."
      ],
      "vf_ok": false,
      "vf_retro": "SAAT es una plataforma web local (http://192.168.100.3:8080/) y solo funciona dentro de las dependencias del establecimiento.",
      "informe": "impacto", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_06", "orden": 60,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "vf",
      "enunciado": "En Reporte de Notas, las calificaciones aparecen en SAAT automáticamente aunque todavía no se hayan informado a coordinación de UTP.",
      "ayuda": "Revisa el apartado Reporte de Notas en la guía visual de SAAT.",
      "opciones": [
        "F",
        "Según el manual docente, si las notas no se informan a la coordinación de UTP, no serán subidas al sistema."
      ],
      "vf_ok": false,
      "vf_retro": "Según el manual docente, si las notas no se informan a la coordinación de UTP, no serán subidas al sistema.",
      "informe": "impacto", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_07", "orden": 70,
      "parte": "1 · Uso real y utilidad de SAAT", "tipo": "vf",
      "enunciado": "Desde el Perfil Académico de un estudiante puedes descargar un PDF seleccionando solo las secciones que necesites (Notas, Asistencia, Anotaciones y/o Atrasos).",
      "ayuda": "Revisa el apartado Historial Académico / Perfil 360° en la guía visual.",
      "opciones": [
        "V",
        "Al presionar Descargar PDF en el Perfil Académico puedes marcar todas las secciones o combinar solo las pertinentes."
      ],
      "vf_ok": true,
      "vf_retro": "Al presionar Descargar PDF en el Perfil Académico puedes marcar todas las secciones o combinar solo las pertinentes.",
      "informe": "impacto", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_08", "orden": 80,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "multiple",
      "enunciado": "¿Qué es lo que más le falta hoy a SAAT para cumplir al 100 % su propósito de Alerta y Acompañamiento Temprano?",
      "ayuda": "Marca las brechas que consideres prioritarias para la versión 2027.",
      "opciones": [
        "Alertas automáticas cuando un alumno baja del 80 %, falta varios días seguidos o acumula atrasos/notas rojas",
        "Incorporar días justificados por licencias médicas en la proyección de asistencia",
        "Carga directa de notas o anotaciones por docentes (evitar doble transcripción)",
        "Registro de entrevistas con apoderados, derivaciones y seguimiento psicosocial/PIE",
        "Acceso seguro desde fuera de la red local del establecimiento",
        "Capacitación práctica / inducción al inicio del año escolar",
        "Mejorar visualización en celular o tablet y depurar asignaturas",
        "Otro (detállalo en la siguiente pregunta)"
      ],
      "informe": "areasMejora", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_09", "orden": 90,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "¿Qué le falta a SAAT desde tu experiencia real? Describe una situación concreta de este año en que faltó un dato, un aviso o una función.",
      "ayuda": "Evita respuestas genéricas como \"mejorar el sistema\": cuenta qué necesitaste consultar o hacer y no pudiste.",
      "pistas": [
        "Piensa en entrevistas con apoderados, consejos de curso, licencias médicas, atrasos o carga de notas."
      ],
      "informe": "areasMejora", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_10", "orden": 100,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "¿Qué contribución o mejora concreta le harías a SAAT para 2027? Si pudieras pedirle una nueva función o ajuste al equipo desarrollador (Ing. Daniel Scarlazzetta) y a Dirección, ¿cuál sería y para qué serviría?",
      "ayuda": "Describe qué debería hacer la mejora y cómo ayudaría a acompañar antes a los estudiantes.",
      "pistas": [
        "Indica: qué función o reporte propones, quién la usaría y qué problema concreto resuelve."
      ],
      "informe": "acciones", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_11_aula", "orden": 110,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde tu rol docente (aula / jefatura): ¿qué vista o reporte de SAAT te ahorraría más tiempo en entrevistas con apoderados, consejos de profesores o seguimiento de tu curso, y qué dato adicional debería mostrar?",
      "ayuda": "Piensa en el Perfil Académico 360°, Reporte de Notas, Proyección de Asistencia o Anotaciones.",
      "informe": "acciones", "opcional": false, "perfil": "aula"
    },
    {
      "codigo": "saat_11_pie", "orden": 111,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde Apoyo al Aprendizaje (PIE): ¿qué información o alerta necesitarías ver en el Perfil Académico o en el Reporte de Alumnos PIE de SAAT para coordinar apoyos tempranos con aula y familia?",
      "ayuda": "Por ejemplo: registro de adecuaciones, historial de apoyos, alertas de inasistencia o notas pendientes.",
      "informe": "acciones", "opcional": false, "perfil": "pie"
    },
    {
      "codigo": "saat_11_linea", "orden": 112,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde Primera línea (asistencia, atrasos, portería): ¿qué ajuste haría más rápido, claro y confiable registrar asistencia diaria o atrasos en SAAT y avisar cuando un estudiante se ausenta varios días seguidos?",
      "ayuda": "Piensa en tu flujo diario de ingreso de datos y en cómo esa información llega después a convivencia y profesores.",
      "informe": "acciones", "opcional": false, "perfil": "linea"
    },
    {
      "codigo": "saat_11_convivencia", "orden": 113,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde Convivencia y equipo psicosocial: ¿qué cruce de señales (atrasos, inasistencias seguidas, anotaciones, derivaciones) debería mostrarte SAAT automáticamente para intervenir antes de una crisis o deserción?",
      "ayuda": "Describe qué alerta temprana te habría permitido actuar semanas antes en los casos de este año.",
      "informe": "acciones", "opcional": false, "perfil": "convivencia"
    },
    {
      "codigo": "saat_11_soporte", "orden": 114,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde Soporte y operaciones: ¿qué cuello de botella técnico, de red, de permisos o de carga de datos debería priorizarse para que SAAT sea más estable, rápido y utilizado por toda la comunidad en 2027?",
      "ayuda": "Considera conectividad local, cuentas de usuario, mantenimiento de base de datos y soporte a usuarios.",
      "informe": "acciones", "opcional": false, "perfil": "soporte"
    },
    {
      "codigo": "saat_11_direccion", "orden": 115,
      "parte": "2 · Qué le falta y tu contribución para 2027", "tipo": "texto",
      "enunciado": "Desde Dirección / UTP: ¿qué flujo interno (por ejemplo carga de notas UTP, registro de licencias médicas o revisión mensual de alertas en consejos) priorizarías para que SAAT se consolide como sistema de alerta temprana en 2027?",
      "ayuda": "Propón una decisión de gestión y una prioridad técnica para la hoja de ruta 2027.",
      "informe": "acciones", "opcional": false, "perfil": "direccion"
    },
    {
      "codigo": "saat_12", "orden": 120,
      "parte": "3 · Del caso a la alerta temprana", "tipo": "texto",
      "enunciado": "A partir del caso que acabas de recorrer: ¿qué señal de SAAT habría permitido activar el acompañamiento a tiempo, y qué acuerdo simple de uso propones instalar desde marzo 2027?",
      "ayuda": "Elige un solo acuerdo concreto y realista (quién revisa qué en SAAT, con qué frecuencia y a quién avisa).",
      "pistas": [
        "Ejemplo de estructura: Qué señal miramos + cada cuánto tiempo + qué acción se activa al verla."
      ],
      "informe": "acciones", "opcional": false, "perfil": null
    },
    {
      "codigo": "saat_13", "orden": 130,
      "parte": "3 · Del caso a la alerta temprana", "tipo": "confirmacion",
      "enunciado": "Confirmo que revisé la guía visual de SAAT y respondí este taller desde mi experiencia y función en el CEIA.",
      "informe": "impacto", "opcional": false, "perfil": null
    }
  ]'::jsonb;
BEGIN
  SELECT data_type INTO t_opciones
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'preguntas' AND column_name = 'opciones';

  SELECT data_type INTO t_pistas
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'preguntas' AND column_name = 'pistas';

  SELECT data_type INTO t_vf_ok
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'preguntas' AND column_name = 'vf_ok';

  FOR rec IN SELECT value AS p FROM jsonb_array_elements(preguntas_json) LOOP
    IF t_opciones = 'ARRAY' THEN
      v_op_sql := 'CASE WHEN $1->''opciones'' IS NULL THEN NULL ELSE ARRAY(SELECT jsonb_array_elements_text($1->''opciones'')) END';
    ELSE
      v_op_sql := '$1->''opciones''';
    END IF;

    IF t_pistas = 'ARRAY' THEN
      v_pi_sql := 'CASE WHEN $1->''pistas'' IS NULL THEN NULL ELSE ARRAY(SELECT jsonb_array_elements_text($1->''pistas'')) END';
    ELSE
      v_pi_sql := '$1->''pistas''';
    END IF;

    IF t_vf_ok = 'boolean' THEN
      v_vf_sql := '($1->>''vf_ok'')::boolean';
    ELSE
      v_vf_sql := 'CASE WHEN $1->>''vf_ok'' IS NULL THEN NULL WHEN ($1->>''vf_ok'')::boolean THEN ''V'' ELSE ''F'' END';
    END IF;

    EXECUTE format(
      'INSERT INTO preguntas (
         jornada_id, codigo, orden, parte, tipo, enunciado, ayuda,
         min_etiqueta, max_etiqueta, opciones, informe, pistas,
         opcional, perfil, vf_ok, vf_retro
       ) VALUES (
         ''saat-dia-1'',
         $1->>''codigo'',
         ($1->>''orden'')::int,
         $1->>''parte'',
         $1->>''tipo'',
         $1->>''enunciado'',
         $1->>''ayuda'',
         $1->>''min_etiqueta'',
         $1->>''max_etiqueta'',
         %s,
         $1->>''informe'',
         %s,
         COALESCE(($1->>''opcional'')::boolean, false),
         $1->>''perfil'',
         %s,
         $1->>''vf_retro''
       )',
      v_op_sql, v_pi_sql, v_vf_sql
    ) USING rec.p;
  END LOOP;
END $$;

COMMIT;

SELECT id, fecha, titulo, subtitulo, sigla, minutos FROM jornadas WHERE id = 'saat-dia-1';
SELECT perfil_id, caso_id FROM perfil_caso WHERE jornada_id = 'saat-dia-1' ORDER BY perfil_id;
SELECT orden, codigo, tipo, COALESCE(perfil, 'todos') AS perfil, parte FROM preguntas WHERE jornada_id = 'saat-dia-1' ORDER BY orden;
