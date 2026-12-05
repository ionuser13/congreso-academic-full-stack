import service from "../services/revisiones.service.js";
import { sendError } from "../utils/errores.js";

// HU-4 — El controlador solo recibe la petición y arma la respuesta.
// La lógica está en revisiones.service.js y el acceso a datos en el repositorio.

const findAll = async (req, resp) => {
  try {
    const respuesta = await service.listar({
      trabajoId: req.query.trabajoId,
      revisorId: req.query.revisorId,
      estado: req.query.estado,
      incluirRetiradas: req.query.incluirRetiradas === 'true'
    });
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const findOne = async (req, resp) => {
  try {
    const respuesta = await service.obtener(req.params.id);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

// Vista 4.4 — pendientes con las vencidas primero, más los totales.
const seguimiento = async (req, resp) => {
  try {
    const respuesta = await service.seguimiento();
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

// Vista 4.3 — carga de cada revisor.
const cargaRevisores = async (req, resp) => {
  try {
    const respuesta = await service.cargaRevisores();
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

// Vista 4.1 — resumen de revisiones por trabajo.
const resumenTrabajos = async (req, resp) => {
  try {
    const respuesta = await service.resumenTrabajos();
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

// Modal 4.2 — revisores candidatos con su conflicto y su carga.
const candidatos = async (req, resp) => {
  try {
    const respuesta = await service.candidatosPara(req.params.trabajoId);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const create = async (req, resp) => {
  try {
    const respuesta = await service.asignar(req.body);
    return resp.status(201).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const retirar = async (req, resp) => {
  try {
    const respuesta = await service.retirar(req.params.id, req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

// Vista 4.1 — listado de trabajos ya enviados.
const trabajosRecibidos = async (req, resp) => {
  try {
    const respuesta = await service.trabajosRecibidos();
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = {
  findAll, findOne, seguimiento, cargaRevisores, resumenTrabajos, trabajosRecibidos,
  candidatos, create, retirar
}

export default controller;
