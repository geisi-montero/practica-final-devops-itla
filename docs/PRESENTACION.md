# Guion de presentación y demo en vivo (≈ 10–12 min)

## Estructura de diapositivas (8–9)
1. **Portada:** título, nombre y matrícula (Geisi Lisbeth Familia Montero, 2025-1977), materia, fecha.
2. **Problema y objetivo:** por qué un pipeline DevOps (entregas rápidas y seguras).
3. **Arquitectura:** el diagrama del README.
4. **La aplicación:** Express + SQLite + frontend; captura de pantalla.
5. **El pipeline:** las 3 etapas (calidad → docker → pages).
6. **Pruebas y calidad:** 28 pruebas, cobertura ~98 %, ESLint, `npm audit`.
7. **Monitoreo y alertas:** Prometheus, Grafana, Loki, reglas de alerta.
8. **Desafíos y lecciones aprendidas** (tabla de `LECCIONES.md`).
9. **Conclusiones y preguntas.**

## Demo en vivo (orden recomendado)
1. **Repo en GitHub:** mostrar estructura, README y la pestaña *Actions* en verde.
2. **App local:** `docker compose up -d` → http://localhost:3000 → crear, completar y borrar tareas.
3. **Pipeline rojo → verde:**
   - Rama `demo-rojo`, romper una prueba, abrir PR → rojo.
   - Corregir, push → verde, merge a `main`.
4. **Artefactos:** mostrar la imagen en *Packages* (ghcr.io) y la página en GitHub Pages.
5. **Monitoreo:** abrir Grafana (dashboard) y generar tráfico.
6. **Alerta en vivo:** `curl http://localhost:3000/debug/error` → mostrar `/alerts` y Prometheus → *Firing*.
7. **Logs:** Grafana → Explore → Loki → `{job="tareas-app"} | json | nivel="error"`.

## Preparación el día anterior
- [ ] Docker Desktop abierto y `docker compose up -d --build` probado.
- [ ] Pipeline en verde en `main`.
- [ ] Rama `demo-rojo` lista (o saber hacerla en 1 minuto).
- [ ] Pestañas abiertas: GitHub Actions, Packages, Pages, Grafana, Prometheus.
- [ ] Plan B: capturas de pantalla / video corto por si falla internet.

## Preguntas probables
- **¿Qué diferencia hay entre CI y CD?** CI valida cada cambio automáticamente; CD lo entrega/despliega.
- **¿Por qué Docker?** Mismo entorno en desarrollo, CI y producción.
- **¿Por qué multi-etapa?** Imagen final más pequeña y segura.
- **¿Qué pasa si una prueba falla?** El pipeline se detiene y no se publica nada.
- **¿Cómo se monitorea la app?** Métricas (Prometheus), logs (Loki) y alertas (reglas + `/alerts`).
- **¿Qué mejorarían?** Alertmanager, staging, despliegue en la nube, pruebas E2E.
