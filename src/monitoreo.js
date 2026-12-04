// Métricas básicas + reglas de alerta simples + logs JSON estructurados.
const UMBRAL_LATENCIA_MS = Number(process.env.ALERTA_LATENCIA_MS || 500);

function log(nivel, datos = {}) {
  if (process.env.NODE_ENV === 'test') return;
  console.log(JSON.stringify({ ts: new Date().toISOString(), nivel, ...datos }));
}

function crearMetricas() {
  return { solicitudes: 0, errores5xx: 0, errores4xx: 0, msTotal: 0, inicio: Date.now() };
}

function registrar(m, estado, ms) {
  m.solicitudes++;
  m.msTotal += ms;
  if (estado >= 500) m.errores5xx++;
  else if (estado >= 400) m.errores4xx++;
}

function latenciaPromedio(m) {
  return m.solicitudes ? Math.round((m.msTotal / m.solicitudes) * 100) / 100 : 0;
}

// Alertas simples: devuelve la lista de reglas que se están cumpliendo.
function evaluarAlertas(m) {
  const activas = [];
  if (m.errores5xx > 0) {
    activas.push({ regla: 'errores_5xx', severidad: 'critica', detalle: `${m.errores5xx} errores 5xx detectados` });
  }
  if (latenciaPromedio(m) > UMBRAL_LATENCIA_MS) {
    activas.push({ regla: 'latencia_alta', severidad: 'advertencia', detalle: `Latencia promedio ${latenciaPromedio(m)} ms (umbral ${UMBRAL_LATENCIA_MS} ms)` });
  }
  return activas;
}

// Formato de texto de Prometheus para /metrics/prometheus
function formatoPrometheus(m, tareas) {
  return [
    '# HELP app_solicitudes_total Total de solicitudes HTTP',
    '# TYPE app_solicitudes_total counter',
    `app_solicitudes_total ${m.solicitudes}`,
    '# HELP app_errores_total Solicitudes con error, por clase',
    '# TYPE app_errores_total counter',
    `app_errores_total{clase="5xx"} ${m.errores5xx}`,
    `app_errores_total{clase="4xx"} ${m.errores4xx}`,
    '# HELP app_latencia_promedio_ms Latencia promedio en milisegundos',
    '# TYPE app_latencia_promedio_ms gauge',
    `app_latencia_promedio_ms ${latenciaPromedio(m)}`,
    '# HELP app_tareas Número de tareas almacenadas',
    '# TYPE app_tareas gauge',
    `app_tareas ${tareas}`,
    '# HELP app_segundos_activo Segundos desde el arranque',
    '# TYPE app_segundos_activo gauge',
    `app_segundos_activo ${Math.round((Date.now() - m.inicio) / 1000)}`,
    ''
  ].join('\n');
}

module.exports = { log, crearMetricas, registrar, latenciaPromedio, evaluarAlertas, formatoPrometheus };
