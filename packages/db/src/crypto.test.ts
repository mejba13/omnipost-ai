import { describe, it, expect } from "vitest";
import {
  decrypt,
  decryptTokens,
  encrypt,
  encryptTokens,
  generateEncryptionKey,
  loadEncryptionKey,
} from "./crypto";

const key = loadEncryptionKey(generateEncryptionKey());

describe("token encryption (AES-256-GCM, FR-02 / PRD §17)", () => {
  it("round-trips arbitrary plaintext", () => {
    const secret = "ya29.a0Af.access-token";
    expect(decrypt(encrypt(secret, key), key)).toBe(secret);
  });

  it("produces a different ciphertext each time (random IV)", () => {
    expect(encrypt("same", key)).not.toBe(encrypt("same", key));
  });

  it("round-trips an OAuth token bundle", () => {
    const bundle = { accessToken: "at", refreshToken: "rt", expiresAt: 1_900_000_000_000 };
    expect(decryptTokens(encryptTokens(bundle, key), key)).toEqual(bundle);
  });

  it("fails to decrypt with the wrong key (tamper/auth-tag check)", () => {
    const other = loadEncryptionKey(generateEncryptionKey());
    expect(() => decrypt(encrypt("secret", key), other)).toThrow();
  });

  it("rejects a key of the wrong length", () => {
    expect(() => loadEncryptionKey(Buffer.from("too-short").toString("base64"))).toThrow();
  });
});
