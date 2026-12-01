import service from "../services/auth.service.js";
import { sendError } from "../utils/errores.js";

const solicitar = async (req, resp) => {
  try {
    const respuesta = await service.solicitarRecuperacion(req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const verificar = async (req, resp) => {
  try {
    const respuesta = await service.verificarToken(req.params.token);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const restablecer = async (req, resp) => {
  try {
    const respuesta = await service.restablecerContrasena(req.params.token, req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = { solicitar, verificar, restablecer }

export default controller;
