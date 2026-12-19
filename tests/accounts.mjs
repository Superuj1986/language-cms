import { createRequestHandler } from "react-router";
import * as build from "../build/server/index.js";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readFile, unlink } from "node:fs/promises";
import { parseEnv } from "node:util";
import assert from "node:assert/strict";

const apiDir = new URL("../../api/", import.meta.url);
const { PrismaClient } = createRequire(apiDir.href + "package.json")(
  "@prisma/client",
);
async function url(file, role) {
  const source = new URL(
    parseEnv(await readFile(new URL(file, apiDir), "utf8")).DATABASE_URL,
  );
  assert.equal(source.pathname, "/language_test");
  assert.equal(source.username, "language_test_" + role);
  assert.ok(["localhost", "127.0.0.1"].includes(source.hostname));
  return source.href;
}
const owner = new PrismaClient({
  datasourceUrl: await url(".env.test.migrate", "owner"),
});
process.env.API_ORIGIN = "http://127.0.0.1:39187";
const origin = "http://localhost:5173";
process.env.CMS_ORIGIN = origin;
const api = spawn(process.execPath, ["dist/main.js"], {
  cwd: apiDir,
  stdio: ["ignore", "pipe", "inherit"],
  env: {
    ...process.env,
    DATABASE_URL: await url(".env.test", "app"),
    NODE_ENV: "development",
    LOCAL_EMAIL_PREVIEW: "true",
    PORT: "39187",
  },
});
const email = randomUUID() + "@example.test";
const credentials = { email, password: randomUUID() };
const handle = createRequestHandler(build, "production");
let cookie = "",
  preview;
async function visit(path, status, values) {
  const response = await handle(
    new Request(origin + path, {
      method: values ? "POST" : "GET",
      headers: { origin, cookie },
      body: values ? new URLSearchParams(values) : undefined,
    }),
  );
  const text = await response.text();
  assert.equal(response.status, status, path + " returned " + response.status);
  if (response.headers.has("set-cookie"))
    cookie = response.headers.get("set-cookie").split(";")[0];
  return text;
}
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(Error("API startup timeout")),
      15000,
    );
    api.stdout.on("data", (line) => {
      if (line.toString().includes("successfully started")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    api.once("exit", () => {
      clearTimeout(timeout);
      reject(Error("API stopped"));
    });
  });
  await visit("/account", 302);
  await visit("/progress", 302);
  await visit("/admin/reading", 302);
  await visit("/data/reading/attempts", 401);
  await visit("/data/reading/tests", 200);
  await visit("/signup", 302, { ...credentials, username: "Language test" });
  await visit("/login", 302, credentials);
  assert.match(await visit("/account", 200), /Language test/);
  await visit("/admin/reading", 403);
  await visit("/data/reading/tests/drafts", 403);
  await visit("/admin/users", 403);
  await visit("/data/users", 403);
  const user = await owner.user.update({
    where: { email },
    data: { role: "ADMIN" },
  });
  await visit("/admin/reading", 200);
  await visit("/admin/users", 200);
  assert.ok(
    (await visit("/data/users?q=" + encodeURIComponent(email), 200)).includes(
      email,
    ),
  );
  await visit("/forgot", 200, { email });
  preview = new URL(".mail-preview/" + user.id + ".txt", apiDir);
  const token = (await readFile(preview, "utf8")).trim().split("#")[1];
  const password = randomUUID();
  await visit("/reset", 302, { token, password });
  await visit("/account", 302);
  await visit("/login", 302, { email, password });
  await visit("/logout", 302, {});
  await visit("/account", 302);
  console.log("CMS + API account flow passed");
} finally {
  api.kill();
  if (preview) await unlink(preview).catch(() => {});
  await owner.user.deleteMany({ where: { email } });
  await owner.$disconnect();
}
