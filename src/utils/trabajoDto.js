import { aIsoLima, combinar } from './fechas.js';

const iso = (d) => (d ? new Date(d).toISOString() : null);

/** igual que el front, id = codigo */
export function trabajoDTO(t) {
  const a = t.autorPrincipal;
  return {
    id: t.codigo,
    estado: t.estado,
    autorPrincipal: {
      usuarioId: a.id,
      nombreCompleto: `${a.nombres} ${a.apellidos}`.trim(),
      correo: a.correo,
      institucion: a.institucion,
    },
    titulo: t.titulo,
    tipoId: t.tipoId ?? null,
    ejeId: t.ejeId ?? null,
    resumen: t.resumen,
    palabrasClave: t.palabrasClave || [],
    enlaceDocumento: t.enlaceDocumento,
    coautores: (t.coautores || [])
      .slice()
      .sort((x, y) => x.posicion - y.posicion)
      .map((c) => ({ nombreCompleto: c.nombre, correo: c.correo, institucion: c.institucion })),
    correspondencia: t.correspondenciaCorreo || a.correo,
    correspondenciaConfirmada: t.correspondenciaConfirmada,
    creadoEn: iso(t.createdAt),
    actualizadoEn: iso(t.updatedAt),
    enviadoEn: iso(t.fechaEnvio),
    version: t.version,
  };
}

export function catalogosDTO({ edicion, fechas, ejes, tipos, criterios }) {
  const porClave = Object.fromEntries(fechas.map((f) => [f.claveEtapa, combinar(f.fecha, f.hora)]));
  return {
    edicion: { id: edicion.id, nombre: edicion.nombre, anio: edicion.año ?? edicion.anio },
    etapa: edicion.estado,
    fechas: {
      cierre: porClave.recepcion ?? aIsoLima(edicion.fechaCierreRecepcion),
      revision: porClave.revision ?? null,
      publicacion: porClave.publicacion ?? null,
      versionFinal: porClave.version_final ?? null, // DEP-HU2-versionFinal: no existe aún
    },
    tipos: tipos.map((t) => ({
      id: t.id,
      nombre: t.nombre,
      maxCoautores: t.maxCoautores,
      admiteCoautores: t.admiteCoautores,
      maxPalabras: t.unidadExtension === 'palabras' ? t.extensionMaxima : null,
      extensionMaxima: t.extensionMaxima,
      unidadExtension: t.unidadExtension,
      formato: t.formatoEsperado,
    })),
    ejes: ejes.map((e) => ({ id: e.id, nombre: e.nombre })),
    criterios: criterios.map((c) => ({ id: c.id, nombre: c.nombre, peso: c.pesoPorcentaje })),
  };
}