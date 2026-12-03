import service from "../services/auth.service.js";
import { sendError } from "../utils/errores.js";

// HU-1 — El controlador solo recibe la petición y arma la respuesta.
// La lógica está en auth.service.js y el acceso a datos en los repositorios.

const findAll = async (req, resp) => {
  try {
    const respuesta = await service.listar({ rol: req.query.rol });
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const existe = async (req, resp) => {
  try {
    const respuesta = await service.existeCorreo(req.query.correo);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const findOne = async (req, resp) => {
  try {
    const respuesta = await service.obtenerCuenta(req.params.id);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const create = async (req, resp) => {
  try {
    const respuesta = await service.registrar(req.body);
    return resp.status(201).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const update = async (req, resp) => {
  try {
    const respuesta = await service.actualizarCuenta(req.params.id, req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const cambiarContrasena = async (req, resp) => {
  try {
    const respuesta = await service.cambiarContrasena(req.params.id, req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const login = async (req, resp) => {
  try {
    const respuesta = await service.login(req.body);
    return resp.status(200).json(respuesta);
  } catch (error) {
    return sendError(error, resp);
  }
}

const controller = { findAll, existe, findOne, create, update, cambiarContrasena, login }

export default controller;
