// Runs after `vite build`. Programmatic SEO:
//  1. writes a static, per-route HTML file (title, description, canonical,
//     Open Graph, Twitter, JSON-LD) so crawlers and link previews see the
//     right tags without running JavaScript
//  2. generates sitemap.xml and robots.txt from the same route list
//  3. writes 404.html so unknown URLs return a real 404 status on Vercel
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  getAllRoutes,
  NOT_FOUND_META,
  SITE_ORIGIN,
  DEFAULT_OG_IMAGE,
  BRAND,
  absoluteUrl,
} from "../src/data/seo.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const headBlock = (m) => {
  const url = m.path ? absoluteUrl(m.path) : null;
  const img = absoluteUrl(m.image || DEFAULT_OG_IMAGE);
  const robots = m.noindex ? "noindex, follow" : "index, follow, max-image-preview:large";
  const lines = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    url && `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${m.type || "website"}" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    url && `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m.title)}" />`,
    `<meta name="twitter:description" content="${esc(m.description)}" />`,
    `<meta name="twitter:image" content="${esc(img)}" />`,
    ...(m.jsonLd || []).map(
      (o) =>
        `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`
    ),
  ].filter(Boolean);
  return lines.map((l) => "    " + l).join("\n");
};

const routes = getAllRoutes();
const navLinks = routes
  .filter((r) => !r.noindex)
  .map((r) => `<li><a href="${esc(r.path)}">${esc(r.title.split(" – ")[0].split(" |")[0])}</a></li>`)
  .join("");

const noscriptBlock = (m) =>
  `<noscript>\n      <h1>${esc(m.title)}</h1>\n      <p>${esc(m.description)}</p>\n      <ul>${navLinks}</ul>\n    </noscript>`;

const render = (m) =>
  template
    .replace(/<!-- SEO:START[\s\S]*?<!-- SEO:END -->/, `<!-- SEO -->\n${headBlock(m)}`)
    .replace(/<!-- NOSCRIPT:START -->[\s\S]*?<!-- NOSCRIPT:END -->/, noscriptBlock(m));

if (!/<!-- SEO:START/.test(template)) {
  throw new Error("dist/index.html is missing the SEO:START marker");
}

// 1. Per-route HTML
for (const m of routes) {
  const html = render(m);
  if (m.path === "/") {
    writeFileSync(join(dist, "index.html"), html);
  } else {
    const dir = join(dist, m.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), html);
  }
}

// 2. 404 & /admin shells (same SPA shell, noindex)
writeFileSync(join(dist, "404.html"), render({ ...NOT_FOUND_META, path: null }));
const adminDir = join(dist, "admin");
mkdirSync(adminDir, { recursive: true });
writeFileSync(
  join(adminDir, "index.html"),
  render({
    title: "Zeakus Institution — Website Admin",
    description: "Zeakus Institution website administration.",
    path: "/admin",
    noindex: true,
    jsonLd: [],
  })
);

// 3. sitemap.xml + robots.txt
const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .filter((r) => !r.noindex)
  .map(
    (r) =>
      `  <url>\n    <loc>${esc(absoluteUrl(r.path === "/" ? "/" : r.path))}</loc>\n    <lastmod>${r.lastmod || today}</lastmod>\n    <changefreq>${r.changefreq || "monthly"}</changefreq>\n    <priority>${r.priority || "0.5"}</priority>\n  </url>`
  )
  .join("\n");
writeFileSync(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);
writeFileSync(
  join(dist, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
);

console.log(
  `SEO: prerendered ${routes.length} routes + 404.html, sitemap.xml (${routes.filter((r) => !r.noindex).length} URLs), robots.txt  [origin: ${SITE_ORIGIN}]`
);
