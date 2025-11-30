// src/routes/vehiculos.routes.js
import { Router } from "express";
import {
  listarVehiculos,
  obtenerVehiculo,
  crearVehiculo,
  actualizarVehiculo,
  eliminarVehiculo
} from "../controllers/vehiculo.controller.js";

const router = Router();

router.get("/", listarVehiculos);
router.get("/:id", obtenerVehiculo);
router.post("/", crearVehiculo);
router.patch("/:id", actualizarVehiculo);
router.delete("/:id", eliminarVehiculo);

export default router;
