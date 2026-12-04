import express from 'express';
import controller from '../controllers/evaluaciones.controller.js';

const router = express.Router();

router.get('/', controller.findAll);                         // ?revisorId= ?trabajoId= ?estado=
router.get('/:revisionId', controller.findOne);
router.put('/:revisionId', controller.guardarBorrador);      // guardar borrador
router.post('/:revisionId/enviar', controller.enviar);       // envío definitivo

export default router;
