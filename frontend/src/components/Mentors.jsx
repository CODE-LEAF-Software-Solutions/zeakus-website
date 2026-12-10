import { Reveal, Img, go } from "./shared";
import Carousel from "./Carousel";
import { CalendarDays } from "lucide-react";
import { useCms } from "../lib/cms";
import T from "./T";
import "../styles/Mentors.css";

export default function Mentors() {
  const { getList, resolveMedia } = useCms();
  const mentors = getList("mentors");

  return (
    <section className="mentors" id="mentors">
      <div className="container mentors-container">
        {/* SECTION HEADER */}

        <Reveal className="m-head">
          <div className="m-heading-content">
            <span className="tag">
              <T k="home.mentors.tag" d="DISTINGUISHED FACULTY & MENTORS" />
            </span>

            <h2>
              <T
                k="home.mentors.heading"
                d={"World-Class Mentors.\nReal Corporate\nLeadership."}
                lines
              />
            </h2>

            <p>
              <T
                k="home.mentors.sub"
                d="Move past textbook-only lecturers. Learn directly from practicing corporate directors, senior auditors, and clinical heads currently steering industries across India and the GCC."
              />
            </p>
          </div>

          <button
            className="btn btn-ghost m-advisory"
            onClick={() => go("contact")}
          >
            <CalendarDays size={16} />
            <T k="home.mentors.cta" d="Book Faculty Advisory" />
          </button>
        </Reveal>

        {/* MENTOR CARDS */}

        <Carousel label="faculty members" trackClassName="mentor-track" autoplay={4500}>
          {mentors.map((mentor) => {
            const rawImg = mentor.img?.startsWith("idb:") || mentor.img?.startsWith("/") || mentor.img?.startsWith("http")
              ? mentor.img
              : `/images/${mentor.img}`;
            const imgSrc = resolveMedia(rawImg, "/images/mentor-1.webp");
            const tags = Array.isArray(mentor.tags)
              ? mentor.tags
              : String(mentor.tags || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);

            return (
              <div key={mentor.id || mentor.name} className="mentor">
                <Img src={imgSrc} alt={mentor.name} className="m-img" />

                <div className="mentor-overlay"></div>

                {String(mentor.exp || "").trim() && (
                  <span className="m-exp">{mentor.exp}</span>
                )}

                <div className="m-info">
                  <small className="m-area">{mentor.area}</small>

                  <h3>{mentor.name}</h3>

                  <p>{mentor.role}</p>

                  {tags.length > 0 && (
                    <div className="m-tags">
                      {tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}