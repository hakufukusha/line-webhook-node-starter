import test from "node:test";
import assert from "node:assert/strict";
import { MemoryEventStore } from "../src/idempotency/event-store.ts";

test("event store expires processed IDs after TTL", async () => {
  let now = 1_000;
  const store = new MemoryEventStore(100, () => now);
  assert.equal(await store.has("evt-1"), false);
  await store.markProcessed("evt-1");
  assert.equal(await store.has("evt-1"), true);
  now = 1_101;
  assert.equal(await store.has("evt-1"), false);
});
