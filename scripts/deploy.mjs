import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env");
if (existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

for (const key of ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Add it to .env or the environment before deploying.`);
    process.exit(1);
  }
}

const wranglerBin = resolve(process.cwd(), "node_modules/.bin/wrangler");
const result = spawnSync(
  wranglerBin,
  ["pages", "deploy", "dist", "--project-name", "intext-construction", "--branch", "main"],
  { stdio: "inherit", env: process.env },
);

process.exit(result.status ?? 1);
