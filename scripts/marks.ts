import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { projects } from "../content/projects";
import { toolbox } from "../content/skills";
import { buildPixels } from "../lib/pixel/image";

// Static imports give these files content hashes and immutable caching.
// Keep the originals in public for the standalone design prototypes.
export async function buildMarks() {
  const dir = "generated/marks";
  await mkdir(dir, { recursive: true });
  await buildPixels(
    dir,
    projects.flatMap((p) => (p.featured && p.image ? [p.image.src] : [])),
  );
  const logos = (await readdir("public/org")).filter((name) =>
    name.endsWith(".webp"),
  );
  await Promise.all(
    logos.map(async (name) => {
      const bytes = await sharp(`public/org/${name}`)
        // The largest slot is 54 × 40.32 CSS pixels.
        .resize(108, 81, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
      await writeFile(`${dir}/${name}`, bytes);
    }),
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
