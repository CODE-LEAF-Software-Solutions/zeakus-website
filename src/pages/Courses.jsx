
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useLeadModal } from "../components/LeadModal";
import {
  ShieldCheck,
  Monitor,
  Award,
  CalendarDays,
  Search,
  BriefcaseBusiness,
  Clock3,
  Laptop,
  GraduationCap,
  Building2,
  Plane,
  Users,
  ArrowRight,
  MessageCircle,
  CalendarCheck,
  CheckCircle2,
  BookOpen,
  FileText,
} from "lucide-react";

import "../styles/pages/Courses.css";

const courses = [
  {
    id: 1,
    category: "HR & Corporate",
    badge: "Corporate Cohort",
    rating: "4.9",
    reviews: "420+",
    image: "/images/course-hrm.png",
    title: "Human Resource Management (HRM)",
    description:
      "Practical HR fundamentals, talent acquisition, UAE labour law, corporate HR operations and employee management.",
    duration: "3 mos training + 3 mos internship",
    mode: "Offline • Kaloor Campus",
    certificate: "Fee on enquiry (Installments)",
    tags: ["SHRM Aligned", "HRMS Tools", "UAE Labor Law"],
  },
  {
    id: 2,
    category: "Payroll & Statutory",
    badge: "Dual Country Track",
    rating: "4.9",
    reviews: "380+",
    image: "/images/course-payroll.png",
    title: "Indian & UAE Payroll Management",
    description:
      "Statutory compliance including PF, ESI, TDS, gratuity, UAE WPS wage protection and payroll administration.",
    duration: "3 Months Comprehensive",
    mode: "Hybrid (Classroom & Online)",
    certificate: "Dual Country Cert. (IND • UAE)",
    tags: ["Tally Prime", "UAE WPS", "Excel Advanced"],
  },
  {
    id: 3,
    category: "GCC Accounting & Tax",
    badge: "High Demand",
    rating: "4.8",
    reviews: "510+",
    image: "/images/course-accounting.png",
    title: "GCC Accounting & Taxation",
    description:
      "Intensive training in UAE corporate tax, GCC VAT filing, accounting, bookkeeping and financial reporting.",
    duration: "3.5 Months Intensive",
    mode: "Offline & Executive Batches",
    certificate: "Tally Prime, Zoho & QuickBooks",
    tags: ["UAE VAT", "Corporate Tax", "Zoho Books"],
  },
  {
    id: 4,
    category: "Pharmacy Licensing",
    badge: "98% Pass Rate",
    rating: "4.95",
    reviews: "290+",
    image: "/images/course-pharmacy.png",
    title: "GCC Pharmacy Licensing",
    description:
      "Rigorous preparation and mock test banks for DHA Dubai, MOH UAE, HAAD and other GCC licensing exams.",
    duration: "2.5 Months Fast-Track",
    mode: "Online & Offline Lab Sessions",
    certificate: "98% First-Attempt Success",
    tags: ["DHA + MOH", "HAAD / DOH", "Prometric Banks"],
  },
];

const categories = [
  "All Programs (4)",
  "HR & Corporate",
  "Payroll & Statutory",
  "GCC Accounting & Tax",
  "Pharmacy Licensing",
];

