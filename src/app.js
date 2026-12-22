import http from "node:http";
import { createRouter } from "./http/router.js";
import { registerDocsRoutes } from "./routes/docs.js";
import { registerPostRoutes } from "./routes/posts.js";

export function createApp(options = {}) {
  const router = createRouter();
  registerDocsRoutes(router);
  registerPostRoutes(router, options);

  return http.createServer((req, res) => {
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
}
