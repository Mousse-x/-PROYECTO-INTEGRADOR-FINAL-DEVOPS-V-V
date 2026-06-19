const form = document.querySelector("#task-form");
const taskId = document.querySelector("#task-id");
const title = document.querySelector("#title");
const description = document.querySelector("#description");
const status = document.querySelector("#status");
const message = document.querySelector("#message");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const saveButton = document.querySelector("#save-button");
const cancelButton = document.querySelector("#cancel-button");
const refreshButton = document.querySelector("#refresh-button");

let tasks = [];

function statusClass(value) {
  return `status-${value.replaceAll(" ", "-")}`;
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#dc2626" : "#667085";
}

function resetForm() {
  taskId.value = "";
  form.reset();
  status.value = "pendiente";
  saveButton.textContent = "Guardar";
  cancelButton.hidden = true;
  showMessage("");
}

function renderTasks() {
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "tarea" : "tareas"}`;

  if (tasks.length === 0) {
    taskList.innerHTML = '<div class="empty-state">No hay tareas registradas.</div>';
    return;
  }

  taskList.innerHTML = tasks
    .map(
      (task) => `
        <article class="task-card">
          <header>
            <h3>${escapeHtml(task.title)}</h3>
            <span class="status ${statusClass(task.status)}">${escapeHtml(task.status)}</span>
          </header>
          <p>${escapeHtml(task.description || "Sin descripcion")}</p>
          <div class="task-actions">
            <button type="button" class="secondary" data-action="edit" data-id="${task.id}">Editar</button>
            <button type="button" class="danger" data-action="delete" data-id="${task.id}">Eliminar</button>
          </div>
        </article>
      `
    )
    .join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();

  if (!response.ok) {
    const errors = data.errors ? data.errors.join(" ") : "Ocurrio un error.";
    throw new Error(errors);
  }

  return data;
}

async function loadTasks() {
  tasks = await requestJson("/api/tasks");
  renderTasks();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    title: title.value,
    description: description.value,
    status: status.value
  };

  const id = taskId.value;
  const method = id ? "PUT" : "POST";
  const url = id ? `/api/tasks/${id}` : "/api/tasks";

  try {
    await requestJson(url, {
      method,
      body: JSON.stringify(payload)
    });
    resetForm();
    await loadTasks();
    showMessage(id ? "Tarea actualizada." : "Tarea creada.");
  } catch (error) {
    showMessage(error.message, true);
  }
});

taskList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);
  const task = tasks.find((item) => item.id === id);

  if (button.dataset.action === "edit" && task) {
    taskId.value = task.id;
    title.value = task.title;
    description.value = task.description;
    status.value = task.status;
    saveButton.textContent = "Actualizar";
    cancelButton.hidden = false;
    title.focus();
  }

  if (button.dataset.action === "delete") {
    try {
      await requestJson(`/api/tasks/${id}`, { method: "DELETE" });
      await loadTasks();
      showMessage("Tarea eliminada.");
    } catch (error) {
      showMessage(error.message, true);
    }
  }
});

cancelButton.addEventListener("click", resetForm);
refreshButton.addEventListener("click", loadTasks);

loadTasks().catch((error) => {
  showMessage(error.message, true);
});
