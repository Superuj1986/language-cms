import assert from "node:assert/strict";
import test from "node:test";
import { createRequestHandler } from "react-router";
import * as build from "../../build/server/index.js";

test("the production home route renders the CMS", async () => {
  const handle = createRequestHandler(build, "production");
  const response = await handle(new Request("http://localhost/"));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /IELTS ACADEMIC/);
  assert.match(html, /Create account/);
});
