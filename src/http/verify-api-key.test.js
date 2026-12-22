import assert from "node:assert/strict";
import { test } from "node:test";
import { hasValidApiKey } from "./verify-api-key.js";

function setApiKey(t, apiKey) {
  const previousApiKey = process.env.API_KEY;

  if (apiKey === undefined) delete process.env.API_KEY;
  else process.env.API_KEY = apiKey;

  t.after(() => {
    if (previousApiKey === undefined) delete process.env.API_KEY;
    else process.env.API_KEY = previousApiKey;
  });
}

test("accepts a matching bearer token", (t) => {
  setApiKey(t, "test-secret");

  assert.equal(hasValidApiKey({ headers: { authorization: "Bearer test-secret" } }), true);
});

test("rejects a missing or invalid bearer token", (t) => {
  setApiKey(t, "test-secret");

  assert.equal(hasValidApiKey({ headers: {} }), false);
  assert.equal(hasValidApiKey({ headers: { authorization: "Bearer wrong-secret" } }), false);
  assert.equal(hasValidApiKey({ headers: { authorization: "test-secret" } }), false);
});

test("rejects every token when no API key is configured", (t) => {
  setApiKey(t, undefined);

  assert.equal(hasValidApiKey({ headers: { authorization: "Bearer test-secret" } }), false);
});
