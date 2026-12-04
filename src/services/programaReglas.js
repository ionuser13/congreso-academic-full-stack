import { ErrorApi } from '../utils/errores.js';
export const fallo=(message, status=409, errores)=>{throw new ErrorApi(status,'PROGRAMA_HU6',message,errores?{errores}:{});};
export const minutos=h=>Number(h.slice(0,2))*60+Number(h.slice(3));
export const hora=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
export const horario=(s,i)=>({inicio:hora(minutos(s.horaInicio)+20*i),fin:hora(minutos(s.horaInicio)+20*(i+1))});
export const idValido=n=>Number.isSafeInteger(n)&&n>0;
export function datosSesion(d,ejes){
 const e={}, r={}; for(const k of ['nombre','sala','moderador']){r[k]=typeof d[k]==='string'?d[k].trim():'';if(!r[k]||r[k].length>(k==='sala'?80:150))e[k]='Campo obligatorio o demasiado largo.';}
 r.ejeId=Number(d.ejeId);if(!idValido(r.ejeId)||!ejes.some(x=>x.id===r.ejeId))e.ejeId='Seleccione un eje de esta edición.';
 r.fecha=d.fecha;const date=new Date(`${d.fecha}T00:00:00Z`);if(typeof d.fecha!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==d.fecha)e.fecha='Fecha inválida.';
 for(const k of ['horaInicio','horaFin']){r[k]=d[k];if(typeof d[k]!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(d[k]))e[k]='Hora inválida.';}
 if(!e.horaInicio&&!e.horaFin&&minutos(r.horaFin)-minutos(r.horaInicio)<20)e.horaFin='La sesión debe durar al menos 20 minutos.';
 if(Object.keys(e).length)fallo('Revise los campos.',400,e);return r;
}
const cruza=(a,b,c,d)=>a<d&&c<b;
export function validarPrograma(sesiones,trabajos){
 const usados=new Set(), slots=[]; const mapa=new Map(trabajos.map(t=>[t.id,t]));
 for(const [i,s] of sesiones.entries()){
  if(s.trabajoIds.length>Math.floor((minutos(s.horaFin)-minutos(s.horaInicio))/20))fallo('Capacidad de sesión excedida.');
  for(const o of sesiones.slice(i+1))if(s.fecha===o.fecha&&s.sala.toLowerCase()===o.sala.toLowerCase()&&cruza(minutos(s.horaInicio),minutos(s.horaFin),minutos(o.horaInicio),minutos(o.horaFin)))fallo('Solapamiento de sala y horario.');
  for(const [j,id] of s.trabajoIds.entries()){
   const t=mapa.get(id);if(!t)fallo('El trabajo no tiene dictamen aceptado y publicado en esta edición.');if(usados.has(id))fallo('Trabajo ya asignado.');usados.add(id);
   const inicio=minutos(s.horaInicio)+20*j;const autores=[t.autorPrincipalId,...(t.coautorIds||[])].filter(Boolean);
   if(slots.some(o=>o.fecha===s.fecha&&o.autores.some(a=>autores.includes(a))&&cruza(inicio,inicio+20,o.inicio,o.inicio+20)))fallo('Un autor tiene presentaciones simultáneas.');slots.push({fecha:s.fecha,inicio,autores});
  }
 }
}
