// src/repositories/revisiones.repository.js
import { Op } from 'sequelize';
import sequelize from '../config/database.js';
import { etapas } from '../utils/constantesTrabajos.js';
import { aIsoLima, msDe } from '../utils/fechas.js';

const modeloRevision = () => Object.values(sequelize.models).find((m) => m.tableName === 'revisiones') ?? null;

    export async function seguimientosPorTrabajo(trabajoIds, etapa) {
  const mapa = new Map();
  const Revision = modeloRevision();
  if (!Revision || etapa === etapas.abierta || !trabajoIds.length) return mapa;

  const filas = await Revision.findAll({ where: { trabajoId: { [Op.in]: trabajoIds } }, raw: true });
  for (const f of filas) {
    if (f.fechaRetiro || f.motivoRetiro) continue; 
    const s = mapa.get(f.trabajoId) || { asignadosEn: null, entregadas: 0, total: 0, actualizadoEn: null };
    s.total += 1;
    if (f.estado === 'entregada') s.entregadas += 1;
    const asig = aIsoLima(f.fechaAsignacion);
    const ult = aIsoLima(f.fechaEntrega) || asig;
    if (asig && (!s.asignadosEn || msDe(asig) < msDe(s.asignadosEn))) s.asignadosEn = asig;
    if (ult && (!s.actualizadoEn || msDe(ult) > msDe(s.actualizadoEn))) s.actualizadoEn = ult;
    mapa.set(f.trabajoId, s);
  }
  return mapa;
}

export async function dictamenDe(trabajoId, etapa) { // eslint-disable-line no-unused-vars
  if (etapa !== etapas.publicada) return null;
  return null; // sustituir por la consulta real
}
import sequelize from '../config/database.js';
import { Op } from 'sequelize';
import { Revision, Usuario, LineaInteres } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

// HU-4 — Único punto de acceso a datos de las revisiones.
// Los controladores y el servicio no consultan la base de datos directamente.

const repository = new RepositoryBase(Revision);

// Estados que cuentan como asignación vigente (una retirada ya no cuenta).
export const VIGENTES = ['pendiente', 'entregada'];

const incluirRevisor = {
  model: Usuario,
  as: 'revisor',
  attributes: ['id', 'nombres', 'apellidos', 'correo', 'institucion', 'rol']
};

// La tabla trabajos la crea HU-3. Mientras no esté en dev, se consulta a
// través del registro de modelos de Sequelize en vez de importarla, para que
// esta rama compile y arranque por sí sola.
export const modeloTrabajo = () => sequelize.models.trabajo ?? null;
export const modeloCoautor = () => sequelize.models.coautor ?? null;

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

