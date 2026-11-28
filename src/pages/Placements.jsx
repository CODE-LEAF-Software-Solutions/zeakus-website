
import React from "react";
import { motion } from "framer-motion";
import {
  Download,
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
    label: "Salary Hike",
    value: "+165%",
    description: "Average compensation leap post-graduation",
    icon: TrendingUp,
  },
  {
    label: "Gulf Mobility",
    value: "42%",
    description: "Graduates relocated to UAE, Saudi & Qatar",
    icon: Plane,
  },
  {
    label: "Multi-Offers",
    value: "3.8",
    description: "Average offers received per qualified candidate",
    icon: Network,
  },
  {
    label: "Direct MoUs",
    value: "100%",
    description: "Verified institutional placement covenants",
    icon: Handshake,
  },
];

const partners = [
  {
    name: "Deloitte",
    logo: "Deloitte.",
    color: "#222222",
    description: "Audit & Advisory",
    type: "purple",
  },
  {
    name: "Ernst & Young",
    logo: "EY",
    color: "#262626",
    description: "Assurance & Tax",
    type: "purple",
  },
  {
    name: "PricewaterhouseCoopers",
    logo: "▪▪ pwc",
    color: "#e64d35",
    description: "Middle East Tax",
    type: "purple",
  },
  {
    name: "Aster Hospitals",
    logo: "✣ Aster",
    color: "#249b8b",
    description: "Healthcare & Pharma",
    type: "orange",
  },
  {
    name: "NMC Healthcare",
    logo: "✚ NMC",
    color: "#174f68",
    description: "GCC Hospital Network",
    type: "orange",
  },
  {
    name: "Lulu International",
    logo: "♥ LuLu",
    color: "#d62e45",
    description: "Corporate & Retail",
    type: "purple",
  },
  {
    name: "Landmark Group",
    logo: "◩ LANDMARK",
    color: "#243b5a",
    description: "Supply Chain & HR",
    type: "purple",
  },
  {
    name: "Sobha Realty",
    logo: "◉ SOBHA",
    color: "#8b7957",
    description: "Procurement & Finance",
    type: "purple",
  },
];

const achievers = [
  {
    name: "Mohammed Shanil",
    role: "Senior Accountant",
    company: "Al Jashan Trading • Dubai",
    salary: "AED 8,500/mo",
    image: "/images/achiever-1.png",
    quote: "Cracked my Dubai interview on the first round.",
  },
  {
    name: "Dr. Sarah Joseph",
    role: "Clinical Pharmacist",
    company: "Aster Hospital • Abu Dhabi",
    salary: "AED 14,000/mo",
    image: "/images/achiever-2.png",
    quote: "Cleared all licensing before boarding my flight.",
  },
  {
    name: "Akhil Varghese",
    role: "Payroll Specialist",
    company: "Landmark Group • Dubai",
    salary: "AED 7,200/mo",
    image: "/images/achiever-3.png",
    quote: "GCC regulatory knowledge gave me an instant edge.",
  },
  {
    name: "Ananya Menon",
    role: "HR Executive",
    company: "LuLu Group • Kochi",
    salary: "₹6.5 LPA",
    image: "/images/achiever-4.png",
    quote: "Real mock interviews prepared me thoroughly.",
  },
];

const steps = [
  {
    number: "01",
    title: "Learn & Practice",
    description:
      "Hands-on ERP, clinical tools & live simulated software training.",
    color: "purple",
  },
  {
    number: "02",
    title: "Mentorship",
    description:
      "1-on-1 strategic sessions with GCC leaders and industry directors.",
    color: "lavender",
  },
  {
    number: "03",
    title: "Interview Prep",
    description:
      "GCC-tailored CV localization and Big 4 assessment rehearsals.",
    color: "orange",
  },
  {
    number: "04",
    title: "Campus Drives",
    description:
      "Direct hiring interviews, fast visa issuance & Day One onboarding.",
    color: "dark",
  },
];

