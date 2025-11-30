// public/admin.js

const API_BASE = "/api/admin";

// ====== Manejo de sesión (mismos keys que en login) ======
const TOKEN_KEY = "mt_token";
const USER_KEY = "mt_user";

function getSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const userStr = localStorage.getItem(USER_KEY);
  let user = null;
  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch {
      user = null;
    }
  }
  return { token, user };
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function redirectToLogin() {
  window.location.href = "/";
}

// ====== UI mensajes ======
const adminMessageEl = document.getElementById("adminMessage");

function setAdminMessage(msg, type = "success") {
  if (!adminMessageEl) return;
  adminMessageEl.textContent = msg || "";
  adminMessageEl.classList.remove("error", "success");
  if (msg) adminMessageEl.classList.add(type);
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString();
}

// ====== Info del usuario en el sidebar ======
const adminUserNameEl = document.getElementById("adminUserName");
const adminUserEmailEl = document.getElementById("adminUserEmail");
const adminUserInitialsEl = document.getElementById("adminUserInitials");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

function fillSidebarUser(user) {
  if (!user) return;
  const nombre = user.nombre || "Admin";
  const email = user.email || "";

  if (adminUserNameEl) adminUserNameEl.textContent = nombre;
  if (adminUserEmailEl) adminUserEmailEl.textContent = email;

  const base = nombre || email || "AD";
  const initials = base
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  if (adminUserInitialsEl) adminUserInitialsEl.textContent = initials;
}

if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener("click", () => {
    clearSession();
    redirectToLogin();
  });
}

// ====== Helper para llamadas a la API ======
async function apiRequest(method, path, body) {
  const { token } = getSession();
  if (!token) {
    redirectToLogin();
    return;
  }

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // Manejo de 401/403 → sesión inválida
  if (res.status === 401 || res.status === 403) {
    clearSession();
    redirectToLogin();
    return;
  }

  // DELETE normalmente responde 204 sin body
  if (res.status === 204) return null;

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const msg =
      data?.error?.message ||
      data?.message ||
      "Ocurrió un error al comunicarse con la API.";
    const error = new Error(msg);
    error.data = data;
    throw error;
  }

  return data;
}

// ====== Config de entidades para el modal genérico ======
const entityConfig = {
  clientes: {
    label: "cliente",
    path: "/clientes",
    fields: [
      { name: "nombre", label: "Nombre completo", type: "text", required: true },
      { name: "email", label: "Correo electrónico", type: "email", required: true },
      {
        name: "password",
        label: "Contraseña",
        type: "password",
        requiredOnCreate: true, // obligatoria al crear
        help: "Mínimo 8 caracteres. En edición, déjala vacía para no cambiarla.",
      },
      { name: "activo", label: "Activo", type: "checkbox" },
    ],
  },
  talleres: {
    label: "taller",
    path: "/talleres",
    fields: [
      { name: "nombre", label: "Nombre del taller", type: "text", required: true },
      { name: "email", label: "Correo", type: "email", required: true },
      { name: "telefono", label: "Teléfono", type: "text" },
      { name: "descripcion", label: "Descripción", type: "textarea" },
      { name: "calle", label: "Calle", type: "text", required: true },
      {
        name: "numeroExt",
        label: "Número exterior",
        type: "text", // Zod espera string, aquí mandamos string
        required: true,
      },
      { name: "numeroInt", label: "Número interior", type: "text" },
      { name: "colonia", label: "Colonia", type: "text", required: true },
      { name: "ciudad", label: "Ciudad", type: "text", required: true },
      { name: "estado", label: "Estado", type: "text", required: true },
      { name: "cp", label: "Código postal", type: "text", required: true },
      { name: "activo", label: "Activo", type: "checkbox" },
    ],
  },
  servicios: {
    label: "servicio",
    path: "/servicios",
    fields: [
      { name: "nombre", label: "Nombre del servicio", type: "text", required: true },
      { name: "categoria", label: "Categoría", type: "text" },
      { name: "descripcion", label: "Descripción", type: "textarea" },
      { name: "activo", label: "Activo", type: "checkbox" },
    ],
  },
  vehiculos: {
    label: "vehículo",
    path: "/vehiculos",
    fields: [
      {
        name: "clienteId",
        label: "Cliente",
        type: "select-cliente", // select especial
        required: true, // Zod espera number y no puede ser undefined
      },
      { name: "marca", label: "Marca", type: "text", required: true },
      { name: "modelo", label: "Modelo", type: "text", required: true },
      { name: "anio", label: "Año", type: "number", required: true },
      { name: "placa", label: "Placa", type: "text" },
      { name: "vin", label: "VIN", type: "text" },
      { name: "color", label: "Color", type: "text" },
    ],
  },
};

