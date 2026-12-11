
import React from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  TrendingUp,
  Plane,
  Network,
  Handshake,
  ArrowRight,
  ChevronRight,
  GraduationCap,
  BriefcaseBusiness,
  Users,
  Building2,
  CheckCircle2,
} from "lucide-react";

import { CountUp } from "../components/shared";
import { useCms, useSlotImage } from "../lib/cms";
import { getRouteMeta } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";
import T from "../components/T";
import { useLeadModal } from "../components/LeadModal";
import Vis from "../components/Vis";
import "../styles/pages/Placements.css";

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12 },
  },
};

const stats = [
  {
    label: <T k="placements.stat1_label" d="Salary Hike" />,
    value: "+165%",
    description: <T k="placements.stat1_description" d="Average compensation leap post-graduation" />,
    icon: TrendingUp,
  },
  {
    label: <T k="placements.stat2_label" d="Gulf Mobility" />,
    value: "42%",
    description: <T k="placements.stat2_description" d="Graduates relocated to UAE, Saudi & Qatar" />,
    icon: Plane,
  },
  {
    label: <T k="placements.stat3_label" d="Multi-Offers" />,
    value: "3.8",
    description: <T k="placements.stat3_description" d="Average offers received per qualified candidate" />,
    icon: Network,
  },
  {
    label: <T k="placements.stat4_label" d="Direct MoUs" />,
    value: "100%",
    description: <T k="placements.stat4_description" d="Verified institutional placement covenants" />,
    icon: Handshake,
  },
];

