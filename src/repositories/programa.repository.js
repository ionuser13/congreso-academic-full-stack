import db from '../config/database.js';
import { Programa,Sesion,Asignacion } from '../models/ProgramaHU6.js';
import { fallo } from '../services/programaReglas.js';
export { db,Programa,Sesion,Asignacion };
export function dependencias(){const {Edicion,EjeTematico,trabajo,coautor,usuario,decision_final,TipoTrabajo}=db.models;if(![Edicion,EjeTematico,trabajo,coautor,usuario,decision_final,TipoTrabajo].every(Boolean))fallo('HU-3 aún no está integrada en relaciones.js.',503);return {Edicion,EjeTematico,Trabajo:trabajo,Coautor:coautor,Usuario:usuario,Decision:decision_final,TipoTrabajo};}
export async function cargar(edicionId,transaction){
 const m=dependencias(), q={transaction};
 const edicion=await m.Edicion.findByPk(edicionId,q);if(!edicion)fallo('Edición inexistente.',404);
 const [ejes,estado,ss,ts,ds]=await Promise.all([m.EjeTematico.findAll({...q,where:{edicionId},raw:true}),Programa.findByPk(edicionId,q),Sesion.findAll({...q,where:{edicionId},raw:true,order:[['fecha','ASC'],['horaInicio','ASC'],['id','ASC']]}),m.Trabajo.findAll({...q,where:{edicionId},include:[{model:m.Usuario,as:'autorPrincipal',attributes:['id','nombres','apellidos']},{model:m.Coautor,as:'coautores',attributes:['usuarioId','nombre']},{model:m.TipoTrabajo}],order:[['id','ASC']]}),m.Decision.findAll({...q,where:{decision:'Aceptar',publicada:true},raw:true})]);
 const aceptados=new Set(ds.map(d=>d.trabajoId));
 const trabajos=ts.filter(t=>aceptados.has(t.id)).map(t=>{const x=t.get({plain:true});return {id:x.id,codigo:x.codigo,titulo:x.titulo,ejeId:x.ejeId,tipo:x.TipoTrabajo?.nombre||'',autorPrincipalId:x.autorPrincipalId,coautorIds:x.coautores.map(c=>c.usuarioId).filter(Boolean),autores:[x.autorPrincipal&&`${x.autorPrincipal.nombres} ${x.autorPrincipal.apellidos}`,...x.coautores.map(c=>c.nombre)].filter(Boolean).join(', ')};});
 const as=await Asignacion.findAll({...q,where:{sesionId:ss.map(s=>s.id)},raw:true,order:[['orden','ASC']]});
 const sesiones=ss.map(s=>({...s,trabajoIds:as.filter(a=>a.sesionId===s.id).map(a=>a.trabajoId)}));return {programa:{publicado:estado?.publicado??false,sesiones},trabajos,ejes:ejes.map(({id,nombre})=>({id,nombre}))};
}
