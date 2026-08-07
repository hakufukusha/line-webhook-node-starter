import test from "node:test";
import assert from "node:assert/strict";
import { createApp, type AppDependencies } from "../src/app.ts";
import type { EventHandler } from "../src/handlers/event-handler.ts";
import { MemoryEventStore } from "../src/idempotency/event-store.ts";
import type { Logger } from "../src/logger.ts";
import type { LineWebhookEvent } from "../src/line/types.ts";
import { close, listen, signedHeaders } from "./helpers.ts";

const secret = "test-channel-secret";
const silentLogger: Logger = { info() {}, warn() {}, error() {} };

function config(overrides: Partial<AppDependencies["config"]> = {}): AppDependencies["config"] {
  return {
    port: 3000,
    webhookPath: "/webhook",
    channelSecret: secret,
    replyMode: "none",
    maxBodyBytes: 1_048_576,
    eventDedupeTtlMs: 86_400_000,
    ...overrides,
  };
}

function body(event: Partial<LineWebhookEvent> = {}): string {
  return JSON.stringify({
    destination: "U-demo",
    events: [
      {
        type: "message",
        webhookEventId: "evt-001",
        deliveryContext: { isRedelivery: false },
        timestamp: 1_700_000_000_000,
        replyToken: "reply-token",
        source: { type: "user", userId: "U-secret-not-logged" },
        message: { id: "msg-1", type: "text", text: "hello" },
        ...event,
      },
    ],
  });
}

async function withApp(handler: EventHandler, run: (baseUrl: string) => Promise<void>, cfg = config()): Promise<void> {
  const app = createApp({
    config: cfg,
    eventStore: new MemoryEventStore(cfg.eventDedupeTtlMs),
    eventHandler: handler,
    logger: silentLogger,
  });
  const baseUrl = await listen(app);
  try {
    await run(baseUrl);
  } finally {
    await close(app);
  }
}

test("health endpoint responds without exposing configuration", async () => {
  await withApp({ handle: async () => {} }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/healthz`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, status: "healthy" });
  });
});

test("accepts LINE webhook verification request with zero events", async () => {
  await withApp({ handle: async () => assert.fail("no event expected") }, async (baseUrl) => {
    const raw = JSON.stringify({ destination: "U-demo", events: [] });
    const response = await fetch(`${baseUrl}/webhook`, {
      method: "POST",
      headers: signedHeaders(raw, secret),
      body: raw,
    });
    assert.equal(response.status, 200);
  });
});

test("accepts a valid webhook and invokes handler", async () => {
  let calls = 0;
  await withApp({ handle: async () => { calls += 1; } }, async (baseUrl) => {
    const raw = body();
    const response = await fetch(`${baseUrl}/webhook`, {
      method: "POST",
      headers: signedHeaders(raw, secret),
      body: raw,
    });
    assert.equal(response.status, 200);
    assert.equal(calls, 1);
  });
});

test("rejects an invalid signature before event processing", async () => {
  let calls = 0;
  await withApp({ handle: async () => { calls += 1; } }, async (baseUrl) => {
    const raw = body();
    const response = await fetch(`${baseUrl}/webhook`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-line-signature": "invalid" },
      body: raw,
    });
    assert.equal(response.status, 401);
    assert.equal(calls, 0);
  });
});

test("deduplicates the same webhookEventId", async () => {
  let calls = 0;
  await withApp({ handle: async () => { calls += 1; } }, async (baseUrl) => {
    const first = body();
    const redelivery = body({ deliveryContext: { isRedelivery: true } });
    for (const raw of [first, redelivery]) {
      const response = await fetch(`${baseUrl}/webhook`, {
        method: "POST",
        headers: signedHeaders(raw, secret),
        body: raw,
      });
      assert.equal(response.status, 200);
    }
    assert.equal(calls, 1);
  });
});

test("does not mark a failed event processed so a redelivery can retry", async () => {
  let calls = 0;
  const handler: EventHandler = {
    handle: async () => {
      calls += 1;
      if (calls === 1) throw new Error("temporary failure");
    },
  };
  await withApp(handler, async (baseUrl) => {
    const first = body();
    const r1 = await fetch(`${baseUrl}/webhook`, { method: "POST", headers: signedHeaders(first, secret), body: first });
    assert.equal(r1.status, 500);

    const second = body({ deliveryContext: { isRedelivery: true } });
    const r2 = await fetch(`${baseUrl}/webhook`, { method: "POST", headers: signedHeaders(second, secret), body: second });
    assert.equal(r2.status, 200);
    assert.equal(calls, 2);
  });
});

test("returns 400 for malformed JSON only after a valid signature", async () => {
  await withApp({ handle: async () => assert.fail("no event expected") }, async (baseUrl) => {
    const raw = "{not-json";
    const response = await fetch(`${baseUrl}/webhook`, {
      method: "POST",
      headers: signedHeaders(raw, secret),
      body: raw,
    });
    assert.equal(response.status, 400);
  });
});

test("enforces request body limit", async () => {
  await withApp({ handle: async () => assert.fail("no event expected") }, async (baseUrl) => {
    const raw = JSON.stringify({ destination: "U-demo", events: [], padding: "x".repeat(500) });
    const response = await fetch(`${baseUrl}/webhook`, {
      method: "POST",
      headers: signedHeaders(raw, secret),
      body: raw,
    });
    assert.equal(response.status, 413);
  }, config({ maxBodyBytes: 100 }));
});

test("rejects non-POST requests to webhook endpoint", async () => {
  await withApp({ handle: async () => {} }, async (baseUrl) => {
    const response = await fetch(`${baseUrl}/webhook`);
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "POST");
  });
});
