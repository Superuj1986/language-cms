import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { createServer } from "vite";

test("a direct question link still renders every explanation grouped by passage", async (t) => {
  const vite = await createServer({
    configFile: false,
    resolve: { tsconfigPaths: true },
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: "custom",
    oxc: { jsx: { runtime: "automatic" } },
  });
  t.after(() => vite.close());
  const { Explanation } = await vite.ssrLoadModule("/app/reading/Review.tsx");
  const questions = [0, 1, null].map((choice, i) => ({
    id: String(i),
    choice,
    choices: ["Yes", "No"],
    correct: 0,
    prompt: "Prompt " + i,
    evidence: "Quote " + i,
    explanation: "Reason " + i,
  }));
  const run = {
    id: "sample",
    title: "Test",
    passages: [
      { text: "Quote 0", questions: questions.slice(0, 1) },
      { text: "Quote 1 and Quote 2", questions: questions.slice(1) },
    ],
  };
  const html = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      null,
      createElement(Explanation, { run, target: 3 }),
    ),
  );
  assert.match(html, /Passage 1.*Reason 0.*Passage 2.*Reason 1.*Reason 2/s);
  assert.match(html, /<mark>Quote 2<\/mark>/);
  assert.match(html, /✓ Correct.*✕ Incorrect.*Unanswered/s);
  assert.equal((html.match(/Correct answer ·/g) ?? []).length, 3);
});
