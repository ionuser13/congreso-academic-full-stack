// src/middlewares/autenticar.js
import jwt from 'jsonwebtoken';

const noAutenticado = (res, mensaje) => res.status(401).json({ error: 'NO_AUTENTICADO', mensaje });

export function autenticar(req, res, next) {
  const id = Number(req.headers['x-usuario-id']);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(401).json({ error: 'NO_AUTENTICADO', mensaje: 'Inicie sesión para continuar.' });
  }
  req.auth = { id };
  next();
}