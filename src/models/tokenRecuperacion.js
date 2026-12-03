import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-1 — Enlaces de recuperación de contraseña (vencen a los 30 minutos).
const TokenRecuperacion = sequelize.define('token_recuperacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  vence: {
    type: DataTypes.DATE,
    allowNull: false
  }
}, {
  tableName: 'tokens_recuperacion'
})

export default TokenRecuperacion;
