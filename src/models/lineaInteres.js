import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-1 — Líneas de interés del revisor (qué ejes temáticos puede revisar).
// ejeId apunta al eje temático de HU-2 (tabla ejes_tematicos).
const LineaInteres = sequelize.define('linea_interes', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ejeId: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
}, {
  tableName: 'lineas_interes'
})

export default LineaInteres;
