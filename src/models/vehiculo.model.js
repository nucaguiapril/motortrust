// src/models/vehiculo.model.js
import { z } from "zod";

export const VehiculoCreateSchema = z.object({
  clienteId: z.number().int().positive(),
  marca: z.string().min(1).trim(),
  modelo: z.string().min(1).trim(),
  anio: z.number().int().min(1900).max(2100),
  placa: z.string().trim().optional(),
  vin: z.string().trim().optional(),
  color: z.string().trim().optional()
});

export const VehiculoUpdateSchema = VehiculoCreateSchema.partial().extend({
  clienteId: z.number().int().positive().optional()
});
