import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createLineSignature } from "../src/line/signature.ts";

export async function listen(server: Server): Promise<string> {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address() as AddressInfo;
  return `http://127.0.0.1:${address.port}`;
}

export async function close(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

export function signedHeaders(body: string, secret: string): Record<string, string> {
  return {
    "content-type": "application/json; charset=utf-8",
    "x-line-signature": createLineSignature(Buffer.from(body, "utf8"), secret),
  };
}
