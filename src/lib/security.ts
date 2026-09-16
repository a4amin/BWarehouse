import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export function token() {
  return randomBytes(32).toString("base64url");
}
export function codeHash(challenge: string, code: string) {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32)
    throw new Error("AUTH_SECRET required");
  return createHmac("sha256", process.env.AUTH_SECRET)
    .update(`${challenge}:${code}`)
    .digest("hex");
}
export function equalHash(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
