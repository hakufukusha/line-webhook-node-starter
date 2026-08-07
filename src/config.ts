export type ReplyMode = "none" | "echo";

export interface AppConfig {
  port: number;
  webhookPath: string;
  channelSecret: string;
  channelAccessToken?: string;
  replyMode: ReplyMode;
  maxBodyBytes: number;
  eventDedupeTtlMs: number;
}

function positiveInt(value: string | undefined, fallback: number, name: string): number {
  if (value === undefined || value === "") return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return parsed;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const channelSecret = env.LINE_CHANNEL_SECRET?.trim();
  if (!channelSecret) throw new Error("LINE_CHANNEL_SECRET is required");

  const replyModeRaw = (env.REPLY_MODE ?? "none").trim();
  if (replyModeRaw !== "none" && replyModeRaw !== "echo") {
    throw new Error("REPLY_MODE must be 'none' or 'echo'");
  }
  const replyMode: ReplyMode = replyModeRaw;

  const channelAccessToken = env.LINE_CHANNEL_ACCESS_TOKEN?.trim() || undefined;
  if (replyMode === "echo" && !channelAccessToken) {
    throw new Error("LINE_CHANNEL_ACCESS_TOKEN is required when REPLY_MODE=echo");
  }

  const webhookPath = env.WEBHOOK_PATH?.trim() || "/webhook";
  if (!webhookPath.startsWith("/")) throw new Error("WEBHOOK_PATH must start with '/'");

  const config: AppConfig = {
    port: positiveInt(env.PORT, 3000, "PORT"),
    webhookPath,
    channelSecret,
    replyMode,
    maxBodyBytes: positiveInt(env.MAX_BODY_BYTES, 1_048_576, "MAX_BODY_BYTES"),
    eventDedupeTtlMs: positiveInt(env.EVENT_DEDUPE_TTL_MS, 86_400_000, "EVENT_DEDUPE_TTL_MS"),
  };
  if (channelAccessToken !== undefined) config.channelAccessToken = channelAccessToken;
  return config;
}
