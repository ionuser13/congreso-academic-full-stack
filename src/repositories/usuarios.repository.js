import sequelize from '../config/database.js';
import { Usuario, LineaInteres, InvitacionComite } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(Usuario);

const includeLineas = [
  { model: LineaInteres, as: 'lineas', attributes: ['ejeId'] }
];

// GET /usuarios?rol=revisor  → listado con sus líneas de interés (lo usa HU-4).
repository.findAll = async (filtros = {}) => {
  try {
    const where = {};
    if (filtros.rol) where.rol = filtros.rol;
    return await Usuario.findAll({ where, include: includeLineas, order: [['id']] });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.findOne = async (id) => {
  try {
    return await Usuario.findOne({ where: { id: id }, include: includeLineas });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Para el login y el cambio de contraseña se necesita el hash guardado.
repository.findByCorreo = async (correo, { conContrasena = false } = {}) => {
  try {
    const modelo = conContrasena ? Usuario.scope('conContrasena') : Usuario;
    return await modelo.findOne({ where: { correo: correo }, include: includeLineas });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.findConContrasena = async (id) => {
  try {
    return await Usuario.scope('conContrasena').findOne({ where: { id: id } });
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Registro del comité: se crea el usuario y se marca la invitación como usada
// en una sola transacción (o se hacen las dos cosas, o ninguna).
repository.createComite = async (usuario, invitacionId) => {
  try {
    const id = await sequelize.transaction(async (t) => {
      const nuevo = await Usuario.create(usuario, { transaction: t });
      await InvitacionComite.update({ usada: true }, { where: { id: invitacionId }, transaction: t });
      return nuevo.id;
    });
    return await repository.findOne(id);
  } catch (error) {
    console.log(error);
    return null;
  }
}

// Mi cuenta: actualiza los datos y reemplaza las líneas de interés.
repository.updatePerfil = async (id, datos, lineasInteres) => {
  try {
    await sequelize.transaction(async (t) => {
      await Usuario.update(datos, { where: { id: id }, transaction: t });
      if (Array.isArray(lineasInteres)) {
        await LineaInteres.destroy({ where: { usuarioId: id }, transaction: t });
        await LineaInteres.bulkCreate(
          lineasInteres.map((ejeId) => ({ usuarioId: id, ejeId })),
          { transaction: t }
        );
      }
    });
    return await repository.findOne(id);
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
