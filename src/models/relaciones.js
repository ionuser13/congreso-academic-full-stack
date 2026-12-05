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
import Evaluacion from './evaluacion.js';
import DecisionFinal from './decisionFinal.js';
import Revision from './revision.js';

import Trabajo from './Trabajo.js';
import Coautor from './Coautor.js';
import { Programa, Sesion, Asignacion } from './ProgramaHU6.js';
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

// ----------- HU-5 — Revisión y dictamen -----------
// usuarios 1 ----> N evaluaciones   (un revisor entrega varias evaluaciones)
// evaluaciones.revisionId / trabajoId y decisiones_finales.trabajoId apuntan a
// HU-4 (revisiones) y HU-3 (trabajos); se les agrega la FK cuando existan.
Usuario.hasMany(Evaluacion, { foreignKey: 'revisorId', as: 'evaluaciones' });
Evaluacion.belongsTo(Usuario, { foreignKey: 'revisorId', as: 'revisor' });

// ----------- HU-4 — Asignación de revisiones -----------
// usuarios 1 ----> N revisiones   (un revisor tiene varias asignaciones)
Usuario.hasMany(Revision, { foreignKey: 'revisorId', as: 'revisiones', onDelete: 'CASCADE' });
Revision.belongsTo(Usuario, { foreignKey: 'revisorId', as: 'revisor' });

// Una revisión retirada puede tener su reemplazo (reasignación).
Revision.belongsTo(Revision, { foreignKey: 'reemplazaA', as: 'reemplazada' });

// revisiones.trabajoId apunta a HU-3 (tabla trabajos). Ya que el modelo
// Trabajo está en dev, la relación queda declarada: antes trabajoId era un
// entero suelto y ahora es clave foránea de verdad.
Trabajo.hasMany(Revision, { foreignKey: 'trabajoId', as: 'revisiones', onDelete: 'CASCADE' });
Revision.belongsTo(Trabajo, { foreignKey: 'trabajoId', as: 'trabajo' });

// evaluaciones.revisionId (HU-5) apunta a esta tabla:
Revision.hasOne(Evaluacion, { foreignKey: 'revisionId', as: 'evaluacion' });
Evaluacion.belongsTo(Revision, { foreignKey: 'revisionId', as: 'revision' });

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
  Evaluacion,
  DecisionFinal,
  Revision,
  Programa,
  Sesion,
  Asignacion,
};
