import { AlertCircle } from "lucide-react";

import { POLICIES, policyDefaultBody } from "../data/siteData";
import { PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta, NOT_FOUND_META } from "../data/seo";
import NotFound from "./NotFound";
import { useCms } from "../lib/cms";

export default function Policy({ kind }) {
  const policy = POLICIES[kind];
  const { getText, siteInfo } = useCms();

  usePageMeta(policy ? getRouteMeta(`/${kind}`) : NOT_FOUND_META);

  if (!policy) return <NotFound />;

  const noteText = String(getText(`policy.${kind}.note`, policy.note) || "").trim();

  // "## Heading" line + paragraph, blocks separated by a blank line.
  const sections = String(
    getText(`policy.${kind}.body`, policyDefaultBody(policy))
  )
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const lines = block.split("\n");
      if (lines[0].startsWith("## ")) {
        return {
          title: lines[0].slice(3).trim(),
          text: lines.slice(1).join(" ").trim(),
        };
      }
      return { title: "", text: lines.join(" ").trim() };
    });

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: getText(`policy.${kind}.title`, policy.title) }]}
        title={getText(`policy.${kind}.title`, policy.title)}
      />
      <Section>
        <div className="xp-policy">
          {noteText && (
            <div className="xp-note warn">
              <AlertCircle size={18} />
              <p>{noteText}</p>
            </div>
          )}
          {sections.map((sec, i) => (
            <div key={i}>
              {sec.title && <h2>{sec.title}</h2>}
              <p>
                {sec.text
                  .replace(/\{email\}/g, siteInfo.email)
                  .replace(/\{phone\}/g, siteInfo.phone1)}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
