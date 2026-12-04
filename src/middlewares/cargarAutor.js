// src/middlewares/cargarAutor.js
import { Usuario } from '../models/relaciones.js';
import { ErrorApi } from '../utils/errores.js';
import { rolesAutor } from '../utils/constantesTrabajos.js';

export async function cargarAutor(req, res, next) {
  const u = await Usuario.findByPk(req.auth.id, { raw: true });
  if (!u) throw new ErrorApi(401, 'NO_AUTENTICADO', 'Sesión no válida.');
  if (u.estado !== 'activo') throw new ErrorApi(403, 'CUENTA_INACTIVA', 'Su cuenta no está activa.');
  if (!rolesAutor.includes(u.rol)) throw new ErrorApi(403, 'SIN_PERMISO', 'Su rol no permite gestionar trabajos.');
  req.autor = u;
  next();
}