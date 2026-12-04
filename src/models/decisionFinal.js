import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-5 — Decisión final del comité sobre un trabajo (una por trabajo).
const DecisionFinal = sequelize.define('decision_final', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  trabajoId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  decision: {
    type: DataTypes.STRING,
    allowNull: false                  // 'Aceptar' | 'Rechazar'
  },
  retroalimentacion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  editado: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false               // el comité modificó el texto sugerido
  },
  publicada: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  fechaPublicacion: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'decisiones_finales'
})

export default DecisionFinal;
