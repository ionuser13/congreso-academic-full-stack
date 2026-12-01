// HU-1 — Las mismas reglas del front se repiten en el servidor:
// nunca se confía en lo que valida el navegador.

export const ROLES_PARTICIPANTE = ['autor', 'revisor', 'ambos'];

const DOMINIO_ULIMA = /^[^\s@]+@(aloe\.)?ulima\.edu\.pe$/i;
const DOMINIO_ACADEMICO = /^[^\s@]+@[^\s@]+\.edu(\.pe)?$/i;

export const normalizarCorreo = (correo) => String(correo || '').trim().toLowerCase();
const texto = (valor) => String(valor ?? '').trim();

export function validarContrasena(valor) {
  if (!valor) return 'La contraseña es obligatoria.';
  const valida = valor.length >= 8 && /[A-ZÁÉÍÓÚÑ]/.test(valor) && /[0-9]/.test(valor);
  return valida ? '' : 'Mínimo 8 caracteres, con una mayúscula y un número.';
}

export function validarCorreoInstitucional(correo, institucion) {
  const valor = texto(correo);
  if (!valor) return 'El correo es obligatorio.';
  if (institucion === 'Universidad de Lima' && !DOMINIO_ULIMA.test(valor))
    return 'Use un correo institucional válido (@aloe.ulima.edu.pe).';
  if (!DOMINIO_ACADEMICO.test(valor))
    return 'Use el correo institucional de su universidad.';
  return '';
}

// Devuelve un objeto { campo: mensaje } con los errores encontrados.
export function validarRegistro(datos, { esComite = false } = {}) {
  const errores = {};
  if (!texto(datos.nombres)) errores.nombres = 'Los nombres son obligatorios.';
  if (!texto(datos.apellidos)) errores.apellidos = 'Los apellidos son obligatorios.';
  if (!texto(datos.institucion)) errores.institucion = 'La institución es obligatoria.';

  if (!esComite) {
    const errorCorreo = validarCorreoInstitucional(datos.correo, datos.institucion);
    if (errorCorreo) errores.correo = errorCorreo;
    if (!ROLES_PARTICIPANTE.includes(datos.rol))
      errores.rol = 'Indique si participará como autor, revisor o ambos.';
  }

  const errorContrasena = validarContrasena(datos.contrasena);
  if (errorContrasena) errores.contrasena = errorContrasena;
  return errores;
}

export function validarPerfil(datos) {
  const errores = {};
  if (!texto(datos.nombres)) errores.nombres = 'Los nombres son obligatorios.';
  if (!texto(datos.apellidos)) errores.apellidos = 'Los apellidos son obligatorios.';
  if (!texto(datos.institucion)) errores.institucion = 'La institución es obligatoria.';
  if (datos.lineasInteres !== undefined &&
      (!Array.isArray(datos.lineasInteres) || !datos.lineasInteres.every(Number.isInteger)))
    errores.lineasInteres = 'Las líneas de interés deben ser una lista de ejes.';
  return errores;
}

export const hayErrores = (errores) => Object.keys(errores).length > 0;
