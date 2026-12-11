import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  BriefcaseBusiness,
  Clock,
  Search,
  TrendingUp,
} from "lucide-react";

import { Img, Reveal } from "../components/shared";
import { usePageMeta } from "../components/ExtraLayout";
import { getRouteMeta } from "../data/seo";
import { useLeadModal } from "../components/LeadModal";
import { useCms } from "../lib/cms";
import T from "../components/T";
import Vis from "../components/Vis";
import "../styles/pages/GalleryBlogs.css";

const PER_PAGE = 6;
const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function BlogCard({ post, index = 0 }) {
  const { resolveMedia } = useCms();
  const imgSrc = resolveMedia(post.img, "/images/hrm.webp");

  return (
    <Reveal delay={index * 0.06}>
      <article className="gb-blog-card">
        <Link to={`/blogs/${post.slug}`} className="gb-blog-img">
          <Img src={imgSrc} alt={post.title} />
        </Link>
        <div className="gb-blog-body">
          <span className="gb-blog-tag">{post.cat}</span>
          <h3>
            <Link to={`/blogs/${post.slug}`}>{post.title}</Link>
          </h3>
          <p>{post.excerpt}</p>
          <div className="gb-blog-meta">
            <span>{formatDate(post.date)}</span>
            <span>
              <Clock size={12} /> {post.read}
            </span>
          </div>
          <Link className="gb-blog-link" to={`/blogs/${post.slug}`}><T k="blogs.x.read_article" d="Read article" />{" "}<ArrowRight size={14} />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}

export default function Blogs() {
  const { openEnquiry } = useLeadModal();
  const { getList, getSlot, getText } = useCms();
  const BLOGS = getList("blogs");
  const heroSlot = getSlot("blogs.hero_image", "/images/about-labs.webp", {
    eyebrow: "KNOWLEDGE CENTRE",
    title: "Industry Roadmaps & Insights",
  });
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("__all__");
  const [page, setPage] = useState(1);

  usePageMeta(getRouteMeta("/blogs"));

  const allLabel = getText("blogs.x.filter_all", "All");
  const categories = [
    { value: "__all__", label: allLabel },
    ...[...new Set(BLOGS.map((b) => b.cat))].map((c) => ({
      value: c,
      label: c,
    })),
  ];
  const filtered = useMemo(
    () =>
      BLOGS.filter(
        (b) =>
          (cat === "__all__" || b.cat === cat) &&
          (b.title + b.excerpt).toLowerCase().includes(query.toLowerCase())
      ),
    [BLOGS, query, cat]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="gb-page">
      {/* HERO SECTION */}
      <Vis page="blogs" id="hero">
<section className="gb-hero">
        <div className="gb-hero-glow gb-glow-one" />
        <div className="gb-hero-glow gb-glow-two" />

        <div className="gb-container gb-hero-grid">
          <div className="gb-hero-copy">
            <h1><T k="blogs.x.blog" d="Blog &" />{" "}<span><T k="blogs.x.articles" d="Articles" /></span>
            </h1>

            <p>
              <T
                k="blogs.hero.desc"
                d="Career guidance, statutory updates, and practical insights for HR, payroll, GCC accounting, and pharmacy licensing learners across India and the Gulf."
              />
            </p>

            <div className="gb-highlights">
              <div>
                <BookOpen />
                <span><T k="blogs.x.career_guides" d="Career Guides" /></span>
              </div>
              <i />
              <div>
                <TrendingUp />
                <span><T k="blogs.x.gcc_compliance" d="GCC Compliance" /></span>
              </div>
              <i />
              <div>
                <BriefcaseBusiness />
                <span><T k="blogs.x.payroll_hr" d="Payroll & HR" /></span>
              </div>
              <i />
              <div>
                <Award />
                <span><T k="blogs.x.exam_strategies" d="Exam Strategies" /></span>
              </div>
            </div>

            <div className="gb-hero-buttons">
              <button
                type="button"
                className="gb-btn-primary zbtn zbtn-blue"
                onClick={() => openEnquiry()}
              ><T k="blogs.x.enquire_now" d="Enquire Now" /></button>

              <Link className="gb-btn-outline" to="/courses"><T k="blogs.x.explore_courses" d="Explore Courses" /></Link>
            </div>
          </div>

          <div className="gb-hero-image-card">
            <img
              src={heroSlot.src}
              alt="Practical ERP and career guidance resources at ZEAKUS"
            />
            <div className="gb-hero-image-caption">
              <div>
                <span>{heroSlot.eyebrow}</span>
                <strong>{heroSlot.title}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
</Vis>

      {/* FILTER & ARTICLES GRID */}
      <Vis page="blogs" id="list">
<section className="gb-list-section">
        <div className="gb-container">
          <div className="gb-toolbar">
            <div className="gb-filters" role="tablist">
              {categories.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={c.value === cat ? "active" : ""}
                  onClick={() => {
                    setCat(c.value);
                    setPage(1);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <label className="gb-search">
              <Search size={15} />
              <input
                type="search"
                placeholder={getText("blogs.x.search_articles", "Search articles...")}
                aria-label="Search articles"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </label>
          </div>

          {paged.length ? (
            <div className="gb-blog-grid">
              {paged.map((b, i) => (
                <BlogCard key={b.slug} post={b} index={i} />
              ))}
            </div>
          ) : (
            <p className="xp-empty"><T k="blogs.x.no_articles_match_your_search" d="No articles match your search." /></p>
          )}

          {totalPages > 1 && (
            <div className="xp-pager">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className={page === i + 1 ? "on" : ""}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
</Vis>
    </div>
  );
}
