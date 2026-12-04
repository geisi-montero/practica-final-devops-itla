const { validarTitulo, validarId, MAX_TITULO } = require('../../src/validacion');

describe('validarTitulo (unitaria)', () => {
  test('acepta un título válido y lo recorta', () => {
    expect(validarTitulo('  Hacer pipeline  ')).toEqual({ ok: true, titulo: 'Hacer pipeline' });
  });
  test('rechaza vacío, espacios y tipos no string', () => {
    expect(validarTitulo('').ok).toBe(false);
    expect(validarTitulo('   ').ok).toBe(false);
    expect(validarTitulo(undefined).ok).toBe(false);
    expect(validarTitulo(123).ok).toBe(false);
  });
  test('rechaza títulos demasiado largos', () => {
    const r = validarTitulo('a'.repeat(MAX_TITULO + 1));
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/superar/);
  });
  test('acepta el largo máximo exacto', () => {
    expect(validarTitulo('a'.repeat(MAX_TITULO)).ok).toBe(true);
  });
});

describe('validarId (unitaria)', () => {
  test('devuelve el número para ids válidos', () => {
    expect(validarId('5')).toBe(5);
  });
  test('devuelve null para ids inválidos', () => {
    expect(validarId('abc')).toBeNull();
    expect(validarId('0')).toBeNull();
    expect(validarId('-3')).toBeNull();
    expect(validarId('1.5')).toBeNull();
  });
});
