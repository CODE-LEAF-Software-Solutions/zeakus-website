import { Link } from "react-router-dom";
import { PageHero, usePageMeta } from "../components/ExtraLayout";
import { NOT_FOUND_META } from "../data/seo";

export default function NotFound() {
  usePageMeta(NOT_FOUND_META);

  return (
    <div className="xp-page">
      <PageHero
        eyebrow="404"
        title="Page"
        accent="not found"
        text="The page you are looking for may have moved or no longer exists."
      >
        <Link className="xp-btn" to="/">
          Back to Home
        </Link>
        <Link className="xp-btn ghost" to="/courses">
          Explore Courses
        </Link>
      </PageHero>
    </div>
  );
}
