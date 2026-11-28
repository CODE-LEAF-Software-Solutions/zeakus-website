import { Link } from "react-router-dom";
import {
  Star,
  Clock,
  MapPin,
  Wallet,
  Users,
  Award,
  Monitor,
  BadgeCheck,
  CheckCircle2,
  BriefcaseBusiness,
  Network,
} from "lucide-react";

import { Img, Reveal } from "./shared";
import { useLeadModal } from "./LeadModal";
import "../styles/FeaturedCourses.css";

const courses = [
  {
    slug: "hr-management",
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
    slug: "indian-uae-payroll-management",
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
    slug: "gcc-accounting",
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
    slug: "gcc-pharmacy-licensing",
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
  const { openDemo } = useLeadModal();

  return (
    <section className="courses" id="courses">
      <div className="container courses-container">
        <Reveal className="courses-heading">
          <h2>
            Featured <span>Courses</span>
          </h2>

          <p>
            Career-oriented programmes built around practical skills, industry
            internships,
            <br className="desktop-break" />
            and international placement pathways.
          </p>
        </Reveal>

        <div className="course-grid">
          {courses.map((course, index) => (
            <Reveal key={course.title} delay={index * 0.1} className="course">
              <div className="c-img">
                <Img src={`/images/${course.img}`} alt={course.title} />

                <div className="course-image-overlay"></div>

                <div className="rate">
                  <Star size={12} fill="currentColor" />
                  <strong>{course.rating}</strong>
                  <span>({course.reviews})</span>
                </div>
              </div>

              <div className="c-body">
                <small className="course-category">{course.category}</small>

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

                <Link
                  className="course-details-btn"
                  to={`/courses/${course.slug}`}
                >
                  Details
                </Link>

                <button
                  type="button"
                  className="course-demo-link"
                  onClick={() => openDemo(course.title)}
                >
                  Book a Demo
                </button>
              </div>
            </Reveal>
          ))}
        </div>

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
