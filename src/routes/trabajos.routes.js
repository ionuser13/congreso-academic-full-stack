import { Router } from 'express';
import { autenticar } from '../middlewares/autenticar.js';
import { cargarAutor } from '../middlewares/cargarAutor.js';
import { ErrorApi } from '../utils/errores.js';
import * as c from '../controllers/trabajos.controller.js';

const router = Router();
router.use(autenticar, cargarAutor);

router.get('/catalogos', c.catalogos);
router.get('/', c.listar);
router.get('/:codigo', c.detalle);
router.post('/', c.crear);
router.patch('/:codigo', c.actualizar);
router.put('/:codigo/coautores', c.coautores);
router.post('/:codigo/enviar', c.enviar);

router.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof ErrorApi) {
    return res.status(err.status).json({ error: err.codigo, mensaje: err.message, campos: err.extra?.campos });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'CONFLICTO', mensaje: 'Ya existe un registro con esos datos.' });
  }
  console.error('[HU-3]', err);
  return res.status(500).json({ error: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado.' });
});

export default router;