import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const FechaLimite = sequelize.define(
  'FechaLimite',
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
    claveEtapa: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    etapa: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    fecha: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    hora: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    color: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
  },
  {
    tableName: 'fechas_limite',
    timestamps: true,
  }
);

export default FechaLimite;