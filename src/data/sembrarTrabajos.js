import { readFileSync } from 'node:fs';
import sequelize from '../config/database.js';
import { Edicion, Usuario, EjeTematico, TipoTrabajo, Trabajo, Coautor } from '../models/relaciones.js';
import { aIsoLima } from '../utils/fechas.js';
import { ESTADOS_TRABAJO } from '../utils/constantesTrabajos.js';

const trabajosJson = JSON.parse(readFileSync(new URL('./semilla/trabajos.json', import.meta.url), 'utf8'));
const norm = (c) => String(c ?? '').trim().toLowerCase();

export async function sembrarTrabajos(transaction) {
  const edicion = await Edicion.findOne({ order: [['anio', 'DESC'], ['id', 'DESC']], raw: true, transaction });
  if (!edicion) throw new Error('No hay edición. Corre primero el seed de HU-2.');

  const usuarios = await Usuario.findAll({ raw: true, transaction });
  const porId = new Map(usuarios.map((u) => [u.id, u]));
  const porCorreo = new Map(usuarios.map((u) => [norm(u.correo), u]));
  const ejeIds = new Set((await EjeTematico.findAll({ attributes: ['id'], raw: true, transaction })).map((e) => e.id));
  const tipoIds = new Set((await TipoTrabajo.findAll({ attributes: ['id'], raw: true, transaction })).map((t) => t.id));

  for (const j of trabajosJson) {
    const autor = porId.get(j.autorPrincipalId);
    if (!autor) { console.warn(`[omitido] ${j.codigo}: no existe el usuario ${j.autorPrincipalId}`); continue; }

    let estado = j.estado;
    if (!ESTADOS_TRABAJO.includes(estado)) { console.warn(`[aviso] ${j.codigo}: estado "${estado}" → enviado`); estado = 'enviado'; }
    if (j.ejeId && !ejeIds.has(j.ejeId)) console.warn(`[aviso] ${j.codigo}: ejeId ${j.ejeId} no existe → null`);
    if (j.tipoId && !tipoIds.has(j.tipoId)) console.warn(`[aviso] ${j.codigo}: tipoId ${j.tipoId} no existe → null`);

    const valores = {
      id: j.id,
      codigo: j.codigo,
      edicionId: edicion.id,
      autorPrincipalId: autor.id,
      tipoId: tipoIds.has(j.tipoId) ? j.tipoId : null,
      ejeId: ejeIds.has(j.ejeId) ? j.ejeId : null,
      titulo: j.titulo,
      resumen: j.resumen || '',
      palabrasClave: j.palabrasClave || [],
      enlaceDocumento: j.enlaceDocumento || '',
      estado,
      correspondenciaCorreo: norm(autor.correo),
      correspondenciaConfirmada: estado !== 'borrador',
      fechaEnvio: estado === 'borrador' || !j.fechaEnvio ? null : new Date(aIsoLima(j.fechaEnvio)),
    };

    const existente = await Trabajo.findByPk(j.id, { transaction });
    if (existente) await existente.update(valores, { transaction });
    else await Trabajo.create(valores, { transaction });

    await Coautor.destroy({ where: { trabajoId: j.id }, transaction });
    const vistos = new Set([norm(autor.correo)]);
    const filas = [];
    for (const c of j.coautores || []) {
      const correo = norm(c.correo);
      if (!correo || vistos.has(correo)) continue;
      vistos.add(correo);
      filas.push({
        trabajoId: j.id,
        usuarioId: c.usuarioId ?? porCorreo.get(correo)?.id ?? null,
        nombre: c.nombre,
        correo,
        institucion: c.institucion || '',
        posicion: filas.length + 1,
      });
    }
    if (filas.length) await Coautor.bulkCreate(filas, { transaction });
  }

  // Se insertaron ids explícitos: reajustar secuencias.
  for (const tabla of ['trabajos', 'coautores']) {
    await sequelize.query(
      `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), COALESCE((SELECT MAX(id) FROM ${tabla}), 1));`,
      { transaction },
    );
  }
  return trabajosJson.length;
}