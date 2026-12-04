#!/usr/bin/env node
// Creates the value for BAINAMA_ADMIN_PASSWORD_HASH.
// Usage: npm run hash-password            (prompts for the password)
//        npm run hash-password -- "secret" (non-interactive; avoid: it lands in shell history)
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";

const N = 2 ** 15;
const r = 8;
const p = 1;

function hash(password) {
  const salt = randomBytes(16);
  const key = scryptSync(password, salt, 64, { N, r, p, maxmem: 256 * 1024 * 1024 });
  return `scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${key.toString("base64url")}`;
}

function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    rl.stdoutMuted = true;
    rl._writeToOutput = (text) => {
      if (!rl.stdoutMuted || text.includes(question)) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const password = process.argv[2] ?? (await ask("New admin password: "));
if (!password || password.length < 12) {
  console.error("Use a password of at least 12 characters.");
  process.exit(1);
}
console.log(`BAINAMA_ADMIN_PASSWORD_HASH=${hash(password)}`);
console.log(`BAINAMA_ADMIN_SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
