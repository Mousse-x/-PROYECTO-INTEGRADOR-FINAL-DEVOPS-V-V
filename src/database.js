const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");

const VALID_STATUSES = ["pendiente", "en progreso", "completado"];
let sqlPromise;

function ensureDirectoryFor(dbFile) {
  if (!dbFile || dbFile === ":memory:") {
    return;
  }

  const dir = path.dirname(dbFile);
  fs.mkdirSync(dir, { recursive: true });
}

function getSql() {
  if (!sqlPromise) {
    sqlPromise = initSqlJs();
  }

  return sqlPromise;
}

async function openDatabase(dbFile) {
  ensureDirectoryFor(dbFile);
  const SQL = await getSql();
  const data = dbFile !== ":memory:" && fs.existsSync(dbFile) ? fs.readFileSync(dbFile) : undefined;
  const db = new SQL.Database(data);

  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pendiente',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CHECK (status IN ('pendiente', 'en progreso', 'completado'))
    );
  `);

  return db;
}

function saveDatabase(db, dbFile) {
  if (dbFile === ":memory:") {
    return;
  }

  fs.writeFileSync(dbFile, Buffer.from(db.export()));
}

function mapTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function getOne(db, sql, params = []) {
  const stmt = db.prepare(sql);

  try {
    stmt.bind(params);
    return stmt.step() ? stmt.getAsObject() : null;
  } finally {
    stmt.free();
  }
}

function getAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  const rows = [];

  try {
    stmt.bind(params);
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
  } finally {
    stmt.free();
  }

  return rows;
}

async function createTaskRepository(dbFile) {
  const db = await openDatabase(dbFile);
  saveDatabase(db, dbFile);

  return {
    list() {
      return getAll(db, "SELECT * FROM tasks ORDER BY created_at DESC, id DESC").map(mapTask);
    },

    findById(id) {
      const row = getOne(db, "SELECT * FROM tasks WHERE id = ?", [id]);
      return row ? mapTask(row) : null;
    },

    create(task) {
      db.run("INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)", [
        task.title,
        task.description,
        task.status
      ]);
      const createdId = db.exec("SELECT last_insert_rowid() AS id")[0].values[0][0];
      const created = this.findById(createdId);
      saveDatabase(db, dbFile);
      return created;
    },

    update(id, task) {
      db.run(
        `UPDATE tasks
         SET title = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [task.title, task.description, task.status, id]
      );

      const updated = this.findById(id);

      if (!updated) {
        return null;
      }

      saveDatabase(db, dbFile);
      return updated;
    },

    remove(id) {
      const existing = this.findById(id);

      if (!existing) {
        return false;
      }

      db.run("DELETE FROM tasks WHERE id = ?", [id]);
      saveDatabase(db, dbFile);
      return true;
    },

    close() {
      saveDatabase(db, dbFile);
      db.close();
    }
  };
}

module.exports = {
  VALID_STATUSES,
  createTaskRepository
};
