import { Award, Briefcase, Mail, Phone, Users } from "lucide-react";

import { HIRE_DATA } from "../data/siteData";
import { Reveal } from "../components/shared";
import { CTABand, PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta } from "../data/seo";
import { useCms } from "../lib/cms";
import T from "../components/T";
import Vis from "../components/Vis";

const ICONS = [Users, Award, Briefcase];

export default function Hire() {
  usePageMeta(getRouteMeta("/hire"));
  const { siteInfo } = useCms();

  return (
    <div className="xp-page">
      <Vis page="hire" id="hero">
<PageHero
        crumbs={[{ label: <T k="hire.crumb" d="Hire" /> }]}
        eyebrow={<T k="hire.for_employers" d="FOR EMPLOYERS" />}
        title={<T k="hire.zeakus" d="Zeakus" />}
        accent={<T k="hire.talent_connect" d="Talent Connect" />}
        text={<T k="hire.intro" d={HIRE_DATA.intro} />}
      >
        <a
          className="xp-btn"
          href={`mailto:${siteInfo.email}?subject=Hiring%20enquiry`}
        >
          <Mail size={15} />{" "}<T k="hire.email_us" d="Email Us" /></a>
        <a
          className="xp-btn ghost"
          href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}
        >
          <Phone size={15} /> {siteInfo.phone1}
        </a>
      </PageHero>
</Vis>

      <Vis page="hire" id="features">
<Section
        eyebrow={<T k="hire.why_hire_from_zeakus" d="WHY HIRE FROM ZEAKUS" />}
        title={<T k="hire.talent_that_is" d="Talent that is" />}
        accent={<T k="hire.ready_to_contribute" d="ready to contribute" />}
      >
        <div className="xp-grid3">
          {HIRE_DATA.features.map(([title, desc], i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={title} delay={i * 0.08} className="xp-card pad">
                <div className="xp-ico">
                  <Icon size={20} />
                </div>
                <h3><T k={`hire.feature${i + 1}_title`} d={title} /></h3>
                <p><T k={`hire.feature${i + 1}_desc`} d={desc} /></p>
              </Reveal>
            );
          })}
        </div>
      </Section>
</Vis>

      <Vis page="hire" id="cta">
<CTABand title={<T k="hire.interested_in_hiring" d="Interested in hiring?" />} text={<T k="hire.contact" d={HIRE_DATA.contact} />}>
        <a
          className="xp-btn"
          href={`mailto:${siteInfo.email}?subject=Hiring%20enquiry`}
        ><T k="hire.contact_us" d="Contact Us" /></a>
      </CTABand>
</Vis>
    </div>
  );
}
