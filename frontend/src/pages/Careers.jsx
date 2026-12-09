import { GraduationCap, Mail, Users } from "lucide-react";

import { CAREERS_DATA } from "../data/siteData";
import { Reveal } from "../components/shared";
import { CTABand, PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta } from "../data/seo";
import { useCms } from "../lib/cms";
import T from "../components/T";
import Vis from "../components/Vis";

const ICONS = [GraduationCap, Users];

export default function Careers() {
  usePageMeta(getRouteMeta("/careers"));
  const { siteInfo } = useCms();

  return (
    <div className="xp-page">
      <Vis page="careers" id="hero">
<PageHero
        crumbs={[{ label: <T k="careers.crumb" d="Careers" /> }]}
        eyebrow={<T k="careers.join_us" d="JOIN US" />}
        title={<T k="careers.careers_at" d="Careers at" />}
        accent={<T k="careers.zeakus" d="Zeakus" />}
        text={<T k="careers.intro" d={CAREERS_DATA.intro} />}
      />
</Vis>

      <Vis page="careers" id="roles">
<Section eyebrow={<T k="careers.who_we_look_for" d="WHO WE LOOK FOR" />} title={<T k="careers.ways_to" d="Ways to" />} accent={<T k="careers.join_us_2" d="join us" />}>
        <div className="xp-two">
          {CAREERS_DATA.roles.map(([title, desc], i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={title} delay={i * 0.08} className="xp-card pad">
                <div className="xp-ico">
                  <Icon size={20} />
                </div>
                <h3><T k={`careers.role${i + 1}_title`} d={title} /></h3>
                <p><T k={`careers.role${i + 1}_desc`} d={desc} /></p>
              </Reveal>
            );
          })}
        </div>
      </Section>
</Vis>

      <Vis page="careers" id="openings">
<CTABand title={<T k="careers.current_openings" d="Current openings" />} text={<T k="careers.openings" d={CAREERS_DATA.openings} />}>
        <a
          className="xp-btn"
          href={`mailto:${siteInfo.email}?subject=Career%20interest`}
        >
          <Mail size={15} />{" "}<T k="careers.send_your_details" d="Send your details" /></a>
      </CTABand>
</Vis>
    </div>
  );
}
