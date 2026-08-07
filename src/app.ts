import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AppConfig } from "./config.ts";
import type { Logger } from "./logger.ts";
import type { EventStore } from "./idempotency/event-store.ts";
import type { EventHandler } from "./handlers/event-handler.ts";
import { verifyLineSignature } from "./line/signature.ts";
import { parseWebhookBody } from "./line/types.ts";

export interface AppDependencies {
  config: AppConfig;
  eventStore: EventStore;
  eventHandler: EventHandler;
  logger: Logger;
}

class BodyTooLargeError extends Error {}

function json(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
  });
  res.end(payload);
}

async function readRawBody(req: IncomingMessage, maxBytes: number): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > maxBytes) throw new BodyTooLargeError("Request body exceeds limit");
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

async function handleWebhook(
  req: IncomingMessage,
  res: ServerResponse,
  deps: AppDependencies,
): Promise<void> {
  let rawBody: Buffer;
  try {
    rawBody = await readRawBody(req, deps.config.maxBodyBytes);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      json(res, 413, { ok: false, error: "request_too_large" });
      return;
    }
    throw error;
  }

  const signatureHeader = req.headers["x-line-signature"];
  const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;
  if (!verifyLineSignature(rawBody, signature, deps.config.channelSecret)) {
    deps.logger.warn("line_webhook_signature_rejected");
    json(res, 401, { ok: false, error: "invalid_signature" });
    return;
  }

  let body;
  try {
    body = parseWebhookBody(rawBody);
  } catch {
    json(res, 400, { ok: false, error: "invalid_webhook_body" });
    return;
  }

  try {
    for (const event of body.events) {
      const eventId = event.webhookEventId;
      if (eventId && (await deps.eventStore.has(eventId))) {
        deps.logger.info("line_webhook_duplicate_skipped", {
          webhookEventId: eventId,
          isRedelivery: event.deliveryContext?.isRedelivery ?? false,
        });
        continue;
      }

      await deps.eventHandler.handle(event);
      if (eventId) await deps.eventStore.markProcessed(eventId);
      else deps.logger.warn("line_webhook_event_without_id", { eventType: event.type });
    }
  } catch {
    // Return non-2xx so webhook redelivery can retry the event when enabled.
    deps.logger.error("line_webhook_processing_failed");
    json(res, 500, { ok: false, error: "processing_failed" });
    return;
  }

  json(res, 200, { ok: true });
}

export function createApp(deps: AppDependencies): Server {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/healthz") {
        json(res, 200, { ok: true, status: "healthy" });
        return;
      }
      if (req.method === "GET" && url.pathname === "/readyz") {
        json(res, 200, { ok: true, status: "ready" });
        return;
      }
      if (url.pathname === deps.config.webhookPath && req.method !== "POST") {
        res.setHeader("allow", "POST");
        json(res, 405, { ok: false, error: "method_not_allowed" });
        return;
      }
      if (req.method === "POST" && url.pathname === deps.config.webhookPath) {
        await handleWebhook(req, res, deps);
        return;
      }
      json(res, 404, { ok: false, error: "not_found" });
    } catch {
      deps.logger.error("unhandled_http_error");
      if (!res.headersSent) json(res, 500, { ok: false, error: "internal_error" });
      else res.end();
    }
  });
}
