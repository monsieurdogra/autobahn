/*
 * Adds a dashboard sign-in, or gives an existing one a new temporary password, straight in the database.
 * Used for the first admin (after that, admins add people in the dashboard: Settings → Staff),
 * and if every admin is locked out.
 *
 *   node scripts/add-staff.mjs <email> "<name>" [admin|member] [--local]
 *
 * Prints a temporary password; change it after signing in (Settings → Password).
 */
import { execFileSync } from "node:child_process";
import { pbkdf2Sync, randomBytes, randomInt } from "node:crypto";

const args = process.argv.slice(2).filter((a) => a !== "--local");
const local = process.argv.includes("--local");
const [emailArg, name = "", role = "admin"] = args;
const email = (emailArg ?? "").trim().toLowerCase();
if (!/^\S+@\S+\.\S+$/.test(email) || !["admin", "member"].includes(role)) {
  console.error('Usage: node scripts/add-staff.mjs <email> "<name>" [admin|member] [--local]');
  process.exit(1);
}

// same format as worker/_lib/auth.ts
const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const password = Array.from({ length: 12 }, () => abc[randomInt(abc.length)]).join("");
const salt = randomBytes(16);
const hash = pbkdf2Sync(password, salt, 100_000, 32, "sha256");
const pass = `pbkdf2$100000$${salt.toString("base64")}$${hash.toString("base64")}`;

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sql = `INSERT INTO staff (email, name, role, pass, created_at) VALUES (${q(email)}, ${q(name)}, ${q(role)}, ${q(pass)}, ${q(new Date().toISOString())})
  ON CONFLICT(email) DO UPDATE SET pass = excluded.pass, name = CASE WHEN excluded.name = '' THEN staff.name ELSE excluded.name END, role = excluded.role;
DELETE FROM sessions WHERE email = ${q(email)};`;

execFileSync("npx", ["wrangler", "d1", "execute", "autobahn", local ? "--local" : "--remote", "--command", sql], { stdio: ["ignore", "ignore", "inherit"] });
console.log(`\n${email} (${role}) can sign in at /admin/ with this temporary password:\n\n  ${password}\n\nChange it after signing in: Settings → Password.`);
