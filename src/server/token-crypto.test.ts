import { expect, it } from "vitest";

const testKey = Buffer.alloc(32).toString("base64");

import { decryptRefreshToken, encryptRefreshToken } from "./token-crypto";

it("encrypts refresh tokens with a random nonce and user-bound authentication", async () => {
  const first = await encryptRefreshToken("spotify-user-1", "refresh-secret", testKey);
  const second = await encryptRefreshToken("spotify-user-1", "refresh-secret", testKey);

  expect(first).toMatch(/^v1:/);
  expect(first).not.toContain("refresh-secret");
  expect(second).not.toBe(first);
  await expect(
    decryptRefreshToken("spotify-user-1", first, testKey),
  ).resolves.toEqual({ token: "refresh-secret", encrypted: true });
  await expect(
    decryptRefreshToken("spotify-user-2", first, testKey),
  ).rejects.toThrow();
});

it("marks old plaintext rows for encryption during the next sync", async () => {
  await expect(
    decryptRefreshToken("spotify-user-1", "legacy-refresh-token", testKey),
  ).resolves.toEqual({ token: "legacy-refresh-token", encrypted: false });
});
