import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-1 — Invitaciones para registrar miembros del comité.
const InvitacionComite = sequelize.define('invitacion_comite', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fechaVencimiento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  usada: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: 'invitaciones_comite'
})

export default InvitacionComite;
