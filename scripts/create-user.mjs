import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { hashPassword } from "better-auth/crypto";
import pg from "pg";

const [email, name, roleCode] = process.argv.slice(2);
if (!email || !name) {
  console.error(
    'Pemakaian: npm run user:create -- <email> "<nama>" [KODE_PERAN]',
  );
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL belum diisi.");
  process.exit(1);
}
const { host, pathname } = new URL(process.env.DATABASE_URL);
console.log(`Database tujuan: ${host}${pathname}`);

// Output readline dibuang supaya password tidak tampil di terminal.
const rl = createInterface({
  input: process.stdin,
  output: new Writable({ write: (_chunk, _encoding, done) => done() }),
  terminal: process.stdin.isTTY,
});
async function askHidden(label) {
  process.stdout.write(label);
  const answer = await rl.question("");
  process.stdout.write("\n");
  return answer;
}
rl.on("SIGINT", () => process.exit(130));

const password = await askHidden("Password (min. 8 karakter): ");
if (
  process.stdin.isTTY &&
  password !== (await askHidden("Ulangi password: "))
) {
  console.error("Password tidak sama.");
  process.exit(1);
}
rl.close();
if (password.length < 8) {
  console.error("Password minimal 8 karakter.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  const userId = randomUUID();
  await client.query(
    `INSERT INTO "user" (id, name, email, email_verified, created_at, updated_at)
     VALUES ($1, $2, $3, true, now(), now())`,
    [userId, name, email.toLowerCase()],
  );
  await client.query(
    `INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
     VALUES ($1, $2, 'credential', $2, $3, now(), now())`,
    [randomUUID(), userId, await hashPassword(password)],
  );
  if (roleCode) {
    const result = await client.query(
      `INSERT INTO user_role (user_id, role_id) SELECT $1, id FROM role WHERE code = $2`,
      [userId, roleCode],
    );
    if (result.rowCount === 0)
      throw new Error(`Peran ${roleCode} tidak ditemukan.`);
  }
  await client.query("COMMIT");
  console.log(`Akun ${email.toLowerCase()} berhasil dibuat.`);
} catch (error) {
  await client.query("ROLLBACK");
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
