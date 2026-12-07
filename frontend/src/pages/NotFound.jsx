import { Link } from "react-router-dom";
import { PageHero, usePageMeta } from "../components/ExtraLayout";
import { NOT_FOUND_META } from "../data/seo";
import T from "../components/T";

export default function NotFound() {
  usePageMeta(NOT_FOUND_META);

  return (
    <div className="xp-page">
      <PageHero
        eyebrow="404"
        title={<T k="notfound.page" d="Page" />}
        accent={<T k="notfound.not_found" d="not found" />}
        text={<T k="notfound.the_page_you_are_looking" d="The page you are looking for may have moved or no longer exists." />}
      >
        <Link className="xp-btn" to="/"><T k="notfound.back_to_home" d="Back to Home" /></Link>
        <Link className="xp-btn ghost" to="/courses"><T k="notfound.explore_courses" d="Explore Courses" /></Link>
      </PageHero>
    </div>
  );
}
