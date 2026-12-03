import { DecisionFinal } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(DecisionFinal);

repository.findByTrabajo = async (trabajoId) => {
  try {
    return await DecisionFinal.findOne({ where: { trabajoId } });
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
