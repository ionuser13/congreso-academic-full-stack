import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const CriterioEvaluacion = sequelize.define(
  'CriterioEvaluacion',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    edicionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    nombre: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    pesoPorcentaje: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'criterios_evaluacion',
    timestamps: true,
  }
);

export default CriterioEvaluacion;
