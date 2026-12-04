// src/utils/validacionTrabajos.js
export const maxResumen = 1500;
export const minPalabras = 3;
export const maxPalabras = 8;
const maxTitulo = 300;

export const norm = (c) => String(c ?? '').trim().toLowerCase();
const esUrlHttps = (v = '') => {
  try {
    const u = new URL(String(v).trim());
    return u.protocol === 'https:' && u.hostname.includes('.');
  } catch { return false; }
};
const esCorreo = (v = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
const aEntero = (v) => (v === '' || v == null ? null : Number(v));

/* Deja solo los campos permitidos y solo los que vienen en el body (PATCH parcial). */
export function limpiarDatos(cuerpo = {}) {
  const o = {};
  if ('titulo' in cuerpo) o.titulo = String(cuerpo.titulo ?? '').trim();
  if ('tipoId' in cuerpo) o.tipoId = aEntero(cuerpo.tipoId);
  if ('ejeId' in cuerpo) o.ejeId = aEntero(cuerpo.ejeId);
  if ('resumen' in cuerpo) o.resumen = String(cuerpo.resumen ?? '').trim();
  if ('enlaceDocumento' in cuerpo) o.enlaceDocumento = String(cuerpo.enlaceDocumento ?? '').trim();
  if ('palabrasClave' in cuerpo) {
    const vistas = new Set();
    o.palabrasClave = (Array.isArray(cuerpo.palabrasClave) ? cuerpo.palabrasClave : [])
      .map((p) => String(p).trim())
      .filter((p) => p && !vistas.has(p.toLowerCase()) && vistas.add(p.toLowerCase()));
  }
  return o;
}

/** Validación para guardar borrador. cat = { tipoIds:Set, ejeIds:Set } */
export function validarParcial(d, cat, { exigirTitulo = false } = {}) {
  const e = {};
  if (exigirTitulo || 'titulo' in d) {
    if (!d.titulo) e.titulo = 'Ingrese al menos el título para guardar el borrador.';
    else if (d.titulo.length > maxTitulo) e.titulo = `El título no puede superar ${maxTitulo} caracteres.`;
  }
  if ('tipoId' in d && d.tipoId !== null && !cat.tipoIds.has(d.tipoId)) e.tipoId = 'El tipo de trabajo no es válido.';
  if ('ejeId' in d && d.ejeId !== null && !cat.ejeIds.has(d.ejeId)) e.ejeId = 'El eje temático no es válido.';
  if ('resumen' in d && d.resumen.length > maxResumen) {
    e.resumen = `El resumen supera el máximo permitido. Reduzca ${d.resumen.length - maxResumen} caracteres.`;
  }
  if ('palabrasClave' in d && d.palabrasClave.length > maxPalabras) {
    e.palabrasClave = `Máximo ${maxPalabras} palabras clave.`;
  }
  if ('enlaceDocumento' in d && d.enlaceDocumento && !esUrlHttps(d.enlaceDocumento)) {
    e.enlaceDocumento = 'Ingrese una URL completa que empiece con https://';
  }
  return e;
}

/** Validación para enviar o editar un trabajo ya enviado. t = trabajo plano con coautores. */
export function validarCompleto(t, tipo, cat) {
  const e = {};
  if (!t.titulo?.trim()) e.titulo = 'Ingrese el título del trabajo.';
  if (!t.tipoId || !cat.tipoIds.has(t.tipoId)) e.tipoId = 'Debe elegir un tipo de trabajo.';
  if (!t.ejeId || !cat.ejeIds.has(t.ejeId)) e.ejeId = 'Debe elegir un eje temático.';
  if (!t.resumen?.trim()) e.resumen = 'Ingrese el resumen.';
  else if (t.resumen.length > maxResumen) e.resumen = 'El resumen supera el máximo permitido.';
  if ((t.palabrasClave || []).length < minPalabras) e.palabrasClave = `Agregue al menos ${minPalabras} palabras clave.`;
  if (!esUrlHttps(t.enlaceDocumento)) e.enlaceDocumento = 'Ingrese una URL completa que empiece con https://';
  if (!t.correspondenciaConfirmada) e.correspondencia = 'Falta confirmar al autor de correspondencia.';
  if (tipo) {
    const max = tipo.admiteCoautores ? tipo.maxCoautores : 0;
    if ((t.coautores || []).length > max) e.coautores = `El tipo "${tipo.nombre}" admite como máximo ${max} coautores.`;
  }
  return e;
}

/** lista: [{ nombre, correo (minúsculas), institucion }] */
export function validarCoautores(lista, correspondencia, correoPrincipal, tipo) {
  const e = {};
  const max = tipo.admiteCoautores ? tipo.maxCoautores : 0;
  if (lista.length > max) {
    e.coautores = max === 0 ? 'Este tipo de trabajo no admite coautores.' : `Este tipo de trabajo admite hasta ${max} coautores.`;
  }
  const vistos = new Set([norm(correoPrincipal)]);
  lista.forEach((c, i) => {
    const p = `coautores.${i}`;
    if (!c.nombre) e[`${p}.nombre`] = 'Ingrese el nombre completo.';
    if (!c.correo) e[`${p}.correo`] = 'Ingrese el correo.';
    else if (!esCorreo(c.correo)) e[`${p}.correo`] = 'Ingrese un correo válido.';
    else if (vistos.has(c.correo)) e[`${p}.correo`] = 'Este correo ya figura entre los coautores del trabajo.';
    if (c.correo) vistos.add(c.correo);
    if (!c.institucion) e[`${p}.institucion`] = 'Ingrese la institución.';
  });
  if (!vistos.has(norm(correspondencia))) {
    e.correspondencia = 'El autor de correspondencia debe ser uno de los autores del trabajo.';
  }
  return e;
}