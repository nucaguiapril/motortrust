// src/routes/index.js
import { Router } from "express";
import authRouter from "./auth.routes.js";
import clientesRouter from "./clientes.routes.js";
import talleresRouter from "./talleres.routes.js";
import serviciosRouter from "./servicios.routes.js";
import vehiculosRouter from "./vehiculos.routes.js";
import { authRequired, requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.use("/auth", authRouter);

// ===== Grupo ADMIN: todo queda bajo /api/admin/... =====
const adminRouter = Router();

// /api/admin/clientes
adminRouter.use("/clientes", clientesRouter);

// /api/admin/talleres
adminRouter.use("/talleres", talleresRouter);

// /api/admin/servicios
adminRouter.use("/servicios", serviciosRouter);

// /api/admin/vehiculos
adminRouter.use("/vehiculos", vehiculosRouter);

// Protegemos todo el grupo admin con auth + admin
router.use("/admin", authRequired, requireAdmin, adminRouter);

export default router;
