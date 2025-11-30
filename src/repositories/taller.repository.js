// src/repositories/taller.repository.js
import { pool } from "../utils/db.js";

export const tallerRepository = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT id, nombre, email, telefono, descripcion,
              calle, numero_ext AS numeroExt, numero_int AS numeroInt,
              colonia, ciudad, estado, cp,
              activo,
              created_at AS createdAt, updated_at AS updatedAt
       FROM talleres
       ORDER BY created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, nombre, email, telefono, descripcion,
              calle, numero_ext AS numeroExt, numero_int AS numeroInt,
              colonia, ciudad, estado, cp,
              activo,
              created_at AS createdAt, updated_at AS updatedAt
       FROM talleres WHERE id = ?`,
      [id]
    );
    return rows[0] ?? null;
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO talleres
         (nombre, email, telefono, descripcion,
          calle, numero_ext, numero_int,
          colonia, ciudad, estado, cp, activo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.nombre,
        data.email,
        data.telefono ?? null,
        data.descripcion ?? null,
        data.calle,
        data.numeroExt,
        data.numeroInt ?? null,
        data.colonia,
        data.ciudad,
        data.estado,
        data.cp,
        data.activo ? 1 : 0
      ]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const fields = [];
    const values = [];

    if (data.nombre !== undefined) { fields.push("nombre = ?"); values.push(data.nombre); }
    if (data.email !== undefined) { fields.push("email = ?"); values.push(data.email); }
    if (data.telefono !== undefined) { fields.push("telefono = ?"); values.push(data.telefono); }
    if (data.descripcion !== undefined) { fields.push("descripcion = ?"); values.push(data.descripcion); }
    if (data.calle !== undefined) { fields.push("calle = ?"); values.push(data.calle); }
    if (data.numeroExt !== undefined) { fields.push("numero_ext = ?"); values.push(data.numeroExt); }
    if (data.numeroInt !== undefined) { fields.push("numero_int = ?"); values.push(data.numeroInt); }
    if (data.colonia !== undefined) { fields.push("colonia = ?"); values.push(data.colonia); }
    if (data.ciudad !== undefined) { fields.push("ciudad = ?"); values.push(data.ciudad); }
    if (data.estado !== undefined) { fields.push("estado = ?"); values.push(data.estado); }
    if (data.cp !== undefined) { fields.push("cp = ?"); values.push(data.cp); }
    if (data.activo !== undefined) { fields.push("activo = ?"); values.push(data.activo ? 1 : 0); }

    if (!fields.length) return this.findById(id);

    values.push(id);
    const [result] = await pool.query(
      `UPDATE talleres SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.query(
      `DELETE FROM talleres WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }
};
