const { createApp } = require('./app');
const { createDb } = require('./db');
const { log } = require('./monitoreo');

const PORT = process.env.PORT || 3000;
const db = createDb(process.env.DB_PATH || './data/tareas.db');
const server = createApp({ db }).listen(PORT, () => {
  log('info', { mensaje: `Servidor escuchando en http://localhost:${PORT}` });
});

// Cierre ordenado (docker stop envía SIGTERM).
function apagar(senal) {
  log('info', { mensaje: `Recibida ${senal}, cerrando...` });
  server.close(() => { db.close(); process.exit(0); });
}
process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));
