import { Reveal, Img, go } from "./shared";
import { CalendarDays } from "lucide-react";
import "../styles/Mentors.css";

const mentors = [
  {
    img: "mentor-1.jpg",
    exp: "14+ Yrs Exp",
    area: "GCC LABOR LAW & HR",
    name: "Dr. Kavitha Menon",
    role: "Head of Human Capital & Cross-Border UAE Mobility.",
    tags: ["UAE WPS", "Gratuity Law"],
  },
  {
    img: "mentor-2.jpg",
    exp: "12+ Yrs Exp",
    area: "PAYROLL & TAXATION",
    name: "Rajesh Nair, FCA",
    role: "Lead Indian & GCC Statutory Payroll & Compliance Consultant.",
    tags: ["PF & TDS", "Tax Audits"],
  },
  {
    img: "mentor-3.jpg",
    exp: "10+ Yrs Exp",
    area: "CORPORATE VAT & AUDIT",
    name: "Mohammed Farhan, CMA",
    role: "Senior Tax & Corporate Accounting Strategist for Gulf Enterprises.",
    tags: ["UAE VAT", "Zoho & Tally"],
  },
  {
    img: "mentor-4.jpg",
    exp: "98% Pass Rate",
    area: "CLINICAL LICENSURE",
    name: "Dr. Sarah Joseph, PharmD",
    role: "Clinical Pharmacy Licensure Director & Prometric Specialist.",
    tags: ["MOH / DHA / HAAD", "Clinical Labs"],
  },
];

export default function Mentors() {
  return (
    <section className="mentors" id="mentors">
      <div className="container mentors-container">

        {/* SECTION HEADER */}

        <Reveal className="m-head">

          <div className="m-heading-content">

            <span className="tag">
              DISTINGUISHED FACULTY &amp; MENTORS
            </span>

            <h2>
              World-Class Mentors.
              <br />
              <span>Real Corporate</span>
              <br />
              <span>Leadership.</span>
            </h2>

            <p>
              Move past textbook-only lecturers. Learn directly from
              practicing corporate directors, senior auditors, and
              clinical heads currently steering industries across
              India and the GCC.
            </p>

          </div>

          <button
            className="btn btn-ghost m-advisory"
            onClick={() => go("contact")}
          >
            <CalendarDays size={16} />
            Book Faculty Advisory
          </button>

        </Reveal>

        {/* MENTOR CARDS */}

        <div className="m-grid">

          {mentors.map((mentor, index) => (

            <Reveal
              key={mentor.name}
              delay={index * 0.1}
              className="mentor"
            >

              <Img
                src={`/images/${mentor.img}`}
                alt={mentor.name}
                className="m-img"
              />

              {/* IMAGE OVERLAY */}

              <div className="mentor-overlay"></div>

              {/* EXPERIENCE BADGE */}

              <span
                className={`m-exp ${index === 3 ? "success" : ""}`}
              >
                {mentor.exp}
              </span>

              {/* MENTOR INFORMATION */}

              <div className="m-info">

                <small className="m-area">
                  {mentor.area}
                </small>

                <h3>{mentor.name}</h3>

                <p>{mentor.role}</p>

                <div className="m-tags">
                  {mentor.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>

              </div>

            </Reveal>

          ))}

        </div>

      </div>
    </section>
  );
}