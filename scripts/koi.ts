import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { build } from "esbuild";

// The same module runs on the page and in the worker. No runtime imports
// or Next.js chunks are needed before the first frame.
export async function buildKoi() {
  const { outputFiles } = await build({
    entryPoints: ["lib/koi/browser.ts"],
    bundle: true,
    format: "esm",
    define: { "process.env.NODE_ENV": JSON.stringify(process.env.NODE_ENV) },
    target: "es2020",
    minify: true,
    write: false,
  });
  const bytes = outputFiles[0].contents;
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  const src = `/_koi/${hash}.js`;
  await mkdir("public/_koi", { recursive: true });
  await mkdir("generated/marks", { recursive: true });
  await writeFile(`public${src}`, bytes);
  await writeFile("generated/marks/koi.json", JSON.stringify({ src }));
}
