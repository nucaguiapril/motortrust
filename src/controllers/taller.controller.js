// src/controllers/taller.controller.js
import { TallerCreateSchema, TallerUpdateSchema } from "../models/taller.model.js";
import { tallerService } from "../services/taller.service.js";

export const listarTalleres = async (_req, res, next) => {
  try {
    const data = await tallerService.listar();
    res.json({ data });
  } catch (e) { next(e); }
};

export const obtenerTaller = async (req, res, next) => {
  try {
    const t = await tallerService.obtener(req.params.id);
    res.json(t);
  } catch (e) { next(e); }
};

export const crearTaller = async (req, res, next) => {
  try {
    const payload = TallerCreateSchema.parse(req.body);
    const t = await tallerService.crear(payload);
    res.status(201).json(t);
  } catch (e) { next(e); }
};

export const actualizarTaller = async (req, res, next) => {
  try {
    const payload = TallerUpdateSchema.parse(req.body);
    const t = await tallerService.actualizar(req.params.id, payload);
    res.json(t);
  } catch (e) { next(e); }
};

export const eliminarTaller = async (req, res, next) => {
  try {
    await tallerService.eliminar(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
};
