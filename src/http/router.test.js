import assert from "node:assert/strict";
import { test } from "node:test";
import { createRouter } from "./router.js";

test("dispatches PATCH routes with dynamic path parameters", async () => {
  const router = createRouter();
  const res = {
    body: "",
    status: null,
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = body;
    },
  };

  router.patch("/posts/:id/approve", (req, response) => {
    response.writeHead(200);
    response.end(JSON.stringify({ id: req.params.id }));
  });

  await router.dispatch({ method: "PATCH", url: "/posts/post-123/approve" }, res);

  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.body), { id: "post-123" });
});

test("dispatches DELETE routes with dynamic path parameters", async () => {
  const router = createRouter();
  const res = {
    body: "",
    status: null,
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = body;
    },
  };

  router.delete("/posts/:id/reject", (req, response) => {
    response.writeHead(200);
    response.end(JSON.stringify({ id: req.params.id }));
  });

  await router.dispatch({ method: "DELETE", url: "/posts/post-456/reject" }, res);

  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.body), { id: "post-456" });
});
