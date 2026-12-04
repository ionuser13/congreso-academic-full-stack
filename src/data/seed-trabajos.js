// src/data/seed-trabajos.js   →   npm run seed:trabajos
import 'dotenv/config';
import sequelize from '../config/database.js';
import { Trabajo, Coautor } from '../models/relaciones.js';
import { sembrarTrabajos } from './sembrarTrabajos.js';

async function main() {
  try {
    await sequelize.authenticate();
    await Trabajo.sync();  // crea la tabla solo si falta; NO borra nada
    await Coautor.sync();
    const n = await sequelize.transaction((t) => sembrarTrabajos(t));
    console.log(`Seed de trabajos listo: ${n} procesados.`);
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}
main();