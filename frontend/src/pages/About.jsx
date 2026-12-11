
import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  GraduationCap,
  Users,
  BriefcaseBusiness,
  Award,
  Rocket,
  Eye,
  Monitor,
  Scale,
  UserRoundCheck,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Phone,
  Download,
  Globe,
  Building2,
  Laptop,
  Target,
  BookOpen,
} from "lucide-react";

import { CountUp } from "../components/shared";
import { useCms } from "../lib/cms";
import { getRouteMeta } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";
import T from "../components/T";
import Vis from "../components/Vis";
import "../styles/pages/About.css";

/* =========================================
   ANIMATION SETTINGS
========================================= */

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial={reduceMotion ? false : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount: "some" }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/* =========================================
   MAIN ABOUT PAGE
========================================= */

export default function About() {
  usePageMeta(getRouteMeta("/about"));
  const { getList, getSlot, resolveMedia, getText } = useCms();
  const statistics = getList("aboutStats");
  const pillars = getList("aboutPillars");
  const heroSlot = getSlot("about.hero_image", "/images/about-hero.webp", {
    eyebrow: "ACADEMIC HUB & SMART CAMPUS",
    title: "Kochi & Dubai Cohorts",
  });

  const reduceAutoCycle = useReducedMotion();
  const [activePillar, setActivePillar] = useState(0);
  const safeIndex = pillars.length ? activePillar % pillars.length : 0;
  const currentPillar = pillars[safeIndex];

  useEffect(() => {
    if (reduceAutoCycle || pillars.length < 2) return undefined;
    const timer = setTimeout(() => {
      setActivePillar((current) => (current + 1) % pillars.length);
    }, 5000);
    return () => clearTimeout(timer);
  }, [safeIndex, pillars.length, reduceAutoCycle]);

  const changePillar = (direction) => {
    if (!pillars.length) return;
    setActivePillar((current) => {
      return (current + direction + pillars.length) % pillars.length;
    });
  };

  return (
    <div className="about-page">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <Vis page="about" id="hero">
<section className="about-hero">
        <div className="about-container">

          <div className="about-hero-grid">

            <Reveal className="about-hero-copy">
              <h1>
                <T
                  k="about.hero.title"
                  d={"Empowering Next-\nGeneration Leaders Across\nIndia & the GCC"}
                  lines
                />
              </h1>

              <p>
                <T
                  k="about.hero.desc"
                  d="Zeakus Institution bridges academic rigor and real-world corporate excellence. From our modern headquarters in Kochi to global corporate partnerships across Dubai and Saudi Arabia, we equip learners with industry-demanded competencies in finance, corporate taxation, clinical pharmacy, and modern HR leadership."
                />
              </p>

              <div className="about-hero-buttons">
                <a href="/courses" className="about-btn-primary">
                  <GraduationCap size={15} />
                  <T k="about.hero.btn_primary" d="Explore Academic Divisions" />
                </a>

                <a href="/contact" className="about-btn-outline">
                  <Users size={15} />
                  <T k="about.hero.btn_outline" d="Meet Leadership" />
                </a>
              </div>

              <div className="about-certifications">
                <span>
                  <Award size={14} /><T k="about.x.iso_9001_2015_accredited" d="ISO 9001:2015 ACCREDITED" /></span>

                <span>
                  <Globe size={14} /><T k="about.x.gcc_regional_exam_node" d="GCC REGIONAL EXAM NODE" /></span>
              </div>
            </Reveal>

            <Reveal className="about-hero-visual" delay={0.15}>
              <motion.div
                className="about-hero-image-card"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.35 }}
              >
                <img
                  src={heroSlot.src}
                  alt="Zeakus Institution students attending a professional learning session"
                />

                <div className="about-image-overlay" />

                <div className="about-ranking">
                  <span /><T k="about.x.ranked_1_gulf_career_pathway" d="Ranked #1 Gulf Career Pathway" /></div>

                <div className="about-hero-image-bottom">
                  <div>
                    <span>{heroSlot.eyebrow}</span>
                    <h3>{heroSlot.title}</h3>
                  </div>

                  <div className="about-image-tags">
                    <span><T k="about.x.cohort_2026" d="Cohort 2026" /></span>
                    <span><T k="about.x.hybrid_live" d="Hybrid Live" /></span>
                  </div>
                </div>
              </motion.div>
            </Reveal>

          </div>

          {/* STATISTICS */}

          <Vis page="about" id="stats">
            <Reveal className="about-stats">
              {statistics.map((stat, index) => (
                <motion.div
                  className="about-stat-item"
                  key={stat.label}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className={stat.color}><CountUp value={stat.number} /></h2>
                  <h3>{stat.label}</h3>
                  <p>{stat.description}</p>
                </motion.div>
              ))}
            </Reveal>
          </Vis>

        </div>
      </section>
