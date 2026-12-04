import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";

// HU-4 — Asignación de un revisor a un trabajo.
//
// Es la tabla puente entre trabajos (HU-3) y usuarios con rol revisor (HU-1).
// La HU-5 referencia su id desde evaluaciones.revisionId.
//
// trabajoId se guarda como número y todavía sin llave foránea, porque la
// tabla trabajos (HU-3) aún no está en dev. Cuando entre, la FK se agrega en
// relaciones.js — es el mismo criterio que siguió la HU-5 con sus evaluaciones.
const Revision = sequelize.define('revision', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  trabajoId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  revisorId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  fechaAsignacion: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  fechaLimite: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  estado: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pendiente',
    validate: { isIn: [['pendiente', 'entregada', 'retirada']] }
  },
  fechaEntrega: {
    type: DataTypes.DATE,
    allowNull: true
  },
  // Texto que escribe el comité cuando asigna pese al conflicto de institución.
  justificacionConflicto: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Id de la revisión retirada a la que esta reemplaza (reasignación).
  reemplazaA: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  motivoRetiro: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fechaRetiro: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'revisiones',
  indexes: [
    // Un revisor no puede estar dos veces en el mismo trabajo.
    // Solo aplica a las vigentes: una retirada puede repetirse si se reasigna.
    {
      unique: true,
      fields: ['trabajoId', 'revisorId'],
      where: { estado: ['pendiente', 'entregada'] },
      name: 'revisiones_trabajo_revisor_vigente'
    },
    { fields: ['estado'] },
    { fields: ['fechaLimite'] }
  ]
})

export default Revision;
