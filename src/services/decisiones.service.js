import repository from '../repositories/decisiones.repository.js';
import evaluacionesRepository from '../repositories/evaluaciones.repository.js';
import { ErrorApi } from '../utils/errores.js';
import { DECISIONES } from '../utils/criterios.js';

const entero = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

function leerTrabajoId(param) {
  const trabajoId = entero(param);
  if (!trabajoId) throw new ErrorApi(400, 'VALIDACION', 'El id del trabajo no es válido.');
  return trabajoId;
}

function validar(cuerpo, { publicar }) {
  const errores = {};
  if (!DECISIONES.includes(cuerpo.decision)) errores.decision = 'La decisión debe ser Aceptar o Rechazar.';
  const retro = String(cuerpo.retroalimentacion ?? '').trim();
  if (publicar && !retro) errores.retroalimentacion = 'Escriba la retroalimentación para el autor.';
  if (Object.keys(errores).length > 0)
    throw new ErrorApi(400, 'VALIDACION', 'Revise los datos de la decisión.', { errores });
  return { decision: cuerpo.decision, retroalimentacion: retro, editado: Boolean(cuerpo.editado) };
}

const obtener = async (trabajoIdParam) => {
  const decision = await repository.findByTrabajo(leerTrabajoId(trabajoIdParam));
  if (!decision) throw new ErrorApi(404, 'DECISION_NO_ENCONTRADA', 'Este trabajo todavía no tiene decisión.');
  return decision;
};

async function guardar(trabajoIdParam, cuerpo, { publicar }) {
  const trabajoId = leerTrabajoId(trabajoIdParam);
  const datos = validar(cuerpo ?? {}, { publicar });

  const existente = await repository.findByTrabajo(trabajoId);
  if (existente?.publicada)
    throw new ErrorApi(409, 'DECISION_PUBLICADA', 'La decisión ya fue publicada y no se puede modificar.');

  if (publicar) {
    const enviadas = await evaluacionesRepository.findAll({ trabajoId, estado: 'enviada' });
    if (enviadas.length === 0)
      throw new ErrorApi(409, 'SIN_REVISIONES', 'No se puede publicar: el trabajo no tiene revisiones entregadas.');
  }

  const cambios = {
    ...datos,
    publicada: publicar,
    fechaPublicacion: publicar ? new Date() : null
  };
  if (existente) {
    await repository.update(cambios, existente.id);
  } else {
    await repository.create({ trabajoId, ...cambios });
  }
  return repository.findByTrabajo(trabajoId);
}

const guardarBorrador = (trabajoId, cuerpo) => guardar(trabajoId, cuerpo, { publicar: false });
const publicar = (trabajoId, cuerpo) => guardar(trabajoId, cuerpo, { publicar: true });

export default { obtener, guardarBorrador, publicar };
