// src/middlewares/autenticar.js
import jwt from 'jsonwebtoken';

const noAutenticado = (res, mensaje) => res.status(401).json({ error: 'NO_AUTENTICADO', mensaje });

export function autenticar(req, res, next) {
  const cabecera = req.headers.authorization || '';
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;
  if (!token) return noAutenticado(res, 'Inicie sesión para continuar.');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const id = Number(payload.id ?? payload.sub);
    if (!Number.isInteger(id)) return noAutenticado(res, 'Sesión no válida.');
    req.auth = { id };
    return next();
  } catch {
    return noAutenticado(res, 'Su sesión expiró. Inicie sesión de nuevo.');
  }
}