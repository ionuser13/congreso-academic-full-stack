import repository, { VIGENTES, modeloTrabajo } from '../repositories/revisiones.repository.js';
import { ErrorApi } from '../utils/errores.js';

// HU-4 — Reglas de negocio de la asignación de revisiones.
// No accede a la base de datos: todo pasa por el repositorio.

export const MIN_REVISORES = 2;
export const MAX_REVISORES = 3;

// Fecha desde la que se calcula el vencimiento.
// Por defecto es la del escenario de los datos semilla, para que las cifras
// coincidan con los mockups del curso. En producción se pasaría la fecha real
// mediante la variable de entorno FECHA_REFERENCIA.
export const fechaReferencia = () =>
  process.env.FECHA_REFERENCIA || '2026-10-12';

export const CONFLICTO = {
  NINGUNO: 'ninguno',
  COAUTORIA: 'coautoria',
  INSTITUCION: 'institucion'
};

export const ETIQUETA_CONFLICTO = {
  ninguno: 'Sin conflicto',
  coautoria: 'Coautor del trabajo',
  institucion: 'Misma institución'
};

const texto = (valor) => String(valor ?? '').trim();
const correo = (valor) => texto(valor).toLowerCase();

function aId(valor, mensaje = 'No se encontró la revisión.') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new ErrorApi(404, 'NO_ENCONTRADO', mensaje);
  return id;
}

function aListaIds(valor, campo) {
  const lista = Array.isArray(valor) ? valor : [valor];
  const ids = lista.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (ids.length === 0)
    throw new ErrorApi(400, 'DATOS_INVALIDOS', `Debe indicar al menos un ${campo}.`);
  return [...new Set(ids)];
}

const diasHasta = (fechaLimite, desde = fechaReferencia()) => {
  const limite = new Date(`${String(fechaLimite).slice(0, 10)}T00:00:00`);
  const corte = new Date(`${String(desde).slice(0, 10)}T00:00:00`);
  return Math.round((limite - corte) / 86400000);
}

const estaVencida = (revision) =>
  revision.estado === 'pendiente' && diasHasta(revision.fechaLimite) < 0;

// Formato que espera el front.
function aFormatoPublico(revision) {
  if (!revision) return null;
  const datos = revision.toJSON ? revision.toJSON() : { ...revision };
  const vencida = estaVencida(datos);
  return {
    ...datos,
    vencida,
    dias: Math.abs(diasHasta(datos.fechaLimite))
  };
}

// ---------------------------------------------------------------------------
// Conflicto de interés — la regla central de la historia
// ---------------------------------------------------------------------------
//
// Dos niveles, según el enunciado:
//   coautoria   → bloquea; no se puede asignar de ninguna manera.
//   institucion → advierte; se puede asignar con justificación del comité.
//
// Los coautores de HU-3 no guardan usuarioId, solo correo e institución, así
// que la comparación se hace por correo. Eso además detecta coautores que no
// tienen cuenta en el sistema.

function autoresDelTrabajo(trabajo) {
  const datos = trabajo.toJSON ? trabajo.toJSON() : trabajo;
  const principal = datos.autorPrincipal ?? null;
  const coautores = datos.coautores ?? datos.coautors ?? [];
  return {
    ids: [datos.autorPrincipalId].filter((x) => x != null),
    correos: [principal?.correo, ...coautores.map((c) => c.correo)]
      .filter(Boolean).map(correo),
    instituciones: [principal?.institucion, ...coautores.map((c) => c.institucion)]
      .filter(Boolean).map((i) => texto(i).toLowerCase())
  };
}

export function detectarConflicto(trabajo, revisor) {
  if (!trabajo || !revisor) return CONFLICTO.NINGUNO;
  const autores = autoresDelTrabajo(trabajo);

  if (autores.ids.includes(revisor.id)) return CONFLICTO.COAUTORIA;
  if (autores.correos.includes(correo(revisor.correo))) return CONFLICTO.COAUTORIA;
  if (autores.instituciones.includes(texto(revisor.institucion).toLowerCase()))
    return CONFLICTO.INSTITUCION;

  return CONFLICTO.NINGUNO;
}

