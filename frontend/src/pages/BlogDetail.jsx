import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Facebook, Linkedin, Share2 } from "lucide-react";
import WhatsAppIcon from "../components/WhatsAppIcon";

import { Img } from "../components/shared";
import { PageHero, Section, usePageMeta } from "../components/ExtraLayout";
import { BlogCard } from "./Blogs";
import { useCms } from "../lib/cms";
import { getRouteMeta, NOT_FOUND_META, SITE_ORIGIN, absoluteUrl } from "../data/seo";
import NotFound from "./NotFound";
import T from "../components/T";
import Vis from "../components/Vis";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function BlogDetail() {
  const { slug } = useParams();
  const { getList, resolveMedia, siteInfo } = useCms();
  const BLOGS = getList("blogs");
  const post = BLOGS.find((b) => b.slug === slug);
  const url = absoluteUrl(`/blogs/${slug}`);

  usePageMeta(
    post
      ? getRouteMeta(`/blogs/${slug}`) || {
          title: `${post.title} – ZEAKUS Institution`,
          description: post.excerpt,
          path: `/blogs/${slug}`,
          image: post.img,
          type: "article",
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Article",
              headline: post.title,
              datePublished: post.date,
              dateModified: post.date,
              description: post.excerpt,
              image: post.img ? absoluteUrl(post.img) : undefined,
              author: { "@type": "Organization", name: siteInfo.name },
              publisher: {
                "@type": "Organization",
                name: siteInfo.name,
                logo: { "@type": "ImageObject", url: absoluteUrl("/images/logo.png") },
              },
              mainEntityOfPage: url,
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_ORIGIN}/` },
                { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blogs") },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ],
        }
      : NOT_FOUND_META
  );

  if (!post) return <NotFound />;

  const related = BLOGS.filter((b) => b.slug !== slug).slice(0, 3);
  const enc = encodeURIComponent;
  const paragraphs = Array.isArray(post.body)
    ? post.body
    : String(post.body || "").split(/\r?\n\s*\r?\n/).filter(Boolean);
  const postImg = resolveMedia(post.img, "/images/hrm.webp");

  return (
    <div className="xp-page">
      <Vis page="blogdetail" id="hero">
        <PageHero
          crumbs={[{ label: <T k="blogdetail.crumb" d="Blog" />, to: "/blogs" }, { label: post.title }]}
          eyebrow={post.cat.toUpperCase()}
          title={post.title}
        >
          <span className="xp-meta-line"><T k="blogdetail.by" d="By" />{" "}{siteInfo.name} · {formatDate(post.date)} · <Clock size={13} />{" "}
            {post.read}
          </span>
        </PageHero>
      </Vis>

      <Vis page="blogdetail" id="content">
        <Section>
          <article className="xp-article">
            <div className="xp-article-img">
              <Img src={postImg} alt={post.title} />
            </div>
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="xp-share">
              <Share2 size={15} />{" "}<T k="blogdetail.share" d="Share" /><a
                href={`https://wa.me/?text=${enc(`${post.title} ${url}`)}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on WhatsApp"
              >
                <WhatsAppIcon size={15} />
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
              <ArrowLeft size={14} />{" "}<T k="blogdetail.all_articles" d="All articles" /></Link>
          </article>
        </Section>
      </Vis>

      <Vis page="blogdetail" id="related">
        <Section tint eyebrow={<T k="blogdetail.keep_reading" d="KEEP READING" />} title={<T k="blogdetail.related" d="Related" />} accent={<T k="blogdetail.articles" d="Articles" />}>
          <div className="xp-grid3">
            {related.map((b, i) => (
              <BlogCard key={b.slug} post={b} index={i} />
            ))}
          </div>
        </Section>
      </Vis>
    </div>
  );
}
