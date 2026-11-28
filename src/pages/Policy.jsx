import { AlertCircle } from "lucide-react";

import { POLICIES, SITE } from "../data/siteData";
import { PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import NotFound from "./NotFound";

export default function Policy({ kind }) {
  const policy = POLICIES[kind];

  usePageMeta({
    title: policy ? `${policy.title} – ZEAKUS Institution` : "Not found",
    description: policy?.note,
    path: `/${kind}`,
  });

  if (!policy) return <NotFound />;

  return (
    <div className="xp-page">
      <PageHero crumbs={[{ label: policy.title }]} title={policy.title} />
      <Section>
        <div className="xp-policy">
          <div className="xp-note warn">
            <AlertCircle size={18} />
            <p>{policy.note}</p>
          </div>
          {policy.sections.map(([title, text]) => (
            <div key={title}>
              <h2>{title}</h2>
              <p>{text.replace("{email}", SITE.email)}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
