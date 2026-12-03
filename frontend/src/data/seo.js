// Single source of truth for SEO. Used by the React app (usePageMeta) AND by
// scripts/postbuild-seo.mjs (static head tags, sitemap.xml, robots.txt).
// Keep this file free of JSX / browser-only APIs so Node can import it.
import { SITE, COURSES, BLOGS, POLICIES } from "./siteData.js";

const nodeEnv = (k) => (typeof process !== "undefined" ? process.env?.[k] : undefined);

// Set VITE_SITE_URL in Vercel (e.g. https://www.zeakusinstitution.com). Used for
// canonical URLs, Open Graph URLs, sitemap.xml and robots.txt.
export const SITE_ORIGIN = (
  import.meta.env?.VITE_SITE_URL ||
  nodeEnv("VITE_SITE_URL") ||
  "https://www.zeakusinstitution.com"
).replace(/\/$/, "");

export const BRAND = "ZEAKUS Institution";
export const DEFAULT_OG_IMAGE = "/og-image.png";

// Flip to true once legal wording on Privacy, Terms, and Refund policies is approved.
export const POLICIES_APPROVED = false;

const abs = (p) => (/^https?:\/\//.test(p) ? p : SITE_ORIGIN + p);

export const STATIC_PAGES = {
  "/": {
    title: "ZEAKUS Institution Kochi | HRM, Payroll, GCC Accounting & Pharmacy",
    description:
      "Career-focused training in HR management, Indian & UAE payroll, GCC accounting and GCC pharmacy licensing at ZEAKUS Institution, Kaloor, Kochi. Book a free demo class.",
    priority: "1.0",
    changefreq: "weekly",
  },
  "/about": {
    title: "About ZEAKUS Institution – Practical Career Training in Kochi",
    description:
      "Learn about ZEAKUS Institution in Kaloor, Kochi: our approach to practical training, mentors, and career support for HR, payroll, accounting and pharmacy licensing aspirants.",
    priority: "0.7",
    changefreq: "monthly",
  },
  "/courses": {
    title: "Courses in Kochi – HRM, Payroll, GCC Accounting, Pharmacy Licensing | ZEAKUS",
    description:
      "Explore professional courses at ZEAKUS Institution, Kochi: Human Resource Management, Indian & UAE Payroll, GCC Accounting and GCC Pharmacy Licensing.",
    priority: "0.9",
    changefreq: "weekly",
  },
  "/placements": {
    title: "Placements & Career Support – ZEAKUS Institution Kochi",
    description:
      "Placement assistance, career guidance and hiring partner support for ZEAKUS Institution students in HR, payroll, accounting and pharmacy licensing.",
    priority: "0.7",
    changefreq: "monthly",
  },
  "/gallery": {
    title: "Gallery – ZEAKUS Institution",
    description:
      "Classroom sessions, practical training and moments from ZEAKUS INSTITUTION, Kochi.",
    priority: "0.4",
    changefreq: "monthly",
  },
  "/blogs": {
    title: "Blog & Knowledge Centre – ZEAKUS Institution",
    description:
      "Career guidance and practical insights on HR, payroll, GCC accounting and pharmacy licensing.",
    priority: "0.6",
    changefreq: "weekly",
  },
  "/hire": {
    title: "Hire Our Graduates – ZEAKUS Talent Connect",
    description:
      "Hire trained HR, payroll, accounting and pharmacy-licensing candidates from ZEAKUS Institution, Kochi.",
    priority: "0.5",
    changefreq: "monthly",
  },
  "/careers": {
    title: "Careers at ZEAKUS Institution",
    description:
      "Explore career opportunities and ways to join the ZEAKUS Institution team in Kochi.",
    priority: "0.4",
    changefreq: "monthly",
  },
  "/contact": {
    title: "Contact ZEAKUS Institution – Kaloor, Kochi | Book a Free Demo",
    description:
      "Visit, call or WhatsApp ZEAKUS Institution at Jawaharlal Nehru Stadium, Kaloor, Kochi. Book a free demo class or send an admissions enquiry.",
    priority: "0.8",
    changefreq: "monthly",
  },
};

const orgJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "@id": SITE_ORIGIN + "/#organization",
  name: SITE.name,
  url: SITE_ORIGIN + "/",
  logo: abs("/images/logo.png"),
  image: abs(DEFAULT_OG_IMAGE),
  telephone: SITE.phone1,
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "No. 39, Jawaharlal Nehru Stadium, Kaloor",
    addressLocality: "Kochi",
    addressRegion: "Kerala",
    postalCode: "682017",
    addressCountry: "IN",
  },
  sameAs: [SITE.instagram, SITE.facebook].filter(Boolean),
});

const websiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": SITE_ORIGIN + "/#website",
  name: BRAND,
  url: SITE_ORIGIN + "/",
  publisher: { "@id": SITE_ORIGIN + "/#organization" },
  inLanguage: "en-IN",
});

const crumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: abs(path),
  })),
});

/** Meta for any route path. Returns null for unknown paths. */
export function getRouteMeta(path) {
  const clean = path.length > 1 ? path.replace(/\/$/, "") : path;

  if (STATIC_PAGES[clean]) {
    const p = STATIC_PAGES[clean];
    const ld = clean === "/" ? [orgJsonLd(), websiteJsonLd()] : [];
    if (clean !== "/") ld.push(crumbs([["Home", "/"], [p.title.split(" – ")[0].split(" |")[0], clean]]));
    return { ...p, path: clean, jsonLd: ld };
  }

  const COURSE_SEO_OVERRIDES = {
    "hr-management": {
      title: "HR Management Course in Kochi (with Internship) – ZEAKUS Institution",
      description:
        "Practical HR Management course in Kochi covering recruitment, payroll, labour law & HR analytics, with optional 1-month HR internship. Online & offline classes.",
    },
    "indian-uae-payroll-management": {
      title: "Indian & UAE Payroll Management Course in Kochi – ZEAKUS Institution",
      description:
        "Hands-on Indian & UAE Payroll Management course in Kochi covering PF, ESI, TDS, UAE WPS, gratuity and statutory compliance for India & GCC careers.",
    },
    "gcc-accounting": {
      title: "GCC Accounting Course in Kerala – ZEAKUS Institution",
      description:
        "Practical GCC Accounting course in Kerala focused on Gulf VAT, bookkeeping, financial reporting & office workflows for India and GCC finance roles.",
    },
    "gcc-pharmacy-licensing": {
      title: "GCC Pharmacy Licensing Preparation Course in Kerala – ZEAKUS",
      description:
        "Structured GCC Pharmacy Licensing exam preparation in Kochi & online with subject-wise classes, exam strategy and mock assessments for pharmacy graduates.",
    },
  };

  const course = COURSES.find((c) => `/courses/${c.slug}` === clean);
  if (course) {
    const seoOverride = COURSE_SEO_OVERRIDES[course.slug];
    const validFaqs = (course.faqs || []).filter(
      ([q, a]) => q && a && !/to be confirmed/i.test(a)
    );
    const jsonLd = [
      {
        "@context": "https://schema.org",
        "@type": "Course",
        name: course.title,
        description: course.overview,
        url: abs(clean),
        provider: {
          "@type": "EducationalOrganization",
          name: SITE.name,
          url: SITE_ORIGIN + "/",
        },
      },
      crumbs([["Home", "/"], ["Courses", "/courses"], [course.title, clean]]),
    ];

    if (validFaqs.length > 0) {
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: validFaqs.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      });
    }

    return {
      title: seoOverride?.title || `${course.title} Course in Kochi – ZEAKUS Institution`,
      description: seoOverride?.description || course.short,
      path: clean,
      image: course.img,
      priority: "0.8",
      changefreq: "monthly",
      jsonLd,
    };
  }

  const post = BLOGS.find((b) => `/blogs/${b.slug}` === clean);
  if (post) {
    return {
      title: `${post.title} – ZEAKUS Institution`,
      description: post.excerpt,
      path: clean,
      image: post.img,
      type: "article",
      lastmod: post.date,
      priority: "0.6",
      changefreq: "monthly",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          image: abs(post.img),
          datePublished: post.date,
          dateModified: post.date,
          author: { "@type": "Organization", name: SITE.name },
          publisher: {
            "@type": "Organization",
            name: SITE.name,
            logo: { "@type": "ImageObject", url: abs("/images/logo.png") },
          },
          mainEntityOfPage: abs(clean),
        },
        crumbs([["Home", "/"], ["Blog", "/blogs"], [post.title, clean]]),
      ],
    };
  }

  const policyKey = Object.keys(POLICIES).find((k) => `/${k}` === clean);
  if (policyKey) {
    const pol = POLICIES[policyKey];
    return {
      title: `${pol.title} – ZEAKUS Institution`,
      description: `${pol.title} of ZEAKUS INSTITUTION, Kochi.`,
      path: clean,
      noindex: !POLICIES_APPROVED,
      jsonLd: [],
    };
  }

  return null;
}

export const NOT_FOUND_META = {
  title: "Page not found – ZEAKUS Institution",
  description: "This page could not be found.",
  noindex: true,
  jsonLd: [],
};

/** Every real, indexable-or-not route in the site. */
export function getAllRoutes() {
  const paths = [
    ...Object.keys(STATIC_PAGES),
    ...COURSES.map((c) => `/courses/${c.slug}`),
    ...BLOGS.map((b) => `/blogs/${b.slug}`),
    ...Object.keys(POLICIES).map((k) => `/${k}`),
  ];
  return paths.map((p) => getRouteMeta(p));
}

export { abs as absoluteUrl };
