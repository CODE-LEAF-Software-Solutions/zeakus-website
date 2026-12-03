import { Link } from "react-router-dom";
import {
  MapPin,
  Mail,
  Phone,
  ChevronRight,
} from "lucide-react";

import { motion } from "framer-motion";
import { useLeadModal } from "./LeadModal";
import { useCms, useSlotImage } from "../lib/cms";
import T from "./T";
import InstagramIcon from "./InstagramIcon";
import WhatsAppIcon from "./WhatsAppIcon";
import "../styles/Footer.css";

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
  const { siteInfo, getList } = useCms();
  const footerLogo = useSlotImage("site.footer_logo", "/images/logo-white.png");
  const programs = getList("courses");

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
              <img src={footerLogo} alt={siteInfo.brandShort} />
            </div>

            <div className="footer-logo-text">
              <h3>{siteInfo.brandShort}</h3>
              <p><T k="site.footer.tagline" d="ACADEMY OF HIGHER LEARNING" /></p>
            </div>
          </Link>

          <div className="footer-status">
            <span className="status-dot"></span>
            <T k="site.footer.status" d="Admissions Open 2026" />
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

            <p>{siteInfo.address}</p>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Mail size={16} />
            </div>

            <a href={`mailto:${siteInfo.email}`}>{siteInfo.email}</a>
          </div>

          <div className="footer-contact-item">
            <div className="footer-icon">
              <Phone size={16} />
            </div>

            <p>
              <a href={`tel:${siteInfo.phone1.replace(/\s/g, "")}`}>{siteInfo.phone1}</a>
              <br />
              <a href={`tel:${siteInfo.phone2.replace(/\s/g, "")}`}>{siteInfo.phone2}</a>
            </p>
          </div>
        </motion.div>

        {/* PROGRAMS SECTION */}
        <motion.div className="footer-column" variants={item}>
          <h4>Programs &amp; Courses</h4>

          <ul className="footer-programs">
            {programs.map((c) => (
              <li key={c.slug}>
                <Link to={`/courses/${c.slug}`}>
                  <ChevronRight size={14} />
                  {c.title}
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
              href={siteInfo.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <InstagramIcon size={17} />
            </a>

            <a
              href={`https://wa.me/${siteInfo.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon size={16} />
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
