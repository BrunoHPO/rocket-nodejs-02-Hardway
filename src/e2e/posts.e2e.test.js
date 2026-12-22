import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import request from "supertest";
import { createApp } from "../app.js";
import { pool } from "../database/pool.js";
import { assertTestDatabaseUrl } from "../test-support/assert-test-database.js";

const id = `test-${randomBytes(8).toString("hex")}`;
const app = createApp({
  createPostDraft: async (idea) => ({
    id,
    title: `Draft for ${idea}`,
    content: "End-to-end test content",
    published_at: null,
    created_at: new Date().toISOString(),
    approved_at: null,
    rejected_at: null,
  }),
});

before(async () => {
  assertTestDatabaseUrl();
  await pool.query("SELECT 1 FROM posts LIMIT 0");
});

after(async () => {
  if (app.listening) {
    await new Promise((resolve, reject) => {
      app.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await pool.end();
});

test("creates, authorizes, approves, lists, and rejects a post over HTTP", async (t) => {
  const previousApiKey = process.env.API_KEY;
  const apiKey = `e2e-${randomBytes(8).toString("hex")}`;
  process.env.API_KEY = apiKey;

  t.after(async () => {
    if (previousApiKey === undefined) delete process.env.API_KEY;
    else process.env.API_KEY = previousApiKey;

    await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  });

  const created = await request(app).post("/posts/draft").send({ idea: "testing the API" });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.id, id);
  assert.equal(created.body.data.title, "Draft for testing the API");

  const forbidden = await request(app).get("/posts?include=all");
  assert.equal(forbidden.status, 403);

  const allPosts = await request(app)
    .get("/posts?include=all")
    .set("Authorization", `Bearer ${apiKey}`);
  assert.equal(allPosts.status, 200);
  assert.ok(allPosts.body.data.some((post) => post.id === id));

  const approved = await request(app).patch(`/posts/${id}/approve`);
  assert.equal(approved.status, 200);
  assert.ok(Date.parse(approved.body.data.approved_at));
  assert.ok(Date.parse(approved.body.data.published_at));

  const publishedPosts = await request(app).get("/posts");
  assert.equal(publishedPosts.status, 200);
  assert.ok(publishedPosts.body.data.some((post) => post.id === id));
  assert.equal((await request(app).get(`/posts/${id}`)).status, 200);

  const rejected = await request(app).delete(`/posts/${id}/reject`);
  assert.equal(rejected.status, 200);
  assert.ok(Date.parse(rejected.body.data.rejected_at));
  assert.equal(rejected.body.data.approved_at, null);
  assert.equal(rejected.body.data.published_at, null);

  const afterRejection = await request(app).get("/posts");
  assert.equal(afterRejection.body.data?.some((post) => post.id === id) ?? false, false);
  assert.equal((await request(app).get(`/posts/${id}`)).status, 404);
});
