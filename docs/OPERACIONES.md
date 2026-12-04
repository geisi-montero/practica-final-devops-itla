# Manual de operaciones

## 1. Servicios y puertos
| Servicio | Puerto | Función |
|---|---|---|
| app | 3000 | API + frontend |
| prometheus | 9090 | Recolecta métricas y evalúa alertas |
| grafana | 3001 | Dashboards y consulta de logs |
| loki | 3100 | Almacén de logs |

## 2. Arranque, parada y reinicio
```bash
docker compose up -d --build   # iniciar
docker compose ps              # estado
docker compose restart app     # reiniciar solo la app
docker compose down            # detener (conserva datos)
docker compose down -v         # detener y borrar datos
```

## 3. Verificar salud
- `GET /health` → `{"estado":"ok"}` (200) o 503 si la base de datos falla.
- El contenedor tiene `HEALTHCHECK`: `docker ps` muestra `healthy`/`unhealthy`.
- `node scripts/check-alerts.js http://localhost:3000` devuelve código 1 si hay alertas.

## 4. Métricas
| Métrica | Significado |
|---|---|
| `app_solicitudes_total` | Solicitudes HTTP atendidas |
| `app_errores_total{clase="5xx"}` | Errores del servidor |
| `app_errores_total{clase="4xx"}` | Errores del cliente (validaciones, 404) |
| `app_latencia_promedio_ms` | Latencia promedio |
| `app_tareas` | Tareas en la base de datos |
| `app_segundos_activo` | Tiempo desde el arranque |

## 5. Logs centralizados
La app escribe **una línea JSON por solicitud** en stdout:
```json
{"ts":"2026-12-04T15:00:00.000Z","nivel":"info","metodo":"GET","ruta":"/api/tareas","estado":200,"ms":2}
```
Promtail los recoge de Docker y los envía a Loki. En Grafana → *Explore* → Loki:
- Todos los logs: `{job="tareas-app"}`
- Solo errores: `{job="tareas-app"} | json | nivel="error"`
- Rutas lentas: `{job="tareas-app"} | json | ms > 100`

Sin Docker Compose: `docker logs -f tareas`.

## 6. Alertas
| Alerta | Condición | Severidad | Acción |
|---|---|---|---|
| `AppCaida` | Prometheus no alcanza la app 30 s | Crítica | Ver §7.1 |
| `ErroresServidor` | Hubo errores 5xx en el último minuto | Crítica | Ver §7.2 |
| `LatenciaAlta` | Latencia promedio > 500 ms por 1 min | Advertencia | Ver §7.3 |
| Monitoreo (GitHub) | La página publicada no devuelve 200 | Crítica | Revisar el job *Despliegue* en Actions |

Se ven en Prometheus → **Alerts** y en `GET /alerts`.

### Demostrar una alerta en vivo
Con `docker compose` (trae `ENABLE_CHAOS=true`):
```bash
curl http://localhost:3000/debug/error   # provoca un 500
curl http://localhost:3000/alerts        # estado: "alerta"
```
En ~15 s `ErroresServidor` pasa a *Firing* en http://localhost:9090/alerts.
> `ENABLE_CHAOS` solo debe usarse en demos, nunca en producción.

## 7. Respuesta a incidentes
1. **App caída:** `docker compose ps` → `docker compose logs app --tail 100` → `docker compose restart app`.
2. **Errores 5xx:** buscar en Loki `nivel="error"`, leer el `mensaje`, corregir y publicar un fix por Pull Request.
3. **Latencia alta:** revisar `ms` en los logs; verificar CPU con `docker stats`.
4. **Despliegue roto:** en Actions, abrir el run fallido; para volver atrás usar `git revert <commit>` y hacer push.

## 8. Respaldo y restauración de la base de datos
```bash
# Respaldo
docker run --rm -v tareas-data:/data -v "$PWD":/backup alpine cp /data/tareas.db /backup/tareas-backup.db
# Restauración
docker run --rm -v tareas-data:/data -v "$PWD":/backup alpine cp /backup/tareas-backup.db /data/tareas.db
```
(Con `docker compose` el volumen se llama `<carpeta>_app-data`; verifícalo con `docker volume ls`.)

## 9. Actualizar a una nueva versión
Se publica automáticamente en `ghcr.io/geisi-montero/practica-final-devops-itla:latest`:
```bash
docker pull ghcr.io/geisi-montero/practica-final-devops-itla:latest
docker stop tareas && docker rm tareas
docker run -d -p 3000:3000 -v tareas-data:/data --name tareas ghcr.io/geisi-montero/practica-final-devops-itla:latest
```
