export function aIsoLima(v) {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString();
  const s = String(v).trim();
  if (/(Z|[+-]\d{2}:\d{2})$/.test(s)) return s;
  if (s.length === 10) return `${s}T00:00:00-05:00`;
  if (s.length === 16) return `${s}:00-05:00`;
  return `${s}-05:00`;
}
export const combinar = (fecha, hora) =>
  fecha ? aIsoLima(`${fecha}T${(hora || '00:00').slice(0, 5)}`) : null;
export const msDe = (v) => new Date(aIsoLima(v)).getTime();