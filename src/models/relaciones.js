import Usuario from './usuario.js';
import LineaInteres from './lineaInteres.js';
import InvitacionComite from './invitacionComite.js';
import TokenRecuperacion from './tokenRecuperacion.js';

// ---------- HU-1 — Cuenta y acceso ----------
// usuarios 1 ----> N lineas_interes        (líneas de interés del revisor)
// usuarios 1 ----> N invitaciones_comite   (el comité invita a nuevos miembros)
// usuarios 1 ----> N tokens_recuperacion   (enlaces para recuperar la contraseña)

Usuario.hasMany(LineaInteres, { foreignKey: 'usuarioId', as: 'lineas', onDelete: 'CASCADE' });
LineaInteres.belongsTo(Usuario, { foreignKey: 'usuarioId' });

Usuario.hasMany(InvitacionComite, { foreignKey: 'invitadoPor', as: 'invitaciones' });
InvitacionComite.belongsTo(Usuario, { foreignKey: 'invitadoPor', as: 'invitador' });

Usuario.hasMany(TokenRecuperacion, { foreignKey: 'usuarioId', onDelete: 'CASCADE' });
TokenRecuperacion.belongsTo(Usuario, { foreignKey: 'usuarioId' });

// ---------- HU-2 a HU-6 ----------
// Cada integrante importa aquí sus modelos y agrega sus asociaciones.
// HU-2: al crear EjeTematico, agregar también:
//   EjeTematico.hasMany(LineaInteres, { foreignKey: 'ejeId' });
//   LineaInteres.belongsTo(EjeTematico, { foreignKey: 'ejeId' });

export { Usuario, LineaInteres, InvitacionComite, TokenRecuperacion }
