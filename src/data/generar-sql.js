// Genera sql/inserts.sql a partir de los datos semilla.
// Sirve cuando no se puede ejecutar "npm run migrate" (por ejemplo, en una PC
// de la universidad): se pega el archivo en el SQL Editor de Neon y se ejecuta.
// Uso: npm run sql
import { readFileSync, writeFileSync } from 'node:fs'
import { cifrarContrasena } from '../utils/cifrado.js'

const leerJson = (archivo) =>
  JSON.parse(readFileSync(new URL(`./semilla/${archivo}`, import.meta.url), 'utf8'));

const v = (valor) => {
  if (valor === null || valor === undefined) return 'NULL';
  if (typeof valor === 'number' || typeof valor === 'boolean') return String(valor);
  return `'${String(valor).replace(/'/g, "''")}'`;
};

const insert = (tabla, filas) => {
  if (filas.length === 0) return '';
  const columnas = Object.keys(filas[0]);
  const valores = filas.map((f) => `  (${columnas.map((c) => v(f[c])).join(', ')})`).join(',\n');
  return `INSERT INTO "${tabla}" (${columnas.map((c) => `"${c}"`).join(', ')}) VALUES\n${valores};\n`;
};

const ahora = new Date().toISOString();
const usuariosSemilla = leerJson('usuarios.json');
const invitacionesSemilla = leerJson('invitacionesComite.json');

const usuarios = usuariosSemilla.map((u) => ({
  id: u.id, nombres: u.nombres, apellidos: u.apellidos, correo: u.correo,
  contrasena: cifrarContrasena(u.contrasena), institucion: u.institucion,
  carrera: u.carrera || '', codigoAlumno: u.codigoAlumno || '', rol: u.rol,
  estado: u.estado, fechaRegistro: u.fechaRegistro, intentosFallidos: 0,
  createdAt: ahora, updatedAt: ahora
}));

let idLinea = 0;
const lineas = usuariosSemilla.flatMap((u) =>
  (u.lineasInteres || []).map((ejeId) => ({ id: ++idLinea, ejeId, usuarioId: u.id, createdAt: ahora, updatedAt: ahora }))
);

const invitaciones = invitacionesSemilla.map((inv, i) => ({
  id: i + 1, codigo: inv.codigo, correo: inv.correo, fechaVencimiento: inv.fechaVencimiento,
  usada: inv.usada, invitadoPor: inv.invitadoPor, createdAt: ahora, updatedAt: ahora
}));

// Las tablas son las mismas que crea Sequelize (sync) a partir de los modelos.
const sql = `-- Congreso Académico Estudiantil · tablas y datos semilla
-- Generado con: npm run sql  (no editar a mano)
-- Pegar en Neon → SQL Editor → Run.

-- ---------- HU-1 — Cuenta y acceso ----------
CREATE TABLE IF NOT EXISTS "usuarios" (
  "id" SERIAL,
  "nombres" VARCHAR(255) NOT NULL,
  "apellidos" VARCHAR(255) NOT NULL,
  "correo" VARCHAR(255) NOT NULL UNIQUE,
  "contrasena" VARCHAR(255) NOT NULL,
  "institucion" VARCHAR(255) NOT NULL,
  "carrera" VARCHAR(255) NOT NULL DEFAULT '',
  "codigoAlumno" VARCHAR(255) NOT NULL DEFAULT '',
  "rol" VARCHAR(255) NOT NULL,
  "estado" VARCHAR(255) NOT NULL DEFAULT 'activo',
  "fechaRegistro" DATE NOT NULL,
  "intentosFallidos" INTEGER NOT NULL DEFAULT 0,
  "bloqueadoHasta" TIMESTAMP WITH TIME ZONE,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "lineas_interes" (
  "id" SERIAL,
  "ejeId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "usuarioId" INTEGER REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "invitaciones_comite" (
  "id" SERIAL,
  "codigo" VARCHAR(255) NOT NULL UNIQUE,
  "correo" VARCHAR(255) NOT NULL,
  "fechaVencimiento" DATE NOT NULL,
  "usada" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "invitadoPor" INTEGER REFERENCES "usuarios" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
  PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "tokens_recuperacion" (
  "id" SERIAL,
  "token" VARCHAR(255) NOT NULL UNIQUE,
  "vence" TIMESTAMP WITH TIME ZONE NOT NULL,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
  "usuarioId" INTEGER REFERENCES "usuarios" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
  PRIMARY KEY ("id")
);

TRUNCATE "tokens_recuperacion", "invitaciones_comite", "lineas_interes", "usuarios" RESTART IDENTITY CASCADE;

${insert('usuarios', usuarios)}
${insert('lineas_interes', lineas)}
${insert('invitaciones_comite', invitaciones)}
SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT MAX(id) FROM usuarios));
SELECT setval(pg_get_serial_sequence('lineas_interes', 'id'), (SELECT MAX(id) FROM lineas_interes));
SELECT setval(pg_get_serial_sequence('invitaciones_comite', 'id'), (SELECT MAX(id) FROM invitaciones_comite));

-- ---------- HU-2 a HU-6 ----------
-- Cada integrante agrega sus tablas y datos en este generador.
`;

writeFileSync(new URL('../../sql/inserts.sql', import.meta.url), sql);
console.log('sql/inserts.sql generado.');
