import { GraduationCap, Mail, Users } from "lucide-react";

import { CAREERS_DATA, SITE } from "../data/siteData";
import { Reveal } from "../components/shared";
import { CTABand, PageHero, Section, usePageMeta } from "../components/ExtraLayout";

const ICONS = [GraduationCap, Users];

export default function Careers() {
  usePageMeta({
    title: "Careers at ZEAKUS Institution",
    description: CAREERS_DATA.intro,
    path: "/careers",
  });

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: "Careers" }]}
        eyebrow="JOIN US"
        title="Careers at"
        accent="Zeakus"
        text={CAREERS_DATA.intro}
      />

      <Section eyebrow="WHO WE LOOK FOR" title="Ways to" accent="join us">
        <div className="xp-two">
          {CAREERS_DATA.roles.map(([title, desc], i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={title} delay={i * 0.08} className="xp-card pad">
                <div className="xp-ico">
                  <Icon size={20} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </Reveal>
            );
          })}
        </div>
      </Section>

      <CTABand title="Current openings" text={CAREERS_DATA.openings}>
        <a
          className="xp-btn"
          href={`mailto:${SITE.email}?subject=Career%20interest`}
        >
          <Mail size={15} /> Send your details
        </a>
      </CTABand>
    </div>
  );
}
