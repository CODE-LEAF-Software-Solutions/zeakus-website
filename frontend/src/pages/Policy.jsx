import { AlertCircle } from "lucide-react";

import { POLICIES, SITE } from "../data/siteData";
import { PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta, NOT_FOUND_META } from "../data/seo";
import NotFound from "./NotFound";
import { useCms } from "../lib/cms";

export default function Policy({ kind }) {
  const policy = POLICIES[kind];
  const { getText } = useCms();

  usePageMeta(policy ? getRouteMeta(`/${kind}`) : NOT_FOUND_META);

  if (!policy) return <NotFound />;

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: getText(`policy.${kind}.title`, policy.title) }]}
        title={getText(`policy.${kind}.title`, policy.title)}
      />
      <Section>
        <div className="xp-policy">
          <div className="xp-note warn">
            <AlertCircle size={18} />
            <p>{getText(`policy.${kind}.note`, policy.note)}</p>
          </div>
          {policy.sections.map(([title, text], i) => (
            <div key={i}>
              <h2>{getText(`policy.${kind}.s${i + 1}_title`, title)}</h2>
              <p>
                {getText(`policy.${kind}.s${i + 1}_text`, text).replace(
                  "{email}",
                  SITE.email
                )}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
