import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Facebook, Linkedin, MessageCircle, Share2 } from "lucide-react";

import { BLOGS, SITE } from "../data/siteData";
import { Img } from "../components/shared";
import { PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { BlogCard } from "./Blogs";
import NotFound from "./NotFound";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function BlogDetail() {
  const { slug } = useParams();
  const post = BLOGS.find((b) => b.slug === slug);
  const url = `https://zeakusinstitution.com/blogs/${slug}`;

  usePageMeta({
    title: post ? `${post.title} – ZEAKUS Institution` : "Article not found",
    description: post?.excerpt,
    path: `/blogs/${slug}`,
    jsonLd: post && {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      datePublished: post.date,
      description: post.excerpt,
      author: { "@type": "Organization", name: SITE.name },
      mainEntityOfPage: url,
    },
  });

  if (!post) return <NotFound />;

  const related = BLOGS.filter((b) => b.slug !== slug).slice(0, 3);
  const enc = encodeURIComponent;

  return (
    <div className="xp-page">
      <PageHero
        crumbs={[{ label: "Blog", to: "/blogs" }, { label: post.title }]}
        eyebrow={post.cat.toUpperCase()}
        title={post.title}
      >
        <span className="xp-meta-line">
          By {SITE.name} · {formatDate(post.date)} · <Clock size={13} />{" "}
          {post.read}
        </span>
      </PageHero>

      <Section>
        <article className="xp-article">
          <div className="xp-article-img">
            <Img src={post.img} alt={post.title} />
          </div>
          {post.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="xp-share">
            <Share2 size={15} /> Share
            <a
              href={`https://wa.me/?text=${enc(`${post.title} ${url}`)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on WhatsApp"
            >
              <MessageCircle size={15} />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on Facebook"
            >
              <Facebook size={15} />
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Share on LinkedIn"
            >
              <Linkedin size={15} />
            </a>
          </div>
          <Link className="xp-link" to="/blogs">
            <ArrowLeft size={14} /> All articles
          </Link>
        </article>
      </Section>

      <Section tint eyebrow="KEEP READING" title="Related" accent="Articles">
        <div className="xp-grid3">
          {related.map((b, i) => (
            <BlogCard key={b.slug} post={b} index={i} />
          ))}
        </div>
      </Section>
    </div>
  );
}
