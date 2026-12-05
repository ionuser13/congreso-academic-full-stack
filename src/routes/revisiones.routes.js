import express from 'express';
import controller from '../controllers/revisiones.controller.js';

const router = express.Router();

// Las rutas con texto fijo van ANTES de /:id, si no Express las toma como id.
router.get('/seguimiento', controller.seguimiento);              // vista 4.4
router.get('/carga-revisores', controller.cargaRevisores);       // vista 4.3
router.get('/resumen-trabajos', controller.resumenTrabajos);     // vista 4.1
router.get('/trabajos', controller.trabajosRecibidos);           // vista 4.1
router.get('/candidatos/:trabajoId', controller.candidatos);     // modal 4.2

router.get('/', controller.findAll);        // ?trabajoId= &revisorId= &estado=
router.get('/:id', controller.findOne);
router.post('/', controller.create);        // asignar (uno o varios trabajos)
router.put('/:id/retiro', controller.retirar);  // retirar con motivo (+ reemplazo)

export default router;
