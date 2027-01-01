import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { sql } from "./db.ts";
import { createPasswordReset, passwordResetEmail, resetPassword } from "./password-reset.ts";

describe("Password reset", () => {
  let db: PGlite;
  const query = (async (text: string, params: unknown[] = []) => (await db.query(text, params)).rows) as typeof sql;
  const hash = async () => (await db.query<{ password_hash: string }>(`select password_hash from users where id = 'u1'`)).rows[0]?.password_hash;

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table users (id text primary key, email text, role text, is_demo boolean default false, password_hash text default 'old');
      create table sessions (id text primary key, user_id text);
      create table password_reset_tokens (token_hash text primary key, user_id text, expires_at timestamptz, created_at timestamptz default now());
    `);
  });
  beforeEach(async () => {
    await db.exec(`delete from password_reset_tokens; delete from sessions; delete from users;
      insert into users (id, email, role, is_demo) values ('u1', 'a@example.com', 'tradie', false),
        ('u2', 'admin@example.com', 'admin', false), ('u3', 'demo@example.com', 'customer', true);
      insert into sessions values ('s1', 'u1'), ('s2', 'u2');`);
  });
  after(() => db.close());

  it("changes the password once and signs that account out everywhere", async () => {
    const token = await createPasswordReset(query, "a@example.com");
    assert.ok(token);
    const stored = await query<{ token_hash: string }>(`select token_hash from password_reset_tokens`);
    assert.notEqual(stored[0]?.token_hash, token);
    assert.equal(await resetPassword(query, token, "new"), true);
    assert.equal(await hash(), "new");
    assert.deepEqual(await query(`select id from sessions`), [{ id: "s2" }]);
    assert.equal(await resetPassword(query, token, "again"), false);
    assert.equal(await hash(), "new");
  });

  it("refuses expired, replaced, and made-up links", async () => {
    const first = await createPasswordReset(query, "a@example.com");
    const second = await createPasswordReset(query, "a@example.com");
    assert.equal(await resetPassword(query, first ?? "", "new"), false);
    await db.exec(`update password_reset_tokens set expires_at = now() - interval '1 minute'`);
    assert.equal(await resetPassword(query, second ?? "", "new"), false);
    assert.equal(await resetPassword(query, "", "new"), false);
    assert.equal(await hash(), "old");
  });

  it("gives no link to unknown, operator, or demo accounts", async () => {
    for (const email of ["nobody@example.com", "admin@example.com", "demo@example.com"]) {
      assert.equal(await createPasswordReset(query, email), null);
    }
  });

  it("keeps the token out of the part of the link that reaches servers", () => {
    const { text } = passwordResetEmail("https://example.com", "abc");
    assert.match(text, /https:\/\/example\.com\/reset-password#token=abc\n/);
  });
});