repository.findAll = async (filtros = {}) => {
  try {
    const where = {};
    if (filtros.trabajoId) where.trabajoId = Number(filtros.trabajoId);
    if (filtros.revisorId) where.revisorId = Number(filtros.revisorId);
    if (filtros.estado) where.estado = filtros.estado;
    else if (!filtros.incluirRetiradas) where.estado = { [Op.in]: VIGENTES };

    return await Revision.findAll({
      where,
      include: [incluirRevisor],
      order: [['fechaLimite', 'ASC'], ['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.findOne = async (id) => {
  try {
    return await Revision.findOne({ where: { id: id }, include: [incluirRevisor] });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Pendientes de todo el congreso, para la vista de seguimiento.
repository.findPendientes = async () => {
  try {
    return await Revision.findAll({
      where: { estado: 'pendiente' },
      include: [incluirRevisor],
      order: [['fechaLimite', 'ASC'], ['id', 'ASC']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Carga de cada revisor, agregada en la base de datos (no se traen las filas).
// Devuelve: [{ revisorId, asignadas, entregadas, pendientes, vencidas }]
repository.cargaPorRevisor = async (fechaReferencia) => {
  try {
    const filas = await Revision.findAll({
      attributes: [
        'revisorId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'asignadas'],
        [sequelize.literal(`COUNT(*) FILTER (WHERE estado = 'entregada')`), 'entregadas'],
        [sequelize.literal(`COUNT(*) FILTER (WHERE estado = 'pendiente')`), 'pendientes'],
        [sequelize.literal(
          `COUNT(*) FILTER (WHERE estado = 'pendiente' AND "fechaLimite" < :corte)`
        ), 'vencidas']
      ],
      where: { estado: { [Op.in]: VIGENTES } },
      group: ['revisorId'],
      replacements: { corte: fechaReferencia },
      raw: true
    });
    return filas.map((f) => ({
      revisorId: Number(f.revisorId),
      asignadas: Number(f.asignadas),
      entregadas: Number(f.entregadas),
      pendientes: Number(f.pendientes),
      vencidas: Number(f.vencidas)
    }));
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Resumen por trabajo, para la columna "Revisores" del listado.
repository.resumenPorTrabajo = async (fechaReferencia) => {
  try {
    const filas = await Revision.findAll({
      attributes: [
        'trabajoId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'asignadas'],
        [sequelize.literal(`COUNT(*) FILTER (WHERE estado = 'entregada')`), 'entregadas'],
        [sequelize.literal(
          `COUNT(*) FILTER (WHERE estado = 'pendiente' AND "fechaLimite" < :corte)`
        ), 'vencidas']
      ],
      where: { estado: { [Op.in]: VIGENTES } },
      group: ['trabajoId'],
      replacements: { corte: fechaReferencia },
      raw: true
    });
    return filas.map((f) => ({
      trabajoId: Number(f.trabajoId),
      asignadas: Number(f.asignadas),
      entregadas: Number(f.entregadas),
      vencidas: Number(f.vencidas)
    }));
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.totales = async (fechaReferencia) => {
  try {
    const [fila] = await Revision.findAll({
      attributes: [
        [sequelize.fn('COUNT', sequelize.col('id')), 'total'],
        [sequelize.literal(`COUNT(*) FILTER (WHERE estado = 'entregada')`), 'entregadas'],
        [sequelize.literal(
          `COUNT(*) FILTER (WHERE estado = 'pendiente' AND "fechaLimite" >= :corte)`
        ), 'pendientesEnPlazo'],
        [sequelize.literal(
          `COUNT(*) FILTER (WHERE estado = 'pendiente' AND "fechaLimite" < :corte)`
        ), 'vencidas']
      ],
      where: { estado: { [Op.in]: VIGENTES } },
      replacements: { corte: fechaReferencia },
      raw: true
    });
    return {
      total: Number(fila?.total ?? 0),
      entregadas: Number(fila?.entregadas ?? 0),
      pendientesEnPlazo: Number(fila?.pendientesEnPlazo ?? 0),
      vencidas: Number(fila?.vencidas ?? 0)
    };
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Revisores disponibles con sus líneas de interés.
// Incluye el rol 'ambos': quien es autor y revisor a la vez también revisa.
repository.revisores = async () => {
  try {
    return await Usuario.findAll({
      where: { rol: { [Op.in]: ['revisor', 'ambos'] }, estado: 'activo' },
      include: [{ model: LineaInteres, as: 'lineas', attributes: ['ejeId'] }],
      order: [['id']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Trabajo con su autor principal y sus coautores, para detectar el conflicto.
// Devuelve null si HU-3 todavía no está integrada.
repository.trabajoConAutores = async (trabajoId) => {
  const Trabajo = modeloTrabajo();
  if (!Trabajo) return null;
  try {
    const include = [{
      model: Usuario,
      as: 'autorPrincipal',
      attributes: ['id', 'nombres', 'apellidos', 'correo', 'institucion']
    }];
    // HU-3 asocia los coautores con un alias ('coautores'), y Sequelize exige
    // indicarlo en el include. Se lee de las asociaciones del modelo en vez de
    // escribirlo a mano, para no romperse si ellos lo cambian.
    const Coautor = modeloCoautor();
    if (Coautor) {
      const asociacion = Object.values(Trabajo.associations ?? {})
        .find((a) => a.target === Coautor);
      include.push({
        model: Coautor,
        ...(asociacion?.as ? { as: asociacion.as } : {}),
        attributes: ['nombre', 'correo', 'institucion']
      });
    }

    return await Trabajo.findOne({ where: { id: trabajoId }, include });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Escrituras
// ---------------------------------------------------------------------------

// Asignación en lote: o se crean todas las revisiones, o ninguna.
repository.crearVarias = async (revisiones) => {
  try {
    return await sequelize.transaction(async (t) => {
      const creadas = await Revision.bulkCreate(revisiones, { transaction: t, returning: true });
      return creadas.map((r) => r.id);
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Retiro con motivo y, si se indica, la asignación de reemplazo.
// Las dos cosas van juntas en una transacción.
repository.retirar = async (id, { motivo, reemplazo = null }) => {
  try {
    return await sequelize.transaction(async (t) => {
      await Revision.update(
        { estado: 'retirada', motivoRetiro: motivo, fechaRetiro: new Date() },
        { where: { id: id }, transaction: t }
      );
      if (reemplazo) {
        const nueva = await Revision.create({ ...reemplazo, reemplazaA: id }, { transaction: t });
        return nueva.id;
      }
      return null;
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.yaAsignados = async (trabajoId) => {
  try {
    const filas = await Revision.findAll({
      attributes: ['revisorId'],
      where: { trabajoId: trabajoId, estado: { [Op.in]: VIGENTES } },
      raw: true
    });
    return filas.map((f) => f.revisorId);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
