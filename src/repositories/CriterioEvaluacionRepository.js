import RepositoryBase from './RepositoryBase.js';
import { CriterioEvaluacion } from '../models/relaciones.js';

class CriterioEvaluacionRepository extends RepositoryBase {
  constructor() {
    super(CriterioEvaluacion);
  }

  async findByEdicionId(edicionId) {
    return await this.model.findAll({
      where: { edicionId },
      order: [['id', 'ASC']],
    });
  }
}

export default new CriterioEvaluacionRepository();