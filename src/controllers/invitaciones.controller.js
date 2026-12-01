import service from "../services/auth.service.js";
import { sendError } from "../utils/errores.js";

const findOne = async (req, resp) => {
  try {
    const invitacion = await service.validarInvitacion(req.params.codigo);
    const { codigo, correo, fechaVencimiento } = invitacion;
    return resp.status(200).json({ codigo, correo, fechaVencimiento });
  } catch (error) {
    return sendError(error, resp);
  }
}

const registrar = async (req, resp) => {
  try {
    const respuesta = await service.registrarComite(req.params.codigo, req.body);
    return resp.status(201).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = { findOne, registrar }

export default controller;
