import assert from "node:assert/strict";
import { Readable } from "node:stream";
import { test } from "node:test";
import { readJsonBody } from "./read-json-body.js";

test("parses a JSON request body", async () => {
  const req = Readable.from([Buffer.from('{"idea":"test"}')]);

  assert.deepEqual(await readJsonBody(req), { idea: "test" });
});

test("returns null for an empty request body", async () => {
  const req = Readable.from([]);

  assert.equal(await readJsonBody(req), null);
});

test("rejects malformed JSON", async () => {
  const req = Readable.from([Buffer.from("{")]);

  await assert.rejects(readJsonBody(req), SyntaxError);
});
