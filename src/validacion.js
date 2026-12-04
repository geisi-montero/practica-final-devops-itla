// Reglas de validación puras (fáciles de probar con pruebas unitarias).
const MAX_TITULO = 100;

function validarTitulo(valor) {
  if (typeof valor !== 'string') return { ok: false, error: 'El título es obligatorio' };
  const titulo = valor.trim();
  if (!titulo) return { ok: false, error: 'El título es obligatorio' };
  if (titulo.length > MAX_TITULO) {
    return { ok: false, error: `El título no puede superar ${MAX_TITULO} caracteres` };
  }
  return { ok: true, titulo };
}

function validarId(valor) {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = { validarTitulo, validarId, MAX_TITULO };
