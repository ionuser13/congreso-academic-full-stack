import express from 'express';
import controller from '../controllers/usuarios.controller.js';

const router = express.Router();

router.get('/', controller.findAll);                          // ?rol=revisor
router.get('/existe', controller.existe);                     // ?correo=...
router.get('/:id', controller.findOne);
router.post('/', controller.create);                          // registro de participante
router.post('/login', controller.login);
router.put('/:id', controller.update);                        // Mi cuenta
router.patch('/:id/contrasena', controller.cambiarContrasena);

export default router;
