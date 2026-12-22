import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import { pool } from "../database/pool.js";
import { assertTestDatabaseUrl } from "../test-support/assert-test-database.js";
import {
  approvePostById,
  findAllApprovedPosts,
  findAllPosts,
  findPostById,
  insertPost,
  rejectPostById,
} from "./post-repository.js";

before(async () => {
  assertTestDatabaseUrl();
  await pool.query("SELECT 1 FROM posts LIMIT 0");
});

after(async () => {
  await pool.end();
});

test("persists, approves, lists, and rejects a post in PostgreSQL", async (t) => {
  const id = `test-${randomBytes(8).toString("hex")}`;
  const draft = {
    id,
    title: "Integration test post",
    content: "Postgres repository integration test",
    published_at: null,
    created_at: new Date().toISOString(),
    approved_at: null,
    rejected_at: null,
  };

  t.after(async () => {
    await pool.query("DELETE FROM posts WHERE id = $1", [id]);
  });

  const inserted = await insertPost(draft);
  assert.equal(inserted.id, id);
  assert.equal(inserted.title, draft.title);
  assert.equal(inserted.published_at, null);
  assert.equal(inserted.approved_at, null);
  assert.equal(inserted.rejected_at, null);

  const allPosts = await findAllPosts();
  assert.ok(allPosts.some((post) => post.id === id));
  assert.equal(await findPostById(id), null);
  assert.equal(
    ((await findAllApprovedPosts()) ?? []).some((post) => post.id === id),
    false,
  );

  const approved = await approvePostById(id);
  assert.equal(approved.id, id);
  assert.ok(Date.parse(approved.approved_at));
  assert.ok(Date.parse(approved.published_at));
  assert.equal((await findPostById(id)).id, id);
  assert.ok((await findAllApprovedPosts()).some((post) => post.id === id));

  const rejected = await rejectPostById(id);
  assert.equal(rejected.id, id);
  assert.ok(Date.parse(rejected.rejected_at));
  assert.equal(rejected.approved_at, null);
  assert.equal(rejected.published_at, null);
  assert.equal(await findPostById(id), null);
  assert.equal((await findAllApprovedPosts())?.some((post) => post.id === id) ?? false, false);
});
