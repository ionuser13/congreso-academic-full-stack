import * as repo from '../repositories/trabajos.repository.js';
import { obtenerEdicionActual } from '../repositories/edicion.repository.js';
import { seguimientosPorTrabajo, dictamenDe } from '../repositories/seguimientoRevisiones.repository.js';  
import { etapas } from '../utils/constantesTrabajos.js';
import { ErrorApi } from '../utils/errores.js';
import { norm, limpiarDatos, validarParcial, validarCompleto, validarCoautores } from '../utils/validacionTrabajos.js';
import { estadoVisible } from '../utils/estadoTrabajo.js';
import { trabajoDTO, catalogosDTO } from '../utils/trabajoDto.js';



async function cargarContexto() {
  const ctx = await obtenerEdicionActual();
  return {
    ...ctx,
    cat: { tipoIds: new Set(ctx.tipos.map((t) => t.id)), ejeIds: new Set(ctx.ejes.map((e) => e.id)) },
  };
}

const exigirAbierta = (ctx) => {
  if (ctx.edicion.estado !== etapas.abierta) {
    throw new ErrorApi(409, 'RECEPCION_CERRADA', 'La recepción ya cerró: el trabajo no admite cambios.');
  }
};

const esPrincipal = (t, u) => t.autorPrincipalId === u.id;
const esCoautor = (t, u) => (t.coautores || []).some((c) => norm(c.correo) === norm(u.correo));

/** Ver: principal o coautor. Si no, 404 (no se revela que el trabajo existe). */
async function cargarVisible(codigo, usuario) {
  const t = await repo.buscarPorCodigo(codigo);
  if (!t || !(esPrincipal(t, usuario) || esCoautor(t, usuario))) {
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'El trabajo no existe o no tiene permiso para verlo.');
  }
  return t;
}

async function cargarEditable(codigo, usuario, ctx) {
  exigirAbierta(ctx);
  const t = await cargarVisible(codigo, usuario);
  if (!esPrincipal(t, usuario)) {
    throw new ErrorApi(403, 'SOLO_AUTOR_PRINCIPAL', 'Solo el autor principal puede modificar el trabajo.');
  }
  return t;
}

async function armarDetalle(t, usuario, ctx) {
  const etapa = ctx.edicion.estado;
  const seg = (await seguimientosPorTrabajo([t.id], etapa)).get(t.id) || null;
  const dic = await dictamenDe(t.id, etapa);
  return {
    trabajo: trabajoDTO(t),
    visible: estadoVisible(t, etapa, dic, seg),
    seguimiento: seg,
    dictamen: dic,
    permisos: { puedeEditar: etapa === etapas.abierta && esPrincipal(t, usuario) },
  };
}

// casos de uso
export async function obtenerCatalogos() {
  return catalogosDTO(await cargarContexto());
}

export async function listarMisTrabajos(usuario) {
  const ctx = await cargarContexto();
  const etapa = ctx.edicion.estado;
  const ts = await repo.listarDeUsuario({ edicionId: ctx.edicion.id, usuarioId: usuario.id, correo: usuario.correo });
  const segs = await seguimientosPorTrabajo(ts.map((t) => t.id), etapa);
  return Promise.all(
    ts.map(async (t) => {
      const dic = await dictamenDe(t.id, etapa);
      return {
        ...trabajoDTO(t),
        visible: estadoVisible(t, etapa, dic, segs.get(t.id) || null),
        dictamen: dic ? { decision: dic.decision, publicadoEn: dic.publicadoEn } : null, // solo lo mínimo para la tarjeta
      };
    }),
  );
}

export async function obtenerDetalle(codigo, usuario) {
  const ctx = await cargarContexto();
  return armarDetalle(await cargarVisible(codigo, usuario), usuario, ctx);
}

export async function crearBorrador(usuario, cuerpo = {}) {
  const ctx = await cargarContexto();
  exigirAbierta(ctx);

  const datos = limpiarDatos(cuerpo);
  const campos = validarParcial(datos, ctx.cat, { exigirTitulo: true });
  if (Object.keys(campos).length) throw ErrorApi.validacion(campos);
  const anio = ctx.edicion.año ?? ctx.edicion.anio ?? new Date().getFullYear();
  const codigo = await repo.crearConCodigo(
    {
      ...datos,
      edicionId: ctx.edicion.id,
      autorPrincipalId: usuario.id,
      correspondenciaCorreo: norm(usuario.correo),
      estado: 'borrador',
    },
    anio,
  );
  return armarDetalle(await cargarVisible(codigo, usuario), usuario, ctx);
}

export async function actualizarDatos(codigo, usuario, cuerpo = {}) {
  const ctx = await cargarContexto();
  const t = await cargarEditable(codigo, usuario, ctx);

  const datos = limpiarDatos(cuerpo);
  let campos = validarParcial(datos, ctx.cat);
  // Un trabajo ya enviado debe seguir completo: no se puede "vaciar" un campo.
  if (!Object.keys(campos).length && t.estado !== 'borrador') {
    const tipo = ctx.tipos.find((x) => x.id === (datos.tipoId ?? t.tipoId));
    campos = validarCompleto({ ...t, ...datos }, tipo, ctx.cat);
  }
  if (Object.keys(campos).length) throw ErrorApi.validacion(campos);

  await repo.actualizar(t.id, datos, cuerpo.version);
  return armarDetalle(await cargarVisible(codigo, usuario), usuario, ctx);
}

export async function reemplazarCoautores(codigo, usuario, cuerpo = {}) {
  const ctx = await cargarContexto();
  const t = await cargarEditable(codigo, usuario, ctx);

  const tipo = ctx.tipos.find((x) => x.id === t.tipoId);
  if (!tipo) throw ErrorApi.validacion({ tipoId: 'Elija el tipo de trabajo antes de declarar coautores.' });

  const lista = (Array.isArray(cuerpo.coautores) ? cuerpo.coautores : []).map((c) => ({
    nombre: String(c.nombreCompleto ?? c.nombre ?? '').trim(),
    correo: norm(c.correo),
    institucion: String(c.institucion ?? '').trim(),
  }));
  const correspondencia = norm(cuerpo.correspondencia || usuario.correo);

  const campos = validarCoautores(lista, correspondencia, usuario.correo, tipo);
  if (Object.keys(campos).length) throw ErrorApi.validacion(campos);

  // Si el coautor ya está registrado, se enlaza por correo.
  const idPorCorreo = await repo.usuariosPorCorreos(lista.map((c) => c.correo));
  await repo.reemplazarCoautores({
    trabajoId: t.id,
    lista: lista.map((c) => ({ ...c, usuarioId: idPorCorreo.get(c.correo) ?? null })),
    correspondencia,
    version: cuerpo.version,
  });
  return armarDetalle(await cargarVisible(codigo, usuario), usuario, ctx);
}

export async function enviar(codigo, usuario, cuerpo = {}) {
  const ctx = await cargarContexto();
  const t = await cargarEditable(codigo, usuario, ctx);
  if (t.estado !== 'borrador') throw new ErrorApi(409, 'YA_ENVIADO', 'El trabajo ya fue enviado al comité.');

  const tipo = ctx.tipos.find((x) => x.id === t.tipoId);
  const campos = validarCompleto(t, tipo, ctx.cat);
  if (Object.keys(campos).length) throw ErrorApi.validacion(campos);

  await repo.actualizar(t.id, { estado: 'enviado', fechaEnvio: new Date() }, cuerpo.version);
  return armarDetalle(await cargarVisible(codigo, usuario), usuario, ctx);
}