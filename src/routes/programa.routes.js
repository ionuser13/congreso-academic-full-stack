import {Router} from 'express';
import {consulta,escritura} from '../controllers/programa.controller.js';
const r=Router();r.get('/:edicionId/publico',consulta('publico'));r.get('/:edicionId/mi-presentacion',consulta('autor'));r.get('/:edicionId',consulta('comite'));r.post('/:edicionId/sesiones',escritura('crear'));r.put('/:edicionId/sesiones/:sesionId',escritura('editar'));r.delete('/:edicionId/sesiones/:sesionId',escritura('eliminar'));r.put('/:edicionId/sesiones/:sesionId/trabajos',escritura('orden'));r.post('/:edicionId/publicar',escritura('publicar'));export default r;
