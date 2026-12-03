import EdicionRepository from '../repositories/EdicionRepository.js';
import EjeTematicoRepository from '../repositories/EjeTematicoRepository.js';
import TipoTrabajoRepository from '../repositories/TipoTrabajoRepository.js';
import FechaLimiteRepository from '../repositories/FechaLimiteRepository.js';
import CriterioEvaluacionRepository from '../repositories/CriterioEvaluacionRepository.js';

function crearError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function manejarError(res, error) {
  const status = error.status || 500;
  res.status(status).json({
    ok: false,
    mensaje: status === 500 ? 'Error interno del servidor.' : error.message,
  });
}

async function buscarEdicionOrThrow(id) {
  const edicion = await EdicionRepository.findOne(id);
  if (!edicion) {
    throw crearError(404, `No se encontró la edición con id ${id}.`);
  }
  return edicion;
}

class EdicionController {
  async listar(req, res) {
    try {
      const ediciones = await EdicionRepository.findAll();
      res.status(200).json({ ok: true, data: ediciones });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async obtenerPorId(req, res) {
    try {
      const edicion = await buscarEdicionOrThrow(req.params.id);
      res.status(200).json({ ok: true, data: edicion });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async actualizar(req, res) {
    try {
      const edicion = await buscarEdicionOrThrow(req.params.id);
      const datos = req.body || {};

      const payload = {
        nombre:
          datos.nombre !== undefined
            ? String(datos.nombre).trim()
            : edicion.nombre,
        año:
          datos.año !== undefined
            ? Number(datos.año)
            : datos.anio !== undefined
            ? Number(datos.anio)
            : edicion.año,
        sede:
          datos.sede !== undefined ? String(datos.sede).trim() : edicion.sede,
        descripcion:
          datos.descripcion !== undefined
            ? String(datos.descripcion).trim()
            : edicion.descripcion,
        fechaCierreRecepcion:
          datos.fechaCierreRecepcion !== undefined
            ? datos.fechaCierreRecepcion
            : edicion.fechaCierreRecepcion,
      };

      if (!payload.nombre || !payload.sede || !payload.descripcion) {
        throw crearError(400, 'Nombre, sede y descripción son obligatorios.');
      }
      if (Number.isNaN(payload.año) || payload.año < 2024 || payload.año > 2100) {
        throw crearError(400, 'El año de la edición debe estar entre 2024 y 2100.');
      }
      if (payload.descripcion.length > 400) {
        throw crearError(
          400,
          'La descripción no puede superar los 400 caracteres.'
        );
      }

      await EdicionRepository.update(payload, req.params.id);
      const actualizada = await buscarEdicionOrThrow(req.params.id);
      res.status(200).json({ ok: true, data: actualizada });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async cambiarEstado(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const nuevoEstado = req.body?.estado;

      const estadosValidos = {
        en_preparacion: 'En preparación',
        recepcion_abierta: 'Recepción abierta',
        en_revision: 'En revisión',
        cerrada: 'Cerrada',
      };

      if (!nuevoEstado || !estadosValidos[nuevoEstado]) {
        throw crearError(400, 'Estado de edición no válido.');
      }

      if (nuevoEstado === 'en_revision') {
        const criterios = await CriterioEvaluacionRepository.findByEdicionId(
          req.params.id
        );
        const sumaPesos = criterios.reduce(
          (acc, c) => acc + Number(c.pesoPorcentaje || 0),
          0
        );
        if (sumaPesos !== 100) {
          throw crearError(
            400,
            `No se puede pasar a revisión: los criterios suman ${sumaPesos}% y deben sumar exactamente 100%.`
          );
        }
      }

      await EdicionRepository.update(
        {
          estado: nuevoEstado,
          estadoEtiqueta: estadosValidos[nuevoEstado],
        },
        req.params.id
      );

      const actualizada = await buscarEdicionOrThrow(req.params.id);
      res.status(200).json({ ok: true, data: actualizada });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async crearEje(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const datos = req.body || {};
      const nombre = String(datos.nombre || '').trim();
      const descripcion = String(datos.descripcion || '').trim();
      const responsable = datos.responsable
        ? String(datos.responsable).trim()
        : 'Sin asignar';

      if (!nombre || !descripcion) {
        throw crearError(
          400,
          'El nombre y la descripción del eje temático son obligatorios.'
        );
      }

      const eje = await EjeTematicoRepository.create({
        edicionId: Number(req.params.id),
        nombre,
        descripcion,
        responsable,
        trabajosAsociados: Number(datos.trabajosAsociados || 0),
      });

      res.status(201).json({ ok: true, data: eje });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async eliminarEje(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const eje = await EjeTematicoRepository.findOne(req.params.ejeId);

      if (!eje || Number(eje.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Eje temático no encontrado en esta edición.');
      }
      if (Number(eje.trabajosAsociados || 0) > 0) {
        throw crearError(
          400,
          'No se puede eliminar un eje temático que ya tiene trabajos asociados.'
        );
      }

      await EjeTematicoRepository.remove(req.params.ejeId);
      res
        .status(200)
        .json({ ok: true, data: { eliminado: true, id: Number(req.params.ejeId) } });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async crearTipoTrabajo(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const datos = req.body || {};
      const nombre = String(datos.nombre || '').trim();
      const extensionMaxima = Number(datos.extensionMaxima);
      const unidadExtension = String(datos.unidadExtension || '').trim();
      const formatoEsperado = String(datos.formatoEsperado || '').trim();
      const admiteCoautores = Boolean(datos.admiteCoautores);
      const maxCoautores = admiteCoautores ? Number(datos.maxCoautores || 1) : 0;

      if (!nombre || !unidadExtension || !formatoEsperado) {
        throw crearError(
          400,
          'Nombre, unidad de extensión y formato esperado son obligatorios.'
        );
      }
      if (Number.isNaN(extensionMaxima) || extensionMaxima <= 0) {
        throw crearError(400, 'La extensión máxima debe ser mayor que 0.');
      }
      if (admiteCoautores && (Number.isNaN(maxCoautores) || maxCoautores < 1)) {
        throw crearError(
          400,
          'Si admite coautores, el máximo de coautores debe ser al menos 1.'
        );
      }

      const tipo = await TipoTrabajoRepository.create({
        edicionId: Number(req.params.id),
        nombre,
        extensionMaxima,
        unidadExtension,
        formatoEsperado,
        admiteCoautores,
        maxCoautores,
      });

      res.status(201).json({ ok: true, data: tipo });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async eliminarTipoTrabajo(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const tipo = await TipoTrabajoRepository.findOne(req.params.tipoId);

      if (!tipo || Number(tipo.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Tipo de trabajo no encontrado en esta edición.');
      }

      await TipoTrabajoRepository.remove(req.params.tipoId);
      res.status(200).json({
        ok: true,
        data: { eliminado: true, id: Number(req.params.tipoId) },
      });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async actualizarFechaLimite(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const fechaItem = await FechaLimiteRepository.findOne(req.params.fechaId);

      if (!fechaItem || Number(fechaItem.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Fecha límite no encontrada en esta edición.');
      }

      const datos = req.body || {};
      const fecha =
        datos.fecha !== undefined ? String(datos.fecha).trim() : fechaItem.fecha;
      const hora =
        datos.hora !== undefined ? String(datos.hora).trim() : fechaItem.hora;
      const etapa =
        datos.etapa !== undefined ? String(datos.etapa).trim() : fechaItem.etapa;

      if (!fecha || !hora || !etapa) {
        throw crearError(400, 'Etapa, fecha y hora son obligatorias.');
      }

      await FechaLimiteRepository.update(
        { etapa, fecha, hora },
        req.params.fechaId
      );
      const actualizada = await FechaLimiteRepository.findOne(req.params.fechaId);
      res.status(200).json({ ok: true, data: actualizada });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async crearCriterio(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const datos = req.body || {};
      const nombre = String(datos.nombre || '').trim();
      const descripcion = String(datos.descripcion || '').trim();
      const pesoPorcentaje = Number(datos.pesoPorcentaje);

      if (!nombre || !descripcion) {
        throw crearError(
          400,
          'Nombre y descripción del criterio son obligatorios.'
        );
      }
      if (
        Number.isNaN(pesoPorcentaje) ||
        pesoPorcentaje <= 0 ||
        pesoPorcentaje > 100
      ) {
        throw crearError(400, 'El peso del criterio debe estar entre 1 y 100.');
      }

      const criteriosActuales =
        await CriterioEvaluacionRepository.findByEdicionId(req.params.id);
      const sumaActual = criteriosActuales.reduce(
        (acc, c) => acc + Number(c.pesoPorcentaje || 0),
        0
      );

      if (sumaActual + pesoPorcentaje > 100) {
        throw crearError(
          400,
          `El peso excede el 100% permitido (actual: ${sumaActual}%, disponible: ${
            100 - sumaActual
          }%).`
        );
      }

      const criterio = await CriterioEvaluacionRepository.create({
        edicionId: Number(req.params.id),
        nombre,
        descripcion,
        pesoPorcentaje,
      });

      res.status(201).json({ ok: true, data: criterio });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async eliminarCriterio(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const criterio = await CriterioEvaluacionRepository.findOne(
        req.params.criterioId
      );

      if (
        !criterio ||
        Number(criterio.edicionId) !== Number(req.params.id)
      ) {
        throw crearError(
          404,
          'Criterio de evaluación no encontrado en esta edición.'
        );
      }

      await CriterioEvaluacionRepository.remove(req.params.criterioId);
      res.status(200).json({
        ok: true,
        data: { eliminado: true, id: Number(req.params.criterioId) },
      });
    } catch (error) {
      manejarError(res, error);
    }
  }
    // 1. Reemplaza tu cambiarEstado actual por este:
  async cambiarEstado(req, res) {
    try {
      const edicion = await buscarEdicionOrThrow(req.params.id);
      const nuevoEstado = req.body?.estado;

      const estadosValidos = {
        en_preparacion: 'En preparación',
        recepcion_abierta: 'Recepción abierta',
        en_revision: 'En revisión',
        cerrada: 'Cerrada',
      };

      if (!nuevoEstado || !estadosValidos[nuevoEstado]) {
        throw crearError(400, 'Estado de edición no válido.');
      }

      // Validar transiciones lógicas
      const transiciones = {
        en_preparacion: ['recepcion_abierta'],
        recepcion_abierta: ['en_revision'],
        en_revision: ['cerrada'],
        cerrada: [],
      };

      if (!transiciones[edicion.estado].includes(nuevoEstado)) {
        throw crearError(400, `Transición no permitida: ${edicion.estado} → ${nuevoEstado}.`);
      }

      if (nuevoEstado === 'en_revision') {
        const criterios = await CriterioEvaluacionRepository.findByEdicionId(req.params.id);
        const sumaPesos = criterios.reduce((acc, c) => acc + Number(c.pesoPorcentaje || 0), 0);
        if (sumaPesos !== 100) {
          throw crearError(400, `Los criterios suman ${sumaPesos}% y deben sumar exactamente 100%.`);
        }
      }

      await EdicionRepository.update(
        { estado: nuevoEstado, estadoEtiqueta: estadosValidos[nuevoEstado] },
        req.params.id
      );

      const actualizada = await buscarEdicionOrThrow(req.params.id);
      res.status(200).json({ ok: true, data: actualizada });
    } catch (error) {
      manejarError(res, error);
    }
  }

  // 2. Nuevos métodos (Pégalos debajo del anterior):
  async crear(req, res) {
    try {
      const datos = req.body || {};
      const nombre = String(datos.nombre || '').trim();
      const sede = String(datos.sede || '').trim();
      const descripcion = String(datos.descripcion || '').trim();
      const anio = Number(datos.año || datos.anio);

      if (!nombre || !sede || !descripcion) {
        throw crearError(400, 'Nombre, sede y descripción son obligatorios.');
      }
      if (Number.isNaN(anio) || anio < 2024 || anio > 2100) {
        throw crearError(400, 'El año debe estar entre 2024 y 2100.');
      }

      const edicion = await EdicionRepository.create({
        nombre, año: anio, sede, descripcion,
        estado: 'en_preparacion',
        estadoEtiqueta: 'En preparación',
        fechaCierreRecepcion: datos.fechaCierreRecepcion || null,
      });

      res.status(201).json({ ok: true, data: edicion });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async actualizarEje(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const eje = await EjeTematicoRepository.findOne(req.params.ejeId);

      if (!eje || Number(eje.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Eje temático no encontrado en esta edición.');
      }

      const datos = req.body || {};
      const nombre = datos.nombre !== undefined ? String(datos.nombre).trim() : eje.nombre;
      const descripcion = datos.descripcion !== undefined ? String(datos.descripcion).trim() : eje.descripcion;
      const responsable = datos.responsable !== undefined ? String(datos.responsable).trim() : eje.responsable;

      if (!nombre || !descripcion) {
        throw crearError(400, 'Nombre y descripción del eje son obligatorios.');
      }

      await EjeTematicoRepository.update({ nombre, descripcion, responsable }, req.params.ejeId);
      res.status(200).json({ ok: true, data: await EjeTematicoRepository.findOne(req.params.ejeId) });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async actualizarTipoTrabajo(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const tipo = await TipoTrabajoRepository.findOne(req.params.tipoId);

      if (!tipo || Number(tipo.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Tipo de trabajo no encontrado en esta edición.');
      }

      const datos = req.body || {};
      const payload = {
        nombre: datos.nombre !== undefined ? String(datos.nombre).trim() : tipo.nombre,
        extensionMaxima: datos.extensionMaxima !== undefined ? Number(datos.extensionMaxima) : tipo.extensionMaxima,
        unidadExtension: datos.unidadExtension !== undefined ? String(datos.unidadExtension).trim() : tipo.unidadExtension,
        formatoEsperado: datos.formatoEsperado !== undefined ? String(datos.formatoEsperado).trim() : tipo.formatoEsperado,
        admiteCoautores: datos.admiteCoautores !== undefined ? Boolean(datos.admiteCoautores) : tipo.admiteCoautores,
        maxCoautores: datos.maxCoautores !== undefined ? Number(datos.maxCoautores) : tipo.maxCoautores,
      };

      if (payload.extensionMaxima <= 0) {
        throw crearError(400, 'La extensión máxima debe ser mayor que 0.');
      }

      await TipoTrabajoRepository.update(payload, req.params.tipoId);
      res.status(200).json({ ok: true, data: await TipoTrabajoRepository.findOne(req.params.tipoId) });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async crearFechaLimite(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const datos = req.body || {};
      const etapa = String(datos.etapa || '').trim();
      const claveEtapa = String(datos.claveEtapa || '').trim();
      const fecha = String(datos.fecha || '').trim();
      const hora = String(datos.hora || '').trim();

      if (!etapa || !claveEtapa || !fecha || !hora) {
        throw crearError(400, 'Etapa, clave, fecha y hora son obligatorias.');
      }

      const creada = await FechaLimiteRepository.create({
        edicionId: Number(req.params.id),
        claveEtapa, etapa, fecha, hora,
        color: datos.color || null,
      });

      res.status(201).json({ ok: true, data: creada });
    } catch (error) {
      manejarError(res, error);
    }
  }

  async actualizarCriterio(req, res) {
    try {
      await buscarEdicionOrThrow(req.params.id);
      const criterio = await CriterioEvaluacionRepository.findOne(req.params.criterioId);

      if (!criterio || Number(criterio.edicionId) !== Number(req.params.id)) {
        throw crearError(404, 'Criterio no encontrado en esta edición.');
      }

      const datos = req.body || {};
      const nombre = datos.nombre !== undefined ? String(datos.nombre).trim() : criterio.nombre;
      const descripcion = datos.descripcion !== undefined ? String(datos.descripcion).trim() : criterio.descripcion;
      const pesoPorcentaje = datos.pesoPorcentaje !== undefined ? Number(datos.pesoPorcentaje) : criterio.pesoPorcentaje;

      if (!nombre || !descripcion) {
        throw crearError(400, 'Nombre y descripción del criterio son obligatorios.');
      }
      if (Number.isNaN(pesoPorcentaje) || pesoPorcentaje <= 0 || pesoPorcentaje > 100) {
        throw crearError(400, 'El peso debe estar entre 1 y 100.');
      }

      const otrosCriterios = await CriterioEvaluacionRepository.findByEdicionId(req.params.id);
      const sumaOtros = otrosCriterios
        .filter(c => Number(c.id) !== Number(req.params.criterioId))
        .reduce((acc, c) => acc + Number(c.pesoPorcentaje || 0), 0);

      if (sumaOtros + pesoPorcentaje > 100) {
        throw crearError(400, `El peso excede el 100% permitido (disponible: ${100 - sumaOtros}%).`);
      }

      await CriterioEvaluacionRepository.update({ nombre, descripcion, pesoPorcentaje }, req.params.criterioId);
      res.status(200).json({ ok: true, data: await CriterioEvaluacionRepository.findOne(req.params.criterioId) });
    } catch (error) {
      manejarError(res, error);
    }
  }
  
}

export default new EdicionController();