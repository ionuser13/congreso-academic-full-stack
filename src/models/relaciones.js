// Asociaciones entre los modelos (hasMany / belongsTo).
// Cada integrante importa aquí sus modelos, agrega sus relaciones
// y los exporta al final.
import Edicion from './Edicion.js';
import EjeTematico from './EjeTematico.js';
import TipoTrabajo from './TipoTrabajo.js';
import FechaLimite from './FechaLimite.js';
import CriterioEvaluacion from './CriterioEvaluacion.js';

Edicion.hasMany(EjeTematico, {
  foreignKey: 'edicionId',
  as: 'ejesTematicos',
  onDelete: 'CASCADE',
});
EjeTematico.belongsTo(Edicion, {
  foreignKey: 'edicionId',
  as: 'edicion',
});

Edicion.hasMany(TipoTrabajo, {
  foreignKey: 'edicionId',
  as: 'tiposTrabajo',
  onDelete: 'CASCADE',
});
TipoTrabajo.belongsTo(Edicion, {
  foreignKey: 'edicionId',
  as: 'edicion',
});

Edicion.hasMany(FechaLimite, {
  foreignKey: 'edicionId',
  as: 'fechasLimite',
  onDelete: 'CASCADE',
});
FechaLimite.belongsTo(Edicion, {
  foreignKey: 'edicionId',
  as: 'edicion',
});

Edicion.hasMany(CriterioEvaluacion, {
  foreignKey: 'edicionId',
  as: 'criteriosEvaluacion',
  onDelete: 'CASCADE',
});
CriterioEvaluacion.belongsTo(Edicion, {
  foreignKey: 'edicionId',
  as: 'edicion',
});

export {
  Edicion,
  EjeTematico,
  TipoTrabajo,
  FechaLimite,
  CriterioEvaluacion,
};

