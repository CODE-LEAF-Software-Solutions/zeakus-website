import {
  CheckCircle2,
  MapPin,
  Users,
  Award,
  ArrowRight,
  CalendarCheck,
  GraduationCap,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";

import { Link } from "react-router-dom";
import { Reveal, CountUp, go } from "./shared";
import { useCms, useSlotImage } from "../lib/cms";
import T from "./T";
import "../styles/CareerJourney.css";

const perks = [
  {
    icon: CheckCircle2,
    title: <T k="home.journey.perk1" d="Practical Workplace Skills" />,
  },
  {
    icon: MapPin,
    title: <T k="home.journey.perk2" d="Kaloor, Kochi Campus" />,
  },
  {
    icon: Users,
    title: <T k="home.journey.perk3" d="1-on-1 Placement Support" />,
  },
  {
    icon: Award,
    title: <T k="home.journey.perk4" d="Accredited Credentials" />,
  },
];

export default function CareerJourney() {
  const { getText } = useCms();
  const campusPhoto = useSlotImage("home.career_classroom", "/images/classroom.webp");

  return (
    <section className="career" id="about">
      <div className="container career-grid">

        {/* LEFT CONTENT */}

        <Reveal className="career-copy">

          <span className="career-tag">
            <T k="home.career.tag" d="Welcome to Zeakus Institution" />
          </span>

          <h2>
            <T
              k="home.career.heading"
              d={"Your Career\nJourney Starts Here"}
              lines
            />
          </h2>

          <p className="career-description">
            <T
              k="home.career.desc"
              d="ZEAKUS INSTITUTION is a professional training institution in Kaloor, Kochi, offering practical, career-focused courses designed around real workplace skills, with career guidance, internships and placement assistance where applicable."
            />
          </p>

          {/* INFORMATION BOXES */}

          <div className="perks">
            {perks.map((item, perkIndex) => {
              const Icon = item.icon;

              return (
                <div className="perk-item" key={perkIndex}>
                  <Icon size={15} strokeWidth={2.8} />
                  <span>{item.title}</span>
                </div>
              );
            })}
          </div>

          {/* ACTION BUTTONS */}

          <div className="career-actions">

            <button
              className="career-btn career-btn-primary"
              onClick={() => go("courses")}
            >
              <T k="home.career.btn_learn" d="Learn More" />
              <ArrowRight size={15} />
            </button>

            <button
              className="career-btn career-btn-secondary"
              onClick={() => go("contact")}
            >
              <CalendarCheck size={15} />
              <T k="home.career.btn_visit" d="Schedule Campus Visit" />
            </button>

          </div>

        </Reveal>

        {/* RIGHT IMAGE CARD */}

        <Reveal delay={0.15} className="career-media">

          <div className="career-image-wrapper">

            <img
              src={campusPhoto}
              alt="Students attending a professional training session at Kaloor campus"
              className="career-photo"
            />

            {/* IMAGE LOCATION BADGE */}

            <div className="campus-location">
              <MapPin size={13} fill="#e02e36" color="#e02e36" />
              <span><T k="home.journey.kaloor_kochi_campus" d="Kaloor, Kochi Campus" /></span>
            </div>

            {/* ADMISSIONS BADGE */}

            <div className="badge-open">
              <span className="open-dot"></span><T k="home.journey.admissions_open" d="Admissions Open" /></div>

          </div>

          {/* IMAGE BOTTOM BAR */}

          <div className="cm-bar">

            <div className="cm-accreditation">
              <ShieldCheck size={15} />
              <span><T k="home.journey.kerala_professional_training_accredi" d="Kerala Professional Training Accreditation" /></span>
            </div>

            <Link to="/gallery" className="gallery-link"><T k="home.journey.view_gallery" d="View Gallery" /><ExternalLink size={12} />
            </Link>

          </div>

        </Reveal>

      </div>

      {/* STATISTICS */}

      <Reveal className="container career-stats">

        <div className="stat-item">
          <strong className="stat-number">
            <CountUp value={getText("home.journey.stat1_value", "94%")} />
          </strong>

          <div className="stat-description">
            <span><T k="home.journey.graduate_placement" d="Graduate placement &" /></span>
            <b><T k="home.journey.tech_internship_benchmark" d="Tech internship benchmark" /></b>
          </div>
        </div>

        <div className="stat-divider"></div>

        <div className="stat-item">
          <strong className="stat-number stat-dark">
            <T k="home.journey.stat2_value" d="4:1" />
          </strong>

          <div className="stat-description">
            <span><T k="home.journey.student_to_instructor" d="Student to instructor" /></span>
            <b><T k="home.journey.lab_workshop_ratio" d="Lab workshop ratio" /></b>
          </div>
        </div>

      </Reveal>
    </section>
  );
}