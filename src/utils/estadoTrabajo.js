import { etapas } from './constantesTrabajos.js';

export function estadoVisible(trabajo, etapa, dictamen, seguimiento) {
  if (trabajo.estado === 'borrador') return 'borrador';
  if (etapa === etapas.publicada && dictamen) return dictamen.decision;
  if (seguimiento || ['en_revision', 'aceptado', 'rechazado'].includes(trabajo.estado)) return 'en_revision';
  return 'enviado';
}