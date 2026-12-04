const mon = require('../../src/monitoreo');

describe('monitoreo (unitaria)', () => {
  test('registra solicitudes y clasifica errores', () => {
    const m = mon.crearMetricas();
    mon.registrar(m, 200, 10);
    mon.registrar(m, 404, 20);
    mon.registrar(m, 500, 30);
    expect(m.solicitudes).toBe(3);
    expect(m.errores4xx).toBe(1);
    expect(m.errores5xx).toBe(1);
    expect(mon.latenciaPromedio(m)).toBe(20);
  });

  test('latencia promedio es 0 sin solicitudes', () => {
    expect(mon.latenciaPromedio(mon.crearMetricas())).toBe(0);
  });

  test('sin errores no hay alertas', () => {
    const m = mon.crearMetricas();
    mon.registrar(m, 200, 5);
    expect(mon.evaluarAlertas(m)).toEqual([]);
  });

  test('un error 5xx dispara la alerta crítica', () => {
    const m = mon.crearMetricas();
    mon.registrar(m, 500, 5);
    const a = mon.evaluarAlertas(m);
    expect(a).toHaveLength(1);
    expect(a[0]).toMatchObject({ regla: 'errores_5xx', severidad: 'critica' });
  });

  test('latencia alta dispara la alerta de advertencia', () => {
    const m = mon.crearMetricas();
    mon.registrar(m, 200, 5000);
    expect(mon.evaluarAlertas(m).map(a => a.regla)).toContain('latencia_alta');
  });

  test('formato Prometheus incluye las métricas esperadas', () => {
    const m = mon.crearMetricas();
    mon.registrar(m, 200, 10);
    const txt = mon.formatoPrometheus(m, 4);
    expect(txt).toContain('app_solicitudes_total 1');
    expect(txt).toContain('app_errores_total{clase="5xx"} 0');
    expect(txt).toContain('app_tareas 4');
  });
});
