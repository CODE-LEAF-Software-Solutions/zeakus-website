import { Link, useParams } from "react-router-dom";
import { Award, Briefcase, CheckCircle2, Clock, Monitor, Users } from "lucide-react";

import { useCms } from "../lib/cms";
import { Reveal } from "../components/shared";
import {
  CTABand,
  FAQ,
  PageHero,
  Section,
  usePageMeta,
} from "../components/ExtraLayout";
import { useLeadModal } from "../components/LeadModal";
import { getRouteMeta, NOT_FOUND_META, SITE_ORIGIN, absoluteUrl } from "../data/seo";
import NotFound from "./NotFound";
import T from "../components/T";
import Vis from "../components/Vis";

export default function CourseDetail() {
  const { slug } = useParams();
  const { getList, resolveMedia, siteInfo, getText, isSectionHidden } = useCms();
  const cmsCourses = getList("courses");
  const course = cmsCourses.find((c) => c.slug === slug);
  const { openDemo, openEnquiry } = useLeadModal();
  const courseImg = course ? resolveMedia(course.img, "/images/course-hrm.webp") : "";

  const courseUrl = absoluteUrl(`/courses/${slug}`);
  const benefits = Array.isArray(course?.benefits) ? course.benefits : [];

  usePageMeta(
    course
      ? getRouteMeta(`/courses/${slug}`) || {
          title: `${course.title} Course in Kochi – ZEAKUS Institution`,
          description: course.short || course.cardDescription,
          path: `/courses/${slug}`,
          image: course.img || course.cardImage,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Course",
              name: course.title,
              description: course.overview || course.short,
              url: courseUrl,
              provider: {
                "@type": "EducationalOrganization",
                name: siteInfo.name,
                url: `${SITE_ORIGIN}/`,
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
                { "@type": "ListItem", position: 2, name: "Courses", item: absoluteUrl("/courses") },
                { "@type": "ListItem", position: 3, name: course.title, item: courseUrl },
              ],
            },
          ],
        }
      : NOT_FOUND_META
  );

  if (!course) return <NotFound />;

  const others = cmsCourses.filter((c) => c.slug !== slug);
  const hideOutcomes = isSectionHidden("coursedetail", "outcomes");
  const hideBenefits = isSectionHidden("coursedetail", "benefits");

  return (
    <div className="xp-page">
      <Vis page="coursedetail" id="hero">
        <PageHero
          crumbs={[{ label: <T k="coursedetail.crumb" d="Courses" />, to: "/courses" }, { label: course.title }]}
          eyebrow={course.cat.toUpperCase()}
          title={course.title}
          text={course.short}
          image={courseImg}
          imageAlt={`${course.title} training at ZEAKUS Institution, Kochi`}
        >
          <button
            type="button"
            className="xp-btn"
            onClick={() => openEnquiry(course.title)}
          ><T k="coursedetail.enquire_now" d="Enquire Now" /></button>
          <button
            type="button"
            className="xp-btn ghost"
            onClick={() => openDemo(course.title)}
          ><T k="coursedetail.book_a_demo" d="Book a Demo" /></button>
        </PageHero>
      </Vis>

      <Vis page="coursedetail" id="overview">
        <Section>
          <div className="xp-facts">
            <div className="xp-card fact">
              <Clock size={18} />
              <small><T k="coursedetail.duration" d="Duration" /></small>
              <b>{course.duration}</b>
            </div>
            <div className="xp-card fact">
              <Monitor size={18} />
              <small><T k="coursedetail.learning_format" d="Learning format" /></small>
              <b>{course.mode}</b>
            </div>
            <div className="xp-card fact">
              <Users size={18} />
              <small><T k="coursedetail.who_is_it_for" d="Who is it for" /></small>
              <b>{course.who}</b>
            </div>
          </div>

          <Reveal className="xp-lead">
            <h2><T k="coursedetail.about_this" d="About this" />{" "}<span><T k="coursedetail.course" d="course" /></span>
            </h2>
            <p>{course.overview}</p>
          </Reveal>
        </Section>
      </Vis>

      <Vis page="coursedetail" id="objectives">
        <Section
          tint
          eyebrow={<T k="coursedetail.what_you_ll_learn" d="WHAT YOU'LL LEARN" />}
          title={<T k="coursedetail.learning" d="Learning" />}
          accent={<T k="coursedetail.objectives" d="Objectives" />}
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
      </Vis>

      <Vis page="coursedetail" id="modules">
        <Section eyebrow={<T k="coursedetail.curriculum" d="CURRICULUM" />} title={<T k="coursedetail.course_2" d="Course" />} accent={<T k="coursedetail.modules" d="Modules" />}>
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
      </Vis>

      {!(hideOutcomes && hideBenefits) && (
        <Section tint>
          <div className="xp-two">
            <Vis page="coursedetail" id="outcomes">
              <Reveal className="xp-card pad">
                <Award size={20} />
                <h3><T k="coursedetail.outcomes" d="Outcomes" /></h3>
                <ul className="xp-list">
                  {course.outcomes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Reveal>
            </Vis>

            <Vis page="coursedetail" id="benefits">
              <Reveal className="xp-card pad" delay={0.08}>
                <Briefcase size={20} />
                <h3><T k="coursedetail.course_benefits" d="Course Benefits" /></h3>
                <ul className="xp-list">
                  {benefits.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="xp-muted"><T k="coursedetail.course_fees_are_shared_during" d="Course fees are shared during counselling." /></p>
              </Reveal>
            </Vis>
          </div>
        </Section>
      )}

      <Vis page="coursedetail" id="faqs">
        <Section eyebrow={<T k="coursedetail.faqs" d="FAQS" />} title={<T k="coursedetail.common" d="Common" />} accent={<T k="coursedetail.questions" d="Questions" />}>
          <FAQ items={course.faqs} />
        </Section>
      </Vis>

      <Vis page="coursedetail" id="explore">
        <Section tint eyebrow={<T k="coursedetail.explore_more" d="EXPLORE MORE" />} title={<T k="coursedetail.other" d="Other" />} accent={<T k="coursedetail.courses" d="Courses" />}>
          <div className="xp-grid3">
            {others.map((item) => (
              <Reveal key={item.slug} className="xp-card pad">
                <span className="xp-tag">{item.cat}</span>
                <h3>{item.title}</h3>
                <p>{item.short}</p>
                <Link className="xp-link" to={`/courses/${item.slug}`}><T k="coursedetail.view_details" d="View details →" /></Link>
              </Reveal>
            ))}
          </div>
        </Section>
      </Vis>

      <Vis page="coursedetail" id="cta">
        <CTABand
          title={`${getText("coursedetail.interested_prefix", "Interested in")} ${course.title}?`}
          text={<T k="coursedetail.talk_to_our_team_or" d="Talk to our team or join a free demo class." />}
        >
          <button
            type="button"
            className="xp-btn"
            onClick={() => openEnquiry(course.title)}
          ><T k="coursedetail.enquire_now" d="Enquire Now" /></button>
          <button
            type="button"
            className="xp-btn ghost"
            onClick={() => openDemo(course.title)}
          ><T k="coursedetail.book_a_demo" d="Book a Demo" /></button>
        </CTABand>
      </Vis>
    </div>
  );
}
