import sequelize from "../config/database.js"
import '../models/relaciones.js'

// Crea las tablas y carga los datos semilla de la primera entrega.
// Cada integrante agrega aquí sus bulkCreate, en orden de dependencias
// (HU-1 → HU-2 → HU-3 → HU-4 → HU-5 → HU-6).

async function migrate() {
  try {
    await sequelize.sync({ force: true })

    console.log('Migracion terminada!')
  } catch (error) {
    console.log(error)
  } finally {
    await sequelize.close()
  }
}

migrate();
