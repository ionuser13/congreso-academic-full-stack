import RepositoryBase from './RepositoryBase.js';
import { FechaLimite } from '../models/relaciones.js';

class FechaLimiteRepository extends RepositoryBase {
  constructor() {
    super(FechaLimite);
  }

  async findByEdicionId(edicionId) {
    return await this.model.findAll({
      where: { edicionId },
      order: [['id', 'ASC']],
    });
  }
}

export default new FechaLimiteRepository();