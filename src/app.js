const express = require("express");
const path = require("path");
const { VALID_STATUSES, createTaskRepository } = require("./database");

function normalizeTaskInput(body) {
  return {
    title: typeof body.title === "string" ? body.title.trim() : "",
    description: typeof body.description === "string" ? body.description.trim() : "",
    status: typeof body.status === "string" ? body.status.trim() : "pendiente"
  };
}

function validateTask(task) {
  const errors = [];

  if (!task.title) {
    errors.push("El titulo es obligatorio.");
  }

  if (task.title.length > 120) {
    errors.push("El titulo no puede superar 120 caracteres.");
  }

  if (task.description.length > 500) {
    errors.push("La descripcion no puede superar 500 caracteres.");
  }

  if (!VALID_STATUSES.includes(task.status)) {
    errors.push("El estado debe ser pendiente, en progreso o completado.");
  }

  return errors;
}

async function createApp(options = {}) {
  const app = express();
  const dbFile = options.dbFile || process.env.DB_FILE || path.join("data", "tasks.sqlite");
  const tasks = options.tasks || (await createTaskRepository(dbFile));

  app.locals.tasks = tasks;

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/tasks", (_req, res) => {
    res.json(tasks.list());
  });

  app.post("/api/tasks", (req, res) => {
    const task = normalizeTaskInput(req.body || {});
    const errors = validateTask(task);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    return res.status(201).json(tasks.create(task));
  });

  app.put("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ errors: ["El id de la tarea no es valido."] });
    }

    const task = normalizeTaskInput(req.body || {});
    const errors = validateTask(task);

    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const updated = tasks.update(id, task);

    if (!updated) {
      return res.status(404).json({ errors: ["La tarea no existe."] });
    }

    return res.json(updated);
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ errors: ["El id de la tarea no es valido."] });
    }

    if (!tasks.remove(id)) {
      return res.status(404).json({ errors: ["La tarea no existe."] });
    }

    return res.status(204).send();
  });

  return app;
}

module.exports = {
  createApp,
  normalizeTaskInput,
  validateTask
};
