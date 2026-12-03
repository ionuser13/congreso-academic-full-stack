-- Congreso Académico Estudiantil · tablas y datos semilla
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

INSERT INTO "usuarios" ("id", "nombres", "apellidos", "correo", "contrasena", "institucion", "carrera", "codigoAlumno", "rol", "estado", "fechaRegistro", "intentosFallidos", "createdAt", "updatedAt") VALUES
  (1, 'Rosa María', 'Quispe Ttito', 'rosa.quispe@aloe.ulima.edu.pe', '430b2bde01745a38b34650ebb23ec852:d12de75557328f8bc33848be8e567a5d7ddb9300bf95b01ccd78f018b13f559032609a42cc191feb6c18b06913cbd4a5dd6d1e841baff6d9ba9cf1a301353ad1', 'Universidad de Lima', 'Ingeniería de Sistemas', '20211547', 'autor', 'activo', '2026-08-18', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (2, 'Luis Fernando', 'Ramírez Cárdenas', 'luis.ramirez@ulima.edu.pe', 'b9b07616cbe66141993d7d3574980e87:393413a2151ccbfe8e6e062aba3fe328ee17e6c62fa0dc0e106a6784341fc01e21f4e8386cfea16099d96c0d0ffcdc99866f0b0d58fd9eecf8f9d537e7b92990', 'Universidad de Lima', 'Ingeniería de Sistemas', '', 'revisor', 'activo', '2026-08-20', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (3, 'Diego Alonso', 'Chávez Manrique', 'diego.chavez@aloe.ulima.edu.pe', '866ae5754bb648c56acf32eb04511da2:d9e4b59cae152f85e6ae2da576f32e2422bf6588c8ce00be8303ddba0293ed9a58154a401810b06f091e4a2e070e3fcfb366333f92118c7e45fed5f530f540c8', 'Universidad de Lima', 'Ingeniería Industrial', '20201233', 'ambos', 'activo', '2026-08-25', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (4, 'Ana', 'Salazar Bermúdez', 'ana.salazar@ulima.edu.pe', 'c2942d1c3a1f042673969a9c1df1f9c6:0a2bf19738cad92e8620673984998c982aff093d098d884bc599476d813f01c8cd3e28b65af8bfcd37ace6531037dda84896d03fde0170fab3354ae0c934ed9c', 'Universidad de Lima', '', '', 'comite', 'activo', '2026-08-01', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (5, 'Carla', 'Huamán Rojas', 'carla.huaman@aloe.ulima.edu.pe', '0e289bcba39f8b21f9044b506f323ffe:6f771a826150fd5a4a82913f7ef86552165cf325249bef38e14d517d0f0f02048ff71ff21dccc806099469f0944a824e076f6ff50f394144f8dc920a706154c5', 'Universidad de Lima', 'Ingeniería Civil', '20221088', 'autor', 'bloqueado', '2026-09-02', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (6, 'Carmen', 'Effio Vargas', 'carmen.effio@ulima.edu.pe', '787ff4ea30a0f32c1e857989c79c01b7:8c017c80bce6e4acc2f938c72e920df36da51f1d54ce12f0af4bbba2a1c70aece73d863a8454213654b69a61538dd2683cb3c7ce80326a5137600487213b28c3', 'Universidad de Lima', 'Ingeniería Ambiental', '', 'revisor', 'activo', '2026-08-20', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (7, 'Jorge', 'Palomino Ávila', 'jorge.palomino@ulima.edu.pe', 'c208e8ea1860b769d064fc2ebc59dcd9:bcf08eeb90611f805fbecdd869a56bc94ad252d13cac529271f318897463248a35fae557749373160dd3c1248844f608895cc5186935080a37b8e45115c23c47', 'Universidad de Lima', 'Ingeniería Industrial', '', 'revisor', 'activo', '2026-08-21', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (8, 'Milagros', 'Yupanqui Ríos', 'milagros.yupanqui@ulima.edu.pe', 'b87c1bbf2bb1fdd00d0a7b5b1ffa3c40:d02594c587feb6533737861c021a4e8625f14469f47964066962ee179996f6a048810e3bb57ecdefb28c59c56f3ae2293a9dd768a4859834122fa7fc23d92596', 'Universidad de Lima', 'Ingeniería de Sistemas', '', 'ambos', 'activo', '2026-08-22', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (9, 'Óscar', 'Nakamura Trigoso', 'onakamura@pucp.edu.pe', '0401812f4f910859b69df7b3494fbfe7:d64d1ae6509e5566ccb1b607a95f33148fa03a77be2545878f14944c7eadac81677fe2a15abbc7df833c8e118c713305e3e46d0f3804e043f24df6f72bc474d9', 'Pontificia Universidad Católica del Perú', 'Ingeniería Informática', '', 'revisor', 'activo', '2026-08-23', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (10, 'Renzo', 'Bustamante Loayza', 'renzo.bustamante@up.edu.pe', 'b22e79e9731cc81024770972aad18860:905acf0e2b4c124d1caea4d9d982ab19af628b069c0df3f9e3cc7678a23a73107504926893053db1cac9d850c1a802fcccbf2b2020b186731327f2d3c67f6e27', 'Universidad del Pacífico', 'Economía', '', 'revisor', 'activo', '2026-08-24', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (11, 'Patricia', 'Zegarra Coronado', 'patricia.zegarra@ulima.edu.pe', '9ddb3b1ab1e4ca851bb005716541372b:b9d59ace69868f3ef239083656be2b1718e6efe80632946da78048c9c903120c7323c5ef02b5f8072eab7663abd2d89ed4a24f894c17714b7729b9757c570766', 'Universidad de Lima', 'Administración', '', 'revisor', 'activo', '2026-08-26', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (12, 'Álvaro', 'Ccahuana Pinto', 'alvaro.ccahuana@uni.edu.pe', '6f8b65f9af6ed840e784bab033277c66:60ddef3bbaefa5451c8675ed494503d1a94816f22541c4b94f77492e7227ebd3ca48883e49ce41b892bb365bee07ccce5bc9854e102be0aadf38c313ccb9d646', 'Universidad Nacional de Ingeniería', 'Ingeniería Sanitaria', '', 'revisor', 'activo', '2026-08-27', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (13, 'Nadia', 'Loli Quiroz', 'nadia.loli@ulima.edu.pe', 'ac34cbe082500ed01493bbafe9c88fa4:f99763bb0380a122ecb3c3d8f1b51770fddd6fb7eff188ab3dfb753cdf6e78c48435a578daac622543dd80d7bf3801fda9626de36a66f1eb7070486adf531603', 'Universidad de Lima', 'Psicología', '', 'revisor', 'activo', '2026-09-05', 0, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z');

INSERT INTO "lineas_interes" ("id", "ejeId", "usuarioId", "createdAt", "updatedAt") VALUES
  (1, 101, 2, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (2, 102, 2, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (3, 104, 2, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (4, 103, 3, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (5, 103, 6, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (6, 102, 6, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (7, 104, 7, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (8, 102, 7, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (9, 105, 8, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (10, 101, 9, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (11, 106, 9, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (12, 106, 10, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (13, 104, 11, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (14, 103, 12, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (15, 105, 13, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (16, 103, 13, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z');

INSERT INTO "invitaciones_comite" ("id", "codigo", "correo", "fechaVencimiento", "usada", "invitadoPor", "createdAt", "updatedAt") VALUES
  (1, 'COM-2026-A7K2', 'carmen.effio@ulima.edu.pe', '2026-12-31', false, 4, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (2, 'COM-2026-B3M9', 'jorge.palomino@ulima.edu.pe', '2026-12-31', false, 4, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z'),
  (3, 'COM-2026-X1V0', 'renzo.bustamante@ulima.edu.pe', '2026-08-31', false, 4, '2026-11-28T12:58:42.513Z', '2026-11-28T12:58:42.513Z');

SELECT setval(pg_get_serial_sequence('usuarios', 'id'), (SELECT MAX(id) FROM usuarios));
SELECT setval(pg_get_serial_sequence('lineas_interes', 'id'), (SELECT MAX(id) FROM lineas_interes));
SELECT setval(pg_get_serial_sequence('invitaciones_comite', 'id'), (SELECT MAX(id) FROM invitaciones_comite));

-- ---------- HU-2 a HU-6 ----------
-- Cada integrante agrega sus tablas y datos en este generador.
