export function genPassword(len) {
  const length = Math.max(8, Math.min(64, Number(len) || 20));
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%*_-+=";
  const max = Math.floor(256 / alphabet.length) * alphabet.length;
  const b = new Uint8Array(1); let out = "";
  while (out.length < length) { crypto.getRandomValues(b); if (b[0] < max) out += alphabet[b[0] % alphabet.length]; }
  return out;
}
