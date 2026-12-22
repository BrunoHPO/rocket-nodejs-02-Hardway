import { timingSafeEqual } from "node:crypto";

export function hasValidApiKey(req) {
  const expectedApiKey = process.env.API_KEY;
  const authorization = req.headers?.authorization;
  const match = typeof authorization === "string" ? authorization.match(/^Bearer\s+(\S+)$/i) : null;

  if (!expectedApiKey || !match) return false;

  const expected = Buffer.from(expectedApiKey);
  const provided = Buffer.from(match[1]);

  return expected.length === provided.length && timingSafeEqual(expected, provided);
}
