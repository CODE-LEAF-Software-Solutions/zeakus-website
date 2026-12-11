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
import Carousel from "./Carousel";
import { useLeadModal } from "./LeadModal";
import { useCms } from "../lib/cms";
import T from "./T";
import "../styles/FeaturedCourses.css";

const iconsList = [
  [Clock, MapPin, Wallet],
  [Clock, Monitor, BadgeCheck],
  [Clock, Users, BriefcaseBusiness],
  [Clock, Network, Award],
];

const trustItems = [
  <T k="home.featured.trust1" d="100% Placement Aid" />,
  <T k="home.featured.trust2" d="Industry-Expert Faculty" />,
  <T k="home.featured.trust3" d="Live Project Work" />,
  <T k="home.featured.trust4" d="Global Certifications" />,
];

export default function FeaturedCourses() {
  const { openDemo, openEnquiry } = useLeadModal();
  const { getList, resolveMedia } = useCms();
  // Every published course (same list as the Courses page) in a scrolling row.
  const courses = getList("courses");

  return (
    <section className="courses" id="courses">
      <div className="container courses-container">
        <Reveal className="courses-heading">
          <h2>
            <T k="home.courses.title" d="Featured Courses" />
          </h2>

          <p>
            <T
              k="home.courses.sub"
              d="Career-oriented programmes built around practical skills, industry internships, and international placement pathways."
            />
          </p>
        </Reveal>

        <Carousel label="courses" trackClassName="home-course-track">
          {courses.map((course, index) => {
            const ic = iconsList[index % iconsList.length];
            const infoRows = [
              { icon: ic[0], text: course.cardDuration || course.duration },
              { icon: ic[1], text: course.cardMode || course.mode },
              {
                icon: ic[2],
                text: course.cardCertificate || <T k="home.featured.career_support" d="Career Support Included" />,
                bold: true,
              },
            ];
            const imageSrc = resolveMedia(
              course.homeImg || course.img,
              `/images/${course.img}`
            );

            return (
              <div key={course.slug || course.title} className="course">
                <div className="c-img">
                  <Img src={imageSrc} alt={course.title} />

                  <div className="course-image-overlay"></div>

                  <div className="rate">
                    <Star size={12} fill="currentColor" />
                    <strong>{course.rating || "4.9"}</strong>
                    <span>({course.reviews || "250+"})</span>
                  </div>
                </div>

                <div className="c-body">
                  <small className="course-category"><T k="home.featured.professional_training_in" d="PROFESSIONAL TRAINING IN" /></small>

                  <h3>{course.title}</h3>

                  <ul className="course-info">
                    {infoRows.map((item, rowIndex) => {
                      const Icon = item.icon;
                      return (
                        <li
                          key={rowIndex}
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
                  ><T k="home.featured.details" d="Details" /></Link>

                  <button
                    type="button"
                    className="course-demo-link zbtn zbtn-primary zbtn-sm"
                    onClick={() => openEnquiry(course.title)}
                  ><T k="home.featured.book_now" d="Book Now" /></button>
                </div>
              </div>
            );
          })}
        </Carousel>

        <Reveal className="trust">
          {trustItems.map((item, trustIndex) => (
            <div className="trust-item" key={trustIndex}>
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
