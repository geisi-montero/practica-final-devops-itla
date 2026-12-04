# Lista de Tareas DevOps — Proyecto Final

**Electiva 1: Introducción a DevOps — ITLA**
**Autora:** Geisi Lisbeth Familia Montero — Matrícula 2025-1977 — Proyecto individual
**Repositorio:** `https://github.com/geisi-montero/practica-final-devops-itla`
**Sitio publicado (GitHub Pages):** `https://geisi-montero.github.io/practica-final-devops-itla/`
**Imagen Docker:** `ghcr.io/geisi-montero/practica-final-devops-itla:latest`

[![CI/CD](https://github.com/geisi-montero/practica-final-devops-itla/actions/workflows/ci.yml/badge.svg)](https://github.com/geisi-montero/practica-final-devops-itla/actions/workflows/ci.yml)

## 1. ¿Qué es este proyecto?

Una aplicación web simple (lista de tareas) cuyo objetivo real es demostrar un **pipeline DevOps completo y gratuito**: del `git push` a una imagen Docker publicada, con pruebas automáticas, análisis estático, monitoreo, logs y alertas.

| Capa | Tecnología |
|---|---|
| Frontend | HTML + CSS + JavaScript (`public/index.html`) |
| Backend | Node.js 20 + Express (`src/`) |
| Base de datos | SQLite (`better-sqlite3`), archivo persistente en `/data` |
| Pruebas | Jest + Supertest (unitarias e integración) |
| Análisis estático | ESLint 9 |
| Contenedores | Docker (multi-etapa) + Docker Compose |
| CI/CD | GitHub Actions |
| Registro de imágenes | GitHub Container Registry (`ghcr.io`) |
| Monitoreo | `/metrics`, Prometheus, Grafana |
| Logs centralizados | Logs JSON → Promtail → Loki → Grafana |
| Alertas | Reglas de Prometheus + endpoint `/alerts` + workflow de monitoreo |

## 2. Arquitectura

```
 Desarrollador ──git push──▶ GitHub ──▶ GitHub Actions
                                          │
                  ┌───────────────────────┼─────────────────────────┐
                  ▼                       ▼                         ▼
        1. Calidad                 2. Docker                  3. Pages
   ESLint · Jest (cobertura)   build · smoke test ·      publica public/
   · npm audit                 push a ghcr.io

 ┌──────────────────────── docker compose ────────────────────────┐
 │  app (Express+SQLite) ──/metrics/prometheus──▶ Prometheus ─┐    │
 │       │ logs JSON                                          ▼    │
 │       └──▶ Promtail ──▶ Loki ─────────────────────────▶ Grafana │
 └─────────────────────────────────────────────────────────────────┘
```

## 3. Inicio rápido

```bash
npm install
npm test            # pruebas + cobertura
npm run lint        # análisis estático
npm start           # http://localhost:3000
```

Con todo el stack (app + monitoreo + logs):

```bash
docker compose up -d --build
```

| Servicio | URL |
|---|---|
| Aplicación | http://localhost:3000 |
| Prometheus (métricas y alertas) | http://localhost:9090 |
| Grafana (dashboard y logs) | http://localhost:3001 |

Guía completa en [`docs/INSTALACION.md`](docs/INSTALACION.md).

## 4. API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio y de la base de datos (200 / 503) |
| GET | `/metrics` | Métricas en JSON |
| GET | `/metrics/prometheus` | Métricas en formato Prometheus |
| GET | `/alerts` | Alertas activas (`ok` / `alerta`) |
| GET | `/api/tareas` | Lista las tareas |
| POST | `/api/tareas` | Crea una tarea `{ "titulo": "..." }` (máx. 100 caracteres) |
| PATCH | `/api/tareas/:id` | Alterna completada |
| DELETE | `/api/tareas/:id` | Elimina la tarea (204) |

## 5. Documentación

- [`docs/INSTALACION.md`](docs/INSTALACION.md) — instalación y puesta en marcha paso a paso.
- [`docs/PIPELINE.md`](docs/PIPELINE.md) — cada etapa del pipeline explicada.
- [`docs/OPERACIONES.md`](docs/OPERACIONES.md) — manual de operaciones (monitoreo, alertas, incidentes, respaldo).
- [`docs/LECCIONES.md`](docs/LECCIONES.md) — desafíos, soluciones y lecciones aprendidas.
- [`docs/PRESENTACION.md`](docs/PRESENTACION.md) — guion de la demo en vivo y estructura de las diapositivas.

## 6. Estructura del repositorio

```
├── .github/workflows/   ci.yml (pipeline) · monitor.yml (monitoreo programado)
├── docs/                documentación
├── monitoring/          Prometheus, reglas de alerta, Promtail, Grafana
├── public/              frontend estático
├── scripts/             check-alerts.js
├── src/                 app.js · db.js · monitoreo.js · validacion.js · server.js
├── tests/               unit/ e integration/
├── Dockerfile · docker-compose.yml
└── eslint.config.js · package.json
```

## 7. Mejoras futuras

Despliegue a un servidor real (Render/Fly.io), Alertmanager con notificaciones por correo/Slack, autenticación de usuarios y pruebas end-to-end con Playwright.
