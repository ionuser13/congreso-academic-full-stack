import { Router } from 'express';
import EdicionController from '../controllers/EdicionController.js';

const router = Router();

// Rutas de la Edición
router.get('/', EdicionController.listar);
router.post('/', EdicionController.crear); // <-- NUEVO
router.get('/:id', EdicionController.obtenerPorId);
router.put('/:id', EdicionController.actualizar);
router.patch('/:id/estado', EdicionController.cambiarEstado);

// Rutas de Ejes Temáticos
router.post('/:id/ejes', EdicionController.crearEje);
router.put('/:id/ejes/:ejeId', EdicionController.actualizarEje); // <-- NUEVO
router.delete('/:id/ejes/:ejeId', EdicionController.eliminarEje);

// Rutas de Tipos de Trabajo
router.post('/:id/tipos-trabajo', EdicionController.crearTipoTrabajo);
router.put('/:id/tipos-trabajo/:tipoId', EdicionController.actualizarTipoTrabajo); // <-- NUEVO
router.delete('/:id/tipos-trabajo/:tipoId', EdicionController.eliminarTipoTrabajo);

// Rutas de Fechas Límite
router.post('/:id/fechas-limite', EdicionController.crearFechaLimite); // <-- NUEVO
router.put('/:id/fechas-limite/:fechaId', EdicionController.actualizarFechaLimite);

// Rutas de Criterios
router.post('/:id/criterios', EdicionController.crearCriterio);
router.put('/:id/criterios/:criterioId', EdicionController.actualizarCriterio); // <-- NUEVO
router.delete('/:id/criterios/:criterioId', EdicionController.eliminarCriterio);

export default router;