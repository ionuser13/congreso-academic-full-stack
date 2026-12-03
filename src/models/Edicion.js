import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Edicion = sequelize.define(
  'Edicion',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    año: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'anio',
    },
    sede: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    descripcion: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    estado: {
      type: DataTypes.STRING(40),
      allowNull: false,
      defaultValue: 'en_preparacion',
    },
    estadoEtiqueta: {
      type: DataTypes.STRING(60),
      allowNull: false,
      defaultValue: 'En preparación',
    },
    fechaCierreRecepcion: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
  },
  {
    tableName: 'ediciones',
    timestamps: true,
  }
);

export default Edicion;