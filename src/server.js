const { createApp } = require("./app");

const port = Number(process.env.PORT || 3001);

(async () => {
  const app = await createApp();

  const server = app.listen(port, () => {
    console.log(`Task Manager disponible en http://localhost:${port}`);
  });

  function shutdown() {
    server.close(() => {
      if (app.locals.tasks) {
        app.locals.tasks.close();
      }
      process.exit(0);
    });
  }

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
})();
