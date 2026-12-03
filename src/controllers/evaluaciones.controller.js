import service from "../services/evaluaciones.service.js";
import { sendError } from "../utils/errores.js";

const findAll = async (req, resp) => {
  try {
    return resp.status(200).json(await service.listar(req.query));
  } catch (error) {
    return sendError(error, resp);
  }
}

const findOne = async (req, resp) => {
  try {
    return resp.status(200).json(await service.obtener(req.params.revisionId));
  } catch (error) {
    return sendError(error, resp);
  }
}

const guardarBorrador = async (req, resp) => {
  try {
    return resp.status(200).json(await service.guardarBorrador(req.params.revisionId, req.body));
  } catch (error) {
    return sendError(error, resp);
  }
}

const enviar = async (req, resp) => {
  try {
    return resp.status(201).json(await service.enviar(req.params.revisionId, req.body));
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = { findAll, findOne, guardarBorrador, enviar }

export default controller;
