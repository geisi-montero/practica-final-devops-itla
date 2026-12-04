const { createDb, createRepo } = require('../../src/db');

describe('repositorio SQLite (unitaria)', () => {
  let repo;
  beforeEach(() => { repo = createRepo(createDb(':memory:')); });

  test('crea y lista tareas', () => {
    const t = repo.crear('Una tarea');
    expect(t).toEqual({ id: 1, titulo: 'Una tarea', completada: false });
    expect(repo.listar()).toHaveLength(1);
    expect(repo.contar()).toBe(1);
  });
  test('alterna completada y devuelve null si no existe', () => {
    repo.crear('X');
    expect(repo.alternar(1).completada).toBe(true);
    expect(repo.alternar(1).completada).toBe(false);
    expect(repo.alternar(99)).toBeNull();
  });
  test('elimina tareas', () => {
    repo.crear('X');
    expect(repo.eliminar(1)).toBe(true);
    expect(repo.eliminar(1)).toBe(false);
    expect(repo.contar()).toBe(0);
  });
});
