import sequelize from '../config/database.js';
import { TokenRecuperacion, Usuario } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(TokenRecuperacion);

repository.findByToken = async (token) => {
  try {
    return await TokenRecuperacion.findOne({
      where: { token: token },
      include: [{ model: Usuario, attributes: ['id', 'correo'] }]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Cambia la contraseña y elimina el enlace usado, en una sola transacción.
repository.restablecer = async (tokenId, usuarioId, contrasenaCifrada) => {
  try {
    await sequelize.transaction(async (t) => {
      await Usuario.update(
        { contrasena: contrasenaCifrada, intentosFallidos: 0, bloqueadoHasta: null },
        { where: { id: usuarioId }, transaction: t }
      );
      await TokenRecuperacion.destroy({ where: { id: tokenId }, transaction: t });
    });
    return true;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
