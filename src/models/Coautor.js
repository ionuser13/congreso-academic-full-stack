import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';

const Coautor = sequelize.define('coautor', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(255), allowNull: false },
  correo: { type: DataTypes.STRING(255), allowNull: false }, 
  institucion: { type: DataTypes.STRING(255), allowNull: false },
  posicion: { type: DataTypes.INTEGER, allowNull: false }, 
}, {
  tableName: 'coautores',
  indexes: [
    { unique: true, fields: ['trabajoId', 'correo'] },
    { fields: ['correo'] },
  ],
});

export default Coautor;