/**
 * RFC 9562 Version 7 (time-ordered, monotonic) UUID generator for `@generatedpixel/gp-analytics/core`.
 * Kept zero-dependency so the headless `./core` entrypoint requires no UI package.
 */
const UUID_V7_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let lastTimestampMs = -1;
let sequenceCounter = 0;

function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count);
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < count; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytes;
}

/**
 * Generates a monotonically increasing RFC 9562 UUID v7 string.
 */
export function generateAnalyticsId(): string {
  const bytes = randomBytes(16);
  let ts = Date.now();
  let seq: number;

  if (ts <= lastTimestampMs) {
    sequenceCounter += 1;
    if (sequenceCounter > 0xfff) {
      lastTimestampMs += 1;
      sequenceCounter = 0;
    }
    ts = lastTimestampMs;
    seq = sequenceCounter;
  } else {
    lastTimestampMs = ts;
    sequenceCounter = ((bytes[6] << 8) | bytes[7]) & 0x7ff;
    seq = sequenceCounter;
  }

  bytes[0] = Math.floor(ts / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(ts / 0x100000000) & 0xff;
  bytes[2] = Math.floor(ts / 0x1000000) & 0xff;
  bytes[3] = Math.floor(ts / 0x10000) & 0xff;
  bytes[4] = Math.floor(ts / 0x100) & 0xff;
  bytes[5] = ts & 0xff;

  bytes[6] = 0x70 | ((seq >> 8) & 0x0f);
  bytes[7] = seq & 0xff;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex: string[] = [];
  for (let i = 0; i < 16; i++) {
    hex.push(bytes[i].toString(16).padStart(2, '0'));
  }
  return `${hex[0]}${hex[1]}${hex[2]}${hex[3]}-${hex[4]}${hex[5]}-${hex[6]}${hex[7]}-${hex[8]}${hex[9]}-${hex[10]}${hex[11]}${hex[12]}${hex[13]}${hex[14]}${hex[15]}`;
}

/**
 * Returns true if `value` is a valid RFC 9562 UUID v7 string.
 */
export function isUuidV7(value: string | null | undefined): boolean {
  return typeof value === 'string' && UUID_V7_REGEX.test(value);
}
