// src/models/taller.model.js
import { z } from "zod";

export const TallerCreateSchema = z.object({
  nombre: z.string().min(1).trim(),
  email: z.string().email().trim(),
  telefono: z.string().min(1).trim().optional(),
  descripcion: z.string().trim().optional(),
  calle: z.string().min(1).trim(),
  numeroExt: z.string().min(1).trim(),
  numeroInt: z.string().trim().optional(),
  colonia: z.string().min(1).trim(),
  ciudad: z.string().min(1).trim(),
  estado: z.string().min(1).trim(),
  cp: z.string().min(1).trim(),
  activo: z.boolean().optional()
});

export const TallerUpdateSchema = TallerCreateSchema.partial();
