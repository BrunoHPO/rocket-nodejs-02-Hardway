import http from "node:http";
import { createRouter } from "./http/router.js";
import { registerPostRoutes } from "./routes/posts.js";

const { API_PORT, API_HOST, API_PROTOCOL } = process.env;

const router = createRouter();
registerPostRoutes(router);

const server = http.createServer((req, res) => {
  router.dispatch(req, res).catch((error) => {
    console.error(error);
    if (res.headersSent) {
      res.destroy(error);
      return;
    }

    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ message: error.message }));
  });
});

server.listen(API_PORT, API_HOST, () => {
  console.log(`Server running at ${API_PROTOCOL}://${API_HOST}:${API_PORT}`);
  console.log("Press CTRL+C for closing it");
});