</Vis>

      {/* =====================================
          MISSION AND VISION
      ===================================== */}

      <Vis page="about" id="mission">
<section className="about-mission-section">
        <div className="about-container">

          <Reveal>
            <div className="about-section-heading">
              <span>
                <T k="about.mission.eyebrow" d="PURPOSE & AMBITION" />
              </span>
              <h2>
                <T k="about.mission.heading" d="Our Mission & Our Vision" />
              </h2>
              <p>
                <T
                  k="about.mission.sub"
                  d="Guiding every cohort with deliberate pedagogical intention, corporate accountability, and international relevance across India and the GCC."
                />
              </p>
            </div>
          </Reveal>

          <div className="about-mission-grid">

            <Reveal>
              <motion.article
                className="about-mission-card"
                whileHover={{ y: -5 }}
              >
                <div className="about-card-decoration" />

                <div className="about-mission-icon">
                  <Rocket size={20} />
                </div>

                <span className="about-card-tag"><T k="about.x.our_calling" d="OUR CALLING" /></span>

                <h3>
                  <T k="about.mission.card1_title" d="Our Mission" />
                </h3>

                <p>
                  <T
                    k="about.mission.card1_body"
                    d="To deliver practical, industry-aligned professional training that empowers graduates and ambitious professionals for immediate, high-impact corporate careers in India and the GCC. We bridge the critical gap between academic knowledge and statutory accounting, clinical compliance, and automated enterprise operations."
                  />
                </p>
              </motion.article>
            </Reveal>

            <Reveal delay={0.12}>
              <motion.article
                className="about-vision-card"
                whileHover={{ y: -5 }}
              >
                <div className="about-card-decoration" />

                <div className="about-vision-icon">
                  <Eye size={20} />
                </div>

                <span className="about-card-tag"><T k="about.x.our_horizon" d="OUR HORIZON" /></span>

                <h3>
                  <T k="about.mission.card2_title" d="Our Vision" />
                </h3>

                <p>
                  <T
                    k="about.mission.card2_body"
                    d="To be South Asia and the Middle East's foremost career academy, bridging academic rigor with practical cross-border corporate excellence and modern technology. We envision bilateral talent mobility between the Indian subcontinent and GCC corporate hubs driven by ethical governance and computational readiness."
                  />
                </p>
              </motion.article>
            </Reveal>

          </div>
        </div>
      </section>
</Vis>

      {/* =====================================
          OUR APPROACH / INTERACTIVE PILLARS
      ===================================== */}

      <Vis page="about" id="approach">