// Candidatos para un trabajo, con su conflicto y su carga actual.
const candidatosPara = async (trabajoIdUrl) => {
  const trabajoId = aId(trabajoIdUrl, 'No se encontró el trabajo.');

  const trabajo = await repository.trabajoConAutores(trabajoId);
  if (!trabajo) {
    if (!modeloTrabajo())
      throw new ErrorApi(503, 'HU3_PENDIENTE',
        'No se puede verificar el conflicto de interés: la tabla de trabajos (HU-3) todavía no está integrada.');
    throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró el trabajo.');
  }

  const [revisores, carga, yaAsignados] = await Promise.all([
    repository.revisores(),
    repository.cargaPorRevisor(fechaReferencia()),
    repository.yaAsignados(trabajoId)
  ]);
  if (!revisores || !carga || !yaAsignados)
    throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener los revisores.');

  const porRevisor = new Map(carga.map((c) => [c.revisorId, c]));
  const orden = { ninguno: 0, institucion: 1, coautoria: 2 };

  return revisores
    .filter((r) => !yaAsignados.includes(r.id))
    .map((r) => {
      const datos = r.toJSON();
      const conteo = porRevisor.get(r.id) ?? { asignadas: 0, entregadas: 0, pendientes: 0, vencidas: 0 };
      const conflicto = detectarConflicto(trabajo, datos);
      return {
        id: datos.id,
        nombreCompleto: `${datos.nombres} ${datos.apellidos}`.trim(),
        correo: datos.correo,
        institucion: datos.institucion,
        lineasInteres: (datos.lineas ?? []).map((l) => l.ejeId),
        ...conteo,
        conflicto,
        etiquetaConflicto: ETIQUETA_CONFLICTO[conflicto]
      };
    })
    .sort((a, b) =>
      a.conflicto !== b.conflicto
        ? orden[a.conflicto] - orden[b.conflicto]
        : a.pendientes - b.pendientes);
}

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

const listar = async (filtros = {}) => {
  const revisiones = await repository.findAll(filtros);
  if (!revisiones) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener las revisiones.');
  return revisiones.map(aFormatoPublico);
}

const obtener = async (idUrl) => {
  const revision = await repository.findOne(aId(idUrl));
  if (!revision) throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la revisión.');
  return aFormatoPublico(revision);
}

// Vista 4.4: pendientes con las vencidas primero, más los totales.
const seguimiento = async () => {
  const [pendientes, totales] = await Promise.all([
    repository.findPendientes(),
    repository.totales(fechaReferencia())
  ]);
  if (!pendientes || !totales)
    throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener el seguimiento.');

  const filas = pendientes.map(aFormatoPublico)
    .sort((a, b) => (a.vencida !== b.vencida)
      ? (a.vencida ? -1 : 1)
      : String(a.fechaLimite).localeCompare(String(b.fechaLimite)));

  return { fechaReferencia: fechaReferencia(), totales, pendientes: filas };
}

// Vista 4.3: carga de cada revisor, derivada en la base de datos.
const cargaRevisores = async () => {
  const [revisores, carga] = await Promise.all([
    repository.revisores(),
    repository.cargaPorRevisor(fechaReferencia())
  ]);
  if (!revisores || !carga)
    throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener la carga de los revisores.');

  const porRevisor = new Map(carga.map((c) => [c.revisorId, c]));
  return revisores.map((r) => {
    const datos = r.toJSON();
    const conteo = porRevisor.get(datos.id) ?? { asignadas: 0, entregadas: 0, pendientes: 0, vencidas: 0 };
    return {
      id: datos.id,
      nombreCompleto: `${datos.nombres} ${datos.apellidos}`.trim(),
      correo: datos.correo,
      institucion: datos.institucion,
      rol: datos.rol,
      lineasInteres: (datos.lineas ?? []).map((l) => l.ejeId),
      ...conteo
    };
  });
}

