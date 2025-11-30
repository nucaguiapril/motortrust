// src/controllers/servicio.controller.js
import { ServicioCreateSchema, ServicioUpdateSchema } from "../models/servicio.model.js";
import { servicioService } from "../services/servicio.service.js";

export const listarServicios = async (_req, res, next) => {
  try {
    const data = await servicioService.listar();
    res.json({ data });
  } catch (e) { next(e); }
};

export const obtenerServicio = async (req, res, next) => {
  try {
    const s = await servicioService.obtener(req.params.id);
    res.json(s);
  } catch (e) { next(e); }
};

export const crearServicio = async (req, res, next) => {
  try {
    const payload = ServicioCreateSchema.parse(req.body);
    const s = await servicioService.crear(payload);
    res.status(201).json(s);
  } catch (e) { next(e); }
};

export const actualizarServicio = async (req, res, next) => {
  try {
    const payload = ServicioUpdateSchema.parse(req.body);
    const s = await servicioService.actualizar(req.params.id, payload);
    res.json(s);
  } catch (e) { next(e); }
};

export const eliminarServicio = async (req, res, next) => {
  try {
    await servicioService.eliminar(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
};
