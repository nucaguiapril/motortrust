````markdown
# MotorTrust API 🔧🚗  

Backend para una plataforma que conecta **personas con automóvil** y **talleres mecánicos**.  
Con esta API puedes:

- Registrar clientes.
- Autenticar clientes mediante login (JWT).
- Gestionar la información de clientes (listar, consultar, crear, actualizar, eliminar).

---

## 🧩 Arquitectura y Stack

- Node.js (ESM)
- Express 5
- mysql2/promise (pool de conexiones y consultas preparadas)
- Zod (validación de datos de entrada)
- bcryptjs (hash de contraseñas)
- jsonwebtoken (JWT para autenticación)
- Nodemon (entorno de desarrollo)

Patrón de organización sugerido:

- **Rutas** → gestionan las URLs y métodos HTTP.
- **Controladores** → coordinan la lógica de cada endpoint.
- **Servicios** → contienen la lógica de negocio (MotorTrust).
- **Repositorios** → encapsulan el acceso a MySQL.
- **Middlewares** → autenticación, manejo de errores, 404, etc.

---

## ✅ Prerrequisitos

- **Node.js** ≥ 18
- **MySQL** 8.x o **MariaDB**
- Usuario de MySQL con permisos para:
  - Crear bases de datos
  - Crear tablas
  - Insertar / consultar información

Opcional:

- **MySQL Workbench**, **HeidiSQL** o herramienta similar para trabajar con la base.

---

## 📁 Estructura del proyecto (sugerida)

```text
src/
  app.js
  server.js

  routes/
    index.js
    auth.routes.js
    clientes.routes.js

  controllers/
    auth.controller.js
    cliente.controller.js

  services/
    auth.service.js
    cliente.service.js

  repositories/
    cliente.repository.js

  models/
    auth.model.js
    cliente.model.js

  middlewares/
    auth.js
    errorHandler.js
    notFound.js

  utils/
    db.js

bd/
  motortrust.sql

.env
````

Puedes extender esta estructura a futuro (vehículos, talleres, etc.), pero este README se enfoca únicamente en **clientes**.

---

## 🗄️ Base de datos

En la carpeta `bd/` debe existir el archivo:

```text
bd/motortrust.sql
```

Ese script se encarga de:

* Crear la base de datos `MotorTrust`.
* Crear la tabla `clientes` (y otras necesarias para el proyecto, si las incluyes).
* Insertar, si quieres, uno o varios clientes demo.

### Ejecutar el script

Desde la raíz del proyecto:

```bash
mysql -u <USUARIO> -p < ./bd/motortrust.sql
```

O usando tu GUI favorita (Workbench, HeidiSQL, etc.), abres el script y lo ejecutas.

---

## 🔐 Archivo `.env`

Crea un archivo `.env` en la raíz del proyecto:

```env
# Servidor HTTP
PORT=3000

# Base de datos MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=TU_USUARIO
MYSQL_PASSWORD=TU_PASSWORD
MYSQL_DB=MotorTrust
MYSQL_CONN_LIMIT=10

# JWT
JWT_SECRET=CAMBIA_ESTE_TEXTO_POR_ALGO_LARGO_Y_SEGURO
JWT_EXPIRES_IN=2h
```

> Asegúrate de agregar `.env` a tu `.gitignore` para no subirlo al repositorio.

---

## ▶️ Puesta en marcha

### Instalar dependencias

```bash
npm install
```

### Modo desarrollo

```bash
npm run dev
```

La API quedará escuchando (por ejemplo) en:

```text
http://localhost:3000/
```

### Modo producción / ejecución simple

```bash
npm start
# o:
node src/server.js
```

---

## 🔌 Endpoints: Clientes

> Nota: se asume que estas rutas están bajo un prefijo como `/api` o `/api/v1` según tu configuración de `routes/index.js`.

Los endpoints de **clientes** normalmente estarán protegidos por JWT, excepto quizá el registro inicial, dependiendo de la lógica que implementes.

---

### 1. Listar clientes

**Endpoint**

```http
GET /api/clientes
Authorization: Bearer <token_jwt>
```

**Descripción**

Devuelve una lista paginada de clientes registrados en el sistema.
Útil para vistas de administración.

**Query params opcionales**

* `limit` → número de registros por página (por defecto, por ejemplo, 50).
* `offset` → desplazamiento para paginación (por defecto, 0).

**Ejemplo**

```http
GET /api/clientes?limit=10&offset=0
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

**Respuesta (ejemplo)**

```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Cliente Demo",
      "email": "demo@motortrust.com",
      "activo": 1,
      "createdAt": "2025-11-24T10:00:00.000Z",
      "updatedAt": "2025-11-24T10:00:00.000Z"
    }
  ],
  "meta": {
    "limit": 10,
    "offset": 0,
    "count": 1
  }
}
```

---

### 2. Obtener un cliente por ID

**Endpoint**

```http
GET /api/clientes/:id
Authorization: Bearer <token_jwt>
```

**Descripción**

Devuelve la información de un cliente específico, identificado por su `id`.

**Ejemplo**

```http
GET /api/clientes/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

**Respuesta (ejemplo)**

```json
{
  "id": 1,
  "nombre": "Cliente Demo",
  "email": "demo@motortrust.com",
  "activo": 1,
  "createdAt": "2025-11-24T10:00:00.000Z",
  "updatedAt": "2025-11-24T10:00:00.000Z"
}
```

---

### 3. Crear un cliente

**Endpoint**

```http
POST /api/clientes
Authorization: Bearer <token_jwt>  # o público, según tu diseño
Content-Type: application/json
```

**Body (ejemplo)**

```json
{
  "nombre": "Nuevo Cliente",
  "email": "nuevo@motortrust.com",
  "password": "UnaClaveSegura123",
  "activo": true
}
```

> Internamente, la contraseña se debe hashear con **bcrypt** antes de guardarse en la base de datos.

**Respuesta (ejemplo)**

```json
{
  "id": 2,
  "nombre": "Nuevo Cliente",
  "email": "nuevo@motortrust.com",
  "activo": 1,
  "createdAt": "2025-11-24T11:00:00.000Z",
  "updatedAt": "2025-11-24T11:00:00.000Z"
}
```

---

### 4. Actualizar un cliente (PATCH)

**Endpoint**

```http
PATCH /api/clientes/:id
Authorization: Bearer <token_jwt>
Content-Type: application/json
```

**Body (ejemplo)**

```json
{
  "nombre": "Nombre Actualizado",
  "activo": false
}
```

Puedes enviar solo los campos que quieras modificar.

**Respuesta (ejemplo)**

```json
{
  "id": 2,
  "nombre": "Nombre Actualizado",
  "email": "nuevo@motortrust.com",
  "activo": 0,
  "createdAt": "2025-11-24T11:00:00.000Z",
  "updatedAt": "2025-11-24T11:30:00.000Z"
}
```

---

### 5. Eliminar un cliente

**Endpoint**

```http
DELETE /api/clientes/:id
Authorization: Bearer <token_jwt>
```

**Descripción**

Elimina un cliente del sistema.
Puedes implementar:

* Borrado físico (DELETE real en BD).
* O borrado lógico (marcar `activo = 0`), según tu diseño de negocio.

**Respuesta (ejemplo)**

```json
{
  "message": "Cliente eliminado correctamente"
}
```

---

## 👤 Autor

Cristian Iván Vázquez Gómez
Proyecto: **MotorTrust – Gestión de clientes (API base)**

```
```
