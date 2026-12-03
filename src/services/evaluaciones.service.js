import repository from '../repositories/evaluaciones.repository.js';
import { ErrorApi } from '../utils/errores.js';
import {
  CRITERIOS, RECOMENDACIONES, esPuntajeValido, promedioPonderado
} from '../utils/criterios.js';

const entero = (valor) => {
  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const texto = (valor) => String(valor ?? '').trim();

// Agrega el promedio ponderado calculado por el servidor.
const conPonderado = (evaluacion) => {
  const datos = evaluacion.toJSON();
  return { ...datos, ponderado: promedioPonderado(datos.puntajes) };
};

// Limpia lo que llegó del front: solo claves de criterios conocidos.
function normalizar(cuerpo) {
  const puntajes = {};
  const comentariosCriterios = {};
  for (const { clave } of CRITERIOS) {
    const valor = cuerpo.puntajes?.[clave];
    if (valor !== undefined && valor !== null && valor !== '') puntajes[clave] = Number(valor);
    const comentario = texto(cuerpo.comentariosCriterios?.[clave]);
    if (comentario) comentariosCriterios[clave] = comentario;
  }
  return {
    puntajes,
    comentariosCriterios,
    recomendacion: cuerpo.recomendacion || null,
    comentariosAutor: texto(cuerpo.comentariosAutor) || null,
    notasComite: texto(cuerpo.notasComite) || null
  };
}

// Errores comunes a borrador y envío. Con soloEnvio se exige todo.
function validar(datos, { soloEnvio }) {
  const errores = {};

  for (const { clave, nombre } of CRITERIOS) {
    const valor = datos.puntajes[clave];
    if (valor === undefined) {
      if (soloEnvio) errores[`puntaje_${clave}`] = `Ingrese un puntaje entre 0 y 20 (${nombre}).`;
    } else if (!esPuntajeValido(valor)) {
      errores[`puntaje_${clave}`] = `El puntaje de ${nombre} debe ser un entero entre 0 y 20.`;
    }
  }

  if (datos.recomendacion && !RECOMENDACIONES.includes(datos.recomendacion)) {
    errores.recomendacion = 'La recomendación no es válida.';
  }

  if (soloEnvio) {
    if (!datos.recomendacion) errores.recomendacion = 'Seleccione una recomendación.';
    if (!datos.comentariosAutor) errores.comentariosAutor = 'Escriba los comentarios para el autor.';
  }

  if (Object.keys(errores).length > 0) {
    throw new ErrorApi(400, 'VALIDACION', 'Revise los datos de la evaluación.', { errores });
  }
}

// Busca la evaluación y comprueba que el revisor sea el dueño.
async function obtenerPropia(revisionId, revisorId) {
  const evaluacion = await repository.findByRevision(revisionId);
  if (evaluacion && evaluacion.revisorId !== revisorId) {
    throw new ErrorApi(403, 'NO_ES_SU_REVISION', 'Esta revisión pertenece a otro revisor.');
  }
  return evaluacion;
}

const listar = async (consulta) => {
  const filtros = {};
  if (consulta.revisorId !== undefined) {
    const id = entero(consulta.revisorId);
    if (!id) throw new ErrorApi(400, 'VALIDACION', 'revisorId debe ser un número.');
    filtros.revisorId = id;
  }
  if (consulta.trabajoId !== undefined) {
    const id = entero(consulta.trabajoId);
    if (!id) throw new ErrorApi(400, 'VALIDACION', 'trabajoId debe ser un número.');
    filtros.trabajoId = id;
  }
  if (consulta.estado !== undefined) {
    if (!['borrador', 'enviada'].includes(consulta.estado))
      throw new ErrorApi(400, 'VALIDACION', 'estado debe ser borrador o enviada.');
    filtros.estado = consulta.estado;
  }
  const evaluaciones = await repository.findAll(filtros);
  return evaluaciones.map(conPonderado);
};

const obtener = async (revisionIdParam) => {
  const revisionId = entero(revisionIdParam);
  if (!revisionId) throw new ErrorApi(400, 'VALIDACION', 'El id de la revisión no es válido.');
  const evaluacion = await repository.findByRevision(revisionId);
  if (!evaluacion) throw new ErrorApi(404, 'EVALUACION_NO_ENCONTRADA', 'Todavía no hay evaluación para esta revisión.');
  return conPonderado(evaluacion);
};

// Guarda o actualiza el borrador (PUT /evaluaciones/:revisionId)
const guardarBorrador = async (revisionIdParam, cuerpo = {}) => {
  const revisionId = entero(revisionIdParam);
  const revisorId = entero(cuerpo.revisorId);
  const trabajoId = entero(cuerpo.trabajoId);
  if (!revisionId || !revisorId || !trabajoId)
    throw new ErrorApi(400, 'VALIDACION', 'Indique revisorId y trabajoId (números).');

  const datos = normalizar(cuerpo);
  validar(datos, { soloEnvio: false });

  const existente = await obtenerPropia(revisionId, revisorId);
  if (existente?.estado === 'enviada')
    throw new ErrorApi(409, 'EVALUACION_ENVIADA', 'La evaluación ya fue enviada y no admite cambios.');

  const cambios = { ...datos, borradorGuardado: new Date() };
  if (existente) {
    await repository.update(cambios, existente.id);
  } else {
    await repository.create({ revisionId, trabajoId, revisorId, estado: 'borrador', ...cambios });
  }
  return obtener(revisionId);
};

// Envía la evaluación definitiva (POST /evaluaciones/:revisionId/enviar)
const enviar = async (revisionIdParam, cuerpo = {}) => {
  const revisionId = entero(revisionIdParam);
  const revisorId = entero(cuerpo.revisorId);
  const trabajoId = entero(cuerpo.trabajoId);
  if (!revisionId || !revisorId || !trabajoId)
    throw new ErrorApi(400, 'VALIDACION', 'Indique revisorId y trabajoId (números).');

  const datos = normalizar(cuerpo);
  validar(datos, { soloEnvio: true });

  const existente = await obtenerPropia(revisionId, revisorId);
  if (existente?.estado === 'enviada')
    throw new ErrorApi(409, 'EVALUACION_ENVIADA', 'La evaluación ya fue enviada y no admite cambios.');

  const cambios = { ...datos, estado: 'enviada', fechaEnvio: new Date() };
  if (existente) {
    await repository.update(cambios, existente.id);
  } else {
    await repository.create({ revisionId, trabajoId, revisorId, ...cambios });
  }
  return obtener(revisionId);
};

export default { listar, obtener, guardarBorrador, enviar };
