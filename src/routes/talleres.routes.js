// src/routes/talleres.routes.js
import { Router } from "express";
import {
  listarTalleres,
  obtenerTaller,
  crearTaller,
  actualizarTaller,
  eliminarTaller
} from "../controllers/taller.controller.js";

const router = Router();

router.get("/", listarTalleres);
router.get("/:id", obtenerTaller);
router.post("/", crearTaller);
router.patch("/:id", actualizarTaller);
router.delete("/:id", eliminarTaller);

export default router;
