import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { profile } from "../content/profile";
import { projects } from "../content/projects";
import { toolbox } from "../content/skills";
import { buildPixels } from "../lib/pixel/image";

// Static imports give these files content hashes and immutable caching.
// Keep the originals in public for the standalone design prototypes.
export async function buildMarks() {
  const dir = "generated/marks";
  await mkdir(dir, { recursive: true });
  // Keep content paths usable by sharp and the AI twin. Resolve them to
  // Next's content-hashed static imports only when rendering the pages.
  const paths = [
    ...new Set([
      profile.photo.src,
      ...projects.flatMap((p) => [
        ...(p.image ? [p.image.src] : []),
        ...(p.study?.extra ?? []).map((item) => item.src),
      ]),
    ]),
  ];
  const imports = paths.map(
    (path, i) => `import img${i} from ${JSON.stringify(`@/public${path}`)};`,
  );
  const entries = paths.map(
    (path, i) =>
      `${JSON.stringify(path)}: { src: img${i}.src, originalWidth: img${i}.width },`,
  );
  await writeFile(
    `${dir}/images.ts`,
    [
      ...imports,
      "export const images: Record<string, { src: string; originalWidth: number }> = {",
      ...entries,
      "};",
    ].join("\n"),
  );
  await buildPixels(
    dir,
    projects.flatMap((p) => (p.featured && p.image ? [p.image.src] : [])),
  );
  // One 2x tile per organization. Even dimensions align WebP chroma blocks.
  const logos = (await readdir("public/org"))
    .filter((name) => name.endsWith(".webp"))
    .sort();
  const width = 108;
  const tileHeight = 82;
  const background = { r: 255, g: 255, b: 255, alpha: 1 };
  const tiles = await Promise.all(
    logos.map(async (name, i) => {
      const { data, info } = await sharp(`public/org/${name}`)
        .resize(width, 81, { fit: "inside", withoutEnlargement: true })
        .png()
        .toBuffer({ resolveWithObject: true });
      return {
        input: data,
        left: Math.floor((width - info.width) / 2),
        top: i * tileHeight + Math.floor((tileHeight - info.height) / 2),
      };
    }),
  );
  await sharp({
    create: {
      width,
      height: tileHeight * logos.length,
      channels: 3,
      background,
    },
  })
    .composite(tiles)
    .webp({ quality: 85 })
    .toFile(`${dir}/organizations.webp`);
  await writeFile(
    `${dir}/organizations.json`,
    JSON.stringify(logos.map((name) => name.slice(0, -5))),
  );

  // One square per tool, in the same order as the localized toolbox.
  const icons = toolbox.flatMap((group) =>
    group.tools.map((tool) => tool.icon),
  );
  const rows = await Promise.all(
    icons.map(async (icon, i) => {
      const svg = await readFile(`public/skills/${icon}.svg`, "utf8");
      return svg.replace(/<svg[^>]*>/, (tag) =>
        tag
          .replace(/ (width|height)="[^"]*"/g, "")
          .replace("<svg", `<svg y="${i * 24}" width="24" height="24"`),
      );
    }),
  );
  const height = 24 * rows.length;
  await writeFile(
    `${dir}/tools.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="${height}" viewBox="0 0 24 ${height}">${rows.join("")}</svg>`,
  );
}
