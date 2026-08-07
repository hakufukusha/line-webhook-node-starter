import type { Logger } from "../logger.ts";
import type { LineWebhookEvent } from "../line/types.ts";
import type { ReplyClient } from "../line/reply-client.ts";
import type { ReplyMode } from "../config.ts";

export interface EventHandler {
  handle(event: LineWebhookEvent): Promise<void>;
}

export class DefaultEventHandler implements EventHandler {
  constructor(
    private readonly replyMode: ReplyMode,
    private readonly replyClient: ReplyClient | undefined,
    private readonly log: Logger,
  ) {}

  async handle(event: LineWebhookEvent): Promise<void> {
    this.log.info("line_webhook_event", {
      webhookEventId: event.webhookEventId,
      eventType: event.type,
      sourceType: event.source?.type,
      isRedelivery: event.deliveryContext?.isRedelivery ?? false,
    });

    if (this.replyMode !== "echo") return;
    if (!this.replyClient) throw new Error("Reply client is not configured");
    if (event.type !== "message" || event.message?.type !== "text") return;
    if (!event.replyToken || typeof event.message.text !== "string") return;

    const safeText = event.message.text.slice(0, 1000);
    await this.replyClient.replyText(event.replyToken, `Echo: ${safeText}`);
  }
}
