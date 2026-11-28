import { Link } from "react-router-dom";
import {
  MapPin,
  Mail,
  Phone,
  Instagram,
  MessageCircle,
  ChevronRight,
} from "lucide-react";

import { motion } from "framer-motion";
import { useLeadModal } from "./LeadModal";
import { SITE } from "../data/siteData";
import "../styles/Footer.css";

const programs = [
  ["GCC Accounting", "gcc-accounting"],
  ["Indian & UAE Payroll Management", "indian-uae-payroll-management"],
  ["Human Resource Management (HRM)", "hr-management"],
  ["GCC Pharmacy Licensing Preparation", "gcc-pharmacy-licensing"],
];

const software = [
  "TallyPrime",
  "Zoho Books",
  "Adv. Excel",
  "SAP FICO",
  "HRMS Portal",
];

const ease = [0.22, 1, 0.36, 1];
const stag = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

export default function Footer() {
  const { openDemo } = useLeadModal();

  return (
    <footer className="footer">
      <motion.div
        className="container footer-main"
        variants={stag}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
      >
        {/* BRAND SECTION */}
        <motion.div className="footer-brand" variants={item}>
          <Link to="/" className="footer-logo">
            <div className="footer-logo-icon">
              <img src="/images/logo-white.png" alt="Zeakus Institution" />
            </div>

            <div className="footer-logo-text">
              <h3>Zeakus Institution</h3>
              <p>ACADEMY OF HIGHER LEARNING</p>
            </div>
          </Link>

          <div className="footer-status">
            <span className="status-dot"></span>
            Admissions Open 2026
            <span className="footer-accreditation">• GCC Accredited</span>
          </div>
        </motion.div>

        {/* CONTACT SECTION */}
        <motion.div className="footer-column" variants={item}>
          <h4>Get in touch</h4>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <MapPin size={16} />
            </div>

            <p>{SITE.address}</p>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Mail size={16} />
            </div>

            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Phone size={16} />
            </div>

            <p>
              <a href="tel:+918281865244">{SITE.phone1}</a>
              <br />
              <a href="tel:+917994199902">{SITE.phone2}</a>
            </p>
          </div>
        </motion.div>

        {/* PROGRAMS SECTION */}
        <motion.div className="footer-column" variants={item}>
          <h4>Programs &amp; Courses</h4>

          <ul className="footer-programs">
            {programs.map(([label, slug]) => (
              <li key={slug}>
                <Link to={`/courses/${slug}`}>
                  <ChevronRight size={14} />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* SOFTWARE AND SOCIAL SECTION */}
        <motion.div className="footer-column" variants={item}>
          <h4>Software Modules</h4>

          <div className="footer-modules">
            {software.map((mod) => (
              <span key={mod}>{mod}</span>
            ))}
          </div>

          <h4 className="follow-heading">Follow Us</h4>

          <div className="footer-social">
            <a
              href={SITE.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={16} />
            </a>

            <a
              href={`https://wa.me/${SITE.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <MessageCircle size={16} />
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* COPYRIGHT SECTION */}
      <motion.div
        className="container footer-bottom"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <p>
          Copyright © 2026 <strong>Zeakus Institution.</strong> All rights reserved.
        </p>

        <div className="footer-bottom-links">
          <Link to="/privacy">Privacy Policy</Link>
          <span>•</span>

          <Link to="/terms">Terms of Service</Link>
          <span>•</span>

          <Link to="/refund-policy">Refund Policy</Link>
          <span>•</span>

          <Link to="/gallery">Gallery</Link>
          <span>•</span>

          <Link to="/hire">Hire Our Graduates</Link>
          <span>•</span>

          <Link to="/careers">Careers</Link>
          <span>•</span>

          <button
            type="button"
            className="footer-demo"
            onClick={() => openDemo()}
          >
            Book a Demo
          </button>
        </div>
      </motion.div>
    </footer>
  );
}
