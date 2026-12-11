import { Fragment } from "react";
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

const FOOTER_LINKS = [
  { to: "/privacy", page: "privacy", k: "site.footer.link_privacy", d: "Privacy Policy" },
  { to: "/terms", page: "terms", k: "site.footer.link_terms", d: "Terms of Service" },
  { to: "/refund-policy", page: "refund-policy", k: "site.footer.link_refund", d: "Refund Policy" },
  { to: "/gallery", page: "gallery", k: "site.footer.link_gallery", d: "Gallery" },
  { to: "/hire", page: "hire", k: "site.footer.link_hire", d: "Hire Our Graduates" },
  { to: "/careers", page: "careers", k: "site.footer.link_careers", d: "Careers" },
];

const DEFAULT_SOFTWARE = "TallyPrime\nZoho Books\nAdv. Excel\nSAP FICO\nHRMS Portal";

const ease = [0.22, 1, 0.36, 1];
const stag = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

export default function Footer() {
  const { openDemo } = useLeadModal();
  const { siteInfo, getList, getText, isPageHidden } = useCms();
  const software = String(getText("site.footer.software_list", DEFAULT_SOFTWARE))
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const footerLogo = useSlotImage("site.footer_logo", "/images/logo-white.png");
  const programs = getList("courses");

  return (
    <footer className="footer">
      <motion.div
        className="container footer-main"
        variants={stag}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: "some" }}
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
            <span className="footer-accreditation"><T k="site.footer.accreditation" d="• GCC Accredited" /></span>
          </div>
        </motion.div>

        {/* CONTACT SECTION */}
        <motion.div className="footer-column" variants={item}>
          <h4><T k="site.footer.contact_heading" d="Get in touch" /></h4>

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
          <h4><T k="site.footer.programs_heading" d="Programs & Courses" /></h4>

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
          <h4><T k="site.footer.software_heading" d="Software Modules" /></h4>

          <div className="footer-modules">
            {software.map((mod) => (
              <span key={mod}>{mod}</span>
            ))}
          </div>

          <h4 className="follow-heading"><T k="site.footer.follow_heading" d="Follow Us" /></h4>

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
              rel="noopener noreferrer"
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
          <T k="site.footer.copyright" d="Copyright © 2026 Zeakus Institution. All rights reserved." />
        </p>

        <div className="footer-bottom-links">
          {FOOTER_LINKS.filter((l) => !isPageHidden(l.page)).map((l) => (
            <Fragment key={l.to}>
              <Link to={l.to}>
                <T k={l.k} d={l.d} />
              </Link>
              <span>•</span>
            </Fragment>
          ))}

          <button
            type="button"
            className="footer-demo"
            onClick={() => openDemo()}
          >
            <T k="site.footer.link_demo" d="Book a Demo" />
          </button>
        </div>
      </motion.div>
    </footer>
  );
}
