import { Edicion, FechaLimite, EjeTematico, TipoTrabajo, CriterioEvaluacion } from '../models/relaciones.js';
import { ErrorApi } from '../utils/errores.js';

export async function obtenerEdicionActual() {
  const edicion = await Edicion.findOne({ order: [['anio', 'DESC'], ['id', 'DESC']], raw: true });
  if (!edicion) throw new ErrorApi(500, 'EDICION_NO_CONFIGURADA', 'No hay una edición configurada.');
  const q = { where: { edicionId: edicion.id }, order: [['id', 'ASC']], raw: true };
  const [fechas, ejes, tipos, criterios] = await Promise.all([
    FechaLimite.findAll(q),
    EjeTematico.findAll(q),
    TipoTrabajo.findAll(q),
    CriterioEvaluacion.findAll(q),
  ]);
  return { edicion, fechas, ejes, tipos, criterios };
}