import { randomBytes } from 'node:crypto';
import usuariosRepository from '../repositories/usuarios.repository.js';
import invitacionesRepository from '../repositories/invitaciones.repository.js';
import recuperacionRepository from '../repositories/recuperacion.repository.js';
import { cifrarContrasena, verificarContrasena } from '../utils/cifrado.js';
import { ErrorApi } from '../utils/errores.js';
import {
  normalizarCorreo, validarRegistro, validarPerfil, validarContrasena, hayErrores
} from '../utils/validaciones.js';

// HU-1 — Reglas de negocio de cuentas. No accede a la base de datos
// directamente: todo pasa por los repositorios.

export const MAX_INTENTOS = 5;
const MINUTOS_BLOQUEO = 5;
const MINUTOS_VIGENCIA_ENLACE = 30;

// Formato que espera el front: sin contraseña y con lineasInteres = [ejeId, ...]
export function aFormatoPublico(usuario) {
  if (!usuario) return null;
  const datos = usuario.toJSON ? usuario.toJSON() : { ...usuario };
  datos.lineasInteres = (datos.lineas || []).map((l) => l.ejeId);
  delete datos.lineas;
  delete datos.contrasena;
  delete datos.intentosFallidos;
  delete datos.bloqueadoHasta;
  return datos;
}

const texto = (valor) => String(valor ?? '').trim();

// El id llega como texto en la URL (/usuarios/:id): se valida que sea un número.
function aId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0)
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la cuenta.');
  return id;
}

function datosNuevoUsuario(datos, rol, correo) {
  return {
    nombres: texto(datos.nombres),
    apellidos: texto(datos.apellidos),
    correo,
    contrasena: cifrarContrasena(datos.contrasena),
    institucion: texto(datos.institucion),
    carrera: texto(datos.carrera),
    codigoAlumno: texto(datos.codigoAlumno),
    rol,
    estado: 'activo'
  };
}

// ---------- Registro ----------

const existeCorreo = async (correo) => {
  const usuario = await usuariosRepository.findByCorreo(normalizarCorreo(correo));
  return { existe: Boolean(usuario) };
}

const registrar = async (datos = {}) => {
  const errores = validarRegistro(datos);
  if (hayErrores(errores))
    throw new ErrorApi(400, 'DATOS_INVALIDOS', 'Revise los datos ingresados.', { errores });

  const correo = normalizarCorreo(datos.correo);
  if (await usuariosRepository.findByCorreo(correo))
    throw new ErrorApi(409, 'CORREO_DUPLICADO', 'Ya existe una cuenta con este correo.');

  const creado = await usuariosRepository.create(datosNuevoUsuario(datos, datos.rol, correo));
  if (!creado) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo crear la cuenta.');
  return aFormatoPublico(await usuariosRepository.findOne(creado.id));
}

// ---------- Invitaciones del comité ----------

const validarInvitacion = async (codigo) => {
  const invitacion = await invitacionesRepository.findByCodigo(texto(codigo).toUpperCase());
  if (!invitacion)
    throw new ErrorApi(404, 'INVITACION_INVALIDA', 'El código de invitación no existe.');
  if (invitacion.usada)
    throw new ErrorApi(409, 'INVITACION_USADA', 'Esta invitación ya fue utilizada.');
  if (new Date(`${invitacion.fechaVencimiento}T23:59:59`) < new Date())
    throw new ErrorApi(410, 'INVITACION_VENCIDA', 'Esta invitación está vencida. Solicite una nueva al comité.');
  return invitacion;
}

const registrarComite = async (codigo, datos = {}) => {
  const invitacion = await validarInvitacion(codigo);

  const errores = validarRegistro(datos, { esComite: true });
  if (hayErrores(errores))
    throw new ErrorApi(400, 'DATOS_INVALIDOS', 'Revise los datos ingresados.', { errores });

  if (await usuariosRepository.findByCorreo(invitacion.correo))
    throw new ErrorApi(409, 'CORREO_DUPLICADO', 'Ya existe una cuenta con este correo.');

  // El correo sale de la invitación, no de lo que envía el formulario.
  const nuevo = await usuariosRepository.createComite(
    datosNuevoUsuario(datos, 'comite', invitacion.correo),
    invitacion.id
  );
  if (!nuevo) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo crear la cuenta.');
  return aFormatoPublico(nuevo);
}

// ---------- Inicio de sesión ----------

