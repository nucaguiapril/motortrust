// src/controllers/vehiculo.controller.js
import { VehiculoCreateSchema, VehiculoUpdateSchema } from "../models/vehiculo.model.js";
import { vehiculoService } from "../services/vehiculo.service.js";

export const listarVehiculos = async (_req, res, next) => {
  try {
    const data = await vehiculoService.listar();
    res.json({ data });
  } catch (e) { next(e); }
};

export const obtenerVehiculo = async (req, res, next) => {
  try {
    const v = await vehiculoService.obtener(req.params.id);
    res.json(v);
  } catch (e) { next(e); }
};

export const crearVehiculo = async (req, res, next) => {
  try {
    const payload = VehiculoCreateSchema.parse(req.body);
    const v = await vehiculoService.crear(payload);
    res.status(201).json(v);
  } catch (e) { next(e); }
};

export const actualizarVehiculo = async (req, res, next) => {
  try {
    const payload = VehiculoUpdateSchema.parse(req.body);
    const v = await vehiculoService.actualizar(req.params.id, payload);
    res.json(v);
  } catch (e) { next(e); }
};

export const eliminarVehiculo = async (req, res, next) => {
  try {
    await vehiculoService.eliminar(req.params.id);
    res.status(204).end();
  } catch (e) { next(e); }
};