<section className="about-approach-section">
        <div className="about-container">

          <Reveal>
            <div className="about-approach-heading">
              <div>
                <span>
                  <T k="about.approach.eyebrow" d="PEDAGOGICAL METHOD" />
                </span>
                <h2>
                  <T
                    k="about.approach.heading"
                    d={"Our Approach: How We\nPrepare You"}
                    lines
                  />
                </h2>
              </div>

              <p>
                <T
                  k="about.approach.desc"
                  d="We eliminate textbook theory in favor of immersive experiential learning engineered around authentic corporate deliverables and statutory mandates."
                />
              </p>
            </div>
          </Reveal>

          {/* PILLAR SELECTORS */}

          {pillars.length > 0 && currentPillar && (
            <>
              <Reveal delay={0.1}>
                <div className="about-pillar-tabs">
                  {pillars.map((pillar, index) => {
                    const icons = [
                      Monitor,
                      Scale,
                      UserRoundCheck,
                      TrendingUp,
                    ];

                    const Icon = icons[index % icons.length];

                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        className={
                          safeIndex === index ? "active" : ""
                        }
                        onClick={() => setActivePillar(index)}
                      >
                        <span className="about-pillar-tab-icon">
                          <Icon size={17} />
                        </span>

                        <span className="about-pillar-tab-text">
                          <small>{pillar.number}</small>
                          <strong>{pillar.shortTitle}</strong>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Reveal>

              {/* ACTIVE PILLAR CONTENT */}

              <Reveal delay={0.12}>
                <motion.div
                  className="about-pillar-panel"
                  key={currentPillar.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                >

                  <div className="about-pillar-image">
                    <img
                      src={resolveMedia(currentPillar.image, "/images/about-labs.webp")}
                      alt={currentPillar.title}
                    />

                    <div className="about-pillar-image-label">
                      <span>
                        <Monitor size={13} />
                        {currentPillar.tag}
                      </span>
                      <small>{currentPillar.subtitle}</small>
                    </div>
                  </div>

                  <div className="about-pillar-content">

                    <div className="about-pillar-content-top">
                      <span>
                        <Monitor size={13} />
                        {currentPillar.number}{" "}<T k="about.x.of" d="OF" />{" "}{String(pillars.length).padStart(2, "0")}
                      </span>

                      <small>
                        {String(safeIndex + 1).padStart(2, "0")} / {String(pillars.length).padStart(2, "0")}
                      </small>
                    </div>

                    <h3>{currentPillar.title}</h3>

                    <p>{currentPillar.description}</p>

                    <ul>
                      {(Array.isArray(currentPillar.features)
                        ? currentPillar.features
                        : String(currentPillar.features || "").split(/\r?\n/).filter(Boolean)
                      ).map((feature) => (
                        <li key={feature}>
                          <CheckCircle2 size={15} />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="about-pillar-footer">
                      <span>
                        <ShieldCheck size={15} />
                        {currentPillar.footer}
                      </span>

                      <a href="/courses"><T k="about.x.curriculum_details" d="Curriculum Details" /><ArrowRight size={14} />
                      </a>
                    </div>

                  </div>

                  {/* AUTO CYCLE PROGRESS */}

                  <div className="about-pillar-progress">
                    <span><T k="about.x.auto_cycle" d="Auto-Cycle:" /></span>

                    <div className="about-progress-track">
                      <motion.div
                        key={safeIndex}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 5, ease: "linear" }}
                      />
                    </div>

                    <div className="about-pillar-pagination">
                      <div className="about-pillar-dots">
                        {pillars.map((pillar, index) => (
                          <button
                            key={pillar.id}
                            type="button"
                            aria-label={`Show ${pillar.shortTitle}`}
                            className={
                              safeIndex === index ? "active" : ""
                            }
                            onClick={() => setActivePillar(index)}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        aria-label="Previous pillar"
                        onClick={() => changePillar(-1)}
                      >
                        <ChevronLeft size={17} />
                      </button>

                      <button
                        type="button"
                        aria-label="Next pillar"
                        onClick={() => changePillar(1)}
                      >
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  </div>

                </motion.div>
              </Reveal>
            </>
          )}

          {/* CORPORATE CTA */}

          <Vis page="about" id="cta">
            <Reveal delay={0.15}>
              <div className="about-bottom-cta">

                <div className="about-bottom-cta-copy">
                  <span className="about-bottom-cta-label">
                    <Award size={12} />
                    <T
                      k="about.cta.badge"
                      d="ADMISSIONS OPEN 2026 • LIMITED COHORT SEATS"
                    />
                  </span>

                  <h3>
                    <T
                      k="about.cta.heading"
                      d="Fast-Track Corporate Certifications & Executive Diplomas"
                    />
                  </h3>

                  <p>
                    <T
                      k="about.cta.desc"
                      d="Weekend & Evening Batches Available • GCC Placement Support • Live Dubai & Kochi Smart Campus Connectivity"
                    />
                  </p>
                </div>

                <div className="about-bottom-cta-actions">
                  <a
                    href="/contact"
                    className="about-bottom-primary"
                  >
                    <Phone size={14} /><T k="about.x.call_free_counselling" d="Call Free Counselling" /></a>

                  <a
                    href={getText("about.cta.syllabus_url", "/files/placement-report.pdf")}
                    className="about-bottom-secondary"
                    download
                  >
                    <Download size={14} /><T k="about.x.download_syllabus" d="Download Syllabus" /></a>
                </div>

              </div>
            </Reveal>
          </Vis>

        </div>
      </section>
</Vis>

    </div>
  );
}
