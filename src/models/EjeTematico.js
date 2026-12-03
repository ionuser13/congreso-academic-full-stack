import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const EjeTematico = sequelize.define(
  'EjeTematico',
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
    responsable: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: 'Sin asignar',
    },
    trabajosAsociados: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: 'ejes_tematicos',
    timestamps: true,
  }
);

export default EjeTematico;