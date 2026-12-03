import sequelize from "../config/database.js"
import 'dotenv/config';
import '../models/relaciones.js'
import Edicion from '../models/Edicion.js'
import EjeTematico from '../models/EjeTematico.js';
import TipoTrabajo from '../models/TipoTrabajo.js';
import FechaLimite from '../models/FechaLimite.js';
import CriterioEvaluacion from '../models/CriterioEvaluacion.js';

import {
  edicionInicial,
  ejesTematicosIniciales,
  tiposTrabajoIniciales,
  fechasLimiteIniciales,
  criteriosEvaluacionIniciales,
} from './semilla/edicionSemilla.js';

async function migrate() {
  // 1. Iniciamos la transacción
  const t = await sequelize.transaction();

  try {
    await sequelize.authenticate();
    
    // 2. Pasamos la transacción en cada operación
    await sequelize.sync({ force: true, transaction: t });

    const edicionCreada = await Edicion.create(edicionInicial, { transaction: t });
    const edicionId = edicionCreada.id;

    await EjeTematico.bulkCreate(
      ejesTematicosIniciales.map((item) => ({ ...item, edicionId })),
      { transaction: t }
    );

    await TipoTrabajo.bulkCreate(
      tiposTrabajoIniciales.map((item) => ({ ...item, edicionId })),
      { transaction: t }
    );

    await FechaLimite.bulkCreate(
      fechasLimiteIniciales.map((item) => ({ ...item, edicionId })),
      { transaction: t }
    );

    await CriterioEvaluacion.bulkCreate(
      criteriosEvaluacionIniciales.map((item) => ({ ...item, edicionId })),
      { transaction: t }
    );

    // Actualizar secuencias de PostgreSQL tras insertar IDs manuales
    await sequelize.query(`SELECT setval(pg_get_serial_sequence('ediciones', 'id'), COALESCE(MAX(id), 1)) FROM ediciones;`, { transaction: t });
    await sequelize.query(`SELECT setval(pg_get_serial_sequence('ejes_tematicos', 'id'), COALESCE(MAX(id), 1)) FROM ejes_tematicos;`, { transaction: t });
    await sequelize.query(`SELECT setval(pg_get_serial_sequence('tipos_trabajo', 'id'), COALESCE(MAX(id), 1)) FROM tipos_trabajo;`, { transaction: t });
    await sequelize.query(`SELECT setval(pg_get_serial_sequence('criterios_evaluacion', 'id'), COALESCE(MAX(id), 1)) FROM criterios_evaluacion;`, { transaction: t });

    // 3. Si todo sale bien, confirmamos los cambios
    await t.commit();
    console.log('Migración terminada con éxito!');
  } catch (error) {
    // 4. Si algo falla, deshacemos todos los cambios
    await t.rollback();
    console.error('Error en la migración:', error);
    
    // 5. Le decimos a la terminal que el proceso falló
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

migrate();