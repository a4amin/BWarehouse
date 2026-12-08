import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
test("schema, constraints, reservation uniqueness, rollback and RLS", async () => {
  const db = new PGlite();
  try {
    const schema = await readFile(
      new URL("../database/001_initial.sql", import.meta.url),
      "utf8",
    );
    await db.exec(schema);
    await db.exec(schema); // Migration is safe to reapply.
    const users = await db.query<{ id: string }>(
      `insert into warehouse.users(email,name,role) values ('buyer@example.invalid','Buyer','buyer'),('seller@example.invalid','Seller','seller') returning id`,
    );
    const [buyer, seller] = users.rows;
    const listing = await db.query<{ id: string }>(
      `insert into warehouse.listings(seller_id,title,description,price_cents,category,condition,suburb,postcode,status) values ($1,'Books','Books in good condition for the family',5000,'Books & hobbies','Good','Hallam','3803','active') returning id`,
      [seller.id],
    );
    const listingId = listing.rows[0].id;
    const donations = await readFile(
      new URL("../database/002_donations.sql", import.meta.url),
      "utf8",
    );
    await db.exec(donations);
    await db.exec(donations);
    const migrated = await db.query(
      `select category, state, price_cents from warehouse.listings where id=$1`,
      [listingId],
    );
    assert.deepEqual(migrated.rows, [
      { category: "Stationaries", state: "VIC", price_cents: 5000 },
    ]);
    const donation = await db.query(
      `insert into warehouse.listings(seller_id,title,description,category,condition,suburb,postcode,state) values ($1,'Linens','Fresh bed linen in good condition','Bedding & linen','Good','Hobart','7000','TAS') returning state,price_cents`,
      [seller.id],
    );
    assert.deepEqual(donation.rows, [{ state: "TAS", price_cents: 0 }]);
    await assert.rejects(
      db.query(
        `insert into warehouse.listings(seller_id,title,description,price_cents,category,condition,suburb,postcode) values ($1,'Bad','A test listing with a negative amount',-1,'Furniture','Good','Hallam','3803')`,
        [seller.id],
      ),
    );
    const insert = `insert into warehouse.purchases(listing_id,buyer_id,seller_id,price_cents) values ($1,$2,$3,5000)`;
    await db.query(insert, [listingId, buyer.id, seller.id]);
    await assert.rejects(db.query(insert, [listingId, buyer.id, seller.id]));
    await db.query(
      `update warehouse.purchases set status='cancelled' where listing_id=$1`,
      [listingId],
    );
    await db.query(insert, [listingId, buyer.id, seller.id]); // Cancellation releases unique reservation.
    await db.exec("begin");
    await db.query(`update warehouse.listings set status='sold' where id=$1`, [
      listingId,
    ]);
    await db.exec("rollback");
    const state = await db.query<{ status: string }>(
      `select status from warehouse.listings where id=$1`,
      [listingId],
    );
    assert.equal(state.rows[0].status, "active");
    const tables = await db.query<{ relrowsecurity: boolean }>(
      `select relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='warehouse' and c.relkind='r'`,
    );
    assert.ok(tables.rows.length >= 10);
    assert.ok(tables.rows.every((x) => x.relrowsecurity));
    await db.exec("create role anonymous_test; set role anonymous_test");
    await assert.rejects(db.query("select * from warehouse.users")); // Non-server roles cannot see private data.
  } finally {
    await db.close();
  }
});
