import "server-only";
import { cookies } from "next/headers";
import { db } from "./db";
import { hashToken } from "./security";
import { HttpError } from "./http";
import type { Role, User } from "./types";
export const cookieName = "bakhtar_session";
export async function currentUser(): Promise<User | null> {
  const session = (await cookies()).get(cookieName)?.value;
  if (!session || !process.env.DATABASE_URL) return null;
  const [user] = await db()<
    User[]
  >`select u.id, u.email, u.name, u.role, u.suspended from warehouse.sessions s join warehouse.users u on u.id=s.user_id where s.token_hash=${hashToken(session)} and s.expires_at > now() and not u.suspended`;
  return user || null;
}
export async function requireUser(roles?: Role[]) {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Please sign in to continue.");
  if (roles && !roles.includes(user.role))
    throw new HttpError(403, "Your account cannot perform this action.");
  return user;
}
export async function rateLimit(key: string, max: number, seconds: number) {
  const [limit] =
    await db()`insert into warehouse.rate_limits(key, hits, expires_at) values (${hashToken(key)}, 1, now() + ${seconds} * interval '1 second') on conflict (key) do update set hits=case when warehouse.rate_limits.expires_at < now() then 1 else warehouse.rate_limits.hits+1 end, expires_at=case when warehouse.rate_limits.expires_at < now() then excluded.expires_at else warehouse.rate_limits.expires_at end returning hits`;
  if (limit.hits > max)
    throw new HttpError(
      429,
      "Too many attempts. Please wait before trying again.",
    );
}
export function clientIp(request: Request) {
  // Vercel overwrites this header. Do not trust arbitrary X-Forwarded-For values.
  return process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown"
    : "local";
}
