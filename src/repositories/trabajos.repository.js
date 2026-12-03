import { Op, QueryTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { Trabajo, Coautor, Usuario } from '../models/relaciones.js';
import { ErrorApi } from '../utils/errores.js';

const CODIGO_OK = /^TRB-\d{4}-\d{3,}$/;
const incluir = [
  { model: Usuario, as: 'autorPrincipal', attributes: ['id', 'nombres', 'apellidos', 'correo', 'institucion'] },
  { model: Coautor, as: 'coautores' },
];
const ordenCoautores = [{ model: Coautor, as: 'coautores' }, 'posicion', 'ASC'];
const subirVersion = () => sequelize.literal('"version" + 1');
const aVersion = (v) => (v == null ? null : Number.isInteger(Number(v)) ? Number(v) : -1);

export async function buscarPorCodigo(codigo) {
  if (!CODIGO_OK.test(codigo || '')) return null;
  const fila = await Trabajo.findOne({ where: { codigo }, include: incluir, order: [ordenCoautores] });
  return fila ? fila.get({ plain: true }) : null;
}

export async function listarDeUsuario({ edicionId, usuarioId, correo }) {
  const comoCoautor = await Coautor.findAll({
    where: { correo: String(correo).trim().toLowerCase() },
    attributes: ['trabajoId'],
    raw: true,
  });
  const ids = comoCoautor.map((c) => c.trabajoId);
  const filas = await Trabajo.findAll({
    where: {
      edicionId,
      [Op.or]: [{ autorPrincipalId: usuarioId }, ...(ids.length ? [{ id: { [Op.in]: ids } }] : [])],
    },
    include: incluir,
    order: [['codigo', 'ASC'], ordenCoautores],
  });
  return filas.map((f) => f.get({ plain: true }));
}

export async function crearConCodigo(datos, anio) {
  return sequelize.transaction(async (tx) => {
    await sequelize.query('SELECT pg_advisory_xact_lock(:k)', { replacements: { k: 20260303 }, transaction: tx });
    const [fila] = await sequelize.query(
      `SELECT COALESCE(MAX(CAST(substring(codigo from '[0-9]+$') AS INTEGER)), 0) AS max FROM trabajos`,
      { type: QueryTypes.SELECT, transaction: tx },
    );
    const codigo = `TRB-${anio}-${String(Number(fila.max) + 1).padStart(3, '0')}`;
    const creado = await Trabajo.create({ ...datos, codigo }, { transaction: tx });
    return creado.codigo;
  });
}

export async function actualizar(id, cambios, version) {
  const where = { id };
  const v = aVersion(version);
  if (v !== null) where.version = v;
  const [n] = await Trabajo.update({ ...cambios, version: subirVersion() }, { where });
  if (!n) throw ErrorApi.conflictoVersion();
}

export async function reemplazarCoautores({ trabajoId, lista, correspondencia, version }) {
  await sequelize.transaction(async (tx) => {
    const where = { id: trabajoId };
    const v = aVersion(version);
    if (v !== null) where.version = v;
    const [n] = await Trabajo.update(
      { correspondenciaCorreo: correspondencia, correspondenciaConfirmada: true, version: subirVersion() },
      { where, transaction: tx },
    );
    if (!n) throw ErrorApi.conflictoVersion();
    await Coautor.destroy({ where: { trabajoId }, transaction: tx });
    if (lista.length) {
      await Coautor.bulkCreate(lista.map((c, i) => ({ trabajoId, ...c, posicion: i + 1 })), { transaction: tx });
    }
  });
}

export async function usuariosPorCorreos(correos) {
  if (!correos.length) return new Map();
  const us = await Usuario.findAll({
    where: sequelize.where(sequelize.fn('lower', sequelize.col('correo')), { [Op.in]: correos }),
    attributes: ['id', 'correo'],
    raw: true,
  });
  return new Map(us.map((u) => [u.correo.toLowerCase(), u.id]));
}