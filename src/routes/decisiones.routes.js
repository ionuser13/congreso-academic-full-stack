import express from 'express';
import controller from '../controllers/decisiones.controller.js';

const router = express.Router();

router.get('/:trabajoId', controller.findOne);
router.put('/:trabajoId', controller.guardarBorrador);       // guardar sin publicar
router.post('/:trabajoId/publicar', controller.publicar);    // publicar (no se puede deshacer)

export default router;
