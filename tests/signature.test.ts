import test from "node:test";
import assert from "node:assert/strict";
import { createLineSignature, verifyLineSignature } from "../src/line/signature.ts";

const officialBody = '{"destination":"U8e742f61d673b39c7fff3cecb7536ef0","events":[]}';
const officialSecret = "8c570fa6dd201bb328f1c1eac23a96d8";
const officialSignature = "GhRKmvmHys4Pi8DxkF4+EayaH0OqtJtaZxgTD9fMDLs=";

test("matches LINE official signature verification example", () => {
  const raw = Buffer.from(officialBody, "utf8");
  assert.equal(createLineSignature(raw, officialSecret), officialSignature);
  assert.equal(verifyLineSignature(raw, officialSignature, officialSecret), true);
});

test("rejects a body changed before verification", () => {
  const changed = Buffer.from(`${officialBody}\n`, "utf8");
  assert.equal(verifyLineSignature(changed, officialSignature, officialSecret), false);
});

test("rejects missing and malformed signatures", () => {
  const raw = Buffer.from(officialBody, "utf8");
  assert.equal(verifyLineSignature(raw, undefined, officialSecret), false);
  assert.equal(verifyLineSignature(raw, "short", officialSecret), false);
});