const benefits = [
  {
    icon: Users,
    title: "Corporate Mentorship",
    description:
      "Direct syllabus delivery and practical case reviews spearheaded by practising GCC CFOs, VP of Human Resources, and licensed Clinical Pharmacists.",
    link: "Learn with practitioners",
    color: "purple",
  },
  {
    icon: Monitor,
    title: "Simulated ERP Labs",
    description:
      "Gain mastery in live sandbox instances: Tally Prime with e-invoicing, Zoho Books, QuickBooks, SAP HR modules, and Prometric examination engines.",
    link: "Access sandbox software",
    color: "lavender",
  },
  {
    icon: Plane,
    title: "Bilateral Placement Desk",
    description:
      "Exclusive career desks in Kochi and Dubai Knowledge Park provide seamless interview facilitation and documentation attestation support.",
    link: "GCC placement records",
    color: "orange",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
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

const COURSE_SLUGS = [
  "hr-management",
  "indian-uae-payroll-management",
  "gcc-accounting",
  "gcc-pharmacy-licensing",
];

function CourseCard({ course, index }) {
  const { openDemo } = useLeadModal();

  return (
    <Reveal className="course-card-wrap" delay={index * 0.08}>
      <motion.article
        className="course-card"
        whileHover={{ y: -8 }}
        transition={{ duration: 0.3 }}
      >
        <div className="course-image">
          <img
            src={course.image}
            alt={course.title}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.opacity = "0";
            }}
          />

          <span
            className={`course-badge ${
              course.id === 4 ? "course-badge-orange" : ""
            }`}
          >
            <GraduationCap size={12} />
            {course.badge}
          </span>

          <span className="course-rating">
            <Award size={12} />
            {course.rating}
            <span>({course.reviews})</span>
          </span>
        </div>

        <div className="course-content">
          <span className="course-eyebrow">PROFESSIONAL TRAINING IN</span>

          <h3>{course.title}</h3>

          <p className="course-description">{course.description}</p>

          <div className="course-info">
            <div>
              <Clock3 size={13} />
              <span>{course.duration}</span>
            </div>

            <div>
              <Monitor size={13} />
              <span>{course.mode}</span>
            </div>

            <div>
              <Award size={13} />
              <span>{course.certificate}</span>
            </div>
          </div>

          <div className="course-tags">
            {course.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>

          <div className="course-actions">
            <Link
              to={`/courses/${COURSE_SLUGS[course.id - 1]}`}
              className="course-act primary"
            >
              View Details
            </Link>
            <button
              type="button"
              className="course-act"
              onClick={() => openDemo(course.title)}
            >
              Book a Demo
            </button>
          </div>
        </div>
      </motion.article>
    </Reveal>
  );
}

export default function Courses() {
  const [activeCategory, setActiveCategory] = useState("All Programs (4)");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const categoryMatch =
        activeCategory === "All Programs (4)" ||
        course.category === activeCategory;

      const searchMatch = [
        course.title,
        course.description,
        course.category,
        ...course.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase().trim());

      return categoryMatch && searchMatch;
    });
  }, [activeCategory, searchTerm]);

  return (
    <main className="courses-page">
      {/* HERO AND FILTER SECTION */}
      <section className="courses-hero">
        <div className="courses-hero-glow courses-glow-one" />
        <div className="courses-hero-glow courses-glow-two" />

        <div className="courses-hero-inner">
          <Reveal>
            <div className="courses-heading">
              <h1>
                Featured <span>Courses</span>
              </h1>

              <p>
                Career-oriented programmes built around practical skills,
                industry internships, and international placement pathways
                across India and the GCC.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="courses-highlights">
              <div>
                <ShieldCheck />
                <span>100% Placement Support</span>
              </div>

              <i />

              <div>
                <Monitor />
                <span>Live Industry ERP Labs</span>
              </div>

              <i />

              <div>
                <Award />
                <span>GCC Recognized Certifications</span>
              </div>

              <i />

              <div>
                <CalendarDays />
                <span>Hybrid & Offline Batches</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="courses-toolbar">
              <div className="course-filters">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={
                      activeCategory === category ? "active" : ""
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="course-search">
                <Search size={16} />
                <input
                  type="search"
                  placeholder="Search curricula or tools..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  aria-label="Search courses"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED COURSE CARDS */}
      <section className="courses-list-section">
        <div className="courses-container">
          {filteredCourses.length > 0 ? (
            <div className="courses-grid">
              {filteredCourses.map((course, index) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="courses-empty">
              <Search size={30} />
              <h3>No courses found</h3>
              <p>Try another search term or choose a different category.</p>
              <button
                onClick={() => {
                  setActiveCategory("All Programs (4)");
                  setSearchTerm("");
                }}
              >
                View all programs
              </button>
            </div>
          )}
        </div>
      </section>

      {/* WHY EMPLOYERS CHOOSE US */}
      <section className="employer-section">
        <div className="courses-container">
          <Reveal>
            <div className="employer-heading">
              <span>THE ZEAKUS INSTITUTION STANDARD</span>
              <h2>
                Why Leading Employers Hire Our
                <br />
                Graduates
              </h2>
              <p>
                Bridging the gap between academic theory and high-stakes
                corporate execution across regional hubs.
              </p>
            </div>
          </Reveal>

          <div className="employer-grid">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;

              return (
                <Reveal key={benefit.title} delay={index * 0.1}>
                  <motion.article
                    className="employer-card"
                    whileHover={{ y: -6 }}
                  >
                    <div className={`employer-icon ${benefit.color}`}>
                      <Icon size={20} />
                    </div>

                    <h3>{benefit.title}</h3>
                    <p>{benefit.description}</p>

                    <span className="employer-link">
                      {benefit.link}
                    </span>
                  </motion.article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      
{/* CAREER COUNSELLING CTA */}
<section className="course-cta-section">
  <Reveal>
    <div className="course-cta">
      <div className="course-cta-content">

        <span className="course-cta-label">
          FREE PROFILE EVALUATION
        </span>

        <h2>
          Not sure which career track best
          <br />
          matches your profile?
        </h2>

        <p>
          Speak with our senior admissions counsellors in Kochi or Dubai
          for a tailored evaluation of your eligibility, GCC licensing
          requirements, and batch schedules.
        </p>

        <div className="course-cta-actions">
          <a href="/contact" className="course-cta-primary">
            <CalendarCheck size={14} />
            Schedule Free Counselling
          </a>

          <a
            href="https://wa.me/918281865244"
            target="_blank"
            rel="noreferrer"
            className="course-cta-secondary"
          >
            <MessageCircle size={14} />
            WhatsApp Admissions
          </a>
        </div>
      </div>
    </div>
  </Reveal>
</section>

    </main>
  );
}
