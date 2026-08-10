import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server-renders the Shiftly product shell", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Shiftly — Team scheduling, without the chaos — Shiftly<\/title>/i);
  assert.match(html, /Team schedule/);
  assert.match(html, /Scheduled hours/);
  assert.match(html, /August 10 – 16, 2026/);
  assert.match(html, /Georgia Georgiou/);
  assert.match(html, /PUBLIC DEMO · RESETS ON REFRESH/);
  assert.doesNotMatch(html, /codex-preview|SkeletonPreview|Your site is taking shape/i);
});
