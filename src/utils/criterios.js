// HU-5 — Criterios y pesos de la rúbrica de la edición.
// Son los mismos criterios que HU-2 guarda en la tabla criterios_evaluacion
// (ids 301-304, pesos 25/30/20/25). Aquí se repiten fijos para no depender de
// HU-2; si el comité cambia los pesos, habría que leerlos de esa tabla.
export const CRITERIOS = [
  { clave: '301', nombre: 'Originalidad', peso: 25 },
  { clave: '302', nombre: 'Rigor', peso: 30 },
  { clave: '303', nombre: 'Claridad', peso: 20 },
  { clave: '304', nombre: 'Relevancia', peso: 25 }
];

export const RECOMENDACIONES = ['Aceptar', 'Aceptar con observaciones', 'Rechazar'];
export const DECISIONES = ['Aceptar', 'Rechazar'];

export const esPuntajeValido = (valor) =>
  Number.isInteger(valor) && valor >= 0 && valor <= 20;

// Promedio ponderado con enteros (16.35 → 16.4) para evitar errores de decimales.
// Devuelve null si falta algún puntaje.
export function promedioPonderado(puntajes = {}) {
  let suma = 0;
  let pesos = 0;
  for (const { clave, peso } of CRITERIOS) {
    if (!esPuntajeValido(puntajes[clave])) return null;
    suma += puntajes[clave] * peso;
    pesos += peso;
  }
  return Math.round((suma * 10) / pesos) / 10;
}
