import { InvitacionComite, Usuario } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const repository = new RepositoryBase(InvitacionComite);

repository.findAll = async () => {
  try {
    return await InvitacionComite.findAll({
      include: [{ model: Usuario, as: 'invitador', attributes: ['id', 'nombres', 'apellidos'] }],
      order: [['id']]
    });
  } catch (error) {
    console.log(error);
    return null;
  }
}

repository.findByCodigo = async (codigo) => {
  try {
    return await InvitacionComite.findOne({ where: { codigo: codigo } });
  } catch (error) {
    console.log(error);
    return null;
  }
}

export default repository;
