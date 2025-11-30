-- =========================================================
-- MotorTrust: BD de marketplace de talleres automotrices
-- Compatible con MySQL 8.x y MariaDB
-- =========================================================

-- 1) Crear base de datos (si no existe)
CREATE DATABASE IF NOT EXISTS `MotorTrust`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

-- 2) Usar la base
USE `MotorTrust`;

-- =========================================================
-- 3) Clientes (usuarios finales que tienen autos)
-- =========================================================
CREATE TABLE IF NOT EXISTS `clientes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_clientes_email` (`email`),
  KEY `idx_clientes_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- (Opcional) Cliente demo
INSERT INTO `clientes` (nombre, email, password_hash, activo) VALUES
(
  'Cliente Demo',
  'demo@motortrust.com',
  '$2b$10$uxN3uzuoAwWGEGjcDyR4h..JaW0iopIO2FZ19G8CtSzoqh2NmWUYW',
  1
);

-- =========================================================
-- 4) Direcciones de clientes (domicilio, lugar donde está el auto, etc.)
-- =========================================================
CREATE TABLE IF NOT EXISTS `direcciones_clientes` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cliente_id` BIGINT UNSIGNED NOT NULL,
  `alias` VARCHAR(50) DEFAULT NULL, -- Casa, Trabajo, etc.
  `calle` VARCHAR(150) NOT NULL,
  `numero_ext` VARCHAR(20) NOT NULL,
  `numero_int` VARCHAR(20) DEFAULT NULL,
  `colonia` VARCHAR(150) NOT NULL,
  `ciudad` VARCHAR(100) NOT NULL,
  `estado` VARCHAR(100) NOT NULL,
  `cp` VARCHAR(10) NOT NULL,
  `referencia` VARCHAR(255) DEFAULT NULL,
  `es_principal` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_dircli_cliente_id` (`cliente_id`),
  CONSTRAINT `fk_dircli_clientes`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 5) Vehículos de los clientes
-- =========================================================
CREATE TABLE IF NOT EXISTS `vehiculos` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cliente_id` BIGINT UNSIGNED NOT NULL,
  `marca` VARCHAR(80) NOT NULL,
  `modelo` VARCHAR(80) NOT NULL,
  `anio` SMALLINT UNSIGNED NOT NULL,
  `placa` VARCHAR(20) DEFAULT NULL,
  `vin` VARCHAR(30) DEFAULT NULL,
  `color` VARCHAR(30) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_vehiculos_placa` (`placa`),
  KEY `idx_vehiculos_cliente_id` (`cliente_id`),
  CONSTRAINT `fk_vehiculos_clientes`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 6) Talleres (proveedores del servicio)
-- =========================================================
CREATE TABLE IF NOT EXISTS `talleres` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(150) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `telefono` VARCHAR(20) DEFAULT NULL,
  `descripcion` TEXT DEFAULT NULL,
  `calle` VARCHAR(150) NOT NULL,
  `numero_ext` VARCHAR(20) NOT NULL,
  `numero_int` VARCHAR(20) DEFAULT NULL,
  `colonia` VARCHAR(150) NOT NULL,
  `ciudad` VARCHAR(100) NOT NULL,
  `estado` VARCHAR(100) NOT NULL,
  `cp` VARCHAR(10) NOT NULL,
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_talleres_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 7) Catálogo de tipos de servicios (mecánica, frenos, alineación, etc.)
-- =========================================================
CREATE TABLE IF NOT EXISTS `servicios` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(120) NOT NULL,
  `descripcion` VARCHAR(255) DEFAULT NULL,
  `categoria` VARCHAR(100) DEFAULT NULL, -- Mantenimiento, Motor, Frenos, Eléctrico, etc.
  `activo` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 8) Servicios que ofrece cada taller (many-to-many)
-- =========================================================
CREATE TABLE IF NOT EXISTS `taller_servicios` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `taller_id` BIGINT UNSIGNED NOT NULL,
  `servicio_id` BIGINT UNSIGNED NOT NULL,
  `precio_base` DECIMAL(10,2) DEFAULT NULL,
  `tiempo_estimado_horas` DECIMAL(5,2) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_taller_servicio` (`taller_id`, `servicio_id`),
  KEY `idx_ts_taller_id` (`taller_id`),
  KEY `idx_ts_servicio_id` (`servicio_id`),
  CONSTRAINT `fk_ts_talleres`
    FOREIGN KEY (`taller_id`) REFERENCES `talleres` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ts_servicios`
    FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 9) Solicitudes de servicio (el cliente describe el problema)
-- =========================================================
CREATE TABLE IF NOT EXISTS `solicitudes_servicio` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cliente_id` BIGINT UNSIGNED NOT NULL,
  `vehiculo_id` BIGINT UNSIGNED NOT NULL,
  `servicio_id` BIGINT UNSIGNED DEFAULT NULL,       -- tipo principal deseado (opcional)
  `taller_asignado_id` BIGINT UNSIGNED DEFAULT NULL, -- si ya se eligió taller
  `titulo` VARCHAR(150) NOT NULL,
  `descripcion_problema` TEXT NOT NULL,
  `estado` ENUM('ABIERTA','EN_COTIZACION','ASIGNADA','EN_PROCESO','FINALIZADA','CANCELADA')
           NOT NULL DEFAULT 'ABIERTA',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ss_cliente_id` (`cliente_id`),
  KEY `idx_ss_vehiculo_id` (`vehiculo_id`),
  KEY `idx_ss_taller_asignado_id` (`taller_asignado_id`),
  CONSTRAINT `fk_ss_clientes`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ss_vehiculos`
    FOREIGN KEY (`vehiculo_id`) REFERENCES `vehiculos` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ss_servicios`
    FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ss_taller_asignado`
    FOREIGN KEY (`taller_asignado_id`) REFERENCES `talleres` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 10) Cotizaciones de los talleres a una solicitud
