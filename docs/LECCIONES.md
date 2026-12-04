# Desafíos, soluciones y lecciones aprendidas

> Base con los puntos técnicos de este proyecto; ajusta las frases a tu propia experiencia antes de la presentación.

## Desafíos y soluciones
| Desafío | Solución |
|---|---|
| Pasar de datos en memoria a persistencia | Capa `db.js` con SQLite; en pruebas se usa `:memory:` y en producción un volumen Docker |
| La imagen Alpine necesita compilar `better-sqlite3` | Dockerfile multi-etapa: se compila en `deps` y la imagen final queda ligera |
| Probar que el contenedor realmente funciona | *Smoke test* en el pipeline que consulta `/health` |
| ghcr.io exige nombres en minúsculas | `docker/metadata-action` normaliza el nombre |
| Evitar que baje la calidad sin darnos cuenta | Umbral de cobertura en Jest y ESLint como paso obligatorio |
| Demostrar alertas sin esperar un fallo real | Endpoint `/debug/error` activable con `ENABLE_CHAOS` |

## Lecciones aprendidas
1. **Automatizar temprano:** un pipeline desde el primer commit evita el "en mi máquina funciona".
2. **Pruebas rápidas y confiables** dan confianza para cambiar código.
3. **`npm ci` y el lockfile** hacen las instalaciones reproducibles.
4. **Observabilidad:** logs estructurados (JSON) y métricas simples son suficientes para detectar problemas.
5. **Seguridad básica:** usuario no-root, permisos mínimos en Actions, auditoría de dependencias.
6. **Documentar mientras se construye** ahorra tiempo en la entrega.

## Qué haría distinto
- Añadir pruebas end-to-end y un entorno de *staging*.
- Enviar alertas por correo/Slack con Alertmanager.
- Desplegar la API en un servicio en la nube.
