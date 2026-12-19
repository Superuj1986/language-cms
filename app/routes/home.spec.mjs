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
  assert.ok(html.includes("<title>SLogan | IELTS Reading</title>"));
  assert.ok(html.includes(">SLogan</a>"));
  assert.match(html, /IELTS Academic/);
  assert.ok(html.includes("<h1>Read between the lines.</h1>"));
  assert.match(html, /Create account/);
});

for (const mode of ["login", "signup", "forgot", "reset", "logout"]) {
  test("renders the account layout for " + mode, async () => {
    const handle = createRequestHandler(build, "production");
    const response = await handle(new Request("http://localhost/" + mode));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes("<title>SLogan</title>"));
    assert.match(html, /SLogan(?:<!-- -->)? account/);
    assert.match(html, /Back home/);
  });
}

test("lessons and the catalog are public and contact is opt-in", async () => {
  const handle = createRequestHandler(build, "production");
  for (const path of ["/learn", "/practice", "/learn.data", "/practice.data"]) {
    const response = await handle(new Request("http://localhost" + path));
    assert.equal(response.status, 200);
    assert.doesNotMatch(await response.text(), /redirect.*login/i);
  }
  const address = process.env.CONTACT_EMAIL;
  try {
    delete process.env.CONTACT_EMAIL;
    assert.equal(
      (await handle(new Request("http://localhost/contact"))).status,
      404,
    );
    process.env.CONTACT_EMAIL = "help@example.test";
    const page = await handle(new Request("http://localhost/contact"));
    assert.match(await page.text(), /mailto:help@example.test/);
  } finally {
    if (address === undefined) delete process.env.CONTACT_EMAIL;
    else process.env.CONTACT_EMAIL = address;
  }
});
