import { useEffect } from "react";
import { SITE_ORIGIN, DEFAULT_OG_IMAGE, BRAND, absoluteUrl } from "../data/seo";

function upsert(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create.tag);
    Object.entries(create.attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

const metaName = (name, value) =>
  upsert(`meta[name="${name}"]`, { tag: "meta", attrs: { name } }, "content", value);
const metaProp = (property, value) =>
  upsert(`meta[property="${property}"]`, { tag: "meta", attrs: { property } }, "content", value);

/**
 * Updates <title>, description, canonical, Open Graph, Twitter, robots and
 * JSON-LD for the current route. Pass the object from getRouteMeta(path).
 */
export function usePageMeta(meta = {}) {
  const { title, description, path, image, type, noindex, jsonLd } = meta;
  const ldKey = JSON.stringify(jsonLd || []);

  useEffect(() => {
    if (title) document.title = title;
    const url = path !== undefined ? SITE_ORIGIN + (path === "/" ? "/" : path) : undefined;
    const img = absoluteUrl(image || DEFAULT_OG_IMAGE);

    if (description) {
      metaName("description", description);
      metaProp("og:description", description);
      metaName("twitter:description", description);
    }
    if (title) {
      metaProp("og:title", title);
      metaName("twitter:title", title);
    }
    if (url) {
      upsert('link[rel="canonical"]', { tag: "link", attrs: { rel: "canonical" } }, "href", url);
      metaProp("og:url", url);
    }
    metaProp("og:type", type || "website");
    metaProp("og:site_name", BRAND);
    metaProp("og:image", img);
    metaName("twitter:card", "summary_large_image");
    metaName("twitter:image", img);
    metaName(
      "robots",
      noindex ? "noindex, follow" : "index, follow, max-image-preview:large"
    );

    // Replace prerendered/previous JSON-LD so there are never duplicates.
    document.head
      .querySelectorAll('script[type="application/ld+json"]')
      .forEach((n) => n.remove());
    JSON.parse(ldKey).forEach((obj) => {
      const s = document.createElement("script");
      s.type = "application/ld+json";
      s.text = JSON.stringify(obj);
      document.head.appendChild(s);
    });
  }, [title, description, path, image, type, noindex, ldKey]);
}
