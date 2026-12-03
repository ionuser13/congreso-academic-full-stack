import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-1 — Participantes (autor, revisor, ambos) y miembros del comité.
const Usuario = sequelize.define('usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombres: {
    type: DataTypes.STRING,
    allowNull: false
  },
  apellidos: {
    type: DataTypes.STRING,
    allowNull: false
  },
  correo: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  contrasena: {
    // Se guarda cifrada (hash scrypt), nunca en texto plano.
    type: DataTypes.STRING,
    allowNull: false
  },
  institucion: {
    type: DataTypes.STRING,
    allowNull: false
  },
  carrera: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: ''
  },
  codigoAlumno: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: ''
  },
  rol: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { isIn: [['autor', 'revisor', 'ambos', 'comite']] }
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'activo',
    validate: { isIn: [['activo', 'bloqueado']] }
  },
  fechaRegistro: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  intentosFallidos: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  bloqueadoHasta: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'usuarios',
  // Por defecto nunca se devuelven la contraseña ni los datos de bloqueo.
  defaultScope: {
    attributes: { exclude: ['contrasena', 'intentosFallidos', 'bloqueadoHasta'] }
  },
  scopes: {
    conContrasena: {}
  }
})

export default Usuario;
