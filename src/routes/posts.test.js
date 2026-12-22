import assert from "node:assert/strict";
import { test } from "node:test";
import { pool } from "../database/pool.js";
import { createRouter } from "../http/router.js";
import { registerPostRoutes } from "./posts.js";

function createResponse() {
  return {
    body: "",
    status: null,
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = body;
    },
  };
}

function registerRoutes() {
  const router = createRouter();
  registerPostRoutes(router);
  return router;
}

function setTestConfig(t, apiKey, query) {
  const previousApiKey = process.env.API_KEY;
  const previousQuery = pool.query;

  if (apiKey === undefined) delete process.env.API_KEY;
  else process.env.API_KEY = apiKey;
  pool.query = query;

  t.after(() => {
    if (previousApiKey === undefined) delete process.env.API_KEY;
    else process.env.API_KEY = previousApiKey;
    pool.query = previousQuery;
  });
}

test("requires an API key to include all posts", async (t) => {
  let queryCalled = false;
  setTestConfig(t, undefined, async () => {
    queryCalled = true;
    return { rows: [] };
  });

  const res = createResponse();
  await registerRoutes().dispatch({ method: "GET", url: "/posts?include=all", headers: {} }, res);

  assert.equal(res.status, 403);
  assert.equal(queryCalled, false);
});

test("rejects an invalid bearer token", async (t) => {
  let queryCalled = false;
  setTestConfig(t, "valid-key", async () => {
    queryCalled = true;
    return { rows: [] };
  });

  const res = createResponse();
  await registerRoutes().dispatch(
    {
      method: "GET",
      url: "/posts?include=all",
      headers: { authorization: "Bearer invalid-key" },
    },
    res,
  );

  assert.equal(res.status, 403);
  assert.equal(queryCalled, false);
});

test("returns all posts when the bearer token is valid", async (t) => {
  let queryText = "";
  setTestConfig(t, "valid-key", async (query) => {
    queryText = query;
    return { rows: [] };
  });

  const res = createResponse();
  await registerRoutes().dispatch(
    {
      method: "GET",
      url: "/posts?include=all",
      headers: { authorization: "Bearer valid-key" },
    },
    res,
  );

  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.body), { data: null });
  assert.match(queryText, /FROM posts/);
  assert.doesNotMatch(queryText, /WHERE/);
});

test("returns only approved posts when include=all is absent", async (t) => {
  let queryText = "";
  setTestConfig(t, undefined, async (query) => {
    queryText = query;
    return { rows: [] };
  });

  const res = createResponse();
  await registerRoutes().dispatch({ method: "GET", url: "/posts", headers: {} }, res);

  assert.equal(res.status, 200);
  assert.match(queryText, /approved_at IS NOT NULL/);
});
