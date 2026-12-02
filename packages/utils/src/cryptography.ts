'use server';

import { EncryptionAlg, Hashing } from '@repo/types';
import { SignJWT, jwtVerify, JWTPayload } from 'jose';

export const jwtOps = async (
  secret: string = process.env.NEXT_JWT_SECRET || 'your-default-secure-secret-key',
  encryption: EncryptionAlg = EncryptionAlg.HS256,
) => {
  // Cache key encoding once per helper instantiation
  const secretEncoded = new TextEncoder().encode(secret);

  return {
    /**
     * Signs any custom payload object and returns the signed JWT token string.
     */
    sign: async <T extends Record<string, unknown>>(
      payload: T,
      expiryInSeconds: number = 60 * 5, // Default: 5 minutes
    ): Promise<{ signature: string; encryptionUsed: EncryptionAlg }> => {
      const expirationTime = Math.floor(Date.now() / 1000) + expiryInSeconds;

      const signature = await new SignJWT(payload as JWTPayload)
        .setProtectedHeader({ alg: encryption })
        .setIssuedAt()
        .setExpirationTime(expirationTime)
        .sign(secretEncoded);

      return { signature, encryptionUsed: encryption };
    },

    /**
     * Verifies a JWT token and returns the payload typed as T.
     * Returns null if signature is invalid, tampered with, or expired.
     */
    unsign: async <T extends Record<string, unknown>>(
      signature: string,
    ): Promise<(T & JWTPayload) | null> => {
      try {
        const { payload } = await jwtVerify(signature, secretEncoded, {
          algorithms: [encryption],
        });

        return payload as T & JWTPayload;
      } catch (error) {
        console.error('[ERROR] Failed to verify JWT token:', error);
        return null;
      }
    },
  };
};

const HMAC_HASH_MAP: Record<EncryptionAlg, Hashing> = {
  [EncryptionAlg.HS256]: Hashing.SHA256,
  [EncryptionAlg.HS384]: Hashing.SHA384,
  [EncryptionAlg.HS512]: Hashing.SHA512,
};

const encoder = new TextEncoder();

const toHex = (buffer: ArrayBuffer): string =>
  Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, '0')).join('');

const fromHex = (hex: string): Uint8Array | null => {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
};

/**
 * Generates a hex-encoded digest for a plain string (e.g., SHA-256).
 */
export const hashText = async (
  value: string,
  algorithm: Hashing = Hashing.SHA256,
): Promise<string> => {
  const digest = await crypto.subtle.digest(algorithm, encoder.encode(value));
  return toHex(digest);
};

/**
 * Generates a hex-encoded HMAC signature using a shared secret key.
 */
export const signHmac = async (
  value: string,
  secret: string,
  algorithm: EncryptionAlg = EncryptionAlg.HS256,
): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: HMAC_HASH_MAP[algorithm] },
    false,
    ['sign'],
  );

  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value));
  return toHex(signature);
};

/**
 * Verifies a value against an expected HMAC hex signature using Web Crypto verification.
 */
export const verifyHmac = async (
  value: string,
  secret: string,
  expectedHexSignature: string,
  algorithm: EncryptionAlg = EncryptionAlg.HS256,
): Promise<boolean> => {
  const signatureBytes = fromHex(expectedHexSignature);
  if (!signatureBytes) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: HMAC_HASH_MAP[algorithm] },
    false,
    ['verify'],
  );

  return crypto.subtle.verify(
    'HMAC',
    key,
    signatureBytes.buffer as ArrayBuffer,
    encoder.encode(value),
  );
};
