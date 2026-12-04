// Capa de persistencia con SQLite (better-sqlite3).
// Se usa ':memory:' en las pruebas y un archivo en disco en producción.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

function createDb(file = ':memory:') {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS tareas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      completada INTEGER NOT NULL DEFAULT 0,
      creada_en TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  return db;
}

function fila(r) {
  return r && { id: r.id, titulo: r.titulo, completada: Boolean(r.completada) };
}

function createRepo(db) {
  return {
    listar: () => db.prepare('SELECT id, titulo, completada FROM tareas ORDER BY id').all().map(fila),
    obtener: (id) => fila(db.prepare('SELECT id, titulo, completada FROM tareas WHERE id = ?').get(id)),
    crear(titulo) {
      const info = db.prepare('INSERT INTO tareas (titulo) VALUES (?)').run(titulo);
      return this.obtener(info.lastInsertRowid);
    },
    alternar(id) {
      const info = db.prepare('UPDATE tareas SET completada = 1 - completada WHERE id = ?').run(id);
      return info.changes ? this.obtener(id) : null;
    },
    eliminar: (id) => db.prepare('DELETE FROM tareas WHERE id = ?').run(id).changes > 0,
    contar: () => db.prepare('SELECT COUNT(*) AS n FROM tareas').get().n
  };
}

module.exports = { createDb, createRepo };
