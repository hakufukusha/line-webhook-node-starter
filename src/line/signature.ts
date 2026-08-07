import { createHmac, timingSafeEqual } from "node:crypto";

export function createLineSignature(rawBody: Uint8Array, channelSecret: string): string {
  return createHmac("sha256", channelSecret).update(rawBody).digest("base64");
}

export function verifyLineSignature(
  rawBody: Uint8Array,
  receivedSignature: string | undefined,
  channelSecret: string,
): boolean {
  if (!receivedSignature) return false;

  const expected = Buffer.from(createLineSignature(rawBody, channelSecret), "utf8");
  const received = Buffer.from(receivedSignature.trim(), "utf8");
  if (expected.length !== received.length) return false;
  return timingSafeEqual(expected, received);
}
