# Guía de instalación

## Requisitos
- **Git**, **Node.js 20+** y una cuenta de **GitHub** (repositorio **público**, así Actions y ghcr.io son gratis).
- **Docker Desktop** (para probar el contenedor y el stack de monitoreo).

## A. Ejecutar localmente (sin Docker)
```bash
git clone https://github.com/geisi-montero/practica-final-devops-itla.git
cd practica-final-devops-itla
npm install
npm test
npm run lint
npm start
```
Abre http://localhost:3000. La base de datos se crea sola en `./data/tareas.db`.

> Windows: better-sqlite3 trae binarios precompilados; si `npm install` fallara, instala Node 20 LTS.

## B. Ejecutar con Docker
```bash
docker build -t tareas-devops .
docker run -d -p 3000:3000 -v tareas-data:/data --name tareas tareas-devops
curl http://localhost:3000/health
```
El volumen `tareas-data` mantiene las tareas aunque borres el contenedor.

## C. Stack completo (app + monitoreo + logs)
```bash
docker compose up -d --build
docker compose ps
```
- App: http://localhost:3000
- Prometheus: http://localhost:9090 (pestaña **Alerts**)
- Grafana: http://localhost:3001 → dashboard **Tareas DevOps — Monitoreo** (entra sin contraseña)

Para detener todo: `docker compose down` (añade `-v` para borrar los datos).

## D. Publicar el proyecto en GitHub y activar el pipeline
1. Crea un repositorio **público** vacío en GitHub (sin README).
2. Desde la carpeta del proyecto:
   ```bash
   git init
   git add .
   git commit -m "Proyecto final DevOps"
   git branch -M main
   git remote add origin https://github.com/geisi-montero/practica-final-devops-itla.git
   git push -u origin main
   ```
3. **Settings → Pages → Source: GitHub Actions**.
4. **Settings → Actions → General → Workflow permissions → Read and write permissions** (necesario para publicar en ghcr.io).
5. Abre la pestaña **Actions** y espera el pipeline en verde.
6. La imagen aparece en tu perfil de GitHub → **Packages**. Para que sea pública: Package → *Package settings* → *Change visibility* → Public.

## E. Verificación rápida
```bash
node scripts/check-alerts.js http://localhost:3000   # "OK: servicio sano y sin alertas activas"
```

## Problemas comunes
| Síntoma | Solución |
|---|---|
| `EADDRINUSE: 3000` | Otro proceso usa el puerto: `PORT=3100 npm start` |
| El push a ghcr.io da 403 | Revisa el paso D.4 (permisos de escritura) |
| Pages muestra 404 | Revisa el paso D.3 y que el job *Despliegue a GitHub Pages* haya terminado |
| Grafana sin logs | Espera ~30 s y genera tráfico en la app; verifica `docker compose logs promtail` |
