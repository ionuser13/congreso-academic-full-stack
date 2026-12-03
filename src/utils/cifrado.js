import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

// Cifrado de contraseñas con scrypt (incluido en Node.js, sin librerías extra).
// Se guarda "sal:hash"; la contraseña original nunca se almacena.

export function cifrarContrasena(contrasena) {
  const sal = randomBytes(16).toString('hex');
  const hash = scryptSync(contrasena, sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

export function verificarContrasena(contrasena, guardada) {
  const [sal, hash] = String(guardada || '').split(':');
  if (!sal || !hash) return false;
  const calculado = scryptSync(contrasena, sal, 64);
  const original = Buffer.from(hash, 'hex');
  return original.length === calculado.length && timingSafeEqual(original, calculado);
}
