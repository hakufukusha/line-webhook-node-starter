export interface ReplyClient {
  replyText(replyToken: string, text: string): Promise<void>;
}

export class LineReplyClient implements ReplyClient {
  constructor(
    private readonly channelAccessToken: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  async replyText(replyToken: string, text: string): Promise<void> {
    const response = await this.fetchImpl("https://api.line.me/v2/bot/message/reply", {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.channelAccessToken}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        replyToken,
        messages: [{ type: "text", text }],
      }),
    });

    if (!response.ok) {
      const requestId = response.headers.get("x-line-request-id") ?? "unknown";
      throw new Error(`LINE reply failed: status=${response.status}, requestId=${requestId}`);
    }
  }
}
