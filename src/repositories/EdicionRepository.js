import RepositoryBase from './RepositoryBase.js';
import {
  Edicion,
  EjeTematico,
  TipoTrabajo,
  FechaLimite,
  CriterioEvaluacion,
} from '../models/relaciones.js';

const includeConfiguracion = [
  { model: EjeTematico, as: 'ejesTematicos' },
  { model: TipoTrabajo, as: 'tiposTrabajo' },
  { model: FechaLimite, as: 'fechasLimite' },
  { model: CriterioEvaluacion, as: 'criteriosEvaluacion' },
];

class EdicionRepository extends RepositoryBase {
  constructor() {
    super(Edicion);
  }

  async findAll() {
    return await this.model.findAll({
      include: includeConfiguracion,
      order: [['id', 'ASC']],
    });
  }

  async findOne(id) {
    return await this.model.findByPk(id, {
      include: includeConfiguracion,
    });
  }
}

export default new EdicionRepository();