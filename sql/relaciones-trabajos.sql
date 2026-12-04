-- Agrega las claves foráneas de HU-3 a tablas ya existentes sin borrar datos.
-- Requiere que existan trabajos, coautores, ediciones, usuarios,
-- tipos_trabajo y ejes_tematicos.
-- Si hay filas huérfanas, PostgreSQL rechazará la restricción y mostrará el error.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'trabajos'::regclass
      AND confrelid = 'ediciones'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE trabajos
      ADD CONSTRAINT trabajos_edicion_fk
      FOREIGN KEY ("edicionId") REFERENCES ediciones(id)
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'trabajos'::regclass
      AND confrelid = 'usuarios'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE trabajos
      ADD CONSTRAINT trabajos_autor_principal_fk
      FOREIGN KEY ("autorPrincipalId") REFERENCES usuarios(id)
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'trabajos'::regclass
      AND confrelid = 'tipos_trabajo'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE trabajos
      ADD CONSTRAINT trabajos_tipo_fk
      FOREIGN KEY ("tipoId") REFERENCES tipos_trabajo(id)
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'trabajos'::regclass
      AND confrelid = 'ejes_tematicos'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE trabajos
      ADD CONSTRAINT trabajos_eje_fk
      FOREIGN KEY ("ejeId") REFERENCES ejes_tematicos(id)
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'coautores'::regclass
      AND confrelid = 'trabajos'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE coautores
      ADD CONSTRAINT coautores_trabajo_fk
      FOREIGN KEY ("trabajoId") REFERENCES trabajos(id)
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'coautores'::regclass
      AND confrelid = 'usuarios'::regclass
      AND contype = 'f'
  ) THEN
    ALTER TABLE coautores
      ADD CONSTRAINT coautores_usuario_fk
      FOREIGN KEY ("usuarioId") REFERENCES usuarios(id)
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END
$$;
