// src/services/vehiculo.service.js
import { vehiculoRepository } from "../repositories/vehiculo.repository.js";

export const vehiculoService = {
  async listar() {
    return vehiculoRepository.findAll();
  },

  async obtener(id) {
    const v = await vehiculoRepository.findById(id);
    if (!v) {
      const err = new Error("Vehículo no encontrado");
      err.status = 404;
      throw err;
    }
    return v;
  },

  async crear(payload) {
    try {
      return await vehiculoRepository.create(payload);
    } catch (e) {
      if (e?.code === "ER_NO_REFERENCED_ROW_2" || e?.errno === 1452) {
        const err = new Error("El cliente asociado no existe");
        err.status = 400;
        throw err;
      }
      throw e;
    }
  },

  async actualizar(id, payload) {
    try {
      const v = await vehiculoRepository.update(id, payload);
      if (!v) {
        const err = new Error("Vehículo no encontrado");
        err.status = 404;
        throw err;
      }
      return v;
    } catch (e) {
      if (e?.code === "ER_NO_REFERENCED_ROW_2" || e?.errno === 1452) {
        const err = new Error("El cliente asociado no existe");
        err.status = 400;
        throw err;
      }
      throw e;
    }
  },

  async eliminar(id) {
    const ok = await vehiculoRepository.remove(id);
    if (!ok) {
      const err = new Error("Vehículo no encontrado");
      err.status = 404;
      throw err;
    }
  }
};
