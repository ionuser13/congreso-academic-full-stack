import {sendError} from '../utils/errores.js';
import {leer,cambiar,usuario} from '../services/programa.service.js';
import {fallo,idValido} from '../services/programaReglas.js';
const id=v=>{const n=Number(v);if(!idValido(n))fallo('Identificador inválido.',400);return n;};
export const consulta=modo=>async(req,res)=>{try{const u=modo==='publico'?null:await usuario(req,modo==='comite'?['comite']:['autor','ambos']);res.json(await leer(id(req.params.edicionId),modo,u,req.query));}catch(e){sendError(e,res);}};
export const escritura=accion=>async(req,res)=>{try{await usuario(req,['comite']);res.status(accion==='crear'?201:200).json(await cambiar(id(req.params.edicionId),accion,req.params.sesionId?id(req.params.sesionId):null,req.body||{}));}catch(e){sendError(e,res);}};
