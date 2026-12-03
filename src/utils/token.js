import jwt from 'jsonwebtoken';

export function firmarToken(usuario) {
  if (!process.env.JWT_SECRET) throw new Error('Falta JWT_SECRET en las variables de entorno.');
  return jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
}