// ====== Cache de clientes (para selects en Vehículos) ======
let cachedClientes = [];

// ====== Tablas (tbody) ======
const tbodyClientes = document.getElementById("tbody-clientes");
const tbodyTalleres = document.getElementById("tbody-talleres");
const tbodyServicios = document.getElementById("tbody-servicios");
const tbodyVehiculos = document.getElementById("tbody-vehiculos");

// ====== Carga de datos ======
async function loadClientes() {
  if (!tbodyClientes) return;
  tbodyClientes.innerHTML = `<tr><td colspan="6">Cargando...</td></tr>`;
  try {
    const res = await apiRequest("GET", "/clientes");
    const rows = Array.isArray(res) ? res : res.data || [];
    cachedClientes = rows; // para selects de vehiculos

    tbodyClientes.innerHTML = "";
    rows.forEach((c) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.id}</td>
        <td>${c.nombre}</td>
        <td>${c.email}</td>
        <td>${c.activo ? "Sí" : "No"}</td>
        <td>${formatDate(c.createdAt || c.created_at)}</td>
        <td class="col-actions">
          <button class="table-btn edit" data-entity="clientes" data-id="${c.id}">Editar</button>
          <button class="table-btn delete" data-entity="clientes" data-id="${c.id}">Eliminar</button>
        </td>
      `;
      tbodyClientes.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    setAdminMessage(err.message || "Error al cargar clientes", "error");
    tbodyClientes.innerHTML = `<tr><td colspan="6">Error al cargar.</td></tr>`;
  }
}

async function loadTalleres() {
  if (!tbodyTalleres) return;
  tbodyTalleres.innerHTML = `<tr><td colspan="7">Cargando...</td></tr>`;
  try {
    const res = await apiRequest("GET", "/talleres");
    const rows = Array.isArray(res) ? res : res.data || [];

    tbodyTalleres.innerHTML = "";
    rows.forEach((t) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${t.id}</td>
        <td>${t.nombre}</td>
        <td>${t.ciudad || ""}</td>
        <td>${t.estado || ""}</td>
        <td>${t.telefono || ""}</td>
        <td>${t.activo ? "Sí" : "No"}</td>
        <td class="col-actions">
          <button class="table-btn edit" data-entity="talleres" data-id="${t.id}">Editar</button>
          <button class="table-btn delete" data-entity="talleres" data-id="${t.id}">Eliminar</button>
        </td>
      `;
      tbodyTalleres.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    setAdminMessage(err.message || "Error al cargar talleres", "error");
    tbodyTalleres.innerHTML = `<tr><td colspan="7">Error al cargar.</td></tr>`;
  }
}

async function loadServicios() {
  if (!tbodyServicios) return;
  tbodyServicios.innerHTML = `<tr><td colspan="6">Cargando...</td></tr>`;
  try {
    const res = await apiRequest("GET", "/servicios");
    const rows = Array.isArray(res) ? res : res.data || [];

    tbodyServicios.innerHTML = "";
    rows.forEach((s) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${s.id}</td>
        <td>${s.nombre}</td>
        <td>${s.categoria || ""}</td>
        <td>${s.activo ? "Sí" : "No"}</td>
        <td>${formatDate(s.createdAt || s.created_at)}</td>
        <td class="col-actions">
          <button class="table-btn edit" data-entity="servicios" data-id="${s.id}">Editar</button>
          <button class="table-btn delete" data-entity="servicios" data-id="${s.id}">Eliminar</button>
        </td>
      `;
      tbodyServicios.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    setAdminMessage(err.message || "Error al cargar servicios", "error");
    tbodyServicios.innerHTML = `<tr><td colspan="6">Error al cargar.</td></tr>`;
  }
}

async function loadVehiculos() {
  if (!tbodyVehiculos) return;
  tbodyVehiculos.innerHTML = `<tr><td colspan="7">Cargando...</td></tr>`;
  try {
    const res = await apiRequest("GET", "/vehiculos");
    const rows = Array.isArray(res) ? res : res.data || [];

    tbodyVehiculos.innerHTML = "";
    rows.forEach((v) => {
      const clienteLabel =
        v.clienteNombre ||
        v.cliente?.nombre ||
        (v.clienteId ? `ID ${v.clienteId}` : "");
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${v.id}</td>
        <td>${v.marca}</td>
        <td>${v.modelo}</td>
        <td>${v.anio}</td>
        <td>${clienteLabel}</td>
        <td>${v.placa || ""}</td>
        <td class="col-actions">
          <button class="table-btn edit" data-entity="vehiculos" data-id="${v.id}">Editar</button>
          <button class="table-btn delete" data-entity="vehiculos" data-id="${v.id}">Eliminar</button>
        </td>
      `;
      tbodyVehiculos.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    setAdminMessage(err.message || "Error al cargar vehículos", "error");
    tbodyVehiculos.innerHTML = `<tr><td colspan="7">Error al cargar.</td></tr>`;
  }
}

// ====== Navegación entre secciones ======
const navItems = document.querySelectorAll(".nav-item");
const sections = {
  clientes: document.getElementById("section-clientes"),
  talleres: document.getElementById("section-talleres"),
  servicios: document.getElementById("section-servicios"),
  vehiculos: document.getElementById("section-vehiculos"),
};

function setActiveSection(sectionKey) {
  navItems.forEach((btn) => {
    const sec = btn.getAttribute("data-section");
    btn.classList.toggle("active", sec === sectionKey);
  });

  Object.entries(sections).forEach(([key, el]) => {
    if (!el) return;
    el.classList.toggle("active", key === sectionKey);
  });

  // Cargar datos según sección
  if (sectionKey === "clientes") loadClientes();
  if (sectionKey === "talleres") loadTalleres();
  if (sectionKey === "servicios") loadServicios();
  if (sectionKey === "vehiculos") loadVehiculos();
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const sec = btn.getAttribute("data-section");
    setActiveSection(sec);
  });
});

