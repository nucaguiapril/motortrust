// src/repositories/servicio.repository.js
import { pool } from "../utils/db.js";

export const servicioRepository = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT id, nombre, descripcion, categoria, activo,
              created_at AS createdAt, updated_at AS updatedAt
       FROM servicios
       ORDER BY created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT id, nombre, descripcion, categoria, activo,
              created_at AS createdAt, updated_at AS updatedAt
       FROM servicios WHERE id = ?`,
      [id]
    );
    return rows[0] ?? null;
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO servicios (nombre, descripcion, categoria, activo)
       VALUES (?, ?, ?, ?)`,
      [
        data.nombre,
        data.descripcion ?? null,
        data.categoria ?? null,
        data.activo ? 1 : 0
      ]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const fields = [];
    const values = [];

    if (data.nombre !== undefined) { fields.push("nombre = ?"); values.push(data.nombre); }
    if (data.descripcion !== undefined) { fields.push("descripcion = ?"); values.push(data.descripcion); }
    if (data.categoria !== undefined) { fields.push("categoria = ?"); values.push(data.categoria); }
    if (data.activo !== undefined) { fields.push("activo = ?"); values.push(data.activo ? 1 : 0); }

    if (!fields.length) return this.findById(id);

    values.push(id);
    const [result] = await pool.query(
      `UPDATE servicios SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.query(
      `DELETE FROM servicios WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }
};
