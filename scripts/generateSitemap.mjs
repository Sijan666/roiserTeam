import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { absoluteUrl } from "../src/utils/seo.js";

const pages = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/shop", changefreq: "daily", priority: "0.9" },
  { path: "/about", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.5" },
  { path: "/faq", changefreq: "monthly", priority: "0.5" },
];

const lastmod = new Date().toISOString().slice(0, 10);
const urls = pages
  .map(
    ({ path, changefreq, priority }) => `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
const sitemapPath = fileURLToPath(new URL("../public/sitemap.xml", import.meta.url));

await mkdir(new URL("../public/", import.meta.url), { recursive: true });
await writeFile(sitemapPath, sitemap, "utf8");
console.log(`Generated sitemap with ${pages.length} URLs.`);
