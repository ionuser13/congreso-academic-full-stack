import express from 'express';
import controller from '../controllers/recuperacion.controller.js';

const router = express.Router();

router.post('/', controller.solicitar);                       // genera el enlace
router.get('/:token', controller.verificar);                  // ¿el enlace sigue vigente?
router.put('/:token', controller.restablecer);                // nueva contraseña

export default router;
