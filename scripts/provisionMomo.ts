import { randomUUID } from "crypto";
import { readFile, writeFile } from "fs/promises";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const envPath = `${process.cwd()}\\.env`;
const baseUrl = process.env.MOMO_BASE_URL || "https://sandbox.momodeveloper.mtn.com";
const subscriptionKey = process.env.MOMO_SUBSCRIPTION_KEY?.trim();
const callbackUrl = process.env.MOMO_CALLBACK_URL || "http://localhost:3000/api/momo/callback";

if (process.env.MOMO_ENVIRONMENT !== "sandbox") throw new Error("Provisioning is restricted to MOMO_ENVIRONMENT=sandbox");
if (!subscriptionKey) throw new Error("MOMO_SUBSCRIPTION_KEY is missing from .env");

const apiUser = randomUUID();
const providerCallbackHost = new URL(callbackUrl).hostname;
const commonHeaders = { "Ocp-Apim-Subscription-Key": subscriptionKey, "Content-Type": "application/json" };

async function request(url: string, init: RequestInit, expected: number) {
  const response = await fetch(url, init);
  if (response.status !== expected) {
    const body = await response.text();
    throw new Error(`MTN provisioning request failed (${response.status}): ${body.slice(0, 300)}`);
  }
  return response;
}

async function main() {
await request(`${baseUrl}/v1_0/apiuser`, {
  method: "POST",
  headers: { ...commonHeaders, "X-Reference-Id": apiUser },
  body: JSON.stringify({ providerCallbackHost }),
}, 201);

const keyResponse = await request(`${baseUrl}/v1_0/apiuser/${apiUser}/apikey`, { method: "POST", headers: commonHeaders }, 201);
const apiKey = (await keyResponse.json() as { apiKey?: string }).apiKey;
if (!apiKey) throw new Error("MTN created the API user but returned no API key");

let envFile = await readFile(envPath, "utf8");
function setEnv(name: string, value: string) {
  const line = `${name}=${value}`;
  const pattern = new RegExp(`^${name}=.*$`, "m");
  envFile = pattern.test(envFile) ? envFile.replace(pattern, line) : `${envFile.trimEnd()}\r\n${line}\r\n`;
}
setEnv("MOMO_API_USER", apiUser);
setEnv("MOMO_API_KEY", apiKey);
await writeFile(envPath, envFile, "utf8");

let authenticated = false;
for (let attempt = 0; attempt < 4 && !authenticated; attempt++) {
  if (attempt) await new Promise(resolve => setTimeout(resolve, 1500));
  const token = await fetch(`${baseUrl}/collection/token/`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${apiUser}:${apiKey}`).toString("base64")}`, "Ocp-Apim-Subscription-Key": subscriptionKey! },
  });
  authenticated = token.ok && Boolean((await token.json().catch(() => ({})) as { access_token?: string }).access_token);
}
if (!authenticated) throw new Error("Credentials were saved, but MTN token authentication did not become ready in time");

console.log("MTN sandbox API user provisioned, credentials saved to .env, and token authentication verified.");
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "MTN provisioning failed");
  process.exit(1);
});