export default function Placements() {
  return (
    <main className="placements-page">

      {/* HERO SECTION */}

      <section className="placement-hero">
        <motion.div
          className="placement-hero-content"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.span variants={fadeUp} className="placement-eyebrow">
            CAREER SUCCESS STARTS HERE
          </motion.span>

          <motion.h1 variants={fadeUp}>
            Where Careers <span>Take Off.</span>
          </motion.h1>

          <motion.p variants={fadeUp}>
            Fast-tracking careers across India and the GCC in accounting,
            healthcare, and enterprise management.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="placement-hero-actions"
          >
            <a
              href="/files/placement-report.pdf"
              className="placement-primary-btn"
              download
            >
              <Download size={14} />
              Download Placement Report
            </a>

            <a href="/contact#admission-form" className="placement-secondary-btn">
              <CalendarDays size={14} />
              Talk to Career Advisor
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          className="placement-hero-image"
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
        >
          <img
            src="/images/placement-hero.png"
            alt="Z Institution graduates celebrating their career achievements"
          />
        </motion.div>
      </section>


      {/* CAREER IMPACT */}

      <section className="placement-impact">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>PROVEN OUTCOMES</span>
            <h2>Career Impact at a Glance</h2>
          </motion.div>

          <motion.div
            className="placement-stats-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  className="placement-stat-card"
                  key={stat.label}
                  variants={fadeUp}
                  whileHover={{ y: -6 }}
                >
                  <div className="placement-stat-top">
                    <span>{stat.label}</span>
                    <Icon size={16} />
                  </div>

                  <h3><CountUp value={stat.value} /></h3>
                  <p>{stat.description}</p>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>


      {/* HIRING PARTNERS */}

      <section className="placement-partners">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>RECRUITMENT NETWORK</span>
            <h2>Our Trusted Hiring Partners</h2>
          </motion.div>

          <motion.div
            className="placement-partners-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {partners.map((partner) => (
              <motion.div
                className="placement-partner-card"
                key={partner.name}
                variants={fadeUp}
                whileHover={{ y: -5, scale: 1.02 }}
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


      {/* ALUMNI SPOTLIGHT */}

      <section className="placement-alumni">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>ALUMNI SPOTLIGHT</span>
            <h2>Placed Achievers</h2>
          </motion.div>

          <motion.div
            className="placement-alumni-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
          >
            {achievers.map((person) => (
              <motion.article
                className="placement-alumni-card"
                key={person.name}
                variants={fadeUp}
                whileHover={{ y: -6 }}
              >
                <div className="alumni-image">
                  <img src={person.image} alt={person.name} />

                  <span className="alumni-salary">
                    {person.salary}
                  </span>
                </div>

                <div className="alumni-content">
                  <h3>{person.name}</h3>
                  <span className="alumni-role">{person.role}</span>
                  <p className="alumni-company">{person.company}</p>

                  <div className="alumni-quote">
                    "{person.quote}"
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>

        </div>
      </section>


      {/* CAREER PATHWAY */}

      <section className="placement-pathway">
        <div className="placement-container">

          <motion.div
            className="placement-section-heading"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
          >
            <span>SIMPLE PROCESS</span>
            <h2>4-Step Career Pathway</h2>
          </motion.div>

          <motion.div
            className="placement-steps-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {steps.map((step) => (
              <motion.div
                key={step.number}
                className={`placement-step-card step-${step.color}`}
                variants={fadeUp}
                whileHover={{ y: -5 }}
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

          <motion.div
            className="placement-employer-cta"
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span>EMPLOYER NETWORK</span>

            <h2>Looking for Job-Ready Talent?</h2>

            <p>
              Connect directly with pre-screened graduates in Accounting,
              Healthcare, HR, and Supply Chain.
            </p>

            <div className="placement-cta-actions">
              <a
                href="mailto:info@zeakus.example?subject=Hiring%20from%20Z%20Institution"
                className="placement-hire-btn"
              >
                Hire from Z Institution
              </a>

              <a
                href="/contact#admission-form"
                className="placement-student-btn"
              >
                Apply as Student
              </a>
            </div>
          </motion.div>

        </div>
      </section>

    </main>
  );
}
