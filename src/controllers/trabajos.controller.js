import * as svc from '../services/trabajos.service.js';

export const catalogos = async (req, res) => res.json(await svc.obtenerCatalogos());
export const listar = async (req, res) => res.json({ trabajos: await svc.listarMisTrabajos(req.autor) });
export const detalle = async (req, res) => res.json(await svc.obtenerDetalle(req.params.codigo, req.autor));
export const crear = async (req, res) => res.status(201).json(await svc.crearBorrador(req.autor, req.body ?? {}));
export const actualizar = async (req, res) => res.json(await svc.actualizarDatos(req.params.codigo, req.autor, req.body ?? {}));
export const coautores = async (req, res) => res.json(await svc.reemplazarCoautores(req.params.codigo, req.autor, req.body ?? {}));
export const enviar = async (req, res) => res.json(await svc.enviar(req.params.codigo, req.autor, req.body ?? {}));