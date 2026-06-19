const request = require("supertest");
const { createApp } = require("../src/app");

async function setup() {
  const app = await createApp({ dbFile: ":memory:" });
  return {
    app,
    close: () => app.locals.tasks.close()
  };
}

describe("Task Manager API", () => {
  test("crea y lista una tarea", async () => {
    const { app, close } = await setup();

    const created = await request(app)
      .post("/api/tasks")
      .send({
        title: "Preparar pipeline CI",
        description: "Configurar pruebas automaticas",
        status: "pendiente"
      })
      .expect(201);

    expect(created.body).toMatchObject({
      title: "Preparar pipeline CI",
      status: "pendiente"
    });

    const list = await request(app).get("/api/tasks").expect(200);
    expect(list.body).toHaveLength(1);

    close();
  });

  test("rechaza tarea sin titulo", async () => {
    const { app, close } = await setup();

    const response = await request(app)
      .post("/api/tasks")
      .send({ title: "", status: "pendiente" })
      .expect(400);

    expect(response.body.errors[0]).toContain("titulo");

    close();
  });

  test("rechaza estado invalido", async () => {
    const { app, close } = await setup();

    await request(app)
      .post("/api/tasks")
      .send({ title: "Tarea", status: "bloqueado" })
      .expect(400);

    close();
  });

  test("actualiza una tarea existente", async () => {
    const { app, close } = await setup();

    const created = await request(app)
      .post("/api/tasks")
      .send({ title: "Tarea inicial", status: "pendiente" })
      .expect(201);

    const updated = await request(app)
      .put(`/api/tasks/${created.body.id}`)
      .send({
        title: "Tarea actualizada",
        description: "Lista para validar",
        status: "completado"
      })
      .expect(200);

    expect(updated.body).toMatchObject({
      title: "Tarea actualizada",
      status: "completado"
    });

    close();
  });

  test("elimina una tarea existente", async () => {
    const { app, close } = await setup();

    const created = await request(app)
      .post("/api/tasks")
      .send({ title: "Eliminar esta tarea", status: "pendiente" })
      .expect(201);

    await request(app).delete(`/api/tasks/${created.body.id}`).expect(204);

    const list = await request(app).get("/api/tasks").expect(200);
    expect(list.body).toHaveLength(0);

    close();
  });

  test("responde 404 al editar una tarea inexistente", async () => {
    const { app, close } = await setup();

    await request(app)
      .put("/api/tasks/999")
      .send({ title: "No existe", status: "pendiente" })
      .expect(404);

    close();
  });
});