// ====== Modal genérico ======
const modalOverlay = document.getElementById("modalOverlay");
const modalTitleEl = document.getElementById("modalTitle");
const modalForm = document.getElementById("modalForm");
const modalFieldsContainer = document.getElementById("modalFields");
const modalCloseBtn = document.getElementById("modalClose");
const modalCancelBtn = document.getElementById("modalCancel");

let currentEntity = null;
let currentEditId = null;

function openModal(entityKey, title, record) {
  currentEntity = entityKey;
  currentEditId = record?.id ?? null;

  const config = entityConfig[entityKey];
  if (!config) return;

  if (modalTitleEl) {
    modalTitleEl.textContent = title;
  }

  renderModalFields(config, record || {});

  if (modalOverlay) {
    modalOverlay.classList.remove("hidden");
  }
}

function closeModal() {
  currentEntity = null;
  currentEditId = null;
  if (modalForm) modalForm.reset();
  if (modalOverlay) modalOverlay.classList.add("hidden");
}

// Renderizado dinámico de campos
function renderModalFields(config, record) {
  if (!modalFieldsContainer) return;
  modalFieldsContainer.innerHTML = "";

  config.fields.forEach((field) => {
    const value = record[field.name];

    const fieldWrapper = document.createElement("div");
    fieldWrapper.className = "modal-field";

    const label = document.createElement("label");
    label.className = "field-label";
    label.htmlFor = `field-${field.name}`;
    label.innerHTML = `<span>${field.label}</span>`;

    let inputEl;

    if (field.type === "checkbox") {
      inputEl = document.createElement("input");
      inputEl.type = "checkbox";
      inputEl.id = `field-${field.name}`;
      inputEl.checked = value === true || value === 1;
    } else if (field.type === "textarea") {
      inputEl = document.createElement("textarea");
      inputEl.id = `field-${field.name}`;
      inputEl.value = value ?? "";
    } else if (field.type === "select-cliente") {
      // Select especial para clienteId en vehículos
      inputEl = document.createElement("select");
      inputEl.id = `field-${field.name}`;

      const optEmpty = document.createElement("option");
      optEmpty.value = "";
      optEmpty.textContent = "-- Selecciona un cliente --";
      inputEl.appendChild(optEmpty);

      cachedClientes.forEach((c) => {
        const opt = document.createElement("option");
        opt.value = String(c.id);
        opt.textContent = `${c.nombre} (${c.email})`;
        if (value && Number(value) === Number(c.id)) {
          opt.selected = true;
        }
        inputEl.appendChild(opt);
      });
    } else {
      inputEl = document.createElement("input");
      inputEl.id = `field-${field.name}`;
      inputEl.type = field.type || "text";
      inputEl.value = value ?? "";
    }

    label.appendChild(inputEl);
    fieldWrapper.appendChild(label);

    if (field.help) {
      const small = document.createElement("small");
      small.className = "hint";
      small.textContent = field.help;
      fieldWrapper.appendChild(small);
    }

    modalFieldsContainer.appendChild(fieldWrapper);
  });
}

