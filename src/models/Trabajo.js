import sequelize from '../config/database.js';
import { DataTypes } from 'sequelize';
import { estadosTrabajo } from '../utils/constantesTrabajos.js';

const Trabajo = sequelize.define('trabajo', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  codigo: { type: DataTypes.STRING(20), allowNull: false, unique: true },
  titulo: { type: DataTypes.STRING(300), allowNull: false, defaultValue: '' },
  resumen: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  palabrasClave: { type: DataTypes.ARRAY(DataTypes.STRING(80)), allowNull: false, defaultValue: [] },
  enlaceDocumento: { type: DataTypes.STRING(500), allowNull: false, defaultValue: '' },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'borrador',
    validate: { isIn: [estadosTrabajo] },
  },
  correspondenciaCorreo: { type: DataTypes.STRING(255), allowNull: true },
  correspondenciaConfirmada: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  fechaEnvio: { type: DataTypes.DATE, allowNull: true },
  version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 }, // bloqueo optimista
}, {
  tableName: 'trabajos',
});

export default Trabajo;