// Resumen por trabajo, para la columna "Revisores" de la vista 4.1.
const resumenTrabajos = async () => {
  const resumen = await repository.resumenPorTrabajo(fechaReferencia());
  if (!resumen) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener el resumen.');
  return resumen;
}

// Trabajos recibidos, para el listado de la vista 4.1.
const trabajosRecibidos = async () => {
  const trabajos = await repository.trabajosRecibidos();
  if (!trabajos) {
    if (!modeloTrabajo())
      throw new ErrorApi(503, 'HU3_PENDIENTE',
        'La tabla de trabajos (HU-3) todavía no está integrada.');
    throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo obtener los trabajos.');
  }

  return trabajos.map((t) => ({
    id: t.id,
    codigo: t.codigo,
    titulo: t.titulo,
    estado: t.estado,
    ejeId: t.ejeId,
    tipoId: t.tipoId,
    autorPrincipal: t.autorPrincipal
      ? {
          id: t.autorPrincipal.id,
          nombres: t.autorPrincipal.nombres,
          apellidos: t.autorPrincipal.apellidos,
          correo: t.autorPrincipal.correo,
          institucion: t.autorPrincipal.institucion
        }
      : null
  }));
}

// ---------------------------------------------------------------------------
// Asignación
// ---------------------------------------------------------------------------

const asignar = async ({ trabajoIds, revisorIds, fechaLimite, justificacion = null } = {}) => {
  const trabajos = aListaIds(trabajoIds, 'trabajo');
  const revisores = aListaIds(revisorIds, 'revisor');

  if (!texto(fechaLimite) || Number.isNaN(Date.parse(fechaLimite)))
    throw new ErrorApi(400, 'DATOS_INVALIDOS', 'Indique una fecha límite válida.');

  if (revisores.length > MAX_REVISORES)
    throw new ErrorApi(400, 'DATOS_INVALIDOS',
      `No se pueden asignar más de ${MAX_REVISORES} revisores a la vez.`);

  const porAsignar = [];
  const omitidas = [];

  for (const trabajoId of trabajos) {
    const trabajo = await repository.trabajoConAutores(trabajoId);
    if (!trabajo) {
      if (!modeloTrabajo())
        throw new ErrorApi(503, 'HU3_PENDIENTE',
          'No se puede verificar el conflicto de interés: la tabla de trabajos (HU-3) todavía no está integrada.');
      throw new ErrorApi(404, 'NO_ENCONTRADO', `No se encontró el trabajo ${trabajoId}.`);
    }

    const [yaAsignados, listaRevisores] = await Promise.all([
      repository.yaAsignados(trabajoId),
      repository.revisores()
    ]);
    const porId = new Map(listaRevisores.map((r) => [r.id, r.toJSON()]));

    let cupo = MAX_REVISORES - yaAsignados.length;

    for (const revisorId of revisores) {
      const revisor = porId.get(revisorId);
      if (!revisor) {
        omitidas.push({ trabajoId, revisorId, motivo: 'El revisor no existe o no está activo.' });
        continue;
      }
      if (yaAsignados.includes(revisorId)) {
        omitidas.push({ trabajoId, revisorId, motivo: 'Ya estaba asignado a este trabajo.' });
        continue;
      }

      const conflicto = detectarConflicto(trabajo, revisor);

      // La coautoría nunca se puede saltar, tampoco en lote.
      if (conflicto === CONFLICTO.COAUTORIA) {
        omitidas.push({ trabajoId, revisorId, conflicto, motivo: 'Es coautor del trabajo.' });
        continue;
      }
      // La misma institución exige justificación escrita del comité.
      if (conflicto === CONFLICTO.INSTITUCION && texto(justificacion).length < 10)
        throw new ErrorApi(400, 'JUSTIFICACION_REQUERIDA',
          'Para asignar a un revisor de la misma institución debe escribir una justificación (mínimo 10 caracteres).',
          { trabajoId, revisorId });

      if (cupo <= 0) {
        omitidas.push({ trabajoId, revisorId, motivo: `El trabajo ya tiene ${MAX_REVISORES} revisores.` });
        continue;
      }

      porAsignar.push({
        trabajoId,
        revisorId,
        fechaLimite,
        estado: 'pendiente',
        fechaAsignacion: new Date(),
        justificacionConflicto: conflicto === CONFLICTO.INSTITUCION ? texto(justificacion) : null
      });
      cupo -= 1;
    }
  }

  if (porAsignar.length === 0)
    throw new ErrorApi(409, 'SIN_ASIGNACIONES',
      'No se creó ninguna asignación.', { omitidas });

  const ids = await repository.crearVarias(porAsignar);
  if (!ids) throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo crear las asignaciones.');

  return { creadas: ids.length, ids, omitidas };
}

