import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { profile } from "../content/profile";
import { featuredProjects, projects } from "../content/projects";
import { toolbox } from "../content/skills";

// Static imports give these files content hashes and immutable caching.
export async function buildMarks() {
  const dir = "generated/marks";
  await mkdir(dir, { recursive: true });
  // Keep content paths usable by sharp and the AI twin. Resolve them to
  // Next's content-hashed static imports only when rendering the pages.
  const featured = featuredProjects(projects);
  const paths = [
    ...new Set([
      profile.photo.src,
      ...featured.flatMap((p) => [
        p.image.src,
        ...(p.study.extra ?? []).map((item) => item.src),
      ]),
    ]),
  ];
  // Embed a tiny preview only in the detail route for each extra slide.
  // It can be shown immediately even when the image request takes seconds.
  const thumbnails = new Map<string, string>();
  for (const project of featured) {
    for (const slide of project.study.extra ?? []) {
      const thumb = await sharp(`public${slide.src}`)
        .resize({ width: 224, withoutEnlargement: true })
        .webp({ quality: 48 })
        .toBuffer();
      thumbnails.set(
        slide.src,
        `data:image/webp;base64,${thumb.toString("base64")}`,
      );
    }
  }
  const imports = paths.map(
    (path, i) => `import img${i} from ${JSON.stringify(`@/public${path}`)};`,
  );
  const entries = paths.map(
    (path, i) =>
      `${JSON.stringify(path)}: { src: img${i}.src, originalWidth: img${i}.width, thumbnail: ${JSON.stringify(thumbnails.get(path))} },`,
  );
  await writeFile(
    `${dir}/images.ts`,
    [
      'import type { SiteImage } from "@/lib/image-widths";',
      ...imports,
      "export const images: Record<string, SiteImage> = {",
      ...entries,
      "};",
    ].join("\n"),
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
