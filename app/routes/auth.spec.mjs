import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createRequestHandler } from "react-router";
import * as build from "../../build/server/index.js";

const origin = "https://dotuanlong.cv";
const handle = createRequestHandler(build, "production");

function submit(
  path,
  body,
  sender = origin,
  internal = "http://dotuanlong.cv",
) {
  return handle(
    new Request(internal + path, {
      method: "POST",
      headers: { origin: sender },
      body: new URLSearchParams(body),
    }),
  );
}

test("proxied HTTPS login reaches the API without reflecting submitted values", async (t) => {
  const previous = process.env.CMS_ORIGIN;
  t.after(() => {
    if (previous === undefined) delete process.env.CMS_ORIGIN;
    else process.env.CMS_ORIGIN = previous;
  });
  delete process.env.CMS_ORIGIN;
  const password = randomUUID();
  const api = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message: password }, { status: 401 }),
  );
  for (const path of ["/login.data", "/login"]) {
    const res = await submit(path, { password });
    const text = await res.text();
    assert.match(text, /Invalid email or password/);
    assert.ok(!text.includes(password));
    assert.match(res.headers.get("cache-control"), /no-store/);
  }
  assert.equal(api.mock.callCount(), 2);
  process.env.CMS_ORIGIN = origin;
  api.mock.mockImplementation(async () =>
    Response.json(
      { data: { password } },
      {
        headers: {
          "Set-Cookie":
            "language_sid=" + "a".repeat(64) + "; HttpOnly; Secure; Path=/",
        },
      },
    ),
  );
  const result = await submit(
    "/login.data",
    { password },
    origin,
    "http://cms:3000",
  );
  const text = await result.text();
  assert.match(text, /\/account/);
  assert.ok(!text.includes(password));
  assert.match(result.headers.get("set-cookie"), /HttpOnly; Secure/);
});

test("untrusted origins cannot submit login or reading changes", async (t) => {
  const api = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  t.mock.method(console, "error", () => {});
  const foreign = await submit("/login.data", {}, "https://other.example");
  assert.equal(foreign.status, 400);
  for (const path of ["/login.data", "/data/reading/attempts"]) {
    const response = await submit(path, {}, "http://dotuanlong.cv");
    assert.equal(response.status, 403);
  }
  assert.equal(api.mock.callCount(), 0);
});

test("server configuration normalizes origins before forwarding", async (t) => {
  const previous = {
    API_ORIGIN: process.env.API_ORIGIN,
    CMS_ORIGIN: process.env.CMS_ORIGIN,
  };
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  process.env.API_ORIGIN = " https://api.example.test/ ";
  process.env.CMS_ORIGIN = origin + "/";
  const api = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ message: "Invalid email or password" }, { status: 401 }),
  );
  await submit("/login.data", {});
  assert.equal(api.mock.callCount(), 1);
  assert.equal(
    api.mock.calls[0].arguments[0],
    "https://api.example.test/auth/login",
  );
  t.mock.method(console, "error", () => {});
  process.env.API_ORIGIN = "https://api.example.test/unexpected-path";
  const rejected = await submit("/login.data", {});
  assert.equal(rejected.status, 503);
  assert.equal(api.mock.callCount(), 1);
  process.env.CMS_ORIGIN = "https://dotuanlong.cv/unexpected-path";
  const invalidOrigin = await submit("/login.data", {});
  assert.equal(invalidOrigin.status, 500);
  assert.equal(api.mock.callCount(), 1);
});
