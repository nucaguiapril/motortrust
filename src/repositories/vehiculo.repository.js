// src/repositories/vehiculo.repository.js
import { pool } from "../utils/db.js";

export const vehiculoRepository = {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT v.id, v.cliente_id AS clienteId,
              v.marca, v.modelo, v.anio, v.placa, v.vin, v.color,
              v.created_at AS createdAt, v.updated_at AS updatedAt,
              c.nombre AS clienteNombre, c.email AS clienteEmail
       FROM vehiculos v
       JOIN clientes c ON c.id = v.cliente_id
       ORDER BY v.created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT v.id, v.cliente_id AS clienteId,
              v.marca, v.modelo, v.anio, v.placa, v.vin, v.color,
              v.created_at AS createdAt, v.updated_at AS updatedAt,
              c.nombre AS clienteNombre, c.email AS clienteEmail
       FROM vehiculos v
       JOIN clientes c ON c.id = v.cliente_id
       WHERE v.id = ?`,
      [id]
    );
    return rows[0] ?? null;
  },

  async create(data) {
    const [result] = await pool.query(
      `INSERT INTO vehiculos
         (cliente_id, marca, modelo, anio, placa, vin, color)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.clienteId,
        data.marca,
        data.modelo,
        data.anio,
        data.placa ?? null,
        data.vin ?? null,
        data.color ?? null
      ]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const fields = [];
    const values = [];

    if (data.clienteId !== undefined) { fields.push("cliente_id = ?"); values.push(data.clienteId); }
    if (data.marca !== undefined) { fields.push("marca = ?"); values.push(data.marca); }
    if (data.modelo !== undefined) { fields.push("modelo = ?"); values.push(data.modelo); }
    if (data.anio !== undefined) { fields.push("anio = ?"); values.push(data.anio); }
    if (data.placa !== undefined) { fields.push("placa = ?"); values.push(data.placa); }
    if (data.vin !== undefined) { fields.push("vin = ?"); values.push(data.vin); }
    if (data.color !== undefined) { fields.push("color = ?"); values.push(data.color); }

    if (!fields.length) return this.findById(id);

    values.push(id);
    const [result] = await pool.query(
      `UPDATE vehiculos SET ${fields.join(", ")} WHERE id = ?`,
      values
    );
    if (result.affectedRows === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const [result] = await pool.query(
      `DELETE FROM vehiculos WHERE id = ?`,
      [id]
    );
    return result.affectedRows > 0;
  }
};
