import assert from "node:assert/strict";
import test from "node:test";
import { createPageViewTracker } from "../lib/page-views.ts";

const origin = "https://example.test";

test("queues the first page before the external library loads, once across effect replays", () => {
  const browser = { location: { origin, search: "?private=value", hash: "#secret" } };
  const track = createPageViewTracker();
  track(browser, "stream", "/");
  track(browser, "stream", "/");
  const calls = browser.dataLayer.map(args => Array.from(args));
  assert.equal(calls[0][0], "js");
  assert.deepEqual(calls.slice(1), [
    ["config", "stream", { send_page_view: false, page_location: origin + "/" }],
    ["event", "page_view", { send_to: "stream", page_location: origin + "/" }],
  ]);
});

test("reuses the existing tag and counts forward and back navigation", () => {
  const calls = [];
  const browser = { location: { origin }, gtag: (...args) => calls.push(args) };
  const track = createPageViewTracker();
  for (const path of ["/", "/detail", "/detail", "/"]) track(browser, "stream", path);
  assert.deepEqual(calls.map(call => call[0]), ["config", "event", "event", "event"]);
  assert.deepEqual(calls.slice(1).map(call => call[2].page_location),
    [origin + "/", origin + "/detail", origin + "/"]);
});

test("missing configuration does not initialize analytics", () => {
  const browser = { location: { origin } };
  createPageViewTracker()(browser, "", "/");
  assert.equal(browser.dataLayer, undefined);
});
