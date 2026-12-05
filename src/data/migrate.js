import sequelize from '../config/database.js';
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import {
  Edicion,
  EjeTematico,
  TipoTrabajo,
  FechaLimite,
  CriterioEvaluacion,
  Usuario,
  LineaInteres,
  InvitacionComite,
  Revision,
  Evaluacion,
  Programa,
  Sesion,
  Asignacion,
} from '../models/relaciones.js';
import { cifrarContrasena } from '../utils/cifrado.js';
import {
  edicionInicial,
  ejesTematicosIniciales,
  tiposTrabajoIniciales,
  fechasLimiteIniciales,
  criteriosEvaluacionIniciales,
} from './semilla/edicionSemilla.js';
import {sembrarTrabajos} from './sembrarTrabajos.js';

const leerJson = (archivo) =>
  JSON.parse(readFileSync(new URL(`./semilla/${archivo}`, import.meta.url), 'utf8'));

// ----------- HU-1 -----------
const usuariosSemilla = leerJson('usuarios.json');
const invitacionesSemilla = leerJson('invitacionesComite.json');

const usuarios = usuariosSemilla.map(({ lineasInteres, contrasena, ...u }) => ({
  ...u,
  contrasena: cifrarContrasena(contrasena),
}));

const lineasInteres = usuariosSemilla.flatMap((u) =>
  (u.lineasInteres || []).map((ejeId) => ({ usuarioId: u.id, ejeId }))
);

const invitaciones = invitacionesSemilla.map((inv, i) => ({ id: i + 1, ...inv }));

// ---------- HU-4 ----------
// Asignaciones de revisor de la primera entrega. Los ids son los que
// referencia evaluaciones.revisionId (HU-5), así que no deben cambiarse.
const revisiones = leerJson('revisiones.json');

// ---------- HU-5 ----------
// Las evaluaciones semilla son las revisiones ya entregadas de la primera entrega.
// fechaEnvio queda vacía: la fecha de entrega viene de la asignación (HU-4).
const evaluaciones = leerJson('evaluaciones.json');

async function migrate() {
  const t = await sequelize.transaction();

  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true, transaction: t });

    // ----------- HU-2: Edición, ejes (101-106), tipos (201-204), fechas y criterios -----------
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

    // ----------- HU-1: Usuarios, líneas de interés e invitaciones -----------
    await Usuario.bulkCreate(usuarios, { transaction: t });
    await LineaInteres.bulkCreate(lineasInteres, { transaction: t });
    await InvitacionComite.bulkCreate(invitaciones, { transaction: t });

    // ----------- HU-3: Trabajos y coautores -----------
    await sembrarTrabajos(t);
    // ----------- HU-4: Asignaciones de revisión (después de HU-1) -----------
    await Revision.bulkCreate(revisiones, { transaction: t });

    // ----------- HU-5: Evaluaciones (después de HU-4: referencian revisionId) -----------
    await Evaluacion.bulkCreate(evaluaciones, { transaction: t });

    // ----------- HU-6: Programa y sesiones de demostración -----------
    const programaSemilla = leerJson('programa.json');
    await Programa.create({ ...programaSemilla.programa, edicionId }, { transaction: t });
    const sesiones = await Sesion.bulkCreate(
      programaSemilla.sesiones.map(s => ({ ...s, edicionId })),
      { transaction: t, returning: true }
    );
    const programaTrabajos = leerJson('programaTrabajos.json');
    await Asignacion.bulkCreate(
      programaTrabajos.map(a => ({
        sesionId: sesiones[a.sesion - 1].id,
        trabajoId: a.trabajoId,
        orden: a.orden
      })),
      { transaction: t }
    );
    // Actualizar secuencias de PostgreSQL tras insertar IDs manuales
    const tablas = [
      'ediciones',
      'ejes_tematicos',
      'tipos_trabajo',
      'fechas_limite',
      'criterios_evaluacion',
      'usuarios',
      'lineas_interes',
      'invitaciones_comite',
      'revisiones',
      'evaluaciones',
      'decisiones_finales',
    ];

    for (const tabla of tablas) {
      await sequelize.query(
        `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), COALESCE((SELECT MAX(id) FROM ${tabla}), 1));`,
        { transaction: t }
      );
    }

    await t.commit();
    console.log('Migración terminada con éxito!');
  } catch (error) {
    await t.rollback();
    console.error('Error en la migración:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

migrate();