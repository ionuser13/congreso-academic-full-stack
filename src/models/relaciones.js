// Asociaciones entre los modelos (hasMany / belongsTo).
// Cada integrante importa aquí sus modelos, agrega sus relaciones
// y los exporta al final.

import Edicion from './Edicion.js';
import EjeTematico from './EjeTematico.js';
import TipoTrabajo from './TipoTrabajo.js';
import FechaLimite from './FechaLimite.js';
import CriterioEvaluacion from './CriterioEvaluacion.js';

import Usuario from './usuario.js';
import LineaInteres from './lineaInteres.js';
import InvitacionComite from './invitacionComite.js';
import TokenRecuperacion from './tokenRecuperacion.js';

import Trabajo from './Trabajo.js';
import Coautor from './Coautor.js';

// ----------- HU-2 — Configuración de la edición -----------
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

// ----------- HU-1 — Cuenta y acceso -----------
Usuario.hasMany(LineaInteres, { foreignKey: 'usuarioId', as: 'lineas', onDelete: 'CASCADE' });
LineaInteres.belongsTo(Usuario, { foreignKey: 'usuarioId' });

Usuario.hasMany(InvitacionComite, { foreignKey: 'invitadoPor', as: 'invitaciones' });
InvitacionComite.belongsTo(Usuario, { foreignKey: 'invitadoPor', as: 'invitador' });

Usuario.hasMany(TokenRecuperacion, { foreignKey: 'usuarioId', onDelete: 'CASCADE' });
TokenRecuperacion.belongsTo(Usuario, { foreignKey: 'usuarioId' });

// Relación entre EjeTematico (HU-2) y LineaInteres (HU-1)
EjeTematico.hasMany(LineaInteres, { foreignKey: 'ejeId' });
LineaInteres.belongsTo(EjeTematico, { foreignKey: 'ejeId' });

//--HU-3: Envío de trabajos
Edicion.hasMany(Trabajo, { foreignKey: { name: 'edicionId', allowNull: false }, onDelete: 'RESTRICT' });
Trabajo.belongsTo(Edicion, { foreignKey: { name: 'edicionId', allowNull: false } });

Usuario.hasMany(Trabajo, { as: 'trabajos', foreignKey: { name: 'autorPrincipalId', allowNull: false }, onDelete: 'RESTRICT' });
Trabajo.belongsTo(Usuario, { as: 'autorPrincipal', foreignKey: { name: 'autorPrincipalId', allowNull: false } });

TipoTrabajo.hasMany(Trabajo, { foreignKey: 'tipoId' });
Trabajo.belongsTo(TipoTrabajo, { foreignKey: 'tipoId' });

EjeTematico.hasMany(Trabajo, { foreignKey: 'ejeId' });
Trabajo.belongsTo(EjeTematico, { foreignKey: 'ejeId' });

Trabajo.hasMany(Coautor, { as: 'coautores', foreignKey: { name: 'trabajoId', allowNull: false }, onDelete: 'CASCADE' });
Coautor.belongsTo(Trabajo, { foreignKey: { name: 'trabajoId', allowNull: false } });

Usuario.hasMany(Coautor, { foreignKey: 'usuarioId' });
Coautor.belongsTo(Usuario, { foreignKey: 'usuarioId' });


export {
  Edicion,
  EjeTematico,
  TipoTrabajo,
  FechaLimite,
  CriterioEvaluacion,
  Usuario,
  LineaInteres,
  InvitacionComite,
  TokenRecuperacion,
  Trabajo,
  Coautor,
};