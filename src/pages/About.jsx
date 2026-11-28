
import React, { useState } from "react";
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
      viewport={{ once: true, amount: 0.12 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/* =========================================
   INSTITUTIONAL STATISTICS
========================================= */

const statistics = [
  {
    number: "12,000+",
    label: "Alumni Worldwide",
    description: "Active in 14 countries across MENA & Asia",
    color: "dark",
  },
  {
    number: "94%",
    label: "Placement Success",
    description: "Within 90 days of program completion",
    color: "purple",
  },
  {
    number: "45+",
    label: "Corporate Partners",
    description: "MoUs across Big 4, healthcare & retail",
    color: "dark",
  },
  {
    number: "15:1",
    label: "Student-Mentor Ratio",
    description: "Personalized academic & career guidance",
    color: "purple",
  },
];

/* =========================================
   FOUR APPROACH PILLARS
========================================= */

const pillars = [
  {
    id: 1,
    number: "PILLAR 01",
    shortTitle: "Simulated Labs & ERP",
    title: "Industry-Simulated Labs & Hands-on ERP",
    image: "/images/about-labs.png",
    description:
      "Live enterprise sandbox environments with SAP S/4HANA, Tally Prime Gold, and clinical EHR dispensaries for real-world transaction handling. Students learn on enterprise-tier software architectures from day one.",
    features: [
      "Full access to live SAP S/4HANA & FICO cloud sandboxes",
      "Real-world hospital EHR & clinical dispensary simulation",
      "Reconciled over 50,000 corporate ledger lines per semester",
    ],
    tag: "100% Practical Scenarios",
    subtitle: "Zero theoretical mockups",
    footer: "Production-Grade Readiness",
  },
  {
    id: 2,
    number: "PILLAR 02",
    shortTitle: "Dual GCC & India Law",
    title: "Dual GCC & India Regulatory Framework",
    image: "/images/about-labs.png",
    description:
      "Learn the statutory and regulatory frameworks used across India and GCC markets. Our curriculum connects practical business operations with UAE corporate tax, VAT, payroll and Indian compliance.",
    features: [
      "UAE VAT and Corporate Tax practical training",
      "Indian PF, ESI, TDS and statutory compliance",
      "GCC labour law and cross-border business practices",
    ],
    tag: "Regional Expertise",
    subtitle: "India & GCC compliance",
    footer: "Dual-Market Competency",
  },
  {
    id: 3,
    number: "PILLAR 03",
    shortTitle: "Practitioner Mentorship",
    title: "Direct Practitioner Mentorship",
    image: "/images/about-labs.png",
    description:
      "Learn directly from industry practitioners, experienced finance leaders, HR professionals and licensed healthcare experts through practical workshops and guided case studies.",
    features: [
      "Mentorship from experienced GCC professionals",
      "Live corporate case studies and assignments",
      "Personalized feedback and career development",
    ],
    tag: "Expert Guidance",
    subtitle: "Learn from practitioners",
    footer: "Industry-Ready Confidence",
  },
  {
    id: 4,
    number: "PILLAR 04",
    shortTitle: "100% Placement & MoUs",
    title: "Placement Support & Corporate Partnerships",
    image: "/images/about-labs.png",
    description:
      "Our career development pathway connects graduates with hiring networks across Kochi, Dubai and the wider GCC. Get structured interview preparation and professional career guidance.",
    features: [
      "Dedicated career guidance and interview preparation",
      "Corporate recruitment and hiring partnerships",
      "CV development and professional profile evaluation",
    ],
    tag: "Career Development",
    subtitle: "India & GCC opportunities",
    footer: "Career-Ready Graduates",
  },
];

/* =========================================
   MAIN ABOUT PAGE
========================================= */

export default function About() {
  const [activePillar, setActivePillar] = useState(0);

  const currentPillar = pillars[activePillar];

  const changePillar = (direction) => {
    setActivePillar((current) => {
      return (current + direction + pillars.length) % pillars.length;
    });
  };

  return (
    <main className="about-page">

      {/* =====================================
          HERO SECTION
      ===================================== */}

      <section className="about-hero">
        <div className="about-container">

          <div className="about-hero-grid">

            <Reveal className="about-hero-copy">
              <h1>
                Empowering <span>Next-</span>
                <br />
                <span>Generation Leaders</span> Across
                <br />
                India & the GCC
              </h1>

              <p>
                Zeakus Institution bridges academic rigor and real-world
                corporate excellence. From our modern headquarters in
                Kochi to global corporate partnerships across Dubai and
                Saudi Arabia, we equip learners with industry-demanded
                competencies in finance, corporate taxation, clinical
                pharmacy, and modern HR leadership.
              </p>

              <div className="about-hero-buttons">
                <a href="/courses" className="about-btn-primary">
                  <GraduationCap size={15} />
                  Explore Academic Divisions
                </a>

                <a href="/contact" className="about-btn-outline">
                  <Users size={15} />
                  Meet Leadership
                </a>
              </div>

              <div className="about-certifications">
                <span>
                  <Award size={14} />
                  ISO 9001:2015 ACCREDITED
                </span>

                <span>
                  <Globe size={14} />
                  GCC REGIONAL EXAM NODE
                </span>
              </div>
            </Reveal>

            <Reveal className="about-hero-visual" delay={0.15}>
              <motion.div
                className="about-hero-image-card"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.35 }}
              >
                <img
                  src="/images/about-hero.png"
                  alt="Zeakus Institution students attending a professional learning session"
                />

                <div className="about-image-overlay" />

                <div className="about-ranking">
                  <span />
                  Ranked #1 Gulf Career Pathway
                </div>

                <div className="about-hero-image-bottom">
                  <div>
                    <span>ACADEMIC HUB & SMART CAMPUS</span>
                    <h3>Kochi & Dubai Cohorts</h3>
                  </div>

                  <div className="about-image-tags">
                    <span>Cohort 2026</span>
                    <span>Hybrid Live</span>
                  </div>
                </div>
              </motion.div>
            </Reveal>

          </div>

          {/* STATISTICS */}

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

        </div>
      </section>

      {/* =====================================
          MISSION AND VISION
      ===================================== */}

      <section className="about-mission-section">
        <div className="about-container">

          <Reveal>
            <div className="about-section-heading">
              <span>PURPOSE & AMBITION</span>
              <h2>Our Mission & Our Vision</h2>
              <p>
                Guiding every cohort with deliberate pedagogical intention,
                corporate accountability, and international relevance
                across India and the GCC.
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

                <span className="about-card-tag">OUR CALLING</span>

                <h3>Our Mission</h3>

                <p>
                  To deliver practical, industry-aligned professional
                  training that empowers graduates and ambitious
                  professionals for immediate, high-impact corporate
                  careers in India and the GCC. We bridge the critical
                  gap between academic knowledge and statutory accounting,
                  clinical compliance, and automated enterprise operations.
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

                <span className="about-card-tag">OUR HORIZON</span>

                <h3>Our Vision</h3>

                <p>
                  To be South Asia and the Middle East's foremost career
                  academy, bridging academic rigor with practical
                  cross-border corporate excellence and modern technology.
                  We envision bilateral talent mobility between the
                  Indian subcontinent and GCC corporate hubs driven by
                  ethical governance and computational readiness.
                </p>
              </motion.article>
            </Reveal>

          </div>
        </div>
      </section>

      {/* =====================================
          OUR APPROACH / INTERACTIVE PILLARS
      ===================================== */}

      <section className="about-approach-section">
        <div className="about-container">

          <Reveal>
            <div className="about-approach-heading">
              <div>
                <span>PEDAGOGICAL METHOD</span>
                <h2>
                  Our Approach: How We
                  <br />
                  Prepare You
                </h2>
              </div>

              <p>
                We eliminate textbook theory in favor of immersive
                experiential learning engineered around authentic
                corporate deliverables and statutory mandates.
              </p>
            </div>
          </Reveal>

          {/* PILLAR SELECTORS */}

          <Reveal delay={0.1}>
            <div className="about-pillar-tabs">
              {pillars.map((pillar, index) => {
                const icons = [
                  Monitor,
                  Scale,
                  UserRoundCheck,
                  TrendingUp,
                ];

                const Icon = icons[index];

                return (
                  <button
                    key={pillar.id}
                    type="button"
                    className={
                      activePillar === index ? "active" : ""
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
                  src={currentPillar.image}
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
                    {currentPillar.number} OF 04
                  </span>

                  <small>
                    {String(activePillar + 1).padStart(2, "0")} / 04
                  </small>
                </div>

                <h3>{currentPillar.title}</h3>

                <p>{currentPillar.description}</p>

                <ul>
                  {currentPillar.features.map((feature) => (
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

                  <a href="/courses">
                    Curriculum Details
                    <ArrowRight size={14} />
                  </a>
                </div>

              </div>

              {/* AUTO CYCLE PROGRESS */}

              <div className="about-pillar-progress">
                <span>Auto-Cycle:</span>

                <div className="about-progress-track">
                  <motion.div
                    key={activePillar}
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
                          activePillar === index ? "active" : ""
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

          {/* CORPORATE CTA */}

          <Reveal delay={0.15}>
            <div className="about-bottom-cta">

              <div className="about-bottom-cta-copy">
                <span className="about-bottom-cta-label">
                  <Award size={12} />
                  ADMISSIONS OPEN 2026 • LIMITED COHORT SEATS
                </span>

                <h3>
                  Fast-Track Corporate Certifications &
                  Executive Diplomas
                </h3>

                <p>
                  Weekend & Evening Batches Available • GCC Placement
                  Support • Live Dubai & Kochi Smart Campus Connectivity
                </p>
              </div>

              <div className="about-bottom-cta-actions">
                <a
                  href="/contact"
                  className="about-bottom-primary"
                >
                  <Phone size={14} />
                  Call Free Counselling
                </a>

                <a
                  href="/files/placement-report.pdf"
                  className="about-bottom-secondary"
                  download
                >
                  <Download size={14} />
                  Download Syllabus
                </a>
              </div>

            </div>
          </Reveal>

        </div>
      </section>

    </main>
  );
}
