import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHash, createHmac } from "node:crypto";
import { spawn } from "node:child_process";
import postgres from "postgres";
import sharp from "sharp";

// Uses narrowly identified disposable records in the configured database.
// Its isolated Next server points SMTP at a closed local port: no test mail leaves the machine.
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const sql = postgres(process.env.DATABASE_URL, {
  max: 2,
  prepare: false,
  ssl: process.env.DATABASE_CA
    ? {
        ca: process.env.DATABASE_CA.replace(/\\n/g, "\n"),
        rejectUnauthorized: true,
      }
    : "verify-full",
});
const base = "http://127.0.0.1:3001",
  ids = [],
  challengeIds = [],
  runTag = randomUUID();
const hash = (x) => createHash("sha256").update(x).digest("hex");
let server,
  count = 0;
async function request(
  path,
  method = "GET",
  cookie = "",
  body,
  expected = 200,
) {
  const response = await fetch(base + path, {
    method,
    signal: AbortSignal.timeout(45000),
    headers: {
      Origin: base,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
    },
    body: body
      ? body instanceof FormData
        ? body
        : JSON.stringify(body)
      : undefined,
  });
  const data = await response.json();
  assert.equal(
    response.status,
    expected,
    `${method} ${path}: ${JSON.stringify(data)}`,
  );
  count++;
  return { data, response };
}
async function fixture(role) {
  const id = randomUUID();
  ids.push(id);
  const session = randomBytes(32).toString("base64url");
  await sql`insert into warehouse.users(id,email,name,role) values (${id},${`integration-${id}@example.invalid`},${`Integration ${role}`},${role})`;
  await sql`insert into warehouse.sessions(token_hash,user_id,expires_at) values (${hash(session)},${id},now()+interval '10 minutes')`;
  return { id, cookie: `bakhtar_session=${session}` };
}
try {
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3001",
    ],
    {
      env: {
        ...process.env,
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: "1",
        SMTP_USER: "test",
        SMTP_PASSWORD: "test",
        SUPERADMIN_EMAILS: "",
        APP_URL: base,
      },
      stdio: "ignore",
      windowsHide: true,
    },
  );
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(base + "/api/listings");
      if (r.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  assert.ok(ready, "Integration server starts");
  const buyer = await fixture("buyer"),
    seller = await fixture("seller"),
    other = await fixture("seller"),
    admin = await fixture("superadmin");
  for (const path of [
    "/api/admin/users",
    "/api/purchases",
    "/api/notifications",
  ])
    await request(path, "GET", "", undefined, 401);
  await request("/api/admin/users", "GET", buyer.cookie, undefined, 403);
  await request("/api/listings", "POST", buyer.cookie, {}, 403);
  const csrf = await fetch(base + "/api/saved", {
    method: "POST",
    headers: {
      Origin: "https://attacker.example",
      Cookie: buyer.cookie,
      "Content-Type": "application/json",
    },
    body: "{}",
  });
  assert.equal(csrf.status, 403);
  count++;
  const pixels = await sharp({
    create: { width: 64, height: 64, channels: 3, background: "#070f3d" },
  })
    .png()
    .toBuffer();
  const upload = new FormData();
  upload.append(
    "file",
    new Blob([pixels], { type: "image/png" }),
    "fixture.png",
  );
  const image = (
    await request("/api/images", "POST", seller.cookie, upload, 201)
  ).data;
  const input = {
    title: `Integration fixture ${runTag}`,
    description:
      "An isolated integration test listing that will be removed after checks.",
    category: "Kitchenware",
    condition: "Good",
    suburb: "Hobart",
    postcode: "7000",
    state: "TAS",
    images: [image.id],
  };
  // Never use image IDs uploaded by another account.
  await request("/api/listings", "POST", other.cookie, input, 400);
  await request(
    "/api/listings",
    "POST",
    seller.cookie,
    { ...input, price_cents: 2500 },
    400,
  );
  const listing = (
    await request("/api/listings", "POST", seller.cookie, input, 201)
  ).data.listing;
  await request(`/api/listings/${listing.id}`, "GET", "", undefined, 404);
  await request(
    `/api/listings/${listing.id}`,
    "PATCH",
    other.cookie,
    { action: "archive" },
    403,
  );
  await request(
    `/api/listings/${listing.id}`,
    "PATCH",
    seller.cookie,
    { action: "approve" },
    403,
  );
  await request(`/api/listings/${listing.id}`, "PATCH", admin.cookie, {
    action: "approve",
  });
  await request(`/api/listings/${listing.id}`);
  for (const [state, period, matches] of [
    ["TAS", "recent", true],
    ["VIC", "all", false],
  ]) {
    const params = new URLSearchParams({
      state,
      period,
      category: input.category,
      q: runTag,
    });
    const { data } = await request(`/api/listings?${params}`);
    assert.equal(
      data.listings.some(
        (item) =>
          item.id === listing.id &&
          item.state === "TAS" &&
          !("price_cents" in item),
      ),
      matches,
    );
  }
  await sql`update warehouse.listings set created_at=now()-interval '8 days' where id=${listing.id}`;
  for (const [period, matches] of [
    ["week", false],
    ["two-weeks", true],
  ]) {
    const { data } = await request(
      `/api/listings?period=${period}&q=${runTag}`,
    );
    assert.equal(
      data.listings.some((item) => item.id === listing.id),
      matches,
    );
  }
  await request("/api/saved", "POST", buyer.cookie, {
    listing_id: listing.id,
    saved: true,
  });
  const saved = (
    await request("/api/listings?scope=saved", "GET", buyer.cookie)
  ).data.listings;
  assert.ok(saved.some((x) => x.id === listing.id));
  // Two simultaneous requests can create only one reservation.
  const reserve = () =>
    fetch(base + "/api/purchases", {
      method: "POST",
      headers: {
        Origin: base,
        Cookie: buyer.cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        listing_id: listing.id,
        buyer_note: "Integration check only",
      }),
    });
  const responses = await Promise.all([reserve(), reserve()]);
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
  count += 2;
  const result = await responses.find((r) => r.status === 201).json(),
    purchase = result.purchase;
  await request(
    `/api/listings/${listing.id}`,
    "PATCH",
    seller.cookie,
    { action: "archive" },
    409,
  );
  await request(
    `/api/purchases/${purchase.id}`,
    "PATCH",
    buyer.cookie,
    { status: "completed" },
    409,
  );
  await request(
    `/api/purchases/${purchase.id}`,
    "PATCH",
    other.cookie,
    { status: "cancelled" },
    403,
  );
  await request(
    `/api/purchases/${purchase.id}`,
    "PATCH",
    seller.cookie,
    { status: "completed" },
    409,
  );
  await request(`/api/purchases/${purchase.id}`, "PATCH", seller.cookie, {
    status: "confirmed",
    collection_details: "Integration fixture collection location and time",
  });
  await request(`/api/purchases/${purchase.id}`, "PATCH", seller.cookie, {
    status: "completed",
  });
  await request(
    `/api/purchases/${purchase.id}`,
    "PATCH",
    buyer.cookie,
    { status: "cancelled" },
    409,
  );
  const owned = (await request("/api/purchases", "GET", buyer.cookie)).data
    .purchases;
  assert.ok(owned.some((x) => x.id === purchase.id));
  const unrelated = (await request("/api/purchases", "GET", other.cookie)).data
    .purchases;
  assert.ok(!unrelated.some((x) => x.id === purchase.id));
  await request("/api/admin/users", "PATCH", admin.cookie, {
    id: seller.id,
    suspended: true,
  });
  await request("/api/purchases", "GET", seller.cookie, undefined, 401);
  await request(
    "/api/admin/users",
    "PATCH",
    admin.cookie,
    { id: admin.id, suspended: true },
    400,
  );
  // Seed a known OTP in the disposable account to test consumption and replay without sending email.
  const challenge = randomUUID();
  challengeIds.push(challenge);
  const email = (
    await sql`select email from warehouse.users where id=${buyer.id}`
  )[0].email;
  const code = "123456",
    digest = createHmac("sha256", process.env.AUTH_SECRET)
      .update(`${challenge}:${code}`)
      .digest("hex");
  await sql`insert into warehouse.otp_challenges(id,email,code_hash,name,role,expires_at) values (${challenge},${email},${digest},'Integration buyer','buyer',now()+interval '10 minutes')`;
  await request(
    "/api/auth/verify",
    "POST",
    "",
    { challengeId: challenge, code: "000000" },
    400,
  );
  const verified = await request("/api/auth/verify", "POST", "", {
    challengeId: challenge,
    code,
  });
  assert.equal(verified.data.user.role, "buyer");
  assert.match(verified.response.headers.get("set-cookie"), /HttpOnly/i);
  assert.match(verified.response.headers.get("set-cookie"), /Secure/i);
  count++;
  await request(
    "/api/auth/verify",
    "POST",
    "",
    { challengeId: challenge, code },
    400,
  );
  const exhausted = randomUUID();
  challengeIds.push(exhausted);
  const exhaustedHash = createHmac("sha256", process.env.AUTH_SECRET)
    .update(`${exhausted}:${code}`)
    .digest("hex");
  await sql`insert into warehouse.otp_challenges(id,email,code_hash,name,role,expires_at) values (${exhausted},${email},${exhaustedHash},'Integration buyer','buyer',now()+interval '10 minutes')`;
  for (let attempt = 0; attempt < 5; attempt++)
    await request(
      "/api/auth/verify",
      "POST",
      "",
      { challengeId: exhausted, code: "000000" },
      400,
    );
  await request(
    "/api/auth/verify",
    "POST",
    "",
    { challengeId: exhausted, code },
    400,
  );
  console.log(
    `PASS: ${count} API checks covering roles, uploads, approval, reservation races, purchase lifecycle, suspension, CSRF, OTP expiry limits and replay.`,
  );
} finally {
  if (server) server.kill();
  // All deletions are restricted to the exact disposable UUIDs created above.
  if (ids.length)
    await sql.begin(async (tx) => {
      await tx`delete from warehouse.notifications where user_id in ${tx(ids)} or body like ${"%" + runTag + "%"}`;
      await tx`delete from warehouse.audit_log where actor_id in ${tx(ids)}`;
      await tx`delete from warehouse.purchases where buyer_id in ${tx(ids)} or seller_id in ${tx(ids)}`;
      await tx`delete from warehouse.listings where seller_id in ${tx(ids)}`;
      await tx`delete from warehouse.images where owner_id in ${tx(ids)}`;
      if (challengeIds.length)
        await tx`delete from warehouse.otp_challenges where id in ${tx(challengeIds)}`;
      await tx`delete from warehouse.users where id in ${tx(ids)}`;
    });
  await sql.end();
  console.log("Disposable integration records removed.");
}
