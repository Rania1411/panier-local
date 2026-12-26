// Run once from frontend/: node scripts/photos.mjs
import { mkdir, writeFile } from "node:fs/promises";

const PHOTOS = {
  hero: "Vegetable",
  tomate: "Tomato",
  "pomme-de-terre": "Potato",
  orange: "Orange (fruit)",
  datte: "Date palm",
  fraise: "Strawberry",
  pasteque: "Watermelon",
  miel: "Honey",
};
const headers = { "User-Agent": "PanierLocal student project" };
const credits = [];

await mkdir("public/images", { recursive: true });
for (const [file, title] of Object.entries(PHOTOS)) {
  try {
    const query = new URLSearchParams({
      action: "query",
      format: "json",
      prop: "pageimages",
      piprop: "thumbnail|name",
      pithumbsize: file === "hero" ? "1600" : "600",
      titles: title,
    });
    const res = await fetch(`https://en.wikipedia.org/w/api.php?${query}`, { headers });
    const page = Object.values((await res.json()).query.pages)[0];
    const image = await fetch(page.thumbnail.source, { headers });
    if (!image.ok) throw new Error(image.status);
    await writeFile(`public/images/${file}.jpg`, Buffer.from(await image.arrayBuffer()));
    credits.push(`- ${file}: https://commons.wikimedia.org/wiki/File:${page.pageimage}`);
    console.log("OK", file);
  } catch (error) {
    console.log("Échec", file, error.message);
  }
}
await writeFile("public/images/CREDITS.md", credits.join("\n"));