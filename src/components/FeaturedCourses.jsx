import {
  Star,
  Clock,
  MapPin,
  Wallet,
  Layers,
  Users,
  CalendarDays,
  Award,
  Monitor,
  BadgeCheck,
  CheckCircle2,
  BriefcaseBusiness,
  Network,
} from "lucide-react";

import { Img, Reveal, go } from "./shared";
import "../styles/FeaturedCourses.css";

const courses = [
  {
    img: "hrm.png",
    rating: "4.9",
    reviews: "420+",
    category: "PROFESSIONAL TRAINING IN",
    title: "Human Resource Management (HRM)",
    info: [
      { icon: Clock, text: "3 mos training + 3 mos internship" },
      { icon: MapPin, text: "Offline • Kaloor Campus" },
      { icon: Wallet, text: "Fee on enquiry", bold: true },
    ],
  },
  {
    img: "payroll.jpg",
    rating: "4.9",
    reviews: "380+",
    category: "PROFESSIONAL TRAINING IN",
    title: "Indian & UAE Payroll Management",
    info: [
      { icon: Clock, text: "3 Months Comprehensive" },
      { icon: Monitor, text: "Hybrid (Classroom & Online)" },
      { icon: BadgeCheck, text: "Dual Country Cert.", bold: true },
    ],
  },
  {
    img: "accounting.jpg",
    rating: "4.8",
    reviews: "510+",
    category: "PROFESSIONAL TRAINING IN",
    title: "GCC Accounting & Taxation",
    info: [
      { icon: Clock, text: "3.5 Months Intensive" },
      { icon: Users, text: "Offline & Executive Batches" },
      { icon: BriefcaseBusiness, text: "Tally Prime, Zoho & QuickBooks" },
    ],
  },
  {
    img: "pharmacy.jpg",
    rating: "4.95",
    reviews: "290+",
    category: "PROFESSIONAL TRAINING IN",
    title: "GCC Pharmacy Licensing Preparation",
    info: [
      { icon: Clock, text: "2.5 Months Fast-Track" },
      { icon: Network, text: "Online & Offline Lab Sessions" },
      { icon: Award, text: "98% First-Attempt", bold: true },
    ],
  },
];

const trustItems = [
  "100% Placement Aid",
  "Industry-Expert Faculty",
  "Live Project Work",
  "Global Certifications",
];

export default function FeaturedCourses() {
  return (
    <section className="courses" id="courses">

      <div className="container courses-container">

        {/* SECTION HEADING */}

        <Reveal className="courses-heading">

          <h2>
            Featured <span>Courses</span>
          </h2>

          <p>
            Career-oriented programmes built around practical skills,
            industry internships,
            <br className="desktop-break" />
            and international placement pathways.
          </p>

        </Reveal>

        {/* COURSE CARDS */}

        <div className="course-grid">

          {courses.map((course, index) => (

            <Reveal
              key={course.title}
              delay={index * 0.1}
              className="course"
            >

              {/* COURSE IMAGE */}

              <div className="c-img">

                <Img
                  src={`/images/${course.img}`}
                  alt={course.title}
                />

                <div className="course-image-overlay"></div>

                <div className="rate">
                  <Star size={12} fill="currentColor" />
                  <strong>{course.rating}</strong>
                  <span>({course.reviews})</span>
                </div>

              </div>

              {/* COURSE CONTENT */}

              <div className="c-body">

                <small className="course-category">
                  {course.category}
                </small>

                <h3>{course.title}</h3>

                <ul className="course-info">

                  {course.info.map((item) => {

                    const Icon = item.icon;

                    return (
                      <li
                        key={item.text}
                        className={item.bold ? "info-bold" : ""}
                      >
                        <Icon size={13} strokeWidth={2} />
                        <span>{item.text}</span>
                      </li>
                    );
                  })}

                </ul>

                <button
                  className="course-details-btn"
                  onClick={() => go("contact")}
                >
                  Details
                </button>

              </div>

            </Reveal>

          ))}

        </div>

        {/* TRUST FEATURES */}

        <Reveal className="trust">

          {trustItems.map((item) => (

            <div className="trust-item" key={item}>
              <CheckCircle2
                size={15}
                fill="#009d70"
                color="#009d70"
                stroke="white"
              />
              <span>{item}</span>
            </div>

          ))}

        </Reveal>

      </div>

    </section>
  );
}
