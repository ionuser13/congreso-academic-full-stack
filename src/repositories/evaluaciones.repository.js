import { Evaluacion, Usuario } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Evaluacion);

const incluirRevisor = [
  { model: Usuario, as: 'revisor', attributes: ['id', 'nombres', 'apellidos'] }
];

// Filtros opcionales: revisorId, trabajoId, estado
repository.findAll = async (filtros = {}) => {
  try {
    const where = {};
    for (const campo of ['revisorId', 'trabajoId', 'estado']) {
      if (filtros[campo] !== undefined) where[campo] = filtros[campo];
    }
    return await Evaluacion.findAll({ where, include: incluirRevisor, order: [['revisionId']] });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.findByRevision = async (revisionId) => {
  try {
    return await Evaluacion.findOne({ where: { revisionId }, include: incluirRevisor });
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
