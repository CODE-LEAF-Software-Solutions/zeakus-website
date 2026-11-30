import React from "react";
import { useCms } from "../lib/cms";

/* Editable text helper mirroring Moscow Centre CMS <T>.
   Renders original default `d` immediately unless edited in Admin -> Page text.
   If `lines` is true, renders `\n` line breaks as `<br />`. */
export function useSiteText(key, fallback = "") {
  const { getText } = useCms();
  return getText(key, fallback);
}

export default function T({ k, d, lines = false }) {
  const value = useSiteText(k, d);
  if (!lines) return value;

  const parts = String(value).split(/\r?\n/);
  return parts.map((line, i) => (
    <React.Fragment key={i}>
      {line}
      {i < parts.length - 1 && (line.endsWith("-") ? "" : " ")}
      {i < parts.length - 1 && <br />}
    </React.Fragment>
  ));
}
