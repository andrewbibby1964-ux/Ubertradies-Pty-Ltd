import assert from "node:assert/strict";
import { after, before, beforeEach, describe, it } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { sql } from "./db.ts";
import { newPasswordProblem } from "./password.ts";
import { createPasswordReset, passwordResetEmail, resetPassword, retireOlderResets } from "./password-reset.ts";
import { bindUserIdentity, insertSession } from "./session-store.ts";

describe("Password reset", () => {
  let db: PGlite;
  const query = (async (text: string, params: unknown[] = []) => (await db.query(text, params)).rows) as typeof sql;
  const hash = async () => (await db.query<{ password_hash: string }>(`select password_hash from users where id = 'u1'`)).rows[0]?.password_hash;

  // The test database only counts whole milliseconds, so two links made back to back can share a time.
  const makeEarlier = () => db.exec(`update password_reset_tokens set created_at = created_at - interval '1 second'`);

  before(async () => {
    db = new PGlite();
    await db.exec(`
      create table users (id text primary key, identity_sub text, email text, role text, is_demo boolean default false, password_hash text default 'old');
      create table sessions (id text primary key, user_id text, expires_at timestamptz, identity_sub text);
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
    await makeEarlier();
    const second = await createPasswordReset(query, "a@example.com");
    await retireOlderResets(query, second ?? "");
    assert.equal(await resetPassword(query, first ?? "", "new"), false);
    await db.exec(`update password_reset_tokens set expires_at = now() - interval '1 minute'`);
    assert.equal(await resetPassword(query, second ?? "", "new"), false);
    assert.equal(await resetPassword(query, "", "new"), false);
    assert.equal(await hash(), "old");
  });

  it("keeps the earlier link until the new email is sent", async () => {
    const first = await createPasswordReset(query, "a@example.com");
    await createPasswordReset(query, "a@example.com");
    assert.equal(await resetPassword(query, first ?? "", "new"), true);
    assert.deepEqual(await query(`select token_hash from password_reset_tokens`), []);
  });

  it("leaves one link when two requests finish in either order", async () => {
    for (const newestFirst of [true, false]) {
      await db.exec(`delete from password_reset_tokens`);
      const older = (await createPasswordReset(query, "a@example.com")) ?? "";
      await makeEarlier();
      const newer = (await createPasswordReset(query, "a@example.com")) ?? "";
      for (const token of newestFirst ? [newer, older] : [older, newer]) await retireOlderResets(query, token);
      assert.equal((await query(`select token_hash from password_reset_tokens`)).length, 1);
      assert.equal(await resetPassword(query, older, "new"), false);
      assert.equal(await resetPassword(query, newer, "new"), true);
    }
  });

  it("leaves one working link when two were made at the same moment", async () => {
    const tokens = [await createPasswordReset(query, "a@example.com"), await createPasswordReset(query, "a@example.com")];
    await db.exec(`update password_reset_tokens set created_at = now()`);
    for (const token of tokens) await retireOlderResets(query, token ?? "");
    assert.equal((await query(`select token_hash from password_reset_tokens`)).length, 1);
    const worked = [];
    for (const token of tokens) worked.push(await resetPassword(query, token ?? "", "new"));
    assert.equal(worked.filter(Boolean).length, 1);
  });

  it("refuses a sign-in whose password changed after it was checked", async () => {
    const session = { userId: "u1", expiresAt: new Date(Date.now() + 60_000).toISOString(), identitySub: null };
    assert.equal(await insertSession(query, { ...session, id: "before", checkedPasswordHash: "old" }), true);
    await resetPassword(query, (await createPasswordReset(query, "a@example.com")) ?? "", "new");
    assert.equal(await insertSession(query, { ...session, id: "late", checkedPasswordHash: "old" }), false);
    assert.deepEqual(await query(`select id from sessions`), [{ id: "s2" }]);
    assert.equal(await insertSession(query, { ...session, id: "signup" }), true);
    assert.equal(await bindUserIdentity(query, "u1", "viewer-old", "old"), false);
    assert.equal(await bindUserIdentity(query, "u1", "viewer-new", "new"), true);
    assert.equal(await bindUserIdentity(query, "u1", "viewer-other", "new"), false);
  });

  it("refuses new passwords that are too short or longer than the hash can hold", () => {
    assert.match(newPasswordProblem("short") ?? "", /at least 8/);
    assert.equal(newPasswordProblem("a".repeat(72)), null);
    assert.match(newPasswordProblem("a".repeat(73)) ?? "", /too long/);
    assert.match(newPasswordProblem("é".repeat(37)) ?? "", /too long/);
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
