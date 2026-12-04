const request = require('supertest');
const { createApp } = require('../../src/app');
const { createDb } = require('../../src/db');

describe('API de tareas (integración: Express + SQLite real en memoria)', () => {
  let app;
  beforeEach(() => { app = createApp({ db: createDb(':memory:') }); });

  test('GET /health responde ok', async () => {
    const r = await request(app).get('/health');
    expect(r.status).toBe(200);
    expect(r.body.estado).toBe('ok');
  });

  test('POST /api/tareas crea una tarea y queda persistida', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'Configurar pipeline' });
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ id: 1, titulo: 'Configurar pipeline', completada: false });
    const lista = await request(app).get('/api/tareas');
    expect(lista.body).toHaveLength(1);
  });

  test('POST sin título devuelve 400', async () => {
    const r = await request(app).post('/api/tareas').send({});
    expect(r.status).toBe(400);
  });

  test('POST con título de más de 100 caracteres devuelve 400', async () => {
    const r = await request(app).post('/api/tareas').send({ titulo: 'x'.repeat(101) });
    expect(r.status).toBe(400);
  });

  test('PATCH alterna completada', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Escribir pruebas' });
    const r = await request(app).patch('/api/tareas/1');
    expect(r.body.completada).toBe(true);
  });

  test('PATCH de una tarea inexistente o id inválido devuelve 404', async () => {
    expect((await request(app).patch('/api/tareas/99')).status).toBe(404);
    expect((await request(app).patch('/api/tareas/abc')).status).toBe(404);
  });

  test('DELETE elimina una tarea (204) y luego da 404', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Borrar' });
    expect((await request(app).delete('/api/tareas/1')).status).toBe(204);
    expect((await request(app).delete('/api/tareas/1')).status).toBe(404);
    expect((await request(app).get('/api/tareas')).body).toEqual([]);
  });

  test('GET /metrics cuenta solicitudes y tareas', async () => {
    await request(app).post('/api/tareas').send({ titulo: 'Medir' });
    const r = await request(app).get('/metrics');
    expect(r.body.tareas).toBe(1);
    expect(r.body.solicitudes).toBeGreaterThanOrEqual(1);
    expect(r.body.errores).toBe(0);
  });

  test('GET /metrics/prometheus devuelve texto en formato Prometheus', async () => {
    const r = await request(app).get('/metrics/prometheus');
    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toMatch(/text\/plain/);
    expect(r.text).toContain('app_solicitudes_total');
  });

  test('GET /alerts está en "ok" cuando no hay errores', async () => {
    const r = await request(app).get('/alerts');
    expect(r.body).toEqual({ estado: 'ok', activas: [] });
  });

  test('JSON mal formado devuelve 400 por el manejador global', async () => {
    const r = await request(app).post('/api/tareas').set('Content-Type', 'application/json').send('{malo');
    expect(r.status).toBe(400);
  });

  test('/health devuelve 503 si la base de datos falla', async () => {
    const db = createDb(':memory:');
    const a = createApp({ db });
    db.close();
    const r = await request(a).get('/health');
    expect(r.status).toBe(503);
  });
});

describe('alertas end-to-end (ENABLE_CHAOS)', () => {
  beforeAll(() => { process.env.ENABLE_CHAOS = 'true'; });
  afterAll(() => { delete process.env.ENABLE_CHAOS; });

  test('un error 500 dispara la alerta en /alerts', async () => {
    const app = createApp({ db: createDb(':memory:') });
    expect((await request(app).get('/debug/error')).status).toBe(500);
    const r = await request(app).get('/alerts');
    expect(r.body.estado).toBe('alerta');
    expect(r.body.activas[0].regla).toBe('errores_5xx');
    expect((await request(app).get('/metrics')).body.errores).toBe(1);
  });
});
