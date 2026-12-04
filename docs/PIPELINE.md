# Documentación del pipeline

Archivo: `.github/workflows/ci.yml`. Se ejecuta en **cada push y pull request a `main`** (y manualmente con *Run workflow*).

```
push/PR ─▶ [1] calidad ─┬─▶ [2] docker ──(solo main)──▶ ghcr.io
                        └─▶ [3] deploy-pages ──(solo main)──▶ GitHub Pages
```

## Etapa 1 — `calidad`
| Paso | Comando | Qué garantiza |
|---|---|---|
| Instalar | `npm ci` | Instalación reproducible desde `package-lock.json` |
| Análisis estático | `npm run lint` (ESLint) | Detecta errores y malas prácticas sin ejecutar el código |
| Pruebas | `npm test` (Jest) | 28 pruebas unitarias y de integración; **falla si la cobertura baja de 85 %/75 %** |
| Auditoría | `npm audit --audit-level=high --omit=dev` | Bloquea dependencias con vulnerabilidades altas |
| Artefacto | `upload-artifact` | Guarda el reporte de cobertura 14 días |

## Etapa 2 — `docker` (necesita `calidad`)
1. **Metadatos:** `docker/metadata-action` genera el nombre en minúsculas (`ghcr.io/geisi-montero/practica-final-devops-itla`) y los tags `sha-xxxxxxx` y `latest`.
2. **Build:** construye la imagen multi-etapa (compila `better-sqlite3` en la etapa `deps` y la imagen final queda ligera y con usuario no-root).
3. **Smoke test:** levanta el contenedor y consulta `/health` hasta 15 veces. Si no responde, el pipeline falla y muestra los logs.
4. **Publicación:** solo en push a `main`, inicia sesión con `GITHUB_TOKEN` y sube la imagen a **ghcr.io**.

## Etapa 3 — `deploy-pages` (necesita `calidad`)
Publica la carpeta `public/` en GitHub Pages solo en push a `main`. Es el **despliegue automatizado** del frontend.

## Workflow de monitoreo — `monitor.yml`
Cada 30 minutos comprueba que la página publicada responde HTTP 200. Si no, falla y GitHub notifica por correo: es una **alerta simple** externa a la app.

## Buenas prácticas aplicadas
- Permisos mínimos por job (`permissions`), con `packages: write` solo donde se necesita.
- `concurrency` cancela ejecuciones obsoletas de la misma rama.
- Caché de npm (`cache: npm`) para acelerar.
- Contenedor como usuario `node`, con `HEALTHCHECK` y volumen para datos.
- Sin secretos en el repositorio: se usa el `GITHUB_TOKEN` automático.

## Cómo demostrar "rojo → verde" (para la presentación)
1. Crea una rama `demo-rojo`, rompe una prueba (cambia un `expect`) y súbela: abre un Pull Request.
2. El pipeline se pone **rojo** en la etapa *calidad* y las etapas siguientes no corren.
3. Corrige la prueba, haz push: pasa a **verde**.
4. Haz merge a `main`: se publican la imagen y la página.
