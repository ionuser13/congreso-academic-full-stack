import {db,Programa,Sesion,Asignacion,dependencias,cargar} from '../repositories/programa.repository.js';
import {fallo,idValido,datosSesion,validarPrograma,horario} from './programaReglas.js';
export async function usuario(req,roles){
 // Contrato provisional HU-3: x-usuario-id NO es autenticación criptográfica.
 // Deshabilitado por defecto hasta que el equipo acuerde autenticación real.
 if(process.env.HU6_PERMITIR_ID_INSEGURO!=='true')fallo('Autenticación de HU-6 pendiente de integración.',503);
 const id=Number(req.headers['x-usuario-id']);if(!idValido(id))fallo('Inicie sesión.',401);
 const u=await dependencias().Usuario.findByPk(id);if(!u||u.estado!=='activo'||!roles.includes(u.rol))fallo('Sin permiso.',403);return u;
}
export async function leer(id,modo,u,query={}){return db.transaction({isolationLevel:'REPEATABLE READ',readOnly:true},async t=>{
 const d=await cargar(id,t);if(modo==='comite')return d;
 if(modo==='publico'&&!d.programa.publicado)return {...d,programa:{publicado:false,sesiones:[]},trabajos:[]};
 if(modo==='autor'){if(!d.programa.publicado)return [];const mapa=new Map(d.trabajos.map(x=>[x.id,x]));return d.programa.sesiones.flatMap(s=>s.trabajoIds.flatMap((id,i)=>{const trabajo=mapa.get(id);return trabajo&&(trabajo.autorPrincipalId===u.id||trabajo.coautorIds.includes(u.id))?[{trabajo,sesion:s,orden:i+1,total:s.trabajoIds.length,horario:horario(s,i)}]:[];}));}
 try{validarPrograma(d.programa.sesiones,d.trabajos);}catch{return {...d,programa:{publicado:false,sesiones:[]},trabajos:[]};}const ids=new Set(d.trabajos.map(x=>x.id));const sesiones=d.programa.sesiones.filter(s=>(!query.fecha||s.fecha===query.fecha)&&(!query.ejeId||s.ejeId===Number(query.ejeId))&&(!query.sala||s.sala===query.sala)).map(s=>({...s,trabajoIds:s.trabajoIds.filter(x=>ids.has(x))}));const visibles=new Set(sesiones.flatMap(s=>s.trabajoIds));return {...d,programa:{publicado:true,sesiones},trabajos:d.trabajos.filter(x=>visibles.has(x.id)).map(({autorPrincipalId,coautorIds,...x})=>x)};
 });}
export async function cambiar(id,accion,sid,body){return db.transaction(async t=>{
 const q={transaction:t};const ed=await dependencias().Edicion.findByPk(id,{...q,lock:t.LOCK.UPDATE});if(!ed)fallo('Edición inexistente.',404);
 const d=await cargar(id,t), ss=d.programa.sesiones;const s=ss.find(x=>x.id===sid);if(!['crear','publicar'].includes(accion)&&!s)fallo('Sesión inexistente.',404);
 if(accion==='crear'){const datos=datosSesion(body,d.ejes);ss.push({...datos,trabajoIds:[]});validarPrograma(ss,d.trabajos);await Sesion.create({...datos,edicionId:id},q);}
 else if(accion==='editar'){const datos=datosSesion(body,d.ejes);Object.assign(s,datos);validarPrograma(ss,d.trabajos);await Sesion.update(datos,{...q,where:{id:sid,edicionId:id}});}
 else if(accion==='eliminar'){await Asignacion.destroy({...q,where:{sesionId:sid}});await Sesion.destroy({...q,where:{id:sid,edicionId:id}});}
 else if(accion==='orden'){if(!Array.isArray(body.trabajoIds)||!body.trabajoIds.every(idValido))fallo('Lista de trabajos inválida.',400);if(!Array.isArray(body.ordenAnterior)||JSON.stringify(body.ordenAnterior)!==JSON.stringify(s.trabajoIds))fallo('El orden cambió. Recargue el programa antes de continuar.');const antes=new Set(s.trabajoIds), despues=new Set(body.trabajoIds);if(despues.size!==body.trabajoIds.length)fallo('No se permiten trabajos duplicados.',400);const agregados=[...despues].filter(x=>!antes.has(x)),quitados=[...antes].filter(x=>!despues.has(x));if(agregados.length>1||quitados.length>1||(agregados.length&&quitados.length))fallo('Modifique una asignación a la vez.',400);s.trabajoIds=body.trabajoIds;validarPrograma(ss,d.trabajos);await Asignacion.destroy({...q,where:{sesionId:sid}});await Asignacion.bulkCreate(s.trabajoIds.map((trabajoId,i)=>({sesionId:sid,trabajoId,orden:i+1})),q);}
 else if(accion==='publicar'){if(!ss.length)fallo('Cree al menos una sesión.');validarPrograma(ss,d.trabajos);}
 await Programa.upsert({edicionId:id,publicado:accion==='publicar'},q);return cargar(id,t);
 });}
