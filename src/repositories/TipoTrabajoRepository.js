import RepositoryBase from './RepositoryBase.js';
import { TipoTrabajo } from '../models/relaciones.js';

class TipoTrabajoRepository extends RepositoryBase {
  constructor() {
    super(TipoTrabajo);
  }

  async findByEdicionId(edicionId) {
    return await this.model.findAll({
      where: { edicionId },
      order: [['id', 'ASC']],
    });
  }
}

export default new TipoTrabajoRepository();