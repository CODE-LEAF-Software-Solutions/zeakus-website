import { Link, useParams } from "react-router-dom";
import { Award, Briefcase, CheckCircle2, Clock, Monitor, Users } from "lucide-react";

import { COURSES, SITE } from "../data/siteData";
import { Reveal } from "../components/shared";
import {
  CTABand,
  FAQ,
  PageHero,
  Section,
  usePageMeta,
} from "../components/ExtraLayout";
import { useLeadModal } from "../components/LeadModal";
import NotFound from "./NotFound";

export default function CourseDetail() {
  const { slug } = useParams();
  const course = COURSES.find((c) => c.slug === slug);
  const { openDemo, openEnquiry } = useLeadModal();

  usePageMeta({
    title: course
      ? `${course.title} in Kochi – ZEAKUS Institution`
      : "Course not found",
    description: course?.short,
    path: `/courses/${slug}`,
    jsonLd: course && {
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.title,
      description: course.overview,
      provider: {
        "@type": "Organization",
        name: SITE.name,
        sameAs: SITE.instagram,
      },
    },
  });

  if (!course) return <NotFound />;

  const others = COURSES.filter((c) => c.slug !== slug);

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: "Courses", to: "/courses" }, { label: course.title }]}
        eyebrow={course.cat.toUpperCase()}
        title={course.title}
        text={course.short}
        image={course.img}
      >
        <button
          type="button"
          className="xp-btn"
          onClick={() => openEnquiry(course.title)}
        >
          Enquire Now
        </button>
        <button
          type="button"
          className="xp-btn ghost"
          onClick={() => openDemo(course.title)}
        >
          Book a Demo
        </button>
      </PageHero>

      <Section>
        <div className="xp-facts">
          <div className="xp-card fact">
            <Clock size={18} />
            <small>Duration</small>
            <b>{course.duration}</b>
          </div>
          <div className="xp-card fact">
            <Monitor size={18} />
            <small>Learning format</small>
            <b>{course.mode}</b>
          </div>
          <div className="xp-card fact">
            <Users size={18} />
            <small>Who is it for</small>
            <b>{course.who}</b>
          </div>
        </div>

        <Reveal className="xp-lead">
          <h2>
            About this <span>course</span>
          </h2>
          <p>{course.overview}</p>
        </Reveal>
      </Section>

      <Section
        tint
        eyebrow="WHAT YOU'LL LEARN"
        title="Learning"
        accent="Objectives"
      >
        <ul className="xp-checks">
          {course.objectives.map((obj) => (
            <li key={obj}>
              <CheckCircle2 size={17} />
              {obj}
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="CURRICULUM" title="Course" accent="Modules">
        <div className="xp-modules">
          {course.syllabus.map(([title, desc], i) => (
            <Reveal key={title} delay={i * 0.05} className="xp-card module">
              <span className="xp-num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tint>
        <div className="xp-two">
          <Reveal className="xp-card pad">
            <Award size={20} />
            <h3>Outcomes</h3>
            <ul className="xp-list">
              {course.outcomes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="xp-card pad" delay={0.08}>
            <Briefcase size={20} />
            <h3>Internship &amp; career support</h3>
            <p>{course.internship}</p>
            <p className="xp-muted">
              Course fees are shared during counselling.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section eyebrow="FAQS" title="Common" accent="Questions">
        <FAQ items={course.faqs} />
      </Section>

      <Section tint eyebrow="EXPLORE MORE" title="Other" accent="Courses">
        <div className="xp-grid3">
          {others.map((item) => (
            <Reveal key={item.slug} className="xp-card pad">
              <span className="xp-tag">{item.cat}</span>
              <h3>{item.title}</h3>
              <p>{item.short}</p>
              <Link className="xp-link" to={`/courses/${item.slug}`}>
                View details →
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <CTABand
        title={`Interested in ${course.title}?`}
        text="Talk to our team or join a free demo class."
      >
        <button
          type="button"
          className="xp-btn"
          onClick={() => openEnquiry(course.title)}
        >
          Enquire Now
        </button>
        <button
          type="button"
          className="xp-btn ghost"
          onClick={() => openDemo(course.title)}
        >
          Book a Demo
        </button>
      </CTABand>
    </div>
  );
}
