// src/services/taller.service.js
import { tallerRepository } from "../repositories/taller.repository.js";

export const tallerService = {
  async listar() {
    return tallerRepository.findAll();
  },

  async obtener(id) {
    const t = await tallerRepository.findById(id);
    if (!t) {
      const err = new Error("Taller no encontrado");
      err.status = 404;
      throw err;
    }
    return t;
  },

  async crear(payload) {
    try {
      return await tallerRepository.create(payload);
    } catch (e) {
      if (e?.code === "ER_DUP_ENTRY" || e?.errno === 1062) {
        const err = new Error("Email de taller ya está registrado");
        err.status = 409;
        throw err;
      }
      throw e;
    }
  },

  async actualizar(id, payload) {
    try {
      const updated = await tallerRepository.update(id, payload);
      if (!updated) {
        const err = new Error("Taller no encontrado");
        err.status = 404;
        throw err;
      }
      return updated;
    } catch (e) {
      if (e?.code === "ER_DUP_ENTRY" || e?.errno === 1062) {
        const err = new Error("Email de taller ya está registrado");
        err.status = 409;
        throw err;
      }
      throw e;
    }
  },

  async eliminar(id) {
    const ok = await tallerRepository.remove(id);
    if (!ok) {
      const err = new Error("Taller no encontrado");
      err.status = 404;
      throw err;
    }
  }
};
