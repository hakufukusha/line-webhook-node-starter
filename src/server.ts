import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { logger } from "./logger.ts";
import { MemoryEventStore } from "./idempotency/event-store.ts";
import { LineReplyClient } from "./line/reply-client.ts";
import { DefaultEventHandler } from "./handlers/event-handler.ts";

const config = loadConfig();
const eventStore = new MemoryEventStore(config.eventDedupeTtlMs);
const replyClient = config.channelAccessToken
  ? new LineReplyClient(config.channelAccessToken)
  : undefined;
const eventHandler = new DefaultEventHandler(config.replyMode, replyClient, logger);
const server = createApp({ config, eventStore, eventHandler, logger });

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;

server.listen(config.port, () => {
  logger.info("server_started", {
    port: config.port,
    webhookPath: config.webhookPath,
    replyMode: config.replyMode,
  });
});

function shutdown(signal: string): void {
  logger.info("server_shutdown", { signal });
  server.close((error) => {
    if (error) {
      logger.error("server_shutdown_failed");
      process.exitCode = 1;
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
