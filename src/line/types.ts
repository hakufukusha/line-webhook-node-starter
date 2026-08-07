export interface DeliveryContext {
  isRedelivery?: boolean;
}

export interface LineSource {
  type?: string;
  userId?: string;
  groupId?: string;
  roomId?: string;
}

export interface LineMessage {
  id?: string;
  type?: string;
  text?: string;
}

export interface LineWebhookEvent {
  type?: string;
  webhookEventId?: string;
  timestamp?: number;
  replyToken?: string;
  deliveryContext?: DeliveryContext;
  source?: LineSource;
  message?: LineMessage;
  [key: string]: unknown;
}

export interface LineWebhookBody {
  destination?: string;
  events: LineWebhookEvent[];
}

export function parseWebhookBody(rawBody: Uint8Array): LineWebhookBody {
  const value: unknown = JSON.parse(Buffer.from(rawBody).toString("utf8"));
  if (typeof value !== "object" || value === null) throw new Error("Webhook body must be an object");
  const candidate = value as { events?: unknown };
  if (!Array.isArray(candidate.events)) throw new Error("Webhook body must contain events[]");
  return value as LineWebhookBody;
}
