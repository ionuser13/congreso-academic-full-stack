import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const TipoTrabajo = sequelize.define(
  'TipoTrabajo',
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
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    extensionMaxima: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unidadExtension: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    formatoEsperado: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    admiteCoautores: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    maxCoautores: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    tableName: 'tipos_trabajo',
    timestamps: true,
  }
);

export default TipoTrabajo;