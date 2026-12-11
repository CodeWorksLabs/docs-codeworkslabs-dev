import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const git = (args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const revision = git(["rev-parse", "HEAD"]);
if (!/^[a-f0-9]{40}$/u.test(revision)) throw new Error("No exact docs build revision.");
const clean = git(["status", "--porcelain", "--untracked-files=normal"]) === "";
await mkdir("dist/.well-known", { recursive: true });
await writeFile("dist/.well-known/cwl-docs-edition.json", `${JSON.stringify({ generator: "cwl-docs-build-v1", revision, clean })}\n`);
console.log(`Docs build receipt: ${revision}; clean=${clean}.`);
