// src/models/servicio.model.js
import { z } from "zod";

export const ServicioCreateSchema = z.object({
  nombre: z.string().min(1).trim(),
  descripcion: z.string().trim().optional(),
  categoria: z.string().trim().optional(),
  activo: z.boolean().optional()
});

export const ServicioUpdateSchema = ServicioCreateSchema.partial();
