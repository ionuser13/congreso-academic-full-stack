// src/repositories/seguimientoRevisiones.repository.js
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