// ---------------------------------------------------------------------------
// Retiro y reasignación (motivo obligatorio)
// ---------------------------------------------------------------------------

const retirar = async (idUrl, { motivo, revisorReemplazoId = null, fechaLimite = null } = {}) => {
  const id = aId(idUrl);

  if (texto(motivo).length < 10)
    throw new ErrorApi(400, 'MOTIVO_REQUERIDO',
      'El motivo del retiro es obligatorio (mínimo 10 caracteres).');

  const revision = await repository.findOne(id);
  if (!revision) throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró la revisión.');
  if (revision.estado === 'retirada')
    throw new ErrorApi(409, 'YA_RETIRADA', 'Esta revisión ya fue retirada.');
  if (revision.estado === 'entregada')
    throw new ErrorApi(409, 'YA_ENTREGADA',
      'No se puede retirar una revisión que ya fue entregada.');

  let reemplazo = null;
  if (revisorReemplazoId != null) {
    const nuevoId = aId(revisorReemplazoId, 'No se encontró el revisor de reemplazo.');

    const [trabajo, listaRevisores, yaAsignados] = await Promise.all([
      repository.trabajoConAutores(revision.trabajoId),
      repository.revisores(),
      repository.yaAsignados(revision.trabajoId)
    ]);

    const revisor = listaRevisores.find((r) => r.id === nuevoId);
    if (!revisor)
      throw new ErrorApi(404, 'NO_ENCONTRADO', 'No se encontró el revisor de reemplazo.');
    if (yaAsignados.includes(nuevoId))
      throw new ErrorApi(409, 'YA_ASIGNADO', 'Ese revisor ya está asignado a este trabajo.');

    // El reemplazo pasa por la misma validación de conflicto.
    if (trabajo && detectarConflicto(trabajo, revisor.toJSON()) === CONFLICTO.COAUTORIA)
      throw new ErrorApi(409, 'CONFLICTO_COAUTORIA',
        'El revisor de reemplazo es coautor del trabajo.');

    // Si la fecha original ya venció, no tiene sentido heredarla: el revisor
    // nuevo nacería con la revisión vencida.
    const heredada = diasHasta(revision.fechaLimite) < 0 ? null : revision.fechaLimite;
    const fecha = fechaLimite ?? heredada;
    if (!fecha)
      throw new ErrorApi(400, 'FECHA_REQUERIDA',
        'La fecha límite original ya venció: indique una nueva para el reemplazo.');

    reemplazo = {
      trabajoId: revision.trabajoId,
      revisorId: nuevoId,
      fechaLimite: fecha,
      estado: 'pendiente',
      fechaAsignacion: new Date()
    };
  }

  const nuevaId = await repository.retirar(id, { motivo: texto(motivo), reemplazo });
  if (reemplazo && !nuevaId)
    throw new ErrorApi(500, 'ERROR_SERVIDOR', 'No se pudo reasignar la revisión.');

  return {
    success: true,
    retirada: id,
    reasignadaA: nuevaId,
    message: nuevaId ? 'Revisor retirado y reemplazado.' : 'Revisor retirado.'
  };
}

const service = {
  listar, obtener, seguimiento, cargaRevisores, resumenTrabajos, trabajosRecibidos,
  candidatosPara, asignar, retirar,
  detectarConflicto, fechaReferencia
}

export default service;