const login = async ({ correo, contrasena } = {}) => {
  if (!texto(correo) || !contrasena)
    throw new ErrorApi(400, 'DATOS_INVALIDOS', 'Ingrese su correo y su contraseña.');

  const usuario = await usuariosRepository.findByCorreo(normalizarCorreo(correo), { conContrasena: true });

  // Mismo mensaje exista o no el correo (no revela qué cuentas existen).
  if (!usuario)
    throw new ErrorApi(401, 'CREDENCIALES', 'El correo o la contraseña no son correctos.');

  if (usuario.bloqueadoHasta && new Date(usuario.bloqueadoHasta) > new Date())
    throw new ErrorApi(429, 'BLOQUEO_TEMPORAL',
      `Superó el número de intentos. Intente nuevamente en ${MINUTOS_BLOQUEO} minutos.`);

  if (!verificarContrasena(contrasena, usuario.contrasena)) {
    const fallidos = usuario.intentosFallidos + 1;
    const restantes = MAX_INTENTOS - fallidos;
    await usuariosRepository.update(
      restantes <= 0
        ? { intentosFallidos: 0, bloqueadoHasta: new Date(Date.now() + MINUTOS_BLOQUEO * 60000) }
        : { intentosFallidos: fallidos, bloqueadoHasta: null },
      usuario.id
    );
    throw new ErrorApi(401, 'CREDENCIALES', 'El correo o la contraseña no son correctos.',
      { restantes: Math.max(restantes, 0) });
  }

  if (usuario.estado === 'bloqueado')
    throw new ErrorApi(403, 'CUENTA_BLOQUEADA',
      'Su cuenta está bloqueada. Escriba al comité organizador para más información.');

  await usuariosRepository.update({ intentosFallidos: 0, bloqueadoHasta: null }, usuario.id);
  return aFormatoPublico(usuario);
}

// ---------- Mi cuenta ----------

const obtenerCuenta = async (idUrl) => {
  const id = aId(idUrl);
  const usuario = await usuariosRepository.findOne(id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la cuenta.');
  return aFormatoPublico(usuario);
}

const listar = async (filtros) => {
  const usuarios = await usuariosRepository.findAll(filtros);
  if (!usuarios) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener los usuarios.');
  return usuarios.map(aFormatoPublico);
}

const actualizarCuenta = async (idUrl, cambios = {}) => {
  const id = aId(idUrl);
  const errores = validarPerfil(cambios);
  if (hayErrores(errores))
    throw new ErrorApi(400, 'DATOS_INVALIDOS', 'Revise los datos ingresados.', { errores });

  const actual = await usuariosRepository.findOne(id);
  if (!actual) throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la cuenta.');

  // Solo los revisores (o "ambos") tienen líneas de interés.
  const tieneLineas = ['revisor', 'ambos'].includes(actual.rol);
  const actualizado = await usuariosRepository.updatePerfil(
    id,
    {
      nombres: texto(cambios.nombres),
      apellidos: texto(cambios.apellidos),
      institucion: texto(cambios.institucion)
    },
    tieneLineas ? cambios.lineasInteres : undefined
  );
  if (!actualizado) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo actualizar la cuenta.');
  return aFormatoPublico(actualizado);
}

const cambiarContrasena = async (idUrl, { actual, nueva } = {}) => {
  const id = aId(idUrl);
  const usuario = await usuariosRepository.findConContrasena(id);
  if (!usuario) throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la cuenta.');
  if (!actual || !verificarContrasena(actual, usuario.contrasena))
    throw new ErrorApi(400, 'CONTRASENA_ACTUAL', 'La contraseña actual no es correcta.');

  const error = validarContrasena(nueva);
  if (error) throw new ErrorApi(400, 'DATOS_INVALIDOS', error, { errores: { nueva: error } });

  await usuariosRepository.update({ contrasena: cifrarContrasena(nueva) }, id);
  return { success: true, message: 'Contraseña actualizada.' };
}

// ---------- Recuperación de contraseña ----------
// No se envían correos reales (fuera del alcance): se devuelve el enlace
// para la simulación. La respuesta es la misma exista o no el correo.

const solicitarRecuperacion = async ({ correo } = {}) => {
  const buscado = normalizarCorreo(correo);
  if (!buscado) throw new ErrorApi(400, 'DATOS_INVALIDOS', 'El correo es obligatorio.');

  const token = randomBytes(16).toString('hex');
  const usuario = await usuariosRepository.findByCorreo(buscado);
  if (usuario) {
    await recuperacionRepository.create({
      token,
      usuarioId: usuario.id,
      vence: new Date(Date.now() + MINUTOS_VIGENCIA_ENLACE * 60000)
    });
  }
  return { correo: buscado, enlace: `/recuperar-contrasena/${token}` };
}

const obtenerTokenVigente = async (token) => {
  const registro = await recuperacionRepository.findByToken(texto(token));
  if (!registro || new Date(registro.vence) < new Date())
    throw new ErrorApi(404, 'ENLACE_INVALIDO', 'El enlace de recuperación no es válido o ya venció.');
  return registro;
}

const verificarToken = async (token) => {
  const registro = await obtenerTokenVigente(token);
  return { correo: registro.usuario.correo };
}

const restablecerContrasena = async (token, { contrasena } = {}) => {
  const registro = await obtenerTokenVigente(token);
  const error = validarContrasena(contrasena);
  if (error) throw new ErrorApi(400, 'DATOS_INVALIDOS', error, { errores: { contrasena: error } });

  const ok = await recuperacionRepository.restablecer(registro.id, registro.usuarioId, cifrarContrasena(contrasena));
  if (!ok) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo cambiar la contraseña.');
  return { success: true, message: 'Contraseña restablecida.' };
}

const service = {
  existeCorreo, registrar, validarInvitacion, registrarComite, login,
  obtenerCuenta, listar, actualizarCuenta, cambiarContrasena,
  solicitarRecuperacion, verificarToken, restablecerContrasena
}

export default service;