export default function Placements() {
  usePageMeta(getRouteMeta("/placements"));
  const { getList, resolveMedia, siteInfo, getText } = useCms();
  const { openCustomEnquiry, openApplication } = useLeadModal();
  const partners = getList("partners");
  const achievers = getList("alumni");
  const steps = getList("pathwaySteps");
  const heroImage = useSlotImage("placements.hero_image", "/images/placement-hero.webp");

  return (
    <div className="placements-page">

      {/* HERO SECTION */}

      <Vis page="placements" id="hero">
<section className="placement-hero">
        <div className="placement-hero-content">
          <span className="placement-eyebrow">
            <T k="placements.hero.eyebrow" d="CAREER SUCCESS STARTS HERE" />
          </span>

          <h1>
            <T k="placements.hero.title1" d="Where Careers" />{" "}
            <span>
              <T k="placements.hero.title2" d="Take Off." />
            </span>
          </h1>

          <p>
            <T
              k="placements.hero.sub"
              d="Fast-tracking careers across India and the GCC in accounting, healthcare, and enterprise management."
            />
          </p>

          <div className="placement-hero-actions">
            <button type="button" className="placement-primary-btn" onClick={() => openCustomEnquiry({ heading: "Talk to a Career Advisor", emailKind: "career" })}>
              <CalendarDays size={14} />Talk to Career Advisor
            </button>
            <button type="button" className="placement-student-btn" onClick={() => openCustomEnquiry({ heading: "Consult Us", emailKind: "admission" })}>Consult Us</button>
          </div>
        </div>

        <motion.div
          className="placement-hero-image"
          initial={{ opacity: 1, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <img
            src={heroImage}
            alt="Zeakus Institution graduates celebrating their career achievements"
          />
        </motion.div>
      </section>
</Vis>


      {/* CAREER IMPACT */}

      <Vis page="placements" id="impact">
<section className="placement-impact">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span><T k="placements.x.proven_outcomes" d="PROVEN OUTCOMES" /></span>
            <h2><T k="placements.x.career_impact_at_a_glance" d="Career Impact at a Glance" /></h2>
          </motion.div>

          <motion.div
            className="placement-stats-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={stagger}
          >
            {stats.map((stat, statIndex) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  className="placement-stat-card"
                  key={stat.icon?.displayName || stat.value}
                  variants={fadeUp}
                  whileHover={{ y: -6 }}
                  whileTap={{ scale: 0.985 }}
                >
                  <div className="placement-stat-top">
                    <span>{stat.label}</span>
                    <Icon size={16} />
                  </div>

                  <h3><CountUp value={getText(`placements.stat${statIndex + 1}_value`, stat.value)} /></h3>
                  <p>{stat.description}</p>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>
</Vis>


      {/* HIRING PARTNERS */}

      <Vis page="placements" id="partners">
<section className="placement-partners">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span><T k="placements.x.recruitment_network" d="RECRUITMENT NETWORK" /></span>
            <h2><T k="placements.x.our_trusted_hiring_partners" d="Our Trusted Hiring Partners" /></h2>
          </motion.div>

          <motion.div
            className="placement-partners-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={stagger}
          >
            {partners.map((partner) => (
              <motion.div
                className="placement-partner-card"
                key={partner.name}
                variants={fadeUp}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  className="placement-partner-logo"
                  style={{ color: partner.color }}
                >
                  {partner.logo}
                </div>

                <h3>{partner.name}</h3>

                <span className={`partner-category ${partner.type}`}>
                  {partner.description}
                </span>
              </motion.div>
            ))}
          </motion.div>

        </div>
      </section>
</Vis>


      {/* ALUMNI SPOTLIGHT */}

      <Vis page="placements" id="alumni">
<section className="placement-alumni">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span><T k="placements.x.alumni_spotlight" d="ALUMNI SPOTLIGHT" /></span>
            <h2><T k="placements.x.placed_achievers" d="Placed Achievers" /></h2>
          </motion.div>

          <motion.div
            className="placement-alumni-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={stagger}
          >
            {achievers.map((person) => (
              <motion.article
                className="placement-alumni-card"
                key={person.id || person.name}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
              >
                <div className="alumni-image">
                  <img
                    src={resolveMedia(person.image, "/images/achiever-1.webp")}
                    alt={person.name}
                  />

                  <span className="alumni-salary">
                    {person.salary}
                  </span>
                </div>

                <div className="alumni-content">
                  <h3>{person.name}</h3>
                  <span className="alumni-role">{person.role}</span>
                  {person.company && (
                    <p className="alumni-company">{person.company}</p>
                  )}

                  <div className="alumni-quote">
                    "{person.quote}"
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>

        </div>
      </section>
</Vis>


      {/* CAREER PATHWAY */}

      <Vis page="placements" id="pathway">
<section className="placement-pathway">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>
              <T k="placements.pathway.eyebrow" d="SIMPLE PROCESS" />
            </span>
            <h2>
              <T k="placements.pathway.heading" d="4-Step Career Pathway" />
            </h2>
          </motion.div>

          <motion.div
            className="placement-steps-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: "some" }}
            variants={stagger}
          >
            {steps.map((step) => (
              <motion.div
                key={step.id || step.number}
                className={`placement-step-card step-${step.color || "purple"}`}
                variants={fadeUp}
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.985 }}
              >
                <span className="step-number">
                  {step.number}
                </span>

                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </motion.div>
            ))}
          </motion.div>


          {/* EMPLOYER CTA */}

          <Vis page="placements" id="employer">
            <motion.div
              className="placement-employer-cta"
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <span>
                <T k="placements.employer.eyebrow" d="EMPLOYER NETWORK" />
              </span>

              <h2>
                <T k="placements.employer.heading" d="Looking for Job-Ready Talent?" />
              </h2>

              <p>
                <T
                  k="placements.employer.desc"
                  d="Connect directly with pre-screened graduates in Accounting, Healthcare, HR, and Supply Chain."
                />
              </p>

              <div className="placement-cta-actions">
                <button type="button" className="placement-hire-btn" onClick={() => openCustomEnquiry({ heading: "Hire From ZEAKUS", emailKind: "hiring" })}>Hire From ZEAKUS Institution</button>
                <button type="button" className="placement-student-btn" onClick={() => openApplication()}>Apply as Student</button>
                <a href="mailto:christeena@zeakusinstitution.com?subject=Start%20Hiring%20With%20ZEAKUS" className="placement-student-btn">Start Hiring With Us</a>
              </div>
            </motion.div>
          </Vis>

        </div>
      </section>
</Vis>

    </div>
  );
}
