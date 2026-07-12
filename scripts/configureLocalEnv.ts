import { randomBytes } from "crypto";
import { readFile, writeFile } from "fs/promises";

async function main() {
  const path = `${process.cwd()}\\.env`;
  let content = await readFile(path, "utf8");
  const set = (name: string, value: string) => {
    const line = `${name}=${value}`;
    const pattern = new RegExp(`^${name}=.*$`, "m");
    content = pattern.test(content) ? content.replace(pattern, line) : `${content.trimEnd()}\r\n${line}\r\n`;
  };
  set("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
  set("NEXTAUTH_URL", "http://localhost:3000");
  set("NEXTAUTH_SECRET", randomBytes(48).toString("base64url"));
  set("MOMO_CURRENCY", "UGX");
  await writeFile(path, content, "utf8");
  console.log("Local URLs, secure NextAuth secret, and UGX currency were configured in .env.");
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Unable to configure .env");
  process.exit(1);
});
