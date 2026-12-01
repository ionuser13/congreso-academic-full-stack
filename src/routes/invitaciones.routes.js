import express from 'express';
import controller from '../controllers/invitaciones.controller.js';

const router = express.Router();

router.get('/:codigo', controller.findOne);                   // valida el código
router.post('/:codigo/registro', controller.registrar);       // registro del comité

export default router;
