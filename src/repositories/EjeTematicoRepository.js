import RepositoryBase from './RepositoryBase.js';
import { EjeTematico } from '../models/relaciones.js';

class EjeTematicoRepository extends RepositoryBase {
  constructor() {
    super(EjeTematico);
  }

  async findByEdicionId(edicionId) {
    return await this.model.findAll({
      where: { edicionId },
      order: [['id', 'ASC']],
    });
  }
}

export default new EjeTematicoRepository();