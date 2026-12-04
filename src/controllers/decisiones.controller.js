import service from "../services/decisiones.service.js";
import { sendError } from "../utils/errores.js";

const findOne = async (req, resp) => {
  try {
    return resp.status(200).json(await service.obtener(req.params.trabajoId));
  } catch (error) {
    return sendError(error, resp);
  }
}

const guardarBorrador = async (req, resp) => {
  try {
    return resp.status(200).json(await service.guardarBorrador(req.params.trabajoId, req.body));
  } catch (error) {
    return sendError(error, resp);
  }
}

const publicar = async (req, resp) => {
  try {
    return resp.status(201).json(await service.publicar(req.params.trabajoId, req.body));
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = { findOne, guardarBorrador, publicar }

export default controller;
