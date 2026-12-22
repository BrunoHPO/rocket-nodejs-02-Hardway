import assert from "node:assert/strict";
import { test } from "node:test";
import { createRouter } from "../http/router.js";
import { registerDocsRoutes } from "./docs.js";

function createResponse() {
  return {
    body: "",
    headers: {},
    status: null,
    writeHead(status, headers = {}) {
      this.status = status;
      this.headers = headers;
    },
    end(body) {
      this.body = body;
    },
  };
}

function createDocsRouter() {
  const router = createRouter();
  registerDocsRoutes(router);
  return router;
}

test("serves the OpenAPI specification as JSON", async () => {
  const res = createResponse();
  await createDocsRouter().dispatch({ method: "GET", url: "/api/docs/json" }, res);

  const spec = JSON.parse(res.body);
  assert.equal(res.status, 200);
  assert.match(res.headers["Content-Type"], /^application\/json/);
  assert.equal(spec.openapi, "3.0.3");
  assert.ok(spec.paths["/posts"]);
  assert.ok(spec.paths["/posts/{id}/approve"]);
});

test("serves Swagger UI and its bundled assets", async () => {
  const router = createDocsRouter();
  const page = createResponse();
  await router.dispatch({ method: "GET", url: "/api/docs" }, page);

  assert.equal(page.status, 200);
  assert.match(page.headers["Content-Type"], /^text\/html/);
  assert.match(page.body, /\/api\/docs\/json/);
  assert.match(page.body, /swagger-ui-bundle\.js/);

  const asset = createResponse();
  await router.dispatch({ method: "GET", url: "/api/docs/swagger-ui.css" }, asset);
  assert.equal(asset.status, 200);
  assert.match(asset.headers["Content-Type"], /^text\/css/);
  assert.ok(asset.body.length > 0);
});

test("does not expose arbitrary Swagger UI files", async () => {
  const res = createResponse();
  await createDocsRouter().dispatch({ method: "GET", url: "/api/docs/package.json" }, res);

  assert.equal(res.status, 404);
  assert.deepEqual(JSON.parse(res.body), { message: "Not Found" });
});