-- =========================================================
CREATE TABLE IF NOT EXISTS `cotizaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `solicitud_id` BIGINT UNSIGNED NOT NULL,
  `taller_id` BIGINT UNSIGNED NOT NULL,
  `monto_estimado` DECIMAL(10,2) NOT NULL,
  `tiempo_estimado_dias` INT DEFAULT NULL,
  `comentarios` TEXT DEFAULT NULL,
  `estado` ENUM('ENVIADA','ACEPTADA','RECHAZADA','CADUCADA')
           NOT NULL DEFAULT 'ENVIADA',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cotizacion_solicitud_taller` (`solicitud_id`, `taller_id`),
  KEY `idx_cot_solicitud_id` (`solicitud_id`),
  KEY `idx_cot_taller_id` (`taller_id`),
  CONSTRAINT `fk_cot_solicitudes`
    FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_servicio` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_cot_talleres`
    FOREIGN KEY (`taller_id`) REFERENCES `talleres` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 11) Órdenes de servicio (cuando ya se decide quién y cuándo)
-- =========================================================
CREATE TABLE IF NOT EXISTS `ordenes_servicio` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `solicitud_id` BIGINT UNSIGNED NOT NULL,
  `cotizacion_id` BIGINT UNSIGNED DEFAULT NULL,
  `taller_id` BIGINT UNSIGNED NOT NULL,
  `cliente_id` BIGINT UNSIGNED NOT NULL,
  `vehiculo_id` BIGINT UNSIGNED NOT NULL,
  `estado` ENUM('PROGRAMADA','EN_PROCESO','FINALIZADA','CANCELADA')
           NOT NULL DEFAULT 'PROGRAMADA',
  `fecha_programada` DATETIME DEFAULT NULL,
  `fecha_entrega_estimada` DATETIME DEFAULT NULL,
  `fecha_entrega_real` DATETIME DEFAULT NULL,
  `monto_final` DECIMAL(10,2) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_os_solicitud_id` (`solicitud_id`),
  KEY `idx_os_cotizacion_id` (`cotizacion_id`),
  KEY `idx_os_taller_id` (`taller_id`),
  KEY `idx_os_cliente_id` (`cliente_id`),
  KEY `idx_os_vehiculo_id` (`vehiculo_id`),
  CONSTRAINT `fk_os_solicitudes`
    FOREIGN KEY (`solicitud_id`) REFERENCES `solicitudes_servicio` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_os_cotizaciones`
    FOREIGN KEY (`cotizacion_id`) REFERENCES `cotizaciones` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT `fk_os_talleres`
    FOREIGN KEY (`taller_id`) REFERENCES `talleres` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_os_clientes`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_os_vehiculos`
    FOREIGN KEY (`vehiculo_id`) REFERENCES `vehiculos` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 12) Pagos sobre órdenes de servicio
-- =========================================================
CREATE TABLE IF NOT EXISTS `pagos` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `orden_servicio_id` BIGINT UNSIGNED NOT NULL,
  `monto` DECIMAL(10,2) NOT NULL,
  `metodo_pago` ENUM('EFECTIVO','TARJETA','TRANSFERENCIA','OTRO') NOT NULL,
  `estado_pago` ENUM('PENDIENTE','APROBADO','RECHAZADO')
                NOT NULL DEFAULT 'PENDIENTE',
  `referencia_pasarela` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pagos_orden_servicio_id` (`orden_servicio_id`),
  CONSTRAINT `fk_pagos_ordenes`
    FOREIGN KEY (`orden_servicio_id`) REFERENCES `ordenes_servicio` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- =========================================================
-- 13) Reseñas de los clientes hacia los talleres
-- =========================================================
CREATE TABLE IF NOT EXISTS `resenas` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `orden_servicio_id` BIGINT UNSIGNED NOT NULL,
  `cliente_id` BIGINT UNSIGNED NOT NULL,
  `taller_id` BIGINT UNSIGNED NOT NULL,
  `calificacion` TINYINT UNSIGNED NOT NULL, -- 1 a 5
  `comentario` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_resena_orden` (`orden_servicio_id`),
  KEY `idx_resenas_cliente_id` (`cliente_id`),
  KEY `idx_resenas_taller_id` (`taller_id`),
  CONSTRAINT `fk_resenas_ordenes`
    FOREIGN KEY (`orden_servicio_id`) REFERENCES `ordenes_servicio` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_resenas_clientes`
    FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_resenas_talleres`
    FOREIGN KEY (`taller_id`) REFERENCES `talleres` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
