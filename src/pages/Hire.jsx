import { Award, Briefcase, Mail, Phone, Users } from "lucide-react";

import { HIRE_DATA, SITE } from "../data/siteData";
import { Reveal } from "../components/shared";
import { CTABand, PageHero, Section, usePageMeta } from "../components/ExtraLayout";

const ICONS = [Users, Award, Briefcase];

export default function Hire() {
  usePageMeta({
    title: "Hire Our Graduates – ZEAKUS Talent Connect",
    description: HIRE_DATA.intro,
    path: "/hire",
  });

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: "Hire" }]}
        eyebrow="FOR EMPLOYERS"
        title="Zeakus"
        accent="Talent Connect"
        text={HIRE_DATA.intro}
      >
        <a
          className="xp-btn"
          href={`mailto:${SITE.email}?subject=Hiring%20enquiry`}
        >
          <Mail size={15} /> Email Us
        </a>
        <a
          className="xp-btn ghost"
          href={`tel:${SITE.phone1.replace(/\s/g, "")}`}
        >
          <Phone size={15} /> {SITE.phone1}
        </a>
      </PageHero>

      <Section
        eyebrow="WHY HIRE FROM ZEAKUS"
        title="Talent that is"
        accent="ready to contribute"
      >
        <div className="xp-grid3">
          {HIRE_DATA.features.map(([title, desc], i) => {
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

      <CTABand title="Interested in hiring?" text={HIRE_DATA.contact}>
        <a
          className="xp-btn"
          href={`mailto:${SITE.email}?subject=Hiring%20enquiry`}
        >
          Contact Us
        </a>
      </CTABand>
    </div>
  );
}
