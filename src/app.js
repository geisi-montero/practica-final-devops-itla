// Aplicación web: API de tareas (Express + SQLite) con salud, métricas y alertas.
const express = require('express');
const path = require('path');
const { createDb, createRepo } = require('./db');
const { validarTitulo, validarId } = require('./validacion');
const mon = require('./monitoreo');

function createApp(opciones = {}) {
  const db = opciones.db || createDb(':memory:');
  const repo = createRepo(db);
  const metricas = mon.crearMetricas();
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Middleware de observabilidad: métricas + log JSON por solicitud.
  app.use((req, res, next) => {
    const t0 = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - t0;
      mon.registrar(metricas, res.statusCode, ms);
      mon.log(res.statusCode >= 500 ? 'error' : 'info', {
        metodo: req.method, ruta: req.path, estado: res.statusCode, ms
      });
    });
    next();
  });

  app.get('/health', (req, res) => {
    try {
      repo.contar(); // comprueba que la base de datos responde
      res.json({ estado: 'ok' });
    } catch {
      res.status(503).json({ estado: 'error', detalle: 'Base de datos no disponible' });
    }
  });

  app.get('/metrics', (req, res) => res.json({
    solicitudes: metricas.solicitudes,
    errores: metricas.errores5xx,
    errores4xx: metricas.errores4xx,
    latenciaPromedioMs: mon.latenciaPromedio(metricas),
    tareas: repo.contar(),
    segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000)
  }));

  app.get('/metrics/prometheus', (req, res) => {
    res.type('text/plain; version=0.0.4').send(mon.formatoPrometheus(metricas, repo.contar()));
  });

  app.get('/alerts', (req, res) => {
    const activas = mon.evaluarAlertas(metricas);
    res.json({ estado: activas.length ? 'alerta' : 'ok', activas });
  });

  app.get('/api/tareas', (req, res) => res.json(repo.listar()));

  app.post('/api/tareas', (req, res) => {
    const v = validarTitulo(req.body && req.body.titulo);
    if (!v.ok) return res.status(400).json({ error: v.error });
    res.status(201).json(repo.crear(v.titulo));
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const id = validarId(req.params.id);
    const tarea = id && repo.alternar(id);
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(tarea);
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const id = validarId(req.params.id);
    if (!id || !repo.eliminar(id)) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).end();
  });

  // Solo para demostrar una alerta en vivo (ENABLE_CHAOS=true). Nunca en producción real.
  if (process.env.ENABLE_CHAOS === 'true') {
    app.get('/debug/error', () => { throw new Error('Error provocado para la demo de alertas'); });
  }

  // Manejador global de errores → 500 controlado y registrado.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    mon.log('error', { mensaje: err.message, ruta: req.path });
    res.status(err.status || 500).json({ error: err.status ? err.message : 'Error interno del servidor' });
  });

  return app;
}

module.exports = { createApp };