// Recoger datos del form y adaptarlos a lo que espera Zod
function collectFormData(entityKey, isCreate) {
  const config = entityConfig[entityKey];
  if (!config) return null;

  const data = {};
  let hasError = false;

  config.fields.forEach((field) => {
    const el = document.getElementById(`field-${field.name}`);
    if (!el) return;

    let value;

    if (field.type === "checkbox") {
      value = el.checked;
    } else if (field.type === "number") {
      value = el.value !== "" ? Number(el.value) : null;
    } else if (field.type === "select-cliente") {
      value = el.value !== "" ? Number(el.value) : null; // Zod espera number
    } else {
      value = el.value.trim();
    }

    // Validaciones front simples
    if (isCreate && field.requiredOnCreate && !value) {
      setAdminMessage(
        `El campo "${field.label}" es obligatorio al crear.`,
        "error"
      );
      hasError = true;
      return;
    }

    if (field.required && !value && value !== 0 && value !== false) {
      setAdminMessage(`El campo "${field.label}" es obligatorio.`, "error");
      hasError = true;
      return;
    }

    // Caso contraseña en edición: si viene vacío no se manda
    if (field.name === "password" && !value && !isCreate) {
      return; // no incluimos password en update
    }

    if (value === null || value === "") return;
    data[field.name] = value;
  });

  if (hasError) return null;
  return data;
}

// Eventos botones de crear (en headers de sección)
document.querySelectorAll(".open-create").forEach((btn) => {
  btn.addEventListener("click", () => {
    const entity = btn.getAttribute("data-entity");
    const cfg = entityConfig[entity];
    if (!cfg) return;
    setAdminMessage("");
    openModal(entity, `Nuevo ${cfg.label}`, null);
  });
});

// Eventos de modal (cerrar)
if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
if (modalCancelBtn) modalCancelBtn.addEventListener("click", closeModal);

// Submit del modal (crear / editar)
if (modalForm) {
  modalForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentEntity) return;

    const isCreate = !currentEditId;
    const config = entityConfig[currentEntity];

    const payload = collectFormData(currentEntity, isCreate);
    if (!payload) return; // ya se mostró el error

    const method = isCreate ? "POST" : "PATCH";
    const path = isCreate
      ? config.path
      : `${config.path}/${currentEditId}`;

    try {
      setAdminMessage("Guardando...", "success");
      await apiRequest(method, path, payload);

      setAdminMessage(
        `${config.label.charAt(0).toUpperCase() + config.label.slice(1)} guardado correctamente.`,
        "success"
      );
      closeModal();

      // Recargar tabla correspondiente
      if (currentEntity === "clientes") await loadClientes();
      if (currentEntity === "talleres") await loadTalleres();
      if (currentEntity === "servicios") await loadServicios();
      if (currentEntity === "vehiculos") await loadVehiculos();
    } catch (err) {
      console.error(err);
      setAdminMessage(err.message || "Error al guardar.", "error");
    }
  });
}

// Delegación de eventos para Editar / Eliminar en las tablas
document.addEventListener("click", async (e) => {
  const editBtn = e.target.closest(".table-btn.edit");
  const deleteBtn = e.target.closest(".table-btn.delete");

  if (editBtn) {
    const entity = editBtn.getAttribute("data-entity");
    const id = editBtn.getAttribute("data-id");
    const config = entityConfig[entity];
    if (!config) return;

    try {
      setAdminMessage("");
      const record = await apiRequest("GET", `${config.path}/${id}`);
      openModal(entity, `Editar ${config.label}`, record);
    } catch (err) {
      console.error(err);
      setAdminMessage(err.message || "Error al cargar el registro.", "error");
    }
  }

  if (deleteBtn) {
    const entity = deleteBtn.getAttribute("data-entity");
    const id = deleteBtn.getAttribute("data-id");
    const config = entityConfig[entity];
    if (!config) return;

    const ok = window.confirm(
      `¿Seguro que deseas eliminar este ${config.label}?`
    );
    if (!ok) return;

    try {
      await apiRequest("DELETE", `${config.path}/${id}`);
      setAdminMessage(
        `${config.label.charAt(0).toUpperCase() + config.label.slice(1)} eliminado correctamente.`,
        "success"
      );

      if (entity === "clientes") await loadClientes();
      if (entity === "talleres") await loadTalleres();
      if (entity === "servicios") await loadServicios();
      if (entity === "vehiculos") await loadVehiculos();
    } catch (err) {
      console.error(err);
      setAdminMessage(err.message || "Error al eliminar.", "error");
    }
  }
});

// ====== Init al cargar la página ======
window.addEventListener("DOMContentLoaded", () => {
  const { token, user } = getSession();
  if (!token) {
    redirectToLogin();
    return;
  }

  fillSidebarUser(user);
  setAdminMessage("");

  // Cargar clientes primero (también llena cachedClientes)
  loadClientes();

  // Asegurar que la sección activa inicial sea clientes
  setActiveSection("clientes");
});
