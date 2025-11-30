// src/routes/servicios.routes.js
import { Router } from "express";
import {
  listarServicios,
  obtenerServicio,
  crearServicio,
  actualizarServicio,
  eliminarServicio
} from "../controllers/servicio.controller.js";

const router = Router();

router.get("/", listarServicios);
router.get("/:id", obtenerServicio);
router.post("/", crearServicio);
router.patch("/:id", actualizarServicio);
router.delete("/:id", eliminarServicio);

export default router;
