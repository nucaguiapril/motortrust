// src/services/servicio.service.js
import { servicioRepository } from "../repositories/servicio.repository.js";

export const servicioService = {
  async listar() {
    return servicioRepository.findAll();
  },

  async obtener(id) {
    const s = await servicioRepository.findById(id);
    if (!s) {
      const err = new Error("Servicio no encontrado");
      err.status = 404;
      throw err;
    }
    return s;
  },

  async crear(payload) {
    return servicioRepository.create(payload);
  },

  async actualizar(id, payload) {
    const s = await servicioRepository.update(id, payload);
    if (!s) {
      const err = new Error("Servicio no encontrado");
      err.status = 404;
      throw err;
    }
    return s;
  },

  async eliminar(id) {
    const ok = await servicioRepository.remove(id);
    if (!ok) {
      const err = new Error("Servicio no encontrado");
      err.status = 404;
      throw err;
    }
  }
};
