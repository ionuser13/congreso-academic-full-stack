import sequelize from "../config/database.js"
import { Usuario, LineaInteres, InvitacionComite } from '../models/relaciones.js'
import { cifrarContrasena } from '../utils/cifrado.js'
import { readFileSync } from 'node:fs'

// Carga en PostgreSQL los MISMOS datos semilla de la primera entrega
// (antes estaban en src/shared/mocks/ del front).
const leerJson = (archivo) =>
  JSON.parse(readFileSync(new URL(`./semilla/${archivo}`, import.meta.url), 'utf8'));

// ---------- HU-1 ----------
const usuariosSemilla = leerJson('usuarios.json');
const invitacionesSemilla = leerJson('invitacionesComite.json');

const usuarios = usuariosSemilla.map(({ lineasInteres, contrasena, ...u }) => ({
  ...u,
  contrasena: cifrarContrasena(contrasena)        // se guardan cifradas
}));

const lineasInteres = usuariosSemilla.flatMap((u) =>
  (u.lineasInteres || []).map((ejeId) => ({ usuarioId: u.id, ejeId }))
);

const invitaciones = invitacionesSemilla.map((inv, i) => ({ id: i + 1, ...inv }));

async function migrate() {
  try {
    await sequelize.sync({ force: true })

    // HU-1
    await Usuario.bulkCreate(usuarios);
    await LineaInteres.bulkCreate(lineasInteres);
    await InvitacionComite.bulkCreate(invitaciones);

    // HU-2 a HU-6: cada integrante agrega aquí sus bulkCreate (en orden de dependencias).

    // Ajusta los contadores de id para que los nuevos registros no choquen.
    for (const tabla of ['usuarios', 'lineas_interes', 'invitaciones_comite']) {
      await sequelize.query(
        `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), COALESCE((SELECT MAX(id) FROM ${tabla}), 1))`
      )
    }

    console.log('Migracion terminada!')

  } catch (error) {
    console.log(error)
  } finally {
    await sequelize.close()
  }
}

migrate();
