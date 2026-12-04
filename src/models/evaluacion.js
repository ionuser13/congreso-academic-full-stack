import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-5 — Evaluación que un revisor hace de un trabajo.
// revisionId es el id de la asignación de HU-4 (tabla revisiones) y trabajoId
// el de HU-3 (tabla trabajos). Se guardan como números; cuando esas tablas
// existan se les puede agregar la llave foránea en relaciones.js.
// revisorId sí apunta a usuarios (HU-1).
const Evaluacion = sequelize.define('evaluacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  revisionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  trabajoId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  revisorId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  // { "301": 16, "302": 15, ... } — una clave por criterio de la edición (HU-2)
  puntajes: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {}
  },
  comentariosCriterios: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {}
  },
  recomendacion: {
    type: DataTypes.STRING,
    allowNull: true
  },
  comentariosAutor: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  notasComite: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'borrador'          // 'borrador' | 'enviada'
  },
  fechaEnvio: {
    type: DataTypes.DATE,
    allowNull: true
  },
  borradorGuardado: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'evaluaciones'
})

export default Evaluacion;
